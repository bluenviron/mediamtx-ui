export type RTSPSession = {
	created: string;
	id: string;
	remoteAddr: string;
	path: string;
	query: string;
	user: string;
	inboundBytes: number;
	outboundBytes: number;
	state: string;
	transportProfile: string | null;
	transportProtocol: string | null;
	userAgent: string;
	expiresAt?: string | null;
	conns?: string[] | null;
	inboundRTPPackets?: number;
	inboundRTPPacketsLost?: number;
	inboundRTPPacketsInError?: number;
	inboundRTPPacketsJitter?: number;
	inboundRTCPPackets?: number;
	inboundRTCPPacketsInError?: number;
	outboundRTPPackets?: number;
	outboundRTPPacketsReportedLost?: number;
	outboundRTPPacketsDiscarded?: number;
	outboundRTCPPackets?: number;
};

export type RTSPSessionList = {
	itemCount: number;
	items: RTSPSession[];
	pageCount: number;
};
