export type MoQSession = {
	created: string;
	id: string;
	remoteAddr: string;
	path: string;
	query: string;
	user: string;
	inboundBytes: number;
	outboundBytes: number;
	state: string;
	transport: string;
	userAgent: string;
	version: string;
	expiresAt?: string | null;
};

export type MoQSessionList = {
	itemCount: number;
	items: MoQSession[];
	pageCount: number;
};
