import { queryOptions } from '@tanstack/svelte-query';

import { rtmpConnsAPI } from './api.ts';

export const rtmpConnsQueries = {
	all: () => ['rtmp', 'conns'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtmpConnsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtmpConnsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtmpConnsQueries.all(), 'get', id] as const,
			queryFn: () => rtmpConnsAPI.get(id),
			refetchInterval: 5_000
		})
};
