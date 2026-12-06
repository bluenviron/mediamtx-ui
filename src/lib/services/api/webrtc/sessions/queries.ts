import { queryOptions } from '@tanstack/svelte-query';

import { webrtcSessionsAPI } from './api.ts';

export const webrtcSessionsQueries = {
	all: () => ['webrtc', 'sessions'] as const,
	list: (page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...webrtcSessionsQueries.all(), 'list', page, itemsPerPage] as const,
			queryFn: () => webrtcSessionsAPI.list(page, itemsPerPage),
			refetchInterval: 5_000
		}),
	get: (id: string) =>
		queryOptions({
			queryKey: [...webrtcSessionsQueries.all(), 'get', id] as const,
			queryFn: () => webrtcSessionsAPI.get(id),
			refetchInterval: 5_000
		})
};
