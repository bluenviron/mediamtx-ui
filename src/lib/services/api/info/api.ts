import type { Info } from './types.ts';

export const infoAPI = {
	get: async (): Promise<Info> => {
		const res = await fetch('/api/v3/info');
		if (!res.ok) {
			throw new Error(`Failed to fetch info (${res.status})`);
		}

		return (await res.json()) as Info;
	}
};
