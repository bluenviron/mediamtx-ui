export type RTSPConn = {
	created: string;
	id: string;
	remoteAddr: string;
	inboundBytes: number;
	outboundBytes: number;
	session: string | null;
	tunnel: string;
};

export type RTSPConnList = {
	itemCount: number;
	items: RTSPConn[];
	pageCount: number;
};
