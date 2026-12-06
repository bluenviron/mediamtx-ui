import type { RTMPConn, RTMPConnList } from './types.ts';

export const rtmpConnsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTMPConnList> => {
		const url = new URL('/api/v3/rtmp/conns/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtmp conns (${res.status})`);
		}

		return (await res.json()) as RTMPConnList;
	},

	get: async (id: string): Promise<RTMPConn> => {
		const res = await fetch(`/api/v3/rtmp/conns/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtmp conn ${id} (${res.status})`);
		}

		return (await res.json()) as RTMPConn;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtmp/conns/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtmp conn ${id} (${res.status})`);
		}
	}
};
