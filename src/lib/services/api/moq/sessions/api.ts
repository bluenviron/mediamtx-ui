import type { MoQSession, MoQSessionList } from './types.ts';

export const moqSessionsAPI = {
	list: async (page: number, itemsPerPage: number): Promise<MoQSessionList> => {
		const url = new URL('/api/v3/moq/sessions/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch moq sessions (${res.status})`);
		}

		return (await res.json()) as MoQSessionList;
	},

	get: async (id: string): Promise<MoQSession> => {
		const res = await fetch(`/api/v3/moq/sessions/get/${id}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch moq session ${id} (${res.status})`);
		}

		return (await res.json()) as MoQSession;
	},

	kick: async (id: string): Promise<void> => {
		const res = await fetch(`/api/v3/moq/sessions/kick/${id}`, { method: 'POST' });
		if (!res.ok) {
			throw new Error(`Failed to kick moq session ${id} (${res.status})`);
		}
	}
};
