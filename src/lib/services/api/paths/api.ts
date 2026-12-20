import type { ForwardDestList, Path, PathList, PathReaderList } from './types.ts';

export const pathsAPI = {
	list: async (page: number, itemsPerPage: number, search: string): Promise<PathList> => {
		const url = new URL('/api/v3/paths/list', window.location.origin);
		url.searchParams.set('includeRecordings', 'true');
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));
		if (search !== '') {
			url.searchParams.set('search', search);
		}

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch paths (${res.status})`);
		}

		return (await res.json()) as PathList;
	},

	get: async (name: string): Promise<Path> => {
		const res = await fetch(`/api/v3/paths/get/${name}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch path ${name} (${res.status})`);
		}

		return (await res.json()) as Path;
	},

	listReaders: async (
		name: string,
		page: number,
		itemsPerPage: number
	): Promise<PathReaderList> => {
		const url = new URL('/api/v3/paths/readers/list', window.location.origin);
		url.searchParams.set('path', name);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch readers of ${name} (${res.status})`);
		}

		return (await res.json()) as PathReaderList;
	},

	listForwardDests: async (
		name: string,
		page: number,
		itemsPerPage: number
	): Promise<ForwardDestList> => {
		const url = new URL('/api/v3/paths/forward-dests/list', window.location.origin);
		url.searchParams.set('path', name);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch forward destinations of ${name} (${res.status})`);
		}

		return (await res.json()) as ForwardDestList;
	}
};
