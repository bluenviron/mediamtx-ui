import type { PathReaderType, PathSourceType } from '#lib/services/api/paths/types.ts';

const PATH_TYPE_LABELS = {
	hidden: 'Hidden',
	hlsSession: 'HLS session',
	hlsSource: 'HLS source',
	moqSession: 'Media-over-QUIC session',
	moqSource: 'Media-over-QUIC source',
	mpegtsSource: 'MPEG-TS source',
	redirect: 'Redirect',
	rpiCameraSource: 'Raspberry Pi camera',
	rtmpConn: 'RTMP connection',
	rtmpSource: 'RTMP source',
	rtmpsConn: 'RTMPS connection',
	rtpSource: 'RTP source',
	rtspConn: 'RTSP connection',
	rtspSession: 'RTSP session',
	rtspSource: 'RTSP source',
	rtspsConn: 'RTSPS connection',
	rtspsSession: 'RTSPS session',
	srtConn: 'SRT connection',
	srtSource: 'SRT source',
	webRTCSession: 'WebRTC session',
	webRTCSource: 'WebRTC source'
} satisfies Partial<Record<PathSourceType | PathReaderType, string>>;

export const pathTypeLabel = (type: string): string =>
	Object.hasOwn(PATH_TYPE_LABELS, type)
		? PATH_TYPE_LABELS[type as keyof typeof PATH_TYPE_LABELS]
		: type;
