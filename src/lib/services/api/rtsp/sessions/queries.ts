import { queryOptions } from '@tanstack/svelte-query';

import { rtspSessionsAPI } from './api.ts';

export const rtspSessionsQueries = {
	all: () => ['rtsp', 'sessions'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...rtspSessionsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => rtspSessionsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...rtspSessionsQueries.all(), 'get', id] as const,
			queryFn: () => rtspSessionsAPI.get(id),
			refetchInterval: 5_000
		})
};
