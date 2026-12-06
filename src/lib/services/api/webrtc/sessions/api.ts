import type { WebRTCSession, WebRTCSessionList } from './types.ts';

export const webrtcSessionsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<WebRTCSessionList> => {
		const url = new URL('/api/v3/webrtc/sessions/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch webrtc sessions (${res.status})`);
		}

		return (await res.json()) as WebRTCSessionList;
	},

	get: async (id: string): Promise<WebRTCSession> => {
		const res = await fetch(`/api/v3/webrtc/sessions/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch webrtc session ${id} (${res.status})`);
		}

		return (await res.json()) as WebRTCSession;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/webrtc/sessions/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick webrtc session ${id} (${res.status})`);
		}
	}
};
