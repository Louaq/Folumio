import { animeItems } from "./animeConfig";
import type { WatchlistConfig, WatchlistItem } from "./types";

export type { WatchlistConfig, WatchlistItem } from "./types";

export const watchlistConfig: WatchlistConfig = {
	cover: "https://ss1.tupinayun.cn/autoupload/pzwl0/20261212/dsAA/0X0/%25E3%2580%2590%25E5%2593%25B2%25E9%25A3%258E%25E5%25A3%2581%25E7%25BA%25B8%25E3%2580%2591%25E5%25B4%25A9%25E5%259D%258F%25EF%25BC%259A%25E6%2598%259F%25E7%25A9%25B9%25E9%2593%2581%25E9%2581%2593-%25E7%25B4%25AB%25E8%2589%25B2%25E8%258A%25B1%25E6%25B5%25B7.jpg.webp",
	items: animeItems,
	display: {
		itemsPerPage: 16,
		sortBy: "date",
		sortOrder: "desc",
		showRating: true,
	},
};

export function getEnabledWatchlistItems(): WatchlistItem[] {
	return watchlistConfig.items.filter((item) => item.enabled);
}
