import type { Recording } from './types.ts';

export const recordingsAPI = {
	get: async (name: string): Promise<Recording> => {
		const res = await fetch(`/api/v3/recordings/get/${name}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch recordings of ${name} (${res.status})`);
		}

		return (await res.json()) as Recording;
	},

	deleteSegment: async (name: string, start: string): Promise<void> => {
		const url = new URL('/api/v3/recordings/deletesegment', window.location.origin);
		url.searchParams.set('path', name);
		url.searchParams.set('start', start);
		const res = await fetch(url, {
			method: 'DELETE'
		});
		if (!res.ok) {
			throw new Error(`Failed to delete segment of ${name} (${res.status})`);
		}
	}
};
