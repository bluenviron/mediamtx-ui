export type RTMPConn = {
	created: string;
	id: string;
	remoteAddr: string;
	path: string;
	query: string;
	user: string;
	inboundBytes: number;
	outboundBytes: number;
	state: string;
	userAgent: string;
	expiresAt?: string | null;
	outboundFramesDiscarded?: number;
};

export type RTMPConnList = {
	itemCount: number;
	items: RTMPConn[];
	pageCount: number;
};
