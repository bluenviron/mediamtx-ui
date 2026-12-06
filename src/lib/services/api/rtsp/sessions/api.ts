import type { RTSPSession, RTSPSessionList } from './types.ts';

export const rtspSessionsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<RTSPSessionList> => {
		const url = new URL('/api/v3/rtsp/sessions/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsp sessions (${res.status})`);
		}

		return (await res.json()) as RTSPSessionList;
	},

	get: async (id: string): Promise<RTSPSession> => {
		const res = await fetch(`/api/v3/rtsp/sessions/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch rtsp session ${id} (${res.status})`);
		}

		return (await res.json()) as RTSPSession;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/rtsp/sessions/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick rtsp session ${id} (${res.status})`);
		}
	}
};
