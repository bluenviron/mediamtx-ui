import type { HLSMuxerList } from './types.ts';

export const hlsMuxersAPI = {
	list: async (page: number, itemsPerPage: number): Promise<HLSMuxerList> => {
		const url = new URL('/api/v3/hls/muxers/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch hls muxers (${res.status})`);
		}

		return (await res.json()) as HLSMuxerList;
	}
};
