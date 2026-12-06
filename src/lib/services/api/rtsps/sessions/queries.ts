import { queryOptions } from '@tanstack/svelte-query';

import { rtspsSessionsAPI } from './api.ts';

export const rtspsSessionsQueries = {
	all: () => ['rtsps', 'sessions'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtspsSessionsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtspsSessionsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtspsSessionsQueries.all(), 'get', id] as const,
			queryFn: () => rtspsSessionsAPI.get(id),
			refetchInterval: 5_000
		})
};
