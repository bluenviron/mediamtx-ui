import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { Transform } from 'node:stream';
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

const configureMoQProxy = (): NonNullable<ProxyOptions['configure']> => {
	return (proxy, options) => {
		prefixLocation('/moq')(proxy, options);
		proxy.on('proxyReq', (request) => {
			request.setHeader('accept-encoding', 'identity');
		});
		proxy.on('proxyRes', (response, _request, clientResponse) => {
			response.on('error', (error) => clientResponse.destroy(error));
			for (const header of [
				...(response.headers.connection?.split(',') ?? []),
				'connection',
				'keep-alive',
				'proxy-connection',
				'te',
				'trailer',
				'transfer-encoding',
				'upgrade'
			]) {
				delete response.headers[header.trim().toLowerCase()];
			}
			if (!response.headers['content-type']?.startsWith('text/html')) {
				clientResponse.writeHead(response.statusCode ?? 502, response.headers);
				response.pipe(clientResponse);
				return;
			}

			delete response.headers['content-length'];
			delete response.headers.etag;
			clientResponse.writeHead(response.statusCode ?? 502, response.headers);
			const chunks: Buffer[] = [];
			response
				.pipe(
					new Transform({
						transform(chunk, _encoding, callback) {
							chunks.push(Buffer.from(chunk));
							callback();
						},
						flush(callback) {
							const html = Buffer.concat(chunks).toString('utf8');
							callback(
								null,
								html.replaceAll(
									'url: wtURL.toString(),',
									'url: wtURL.toString().replace(window.location.origin + "/moq", window.location.origin),'
								)
							);
						}
					})
				)
				.pipe(clientResponse);
		});
	};
};

export default defineConfig(({ mode }) => {
	const { PRIVATE_DEV_PORT, PRIVATE_MEDIAMTX_HOST, PRIVATE_DEV_HOST } = loadEnv(
		mode,
		import.meta.dirname,
		'PRIVATE_'
	);
	const devPort = Number(PRIVATE_DEV_PORT);
	const mediamtxHost = PRIVATE_MEDIAMTX_HOST!;
	const devHost = PRIVATE_DEV_HOST;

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
			udpProxyPlugin(devHost ?? 'localhost', devPort, mediamtxHost, 8892)
		],
		server: {
			host: devHost,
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
					secure: false,
					rewrite: (path) => path.replace(/^\/moq/, ''),
					selfHandleResponse: true,
					configure: configureMoQProxy()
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
