export const ALL_VIEW = 'all';

export type LiveProtocol = 'moq' | 'hls' | 'webrtc';

export interface View {
	name: string;
	paths: string[];
}

interface ServerParameters {
	liveProtocol: LiveProtocol;
	views: View[];
	streamsRows: number;
	streamsColumns: number;
	host: string;
	rtspPort: number;
	rtmpPort: number;
	srtPort: number;
}

declare global {
	interface Window {
		__MEDIAMTX_UI__?: ServerParameters;
	}
}

const isView = (value: unknown): value is View => {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const { name, paths } = value as Record<string, unknown>;
	return (
		typeof name === 'string' &&
		name !== '' &&
		name !== ALL_VIEW &&
		Array.isArray(paths) &&
		paths.every((p) => typeof p === 'string')
	);
};

const parseViews = (raw: unknown): View[] => {
	let decoded = raw;
	if (typeof raw === 'string') {
		if (raw === '') {
			return [];
		}
		try {
			decoded = JSON.parse(raw);
		} catch {
			console.warn('invalid views: not valid JSON');
			return [];
		}
	}
	if (!Array.isArray(decoded)) {
		return [];
	}
	const views = decoded.filter((v): v is View => {
		const valid = isView(v);
		if (!valid) {
			console.warn('ignoring invalid view', v);
		}
		return valid;
	});
	return views.filter((v, i) => views.findIndex((o) => o.name === v.name) === i);
};

// When the UI is served by MediaMTX, parameters are taken from the server
// (through HTML injection).
// Otherwise, they are taken from the .env file.
const parameter = <K extends keyof ServerParameters>(
	key: K,
	envValue: ServerParameters[K]
): ServerParameters[K] => window.__MEDIAMTX_UI__?.[key] ?? envValue;

export const LIVE_PROTOCOL = parameter(
	'liveProtocol',
	import.meta.env.PUBLIC_LIVE_PROTOCOL as LiveProtocol
);
export const STREAMS_ROWS = parameter('streamsRows', Number(import.meta.env.PUBLIC_STREAMS_ROWS));
export const STREAMS_COLUMNS = parameter(
	'streamsColumns',
	Number(import.meta.env.PUBLIC_STREAMS_COLUMNS)
);

export const PUBLIC_MEDIAMTX_HOST =
	parameter('host', import.meta.env.PUBLIC_MEDIAMTX_HOST) || window.location.hostname;
export const PUBLIC_MEDIAMTX_RTSP_PORT = parameter(
	'rtspPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_RTSP_PORT)
);
export const PUBLIC_MEDIAMTX_RTMP_PORT = parameter(
	'rtmpPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_RTMP_PORT)
);
export const PUBLIC_MEDIAMTX_SRT_PORT = parameter(
	'srtPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_SRT_PORT)
);

export const VIEWS = parseViews(
	parameter('views', import.meta.env.PUBLIC_VIEWS as unknown as View[])
);
