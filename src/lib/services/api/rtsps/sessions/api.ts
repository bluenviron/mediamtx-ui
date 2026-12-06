import type { RTSPSession, RTSPSessionList } from './types.ts';

export const rtspsSessionsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTSPSessionList> => {
		const url = new URL('/api/v3/rtsps/sessions/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsps sessions (${res.status})`);
		}

		return (await res.json()) as RTSPSessionList;
	},

	get: async (id: string): Promise<RTSPSession> => {
		const res = await fetch(`/api/v3/rtsps/sessions/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsps session ${id} (${res.status})`);
		}

		return (await res.json()) as RTSPSession;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtsps/sessions/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtsps session ${id} (${res.status})`);
		}
	}
};
