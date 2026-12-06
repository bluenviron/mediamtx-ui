import { queryOptions } from '@tanstack/svelte-query';

import { srtConnsAPI } from './api.ts';

export const srtConnsQueries = {
	all: () => ['srt', 'conns'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...srtConnsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => srtConnsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...srtConnsQueries.all(), 'get', id] as const,
			queryFn: () => srtConnsAPI.get(id),
			refetchInterval: 5_000
		})
};
