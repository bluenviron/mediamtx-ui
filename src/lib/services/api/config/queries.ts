import { queryOptions } from '@tanstack/svelte-query';

import { configAPI } from './api.ts';

export const configQueries = {
	all: () => ['config'] as const,
	global: () =>
		queryOptions({
			queryKey: [...configQueries.all(), 'global'] as const,
			queryFn: () => configAPI.getGlobal(),
			staleTime: 30_000
		}),
	internalUsers: (page: number, itemsPerPage: number, search: string) =>
		queryOptions({
			queryKey: [...configQueries.all(), 'internalUsers', page, itemsPerPage, search] as const,
			queryFn: () => configAPI.listInternalUsers(page, itemsPerPage, search)
		}),
	pathDefaults: () =>
		queryOptions({
			queryKey: [...configQueries.all(), 'pathDefaults'] as const,
			queryFn: () => configAPI.getPathDefaults()
		}),
	path: (name: string) =>
		queryOptions({
			queryKey: [...configQueries.all(), 'path', name] as const,
			queryFn: () => configAPI.getPath(name)
		}),
	paths: (page: number, itemsPerPage: number, search: string) =>
		queryOptions({
			queryKey: [...configQueries.all(), 'paths', page, itemsPerPage, search] as const,
			queryFn: () => configAPI.listPaths(page, itemsPerPage, search)
		})
};
