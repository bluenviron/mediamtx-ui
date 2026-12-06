import { queryOptions } from '@tanstack/svelte-query';

import { moqSessionsAPI } from './api.ts';

export const moqSessionsQueries = {
	all: () => ['moq', 'sessions'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...moqSessionsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => moqSessionsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...moqSessionsQueries.all(), 'get', id] as const,
			queryFn: () => moqSessionsAPI.get(id),
			refetchInterval: 5_000
		})
};
