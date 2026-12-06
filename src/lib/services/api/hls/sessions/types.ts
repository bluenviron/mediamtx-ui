export type HLSSession = {
	created: string;
	id: string;
	remoteAddr: string;
	path: string;
	query: string;
	user: string;
	isCDN: boolean;
	outboundBytes: number;
	userAgent: string;
	expiresAt?: string | null;
};

export type HLSSessionList = {
	itemCount: number;
	items: HLSSession[];
	pageCount: number;
};
