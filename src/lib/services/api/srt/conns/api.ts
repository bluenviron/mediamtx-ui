import type { SRTConn, SRTConnList } from './types.ts';

export const srtConnsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<SRTConnList> => {
		const url = new URL('/api/v3/srt/conns/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch srt conns (${res.status})`);
		}

		return (await res.json()) as SRTConnList;
	},

	get: async (id: string): Promise<SRTConn> => {
		const res = await fetch(`/api/v3/srt/conns/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch srt conn ${id} (${res.status})`);
		}

		return (await res.json()) as SRTConn;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/srt/conns/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick srt conn ${id} (${res.status})`);
		}
	}
};
