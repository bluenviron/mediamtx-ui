import type { RTSPConn, RTSPConnList } from './types.ts';

export const rtspConnsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTSPConnList> => {
		const url = new URL('/api/v3/rtsp/conns/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsp conns (${res.status})`);
		}

		return (await res.json()) as RTSPConnList;
	},

	get: async (id: string): Promise<RTSPConn> => {
		const res = await fetch(`/api/v3/rtsp/conns/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsp conn ${id} (${res.status})`);
		}

		return (await res.json()) as RTSPConn;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtsp/conns/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtsp conn ${id} (${res.status})`);
		}
	}
};
