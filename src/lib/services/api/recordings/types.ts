export type RecordingSegment = {
	duration: number | null;
	start: string;
};

export type Recording = {
	name: string;
	segments: RecordingSegment[];
};
