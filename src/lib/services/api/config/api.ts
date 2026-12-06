import type { GlobalConf, InternalUserList, PathConf, PathConfList } from './types.ts';

export const configAPI = {
	getGlobal: async (): Promise<GlobalConf> => {
		const res = await fetch('/api/v3/config/global/get');
		if (!res.ok) {
			throw new Error(`Failed to fetch global configuration (${res.status})`);
		}

		return (await res.json()) as GlobalConf;
	},

	listInternalUsers: async (
		page: number,
		itemsPerPage: number,
		search: string
	): Promise<InternalUserList> => {
		const url = new URL('/api/v3/config/internal-users/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));
		if (search !== '') {
			url.searchParams.set('search', search);
		}

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch internal users (${res.status})`);
		}

		return (await res.json()) as InternalUserList;
	},

	getPathDefaults: async (): Promise<PathConf> => {
		const res = await fetch('/api/v3/config/path-defaults/get');
		if (!res.ok) {
			throw new Error(`Failed to fetch path defaults (${res.status})`);
		}

		return (await res.json()) as PathConf;
	},

	getPath: async (name: string): Promise<PathConf> => {
		const res = await fetch(`/api/v3/config/paths/get/${name}`);
		if (!res.ok) {
			throw new Error(`Failed to fetch configuration of path ${name} (${res.status})`);
		}

		return (await res.json()) as PathConf;
	},

	listPaths: async (page: number, itemsPerPage: number, search: string): Promise<PathConfList> => {
		const url = new URL('/api/v3/config/paths/list', window.location.origin);
		url.searchParams.set('page', String(page));
		url.searchParams.set('itemsPerPage', String(itemsPerPage));
		if (search !== '') {
			url.searchParams.set('search', search);
		}

		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch path configurations (${res.status})`);
		}

		return (await res.json()) as PathConfList;
	}
};
