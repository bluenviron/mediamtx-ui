export type PathSourceType =
	| 'hlsSource'
	| 'redirect'
	| 'rpiCameraSource'
	| 'rtmpConn'
	| 'rtmpsConn'
	| 'rtmpSource'
	| 'rtspSession'
	| 'rtspSource'
	| 'rtspsSession'
	| 'srtConn'
	| 'srtSource'
	| 'mpegtsSource'
	| 'rtpSource'
	| 'webRTCSession'
	| 'webRTCSource'
	| 'moqSource'
	| 'moqSession';

export type PathReaderType =
	| 'hlsSession'
	| 'rtmpConn'
	| 'rtmpsConn'
	| 'rtspConn'
	| 'rtspSession'
	| 'rtspsConn'
	| 'rtspsSession'
	| 'srtConn'
	| 'webRTCSession'
	| 'moqSession'
	| 'hidden';

export type PathTrackCodec =
	| 'AV1'
	| 'VP9'
	| 'VP8'
	| 'H265'
	| 'H264'
	| 'MPEG-4 Video'
	| 'MPEG-1/2 Video'
	| 'M-JPEG'
	| 'Opus'
	| 'FLAC'
	| 'Vorbis'
	| 'MPEG-4 Audio'
	| 'MPEG-4 Audio LATM'
	| 'MPEG-1/2 Audio'
	| 'AC3'
	| 'Speex'
	| 'G726'
	| 'G722'
	| 'G711'
	| 'LPCM'
	| 'MPEG-TS'
	| 'KLV'
	| 'Generic';

export type PathTrackCodecPropsAC3 = {
	channelCount: number;
	sampleRate: number;
};

export type PathTrackCodecPropsAV1 = {
	height: number;
	level: number;
	profile: number;
	tier: number;
	width: number;
};

export type PathTrackCodecPropsG711 = {
	channelCount: number;
	muLaw: boolean;
	sampleRate: number;
};

export type PathTrackCodecPropsH264 = {
	height: number;
	level: string;
	profile: string;
	width: number;
};

export type PathTrackCodecPropsH265 = PathTrackCodecPropsH264;

export type PathTrackCodecPropsLPCM = {
	bitDepth: number;
	channelCount: number;
	sampleRate: number;
};

export type PathTrackCodecPropsMPEG4Audio = {
	channelCount: number;
	sampleRate: number;
};

export type PathTrackCodecPropsOpus = {
	channelCount: number;
};

export type PathTrackCodecPropsVP9 = {
	profile: number;
};

export type PathTrackCodecProps =
	| PathTrackCodecPropsAV1
	| PathTrackCodecPropsVP9
	| PathTrackCodecPropsH265
	| PathTrackCodecPropsH264
	| PathTrackCodecPropsOpus
	| PathTrackCodecPropsMPEG4Audio
	| PathTrackCodecPropsAC3
	| PathTrackCodecPropsG711
	| PathTrackCodecPropsLPCM;

export type PathSource = {
	id: string;
	type: PathSourceType;
};

export type PathReader = {
	id: string;
	type: PathReaderType;
};

export type PathReaderList = {
	itemCount: number;
	items: PathReader[];
	pageCount: number;
};

export type PathTrack = {
	codec: PathTrackCodec;
	codecProps: PathTrackCodecProps | null;
};

export type Path = {
	available: boolean;
	availableTime: string | null;
	confName: string;
	forwardDestCount: number;
	inboundBytes: number;
	inboundFramesInError: number;
	name: string;
	online: boolean;
	onlineTime: string | null;
	outboundBytes: number;
	readerCount: number;
	recording: boolean;
	source: PathSource | null;
	tracks2: PathTrack[];
};

export type PathList = {
	itemCount: number;
	items: Path[];
	pageCount: number;
};

export type ForwardDestType = 'rtmp' | 'rtsp' | 'srt' | 'moq' | 'webRTC';

export type ForwardDestState = 'idle' | 'forwarding' | 'error';

export type ForwardDest = {
	created: string;
	id: string;
	lastError: string;
	outboundBytes: number;
	pos: number;
	state: ForwardDestState;
	type: ForwardDestType;
};

export type ForwardDestList = {
	itemCount: number;
	items: ForwardDest[];
	pageCount: number;
};
