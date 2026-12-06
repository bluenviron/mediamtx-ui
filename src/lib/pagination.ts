export const ITEMS_PER_PAGE = 20;

export type ReadonlyURLSearchParamsLike = {
	get: (name: string) => string | null;
	forEach: (callback: (value: string, key: string) => void) => void;
	readonly size: number;
};

type URLLike = {
	searchParams: ReadonlyURLSearchParamsLike;
};

export const cloneSearchParams = (source: ReadonlyURLSearchParamsLike): URLSearchParams => {
	const params = new URLSearchParams();
	source.forEach((value, key) => params.append(key, value));
	return params;
};

export const pageFromURL = (url: URLLike, param: string): number => {
	const n = Number(url.searchParams.get(param));
	return Number.isInteger(n) && n > 0 ? n : 0;
};

export const searchFromURL = (url: URLLike): string => url.searchParams.get('search') ?? '';
