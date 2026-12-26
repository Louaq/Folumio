// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to Folumio.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { resolveLocalAudio, type LocalMusicTrack } from "@/utils/music-source";
import { createPlaybackTimeStore } from "./playback-time-store";
import {
	defaultPreferences,
	readPlayerPreferences,
	type PlayMode,
	setStoredMode,
	setStoredVolume,
} from "./player-state";

interface AudioPlayerState {
	playing: boolean;
	currentIndex: number;
	loading: boolean;
	error: string | null;
	mode: PlayMode;
	volume: number;
	muted: boolean;
}

export function useAudioPlayer(tracks: LocalMusicTrack[]) {
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const tracksRef = useRef(tracks);
	const [timeStore] = useState(() => createPlaybackTimeStore());

	const [state, setState] = useState<AudioPlayerState>({
		playing: false,
		currentIndex: 0,
		loading: false,
		error: null,
		...defaultPreferences,
		muted: false,
	});
	const stateRef = useRef(state);
	// Host adapter: ignore outdated asynchronous /ncm URL resolutions after a track change.
	const requestId = useRef(0);

	const loadAndPlay = useCallback(
		async function loadTrack(index: number, skipped = 0, resumeTime = 0) {
			const el = audioRef.current;
			const currentTracks = tracksRef.current;
			if (!el || !currentTracks[index]) return;
			const request = ++requestId.current;
			el.pause();
			el.removeAttribute("src");
			el.load();
			timeStore.reset();
			setState((s) => ({
				...s,
				currentIndex: index,
				loading: true,
				error: null,
			}));
			try {
				const url = await resolveLocalAudio(currentTracks[index]);
				if (request !== requestId.current) return;
				if (url === null) {
					if (skipped + 1 === currentTracks.length) {
						setState((s) => ({
							...s,
							playing: false,
							loading: false,
							error: "歌单暂无可播放曲目",
						}));
					} else
						void loadTrack((index + 1) % currentTracks.length, skipped + 1);
					return;
				}
				el.src = url;
				el.currentTime = resumeTime;
				await el.play();
			} catch (error) {
				if (request !== requestId.current) return;
				setState((s) => ({
					...s,
					playing: false,
					loading: false,
					error:
						error instanceof Error ? error.message : "Failed to load media",
				}));
			}
		},
		[timeStore],
	);

	useLayoutEffect(() => {
		tracksRef.current = tracks;
		stateRef.current = state;
	}, [tracks, state]);

	useEffect(() => {
		const preferences = readPlayerPreferences();
		const el = new Audio();
		el.preload = "none";
		el.volume = preferences.volume;
		audioRef.current = el;
		setState((s) => ({ ...s, ...preferences }));

		const onTimeUpdate = () => timeStore.setCurrentTime(el.currentTime);
		const onDurationChange = () => timeStore.setDuration(el.duration || 0);
		const onPlaying = () =>
			setState((s) => ({ ...s, playing: true, loading: false, error: null }));
		const onPause = () => setState((s) => ({ ...s, playing: false }));
		const onWaiting = () => setState((s) => ({ ...s, loading: true }));
		const onError = () => {
			const expiresAt = el.src
				? Number(new URL(el.src).searchParams.get("exp")) * 1000
				: 0;
			const expired = expiresAt > 0 && expiresAt <= Date.now();
			if (expired && stateRef.current.playing) {
				loadAndPlay(
					stateRef.current.currentIndex,
					0,
					el.currentTime,
				);
			} else
				setState((s) => ({
					...s,
					playing: false,
					loading: false,
					error: "音频加载失败",
				}));
		};
		const onEnded = () => {
			const currentTracks = tracksRef.current;
			const prev = stateRef.current;
			if (currentTracks.length === 0) {
				setState((s) => ({ ...s, playing: false }));
				return;
			}
			let nextIndex: number;
			if (prev.mode === "loop") {
				nextIndex = prev.currentIndex;
			} else if (prev.mode === "random") {
				nextIndex =
					currentTracks.length > 1
						? Math.floor(Math.random() * currentTracks.length)
						: 0;
			} else {
				nextIndex =
					prev.currentIndex + 1 >= currentTracks.length
						? 0
						: prev.currentIndex + 1;
			}
			loadAndPlay(nextIndex);
		};

		el.addEventListener("timeupdate", onTimeUpdate);
		el.addEventListener("durationchange", onDurationChange);
		el.addEventListener("playing", onPlaying);
		el.addEventListener("pause", onPause);
		el.addEventListener("waiting", onWaiting);
		el.addEventListener("error", onError);
		el.addEventListener("ended", onEnded);

		return () => {
			el.removeEventListener("timeupdate", onTimeUpdate);
			el.removeEventListener("durationchange", onDurationChange);
			el.removeEventListener("playing", onPlaying);
			el.removeEventListener("pause", onPause);
			el.removeEventListener("waiting", onWaiting);
			el.removeEventListener("error", onError);
			el.removeEventListener("ended", onEnded);
			requestId.current++;
			el.pause();
			el.removeAttribute("src");
			el.load();
			audioRef.current = null;
		};
	}, [loadAndPlay, timeStore]);

	const play = useCallback(
		(index?: number) => {
			const el = audioRef.current;
			if (!el || tracksRef.current.length === 0) return;
			const targetIndex = index ?? state.currentIndex;
			const expiresAt = el.src
				? Number(new URL(el.src).searchParams.get("exp")) * 1000
				: 0;
			const expired = expiresAt > 0 && expiresAt <= Date.now();
			if (index != null || !el.src || expired) {
				loadAndPlay(targetIndex, 0, index == null ? el.currentTime : 0);
			} else {
				el.play().catch((error: Error) =>
					setState((s) => ({
						...s,
						playing: false,
						loading: false,
						error: error.message,
					})),
				);
			}
		},
		[state.currentIndex, loadAndPlay],
	);

	const pause = useCallback(() => {
		requestId.current++;
		audioRef.current?.pause();
		setState((s) => ({ ...s, loading: false }));
	}, []);

	const togglePlay = useCallback(() => {
		if (state.playing || state.loading) pause();
		else play();
	}, [state.playing, state.loading, pause, play]);

	const nextTrack = useCallback(() => {
		const currentTracks = tracksRef.current;
		if (currentTracks.length === 0) return;
		let next: number;
		if (state.mode === "random") {
			next =
				currentTracks.length > 1
					? Math.floor(Math.random() * currentTracks.length)
					: 0;
		} else {
			next = (state.currentIndex + 1) % currentTracks.length;
		}
		loadAndPlay(next);
	}, [state.mode, state.currentIndex, loadAndPlay]);

	const prevTrack = useCallback(() => {
		const currentTracks = tracksRef.current;
		if (currentTracks.length === 0) return;
		let prev: number;
		if (state.mode === "random") {
			prev =
				currentTracks.length > 1
					? Math.floor(Math.random() * currentTracks.length)
					: 0;
		} else {
			prev =
				state.currentIndex - 1 < 0
					? currentTracks.length - 1
					: state.currentIndex - 1;
		}
		loadAndPlay(prev);
	}, [state.mode, state.currentIndex, loadAndPlay]);

	const seek = useCallback(
		(time: number) => {
			const el = audioRef.current;
			if (el) {
				el.currentTime = time;
				timeStore.setCurrentTime(time);
			}
		},
		[timeStore],
	);

	const setVolume = useCallback((vol: number) => {
		const clamped = Math.max(0, Math.min(1, vol));
		const el = audioRef.current;
		if (el) el.volume = clamped;
		setStoredVolume(clamped);
		setState((s) => ({ ...s, volume: clamped, muted: clamped === 0 }));
	}, []);

	const toggleMute = useCallback(() => {
		const el = audioRef.current;
		if (!el) return;
		const newMuted = !state.muted;
		el.muted = newMuted;
		setState((s) => ({ ...s, muted: newMuted }));
	}, [state.muted]);

	const setMode = useCallback((mode: PlayMode) => {
		setStoredMode(mode);
		setState((s) => ({ ...s, mode }));
	}, []);

	return {
		state,
		timeStore,
		play,
		pause,
		togglePlay,
		nextTrack,
		prevTrack,
		seek,
		setVolume,
		toggleMute,
		setMode,
	};
}
