import { queryOptions } from '@tanstack/svelte-query';

import { rtspConnsAPI } from './api.ts';

export const rtspConnsQueries = {
	all: () => ['rtsp', 'conns'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtspConnsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtspConnsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtspConnsQueries.all(), 'get', id] as const,
			queryFn: () => rtspConnsAPI.get(id),
			refetchInterval: 5_000
		})
};
