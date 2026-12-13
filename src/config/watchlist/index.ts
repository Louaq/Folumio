import { animeItems } from "./animeConfig";
import type { WatchlistConfig } from "./types";

export type { WatchlistConfig, WatchlistItem } from "./types";

export const watchlistConfig: WatchlistConfig = {
	items: animeItems,
	display: {
		itemsPerPage: 16,
		sortBy: "date",
		sortOrder: "desc",
		showRating: true,
		showProgress: true,
	},
};
