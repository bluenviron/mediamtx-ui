import { decodeProfile, type Profile } from './decode.ts';

export const pprofAPI = {
	check: async (): Promise<void> => {
		const res = await fetch('/pprof/debug/pprof/');
		if (!res.ok) {
			throw new Error(`status ${res.status}`);
		}
	},

	fetchProfile: async (url: URL, signal?: AbortSignal): Promise<Profile> => {
		const res = await fetch(url, { signal });
		if (!res.ok) {
			throw new Error(`Failed to fetch ${url.pathname} (${res.status})`);
		}
		return decodeProfile(await res.arrayBuffer());
	},

	fetchAll: async (sampleSeconds: number, signal?: AbortSignal) => {
		const settle = async (url: URL): Promise<Profile | Error> => {
			try {
				return await pprofAPI.fetchProfile(url, signal);
			} catch (err) {
				if (signal?.aborted) {
					throw err;
				}
				return err instanceof Error ? err : new Error(String(err));
			}
		};

		const heapURL = new URL('/pprof/debug/pprof/heap', window.location.origin);
		const profileURL = new URL('/pprof/debug/pprof/profile', window.location.origin);
		profileURL.searchParams.set('seconds', String(sampleSeconds));
		const goroutineURL = new URL('/pprof/debug/pprof/goroutine', window.location.origin);

		const [heap, cpu, goroutine] = await Promise.all([
			settle(heapURL),
			settle(profileURL),
			settle(goroutineURL)
		]);
		return { heap, cpu, goroutine };
	}
};
