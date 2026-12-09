// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to Folumio.
/**
 * Shared media controls for audio and video players.
 *
 * Renders playback mode, prev/play/next, volume, and progress bar.
 * Accepts optional extra buttons (e.g. fullscreen) and conditional track buttons.
 *
 * Progress bar width is updated imperatively via ref (zero re-renders from timeupdate).
 */

import { usePlaybackProgress } from "./usePlaybackTime";
import I18nKey from "@/i18n/i18nKey";
import { i18n } from "@/i18n/translation";
import { Icon } from "@iconify/react";
import type { PlaybackTimeStore } from "./playback-time-store";
import { cn } from "@/utils/class-names";
import { memo, useRef } from "react";
import type { PlayMode } from "./player-state";

export interface MediaControlsProps {
	playing: boolean;
	loading: boolean;
	playbackDisabled?: boolean;
	mode: PlayMode;
	volume: number;
	muted: boolean;
	timeStore: PlaybackTimeStore;
	onTogglePlay: () => void;
	onPrev: () => void;
	onNext: () => void;
	onSeek: (time: number) => void;
	onSetMode: (mode: PlayMode) => void;
	onSetVolume: (volume: number) => void;
	onToggleMute: () => void;
	showModeButton?: boolean;
	showTrackButtons?: boolean;
	extraButtons?: React.ReactNode;
}

const MODE_ICONS: Record<PlayMode, string> = {
	order: "ri:order-play-line",
	random: "ri:shuffle-line",
	loop: "ri:repeat-one-line",
};

const MODE_LABEL_KEYS: Record<PlayMode, I18nKey> = {
	order: I18nKey.musicPlayModeOrder,
	random: I18nKey.musicPlayModeRandom,
	loop: I18nKey.musicPlayModeLoop,
};

const MODE_CYCLE: PlayMode[] = ["order", "random", "loop"];

function getVolumeIcon(volume: number, muted: boolean): string {
	if (muted || volume === 0) return "ri:volume-mute-line";
	if (volume < 0.5) return "ri:volume-down-line";
	return "ri:volume-up-line";
}

export const MediaControls = memo(function MediaControls({
	playing,
	loading,
	playbackDisabled = false,
	mode,
	volume,
	muted,
	timeStore,
	onTogglePlay,
	onPrev,
	onNext,
	onSeek,
	onSetMode,
	onSetVolume,
	onToggleMute,
	showModeButton = true,
	showTrackButtons = true,
	extraButtons,
}: MediaControlsProps) {
	const volumeLabel = i18n(I18nKey.musicVolume).replace("{percent}", String(Math.round(volume * 100)));
	const progressBarRef = useRef<HTMLDivElement>(null);
	const sliderRef = useRef<HTMLDivElement>(null);
	usePlaybackProgress(timeStore, progressBarRef, sliderRef);

	const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const ratio = Math.max(
			0,
			Math.min(1, (e.clientX - rect.left) / rect.width),
		);
		onSeek(ratio * timeStore.getDuration());
	};

	const handleProgressKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		const ct = timeStore.getCurrentTime();
		const dur = timeStore.getDuration();
		if (e.key === "ArrowRight") onSeek(Math.min(dur, ct + 5));
		else if (e.key === "ArrowLeft") onSeek(Math.max(0, ct - 5));
	};

	const cycleMode = () => {
		const idx = MODE_CYCLE.indexOf(mode);
		onSetMode(MODE_CYCLE[(idx + 1) % MODE_CYCLE.length]);
	};

	const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		onSetVolume(Number.parseFloat(e.target.value));
	};

	return (
		<div className="audio-player-controls">
			<div className="audio-player-buttons">
				{showModeButton && (
					<button
						type="button"
						className="audio-player-btn"
						onClick={cycleMode}
						title={i18n(MODE_LABEL_KEYS[mode])}
						aria-label={i18n(MODE_LABEL_KEYS[mode])}
					>
						<Icon icon={MODE_ICONS[mode]} />
					</button>
				)}
				{showTrackButtons && (
					<button
						type="button"
						className="audio-player-btn"
						onClick={onPrev}
						disabled={playbackDisabled}
						title={i18n(I18nKey.musicPrevTrack)}
						aria-label={i18n(I18nKey.musicPrevTrack)}
					>
						<Icon icon="ri:skip-back-line" />
					</button>
				)}
				<button
					type="button"
					className={cn(
						"audio-player-btn audio-player-btn-play",
						loading && "loading",
					)}
					onClick={onTogglePlay}
					disabled={playbackDisabled}
					title={playing ? i18n(I18nKey.musicPause) : i18n(I18nKey.musicPlay)}
					aria-label={playing ? i18n(I18nKey.musicPause) : i18n(I18nKey.musicPlay)}
				>
					{loading ? (
						<Icon icon="ri:loader-4-line" className="animate-spin" />
					) : playing ? (
						<Icon icon="ri:pause-large-line" />
					) : (
						<Icon icon="ri:play-large-fill" />
					)}
				</button>
				{showTrackButtons && (
					<button
						type="button"
						className="audio-player-btn"
						onClick={onNext}
						disabled={playbackDisabled}
						title={i18n(I18nKey.musicNextTrack)}
						aria-label={i18n(I18nKey.musicNextTrack)}
					>
						<Icon icon="ri:skip-forward-line" />
					</button>
				)}

				{extraButtons}

				<div className="audio-player-volume-group">
					<button
						type="button"
						className="audio-player-btn"
						onClick={onToggleMute}
						title={i18n(I18nKey.musicMute)}
						aria-label={i18n(I18nKey.musicMute)}
					>
						<Icon icon={getVolumeIcon(volume, muted)} />
					</button>
					<input
						type="range"
						className="audio-player-volume"
						min={0}
						max={1}
						step={0.05}
						value={muted ? 0 : volume}
						onChange={handleVolumeChange}
						title={volumeLabel}
						aria-label={volumeLabel}
					/>
				</div>
			</div>

			<div
				ref={sliderRef}
				className="audio-player-progress"
				role="slider"
				tabIndex={playbackDisabled ? -1 : 0}
				aria-disabled={playbackDisabled || undefined}
				aria-valuemin={0}
				aria-valuemax={Math.floor(timeStore.getDuration())}
				aria-valuenow={Math.floor(timeStore.getCurrentTime())}
				aria-label={i18n(I18nKey.musicProgress)}
				onClick={playbackDisabled ? undefined : handleProgressClick}
				onKeyDown={playbackDisabled ? undefined : handleProgressKeyDown}
			>
				<div
					ref={progressBarRef}
					className="audio-player-progress-bar"
					style={{ width: "0%" }}
				/>
			</div>
		</div>
	);
});
