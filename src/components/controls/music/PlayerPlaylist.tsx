// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to Folumio.
/**
 * PlayerPlaylist — title and song list with play icon, time display,
 * progress background on current track, and click-to-seek.
 *
 * Progress bar and time display are updated outside React's render cycle
 * to avoid re-renders from high-frequency timeupdate events.
 */

import {
	usePlaybackFormattedTime,
	usePlaybackProgress,
} from "./usePlaybackTime";
import { Icon } from "@iconify/react";
import type { MetingSong } from "@/utils/meting";
import type { PlaybackTimeStore } from "./playback-time-store";
import { cn } from "@/utils/class-names";
import { memo, useRef } from "react";

interface PlayerPlaylistProps {
	tracks: MetingSong[];
	title: string;
	currentIndex: number;
	timeStore: PlaybackTimeStore;
	onTrackSelect: (index: number) => void;
	onSeek: (time: number) => void;
}

/** Isolated time display — re-renders at most 1/s via useSyncExternalStore. */
function TrackTimeDisplay({ timeStore }: { timeStore: PlaybackTimeStore }) {
	return <>{usePlaybackFormattedTime(timeStore)}</>;
}

export const PlayerPlaylist = memo(function PlayerPlaylist({
	tracks,
	title,
	currentIndex,
	timeStore,
	onTrackSelect,
	onSeek,
}: PlayerPlaylistProps) {
	const progressBgRef = useRef<HTMLDivElement>(null);
	usePlaybackProgress(timeStore, progressBgRef);

	const handleClick = (
		e: React.MouseEvent<HTMLButtonElement>,
		index: number,
	) => {
		if (index === currentIndex) {
			// Click on current track → seek by position percentage
			const rect = e.currentTarget.getBoundingClientRect();
			const ratio = Math.max(
				0,
				Math.min(1, (e.clientX - rect.left) / rect.width),
			);
			onSeek(ratio * timeStore.getDuration());
		} else {
			onTrackSelect(index);
		}
	};

	return (
		<div className="audio-player-playlist">
			{title && (
				<div className="audio-player-tabs" role="tablist">
					<button
						type="button"
						role="tab"
						aria-selected="true"
						className="audio-player-tab active"
					>
						{title}
					</button>
				</div>
			)}

			{/* Song list */}
			<div className="audio-player-song-list">
				{tracks.map((track, index) => {
					const isCurrent = index === currentIndex;

					return (
						<button
							key={track.url}
							type="button"
							className={cn("audio-player-song-item", isCurrent && "current")}
							onClick={(e) => handleClick(e, index)}
						>
							{/* Progress background for current track */}
							{isCurrent && (
								<div
									ref={progressBgRef}
									className="audio-player-song-progress-bg"
									style={{ width: "0%" }}
								/>
							)}
							<span className="audio-player-song-index">
								{isCurrent ? <Icon icon="ri:play-fill" /> : index + 1}
							</span>
							<span className="audio-player-song-title">{track.name}</span>
							<span className="audio-player-song-artist">
								{isCurrent ? (
									<TrackTimeDisplay timeStore={timeStore} />
								) : (
									track.artist
								)}
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
});
