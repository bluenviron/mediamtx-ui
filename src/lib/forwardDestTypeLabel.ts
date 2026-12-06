import type { ForwardDestType } from '#lib/services/api/paths/types.ts';

const FORWARD_DEST_TYPE_LABELS: Record<ForwardDestType, string> = {
	moq: 'Media-over-QUIC',
	rtmp: 'RTMP',
	rtsp: 'RTSP',
	srt: 'SRT',
	webRTC: 'WebRTC'
};

export const forwardDestTypeLabel = (type: string): string =>
	Object.hasOwn(FORWARD_DEST_TYPE_LABELS, type)
		? FORWARD_DEST_TYPE_LABELS[type as ForwardDestType]
		: type;
