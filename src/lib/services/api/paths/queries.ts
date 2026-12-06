import { queryOptions } from '@tanstack/svelte-query';

import { pathsAPI } from './api.ts';

export const pathsQueries = {
	all: () => ['paths'] as const,
	list: (page: number, itemsPerPage: number, search: string) =>
		queryOptions({
			queryKey: [...pathsQueries.all(), 'list', page, itemsPerPage, search] as const,
			queryFn: () => pathsAPI.list(page, itemsPerPage, search),
			staleTime: 30_000
		}),
	get: (name: string) =>
		queryOptions({
			queryKey: [...pathsQueries.all(), 'get', name] as const,
			queryFn: () => pathsAPI.get(name)
		}),
	readers: (name: string, page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...pathsQueries.all(), 'readers', name, page, itemsPerPage] as const,
			queryFn: () => pathsAPI.listReaders(name, page, itemsPerPage)
		}),
	forwardDests: (name: string, page: number, itemsPerPage: number) =>
		queryOptions({
			queryKey: [...pathsQueries.all(), 'forwardDests', name, page, itemsPerPage] as const,
			queryFn: () => pathsAPI.listForwardDests(name, page, itemsPerPage)
		})
};
