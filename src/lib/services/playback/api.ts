import type { PlaybackEntry, PlaybackFormat } from './types.ts';

const isMissingRecordingsFolder = async (res: Response) => {
	const body = (await res
		.clone()
		.json()
		.catch(() => null)) as { error?: string } | null;
	return body?.error?.includes('no such file or directory') ?? false;
};

export const playbackAPI = {
	getURL: (name: string, start: Date, durationSeconds: number, format: PlaybackFormat): string => {
		const url = new URL('/playback/get', window.location.origin);
		url.searchParams.set('path', name);
		url.searchParams.set('start', start.toISOString());
		url.searchParams.set('duration', String(durationSeconds));
		url.searchParams.set('format', format);
		return url.toString();
	},

	check: async (): Promise<void> => {
		// opaque response: any answer from the server means it is reachable
		await fetch('/playback', { mode: 'no-cors' });
	},

	list: async (name: string): Promise<PlaybackEntry[]> => {
		const url = new URL('/playback/list', window.location.origin);
		url.searchParams.set('path', name);
		const res = await fetch(url);
		// the server answers 404 when there are no recordings in the range
		if (res.status === 404) {
			return [];
		}
		if (res.status === 400 && (await isMissingRecordingsFolder(res))) {
			return [];
		}
		if (!res.ok) {
			throw new Error(`Failed to fetch playback list of ${name} (${res.status})`);
		}

		return (await res.json()) as PlaybackEntry[];
	}
};
