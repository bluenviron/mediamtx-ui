export type WebRTCSession = {
	created: string;
	id: string;
	remoteAddr: string;
	path: string;
	query: string;
	user: string;
	inboundBytes: number;
	outboundBytes: number;
	peerConnectionEstablished: boolean;
	state: string;
	userAgent: string;
	localCandidate?: string;
	remoteCandidate?: string;
	expiresAt?: string | null;
	inboundRTPPackets?: number;
	inboundRTPPacketsLost?: number;
	inboundRTPPacketsJitter?: number;
	inboundRTCPPackets?: number;
	outboundRTPPackets?: number;
	outboundRTCPPackets?: number;
	outboundFramesDiscarded?: number;
};

export type WebRTCSessionList = {
	itemCount: number;
	items: WebRTCSession[];
	pageCount: number;
};
