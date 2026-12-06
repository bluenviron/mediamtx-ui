import { queryOptions } from '@tanstack/svelte-query';

import { hlsSessionsAPI } from './api.ts';

export const hlsSessionsQueries = {
	all: () => ['hls', 'sessions'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...hlsSessionsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => hlsSessionsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...hlsSessionsQueries.all(), 'get', id] as const,
			queryFn: () => hlsSessionsAPI.get(id),
			refetchInterval: 5_000
		})
};
