import { queryOptions } from '@tanstack/svelte-query';

import { playbackAPI } from './api.ts';

export const playbackQueries = {
	all: () => ['playback'] as const,
	list: (name: string) =>
		queryOptions({
			queryKey: [...playbackQueries.all(), 'list', name] as const,
			queryFn: () => playbackAPI.list(name)
		})
};
