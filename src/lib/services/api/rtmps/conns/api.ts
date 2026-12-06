import type { RTMPConn, RTMPConnList } from './types.ts';

export const rtmpsConnsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTMPConnList> => {
		const url = new URL('/api/v3/rtmps/conns/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtmps conns (${res.status})`);
		}

		return (await res.json()) as RTMPConnList;
	},

	get: async (id: string): Promise<RTMPConn> => {
		const res = await fetch(`/api/v3/rtmps/conns/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtmps conn ${id} (${res.status})`);
		}

		return (await res.json()) as RTMPConn;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtmps/conns/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtmps conn ${id} (${res.status})`);
		}
	}
};
