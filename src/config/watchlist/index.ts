import { animeItems } from "./animeConfig";
import type { WatchlistConfig, WatchlistItem } from "./types";

export type { WatchlistConfig, WatchlistItem } from "./types";

export const watchlistConfig: WatchlistConfig = {
	items: animeItems,
	display: {
		itemsPerPage: 15,
		sortBy: "date",
		sortOrder: "desc",
		showRating: true,
		showProgress: true,
	},
};

export function getEnabledWatchlistItems(): WatchlistItem[] {
	return watchlistConfig.items.filter((item) => item.enabled);
}
