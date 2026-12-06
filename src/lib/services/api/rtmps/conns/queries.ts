import { queryOptions } from '@tanstack/svelte-query';

import { rtmpsConnsAPI } from './api.ts';

export const rtmpsConnsQueries = {
	all: () => ['rtmps', 'conns'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtmpsConnsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtmpsConnsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtmpsConnsQueries.all(), 'get', id] as const,
			queryFn: () => rtmpsConnsAPI.get(id),
			refetchInterval: 5_000
		})
};
