import { queryOptions } from '@tanstack/svelte-query';

import { hlsMuxersAPI } from './api.ts';

export const hlsMuxersQueries = {
	all: () => ['hls', 'muxers'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...hlsMuxersQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => hlsMuxersAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		})
};
