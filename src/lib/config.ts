import type { UIView, UIViewPath } from '#lib/services/api/config/types.ts';

export const ALL_VIEW = 'all';

export type LiveProtocol = 'moq' | 'hls' | 'webrtc';

interface ServerParameters {
	liveProtocol: LiveProtocol;
	availableProtocols: string[];
	views: UIView[];
	allStreamsRows: number;
	allStreamsCols: number;
	host: string;
	rtspPort: number;
	rtspEncryptedOnly: boolean;
	rtmpPort: number;
	rtmpEncryptedOnly: boolean;
	srtPort: number;
}

declare global {
	interface Window {
		__MEDIAMTX_UI__?: ServerParameters;
	}
}

const DEFAULT_VIEW_SIZE = 2;

type View = {
	name: string;
	rows: number;
	cols: number;
	paths: Required<UIViewPath>[];
};

const isDimension = (value: unknown): value is number =>
	typeof value === 'number' && Number.isInteger(value) && value >= 1;

const isViewPath = (value: unknown, viewRows: number, viewCols: number): value is UIViewPath => {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const { name, rows = 1, cols = 1 } = value as Record<string, unknown>;
	return (
		typeof name === 'string' &&
		name !== '' &&
		isDimension(rows) &&
		rows <= viewRows &&
		isDimension(cols) &&
		cols <= viewCols
	);
};

const isView = (value: unknown): value is UIView => {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const {
		name,
		rows = DEFAULT_VIEW_SIZE,
		cols = DEFAULT_VIEW_SIZE,
		paths
	} = value as Record<string, unknown>;
	return (
		typeof name === 'string' &&
		name !== '' &&
		name !== ALL_VIEW &&
		isDimension(rows) &&
		isDimension(cols) &&
		Array.isArray(paths) &&
		paths.every((p) => isViewPath(p, rows, cols))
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
	const views = decoded.filter((v): v is UIView => {
		const valid = isView(v);
		if (!valid) {
			console.warn('ignoring invalid view', v);
		}
		return valid;
	});
	return views
		.filter((v, i) => views.findIndex((o) => o.name === v.name) === i)
		.map(({ name, rows = DEFAULT_VIEW_SIZE, cols = DEFAULT_VIEW_SIZE, paths }) => ({
			name,
			rows,
			cols,
			paths: paths.map(({ name, rows = 1, cols = 1 }) => ({ name, rows, cols }))
		}));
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
export const ALL_STREAMS_ROWS = parameter(
	'allStreamsRows',
	Number(import.meta.env.PUBLIC_ALL_STREAMS_ROWS)
);
export const ALL_STREAMS_COLS = parameter(
	'allStreamsCols',
	Number(import.meta.env.PUBLIC_ALL_STREAMS_COLS)
);

export const MEDIAMTX_HOST =
	parameter('host', import.meta.env.PUBLIC_MEDIAMTX_HOST) || window.location.hostname;
export const MEDIAMTX_AVAILABLE_PROTOCOLS = parameter(
	'availableProtocols',
	(import.meta.env.PUBLIC_MEDIAMTX_AVAILABLE_PROTOCOLS ?? '')
		.split(',')
		.map((protocol: string) => protocol.trim())
);
export const MEDIAMTX_RTSP_PORT = parameter(
	'rtspPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_RTSP_PORT)
);
export const MEDIAMTX_RTSP_ENCRYPTED_ONLY = parameter(
	'rtspEncryptedOnly',
	import.meta.env.PUBLIC_MEDIAMTX_RTSP_ENCRYPTED_ONLY === 'true'
);
export const MEDIAMTX_RTMP_PORT = parameter(
	'rtmpPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_RTMP_PORT)
);
export const MEDIAMTX_RTMP_ENCRYPTED_ONLY = parameter(
	'rtmpEncryptedOnly',
	import.meta.env.PUBLIC_MEDIAMTX_RTMP_ENCRYPTED_ONLY === 'true'
);
export const MEDIAMTX_SRT_PORT = parameter(
	'srtPort',
	Number(import.meta.env.PUBLIC_MEDIAMTX_SRT_PORT)
);

export const VIEWS = parseViews(
	parameter('views', import.meta.env.PUBLIC_VIEWS as unknown as UIView[])
);
