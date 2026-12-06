import { queryOptions } from '@tanstack/svelte-query';

import { rtspsConnsAPI } from './api.ts';

export const rtspsConnsQueries = {
	all: () => ['rtsps', 'conns'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtspsConnsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtspsConnsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtspsConnsQueries.all(), 'get', id] as const,
			queryFn: () => rtspsConnsAPI.get(id),
			refetchInterval: 5_000
		})
};
