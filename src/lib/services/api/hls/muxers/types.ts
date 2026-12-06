export type HLSMuxer = {
	created: string;
	lastRequest: string;
	outboundBytes: number;
	outboundFramesDiscarded: number;
	path: string;
};

export type HLSMuxerList = {
	itemCount: number;
	items: HLSMuxer[];
	pageCount: number;
};
