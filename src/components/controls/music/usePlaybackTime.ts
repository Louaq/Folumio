// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to Folumio.
/**
 * Consumer hooks for PlaybackTimeStore.
 *
 * - `usePlaybackProgress` — imperative DOM updates for progress bars (zero re-renders)
 * - `usePlaybackLrcIndex` — discrete sync for lyric line changes (~0.1-0.5 re-renders/s)
 * - `usePlaybackFormattedTime` — discrete sync for time text (max 1 re-render/s)
 */

import type { LrcLine } from "./LrcParser";
import type { PlaybackTimeStore } from "./playback-time-store";
import { type RefObject, useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Imperatively updates a progress bar element's width via ref.
 * No React re-renders — purely DOM-driven.
 */
export function usePlaybackProgress(
	timeStore: PlaybackTimeStore,
	progressBarRef: RefObject<HTMLElement | null>,
	sliderRef?: RefObject<HTMLElement | null>,
) {
	useEffect(() => {
		const sync = () => {
			const bar = progressBarRef.current;
			if (bar) {
				bar.style.width = `${timeStore.getProgress()}%`;
			}
			const slider = sliderRef?.current;
			if (slider) {
				slider.setAttribute(
					"aria-valuenow",
					String(Math.floor(timeStore.getCurrentTime())),
				);
				slider.setAttribute(
					"aria-valuemax",
					String(Math.floor(timeStore.getDuration())),
				);
			}
		};
		sync();
		return timeStore.subscribe(sync);
	}, [timeStore, progressBarRef, sliderRef]);
}

/** Binary search for the current lyric line index. */
function findCurrentLrcIndex(lines: LrcLine[], time: number): number {
	let lo = 0;
	let hi = lines.length - 1;
	let result = -1;
	while (lo <= hi) {
		const mid = (lo + hi) >>> 1;
		if (lines[mid].time <= time) {
			result = mid;
			lo = mid + 1;
		} else {
			hi = mid - 1;
		}
	}
	return result;
}

/**
 * Returns the current lyric line index via useSyncExternalStore.
 * Only triggers re-render when the index actually changes.
 */
export function usePlaybackLrcIndex(
	timeStore: PlaybackTimeStore,
	lrcLines: LrcLine[],
): number {
	return useSyncExternalStore(
		timeStore.subscribe,
		() => findCurrentLrcIndex(lrcLines, timeStore.getCurrentTime()),
		() => -1,
	);
}

function formatTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
	const m = Math.floor(seconds / 60);
	const s = Math.floor(seconds % 60);
	return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

/**
 * Returns a formatted time string "01:23 / 04:56" via useSyncExternalStore.
 * Only triggers re-render when the displayed second changes (max 1/s).
 */
export function usePlaybackFormattedTime(timeStore: PlaybackTimeStore): string {
	const cachedRef = useRef("00:00 / 00:00");
	const prevSecsRef = useRef(-1);
	const prevDurSecsRef = useRef(-1);

	return useSyncExternalStore(
		timeStore.subscribe,
		() => {
			const curSecs = Math.floor(timeStore.getCurrentTime());
			const durSecs = Math.floor(timeStore.getDuration());
			if (
				curSecs !== prevSecsRef.current ||
				durSecs !== prevDurSecsRef.current
			) {
				prevSecsRef.current = curSecs;
				prevDurSecsRef.current = durSecs;
				cachedRef.current = `${formatTime(timeStore.getCurrentTime())} / ${formatTime(timeStore.getDuration())}`;
			}
			return cachedRef.current;
		},
		() => "00:00 / 00:00",
	);
}
