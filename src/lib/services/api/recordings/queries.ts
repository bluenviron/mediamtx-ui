import { queryOptions } from '@tanstack/svelte-query';

import { recordingsAPI } from './api.ts';

export const recordingsQueries = {
	all: () => ['recordings'] as const,
	get: (name: string) =>
		queryOptions({
			queryKey: [...recordingsQueries.all(), 'get', name] as const,
			queryFn: () => recordingsAPI.get(name)
		})
};
