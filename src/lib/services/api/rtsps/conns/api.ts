import type { RTSPConn, RTSPConnList } from './types.ts';

export const rtspsConnsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTSPConnList> => {
		const url = new URL('/api/v3/rtsps/conns/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsps conns (${res.status})`);
		}

		return (await res.json()) as RTSPConnList;
	},

	get: async (id: string): Promise<RTSPConn> => {
		const res = await fetch(`/api/v3/rtsps/conns/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsps conn ${id} (${res.status})`);
		}

		return (await res.json()) as RTSPConn;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtsps/conns/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtsps conn ${id} (${res.status})`);
		}
	}
};
