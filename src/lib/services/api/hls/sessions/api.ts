import type { HLSSession, HLSSessionList } from './types.ts';

export const hlsSessionsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<HLSSessionList> => {
		const url = new URL('/api/v3/hls/sessions/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch hls sessions (${res.status})`);
		}

		return (await res.json()) as HLSSessionList;
	},

	get: async (id: string): Promise<HLSSession> => {
		const res = await fetch(`/api/v3/hls/sessions/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch hls session ${id} (${res.status})`);
		}

		return (await res.json()) as HLSSession;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/hls/sessions/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick hls session ${id} (${res.status})`);
		}
	}
};
