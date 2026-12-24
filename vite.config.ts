import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import type { IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { Agent } from 'undici';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

import udpProxyPlugin from './udpProxyPlugin.ts';

const prefixLocation = (prefix: string): NonNullable<ProxyOptions['configure']> => {
	return (proxy) => {
		proxy.on('proxyRes', (response) => {
			const location = response.headers.location;
			if (location?.startsWith('/') && !location.startsWith('//')) {
				response.headers.location = prefix + location;
			}
		});
	};
};

const forwardMoQResponse = async (
	response: Response,
	_request: IncomingMessage,
	clientResponse: ServerResponse
) => {
	const headers: OutgoingHttpHeaders = Object.fromEntries(response.headers);

	// add prefix to Location header
	const location = response.headers.get('location');
	if (location?.startsWith('/') && !location.startsWith('//')) {
		headers.location = '/moq' + location;
	}

	// add prefix to URL in JS MoQ reader
	if (response.body && response.headers.get('content-type')?.startsWith('text/html')) {
		delete headers['content-length'];
		delete headers.etag;
		const html = (await response.text()).replaceAll(
			'url: wtURL.toString(),',
			'url: wtURL.toString().replace(window.location.origin + "/moq", window.location.origin),'
		);
		clientResponse.writeHead(response.status, headers).end(html);
	} else {
		clientResponse.writeHead(response.status, headers);
		if (response.body) {
			await pipeline(Readable.from(response.body), clientResponse);
		} else {
			clientResponse.end();
		}
	}
};

export default defineConfig(({ mode }) => {
	const { PRIVATE_DEV_PORT, PRIVATE_MEDIAMTX_HOST } = loadEnv(
		mode,
		import.meta.dirname,
		'PRIVATE_'
	);
	const devPort = Number(PRIVATE_DEV_PORT);
	const mediamtxHost = PRIVATE_MEDIAMTX_HOST!;

	return {
		envPrefix: ['VITE_', 'PUBLIC_'],
		plugins: [
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true,

					// Accessibility warnings are disabled for now.
					warningFilter: (warning) => !warning.code.startsWith('a11y')
				},

				// https://svelte.dev/docs/kit/single-page-apps
				adapter: adapter({ fallback: 'index.html' }),

				paths: { base: '/ui' },

				// decrease number of produced files
				output: { bundleStrategy: 'single' }
			}),
			basicSsl({
				ttlDays: 365
			}),
			udpProxyPlugin('localhost', devPort, mediamtxHost, 8892)
		],
		server: {
			port: devPort,
			strictPort: true,
			proxy: {
				'/hls': {
					target: `http://${mediamtxHost}:8888`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/hls/, ''),
					configure: prefixLocation('/hls')
				},
				'/moq': {
					target: `https://${mediamtxHost}:8892`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/moq/, ''),
					selfHandleResponse: true,
					fetchOptions: {
						requestOptions: {
							redirect: 'manual',
							dispatcher: new Agent({ allowH2: true, connect: { rejectUnauthorized: false } })
						},
						onAfterResponse: forwardMoQResponse
					}
				},
				'/webrtc': {
					target: `http://${mediamtxHost}:8889`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/webrtc/, ''),
					configure: prefixLocation('/webrtc')
				},
				'/api': {
					target: `http://${mediamtxHost}:9997`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/api/, ''),
					configure: prefixLocation('/api')
				},
				'/playback': {
					target: `http://${mediamtxHost}:9996`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/playback/, ''),
					configure: prefixLocation('/playback')
				},
				'/pprof': {
					target: `http://${mediamtxHost}:9999`,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/pprof/, ''),
					configure: prefixLocation('/pprof')
				}
			}
		}
	};
});
