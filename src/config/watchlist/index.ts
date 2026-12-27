import { animeItems } from "./animeConfig";
import type { WatchlistConfig, WatchlistItem } from "./types";

export type { WatchlistConfig, WatchlistItem } from "./types";

export const watchlistConfig: WatchlistConfig = {
	cover: "/assets/covers/8.webp",
	items: animeItems,
	display: {
		sortBy: "date",
		sortOrder: "desc",
		showRating: true,
	},
};

export function getEnabledWatchlistItems(): WatchlistItem[] {
	return watchlistConfig.items.filter((item) => item.enabled);
}
