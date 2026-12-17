import dgram from 'node:dgram';
import { lookup } from 'node:dns/promises';
import { type Plugin } from 'vite';

const udpProxyPlugin = (
	listenHost: string,
	listenPort: number,
	targetHost: string,
	targetPort: number
): Plugin => {
	const sockets = new Set<dgram.Socket>();

	const closeSockets = async () => {
		const closing: Promise<void>[] = [];
		for (const socket of sockets) {
			closing.push(
				new Promise((resolve) => {
					socket.close(resolve);
				})
			);
		}
		sockets.clear();
		await Promise.all(closing);
	};

	return {
		name: 'vite-udp-proxy',
		apply: 'serve',
		async configureServer(server) {
			await closeSockets();

			const [listenAddresses, targetAddress] = await Promise.all([
				lookup(listenHost, { all: true }),
				lookup(targetHost)
			]);

			if (listenHost.toLowerCase() === 'localhost') {
				listenAddresses.push({ address: '127.0.0.1', family: 4 }, { address: '::1', family: 6 });
			}

			const targetType = targetAddress.family === 6 ? 'udp6' : 'udp4';
			const boundAddresses = new Set<string>();
			for (const listenAddress of listenAddresses) {
				if (boundAddresses.has(listenAddress.address)) {
					continue;
				}
				boundAddresses.add(listenAddress.address);

				const type = listenAddress.family === 6 ? 'udp6' : 'udp4';
				const proxy = dgram.createSocket({ type, ipv6Only: type === 'udp6', reuseAddr: true });
				const clients = new Map<string, dgram.Socket>();

				proxy.on('message', (msg, rinfo) => {
					const clientKey = `${rinfo.address}:${rinfo.port}`;
					let backendSocket = clients.get(clientKey);

					if (!backendSocket) {
						backendSocket = dgram.createSocket({
							type: targetType,
							ipv6Only: targetType === 'udp6'
						});
						sockets.add(backendSocket);
						clients.set(clientKey, backendSocket);

						backendSocket.on('message', (backendMsg) => {
							proxy.send(backendMsg, rinfo.port, rinfo.address);
						});
					}

					backendSocket.send(msg, targetPort, targetAddress.address);
				});

				proxy.on('error', (error) => {
					const code = (error as NodeJS.ErrnoException).code;
					if (code === 'EAFNOSUPPORT' || code === 'EADDRNOTAVAIL') {
						return;
					}
					console.error(`[udp-proxy] ${type} proxy failed: ${error.message}`);
				});

				proxy.bind(listenPort, listenAddress.address, () => {
					sockets.add(proxy);
					console.log(
						`[udp-proxy] Forwarding ${type} ${listenAddress.address}:${listenPort} -> ${targetAddress.address}:${targetPort}`
					);
				});
			}

			server.httpServer?.once('close', closeSockets);
		}
	};
};

export default udpProxyPlugin;
