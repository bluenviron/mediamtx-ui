import { LIVE_PROTOCOL } from '#lib/config.ts';
import { infoAPI } from '#lib/services/api/info/api.ts';
import { playbackAPI } from '#lib/services/playback/api.ts';
import { pprofAPI } from '#lib/services/pprof/api.ts';

export const checkBackend = async (): Promise<string[]> => {
	const checkAPI = async (): Promise<string | undefined> => {
		try {
			await infoAPI.get();
		} catch (err) {
			return `API endpoint /api is not accessible: ${err instanceof Error ? err.message : err}`;
		}
	};

	const checkHLS = async (): Promise<string | undefined> => {
		try {
			await fetch('/hls', { mode: 'no-cors' });
		} catch {
			return 'HLS endpoint /hls is not reachable';
		}
	};

	const checkMoQ = async (): Promise<string | undefined> => {
		try {
			await fetch('/moq', { mode: 'no-cors' });
		} catch {
			return 'MoQ endpoint /moq is not reachable';
		}
	};

	const checkWebRTC = async (): Promise<string | undefined> => {
		try {
			await fetch('/webrtc', { mode: 'no-cors' });
		} catch {
			return 'WebRTC endpoint /webrtc is not reachable';
		}
	};

	const checkPprof = async (): Promise<string | undefined> => {
		try {
			await pprofAPI.check();
		} catch (err) {
			return `PPROF endpoint /pprof is not accessible: ${err instanceof Error ? err.message : err}`;
		}
	};

	const checkPlayback = async (): Promise<string | undefined> => {
		try {
			await playbackAPI.check();
		} catch {
			return 'Playback endpoint /playback is not reachable';
		}
	};

	return (
		await Promise.all([
			checkAPI(),
			checkPprof(),
			checkPlayback(),
			(() => {
				if (LIVE_PROTOCOL === 'moq') {
					return checkMoQ();
				} else if (LIVE_PROTOCOL === 'webrtc') {
					return checkWebRTC();
				} else {
					return checkHLS();
				}
			})()
		])
	).filter((e) => e !== undefined);
};
