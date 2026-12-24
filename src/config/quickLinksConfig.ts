import type { QuickLink } from "../types/config";

export const quickLinksConfig: QuickLink[] = [
	{
		name: "GitHub",
		icon: "ri:github-fill",
		url: "https://github.com/Louaq",
		external: true,
	},
	{
		name: "Email",
		icon: "ri:mail-line",
		url: "mailto:louaqo@gmail.com",
		noSwup: true,
	},
	{
		name: "RSS 订阅",
		icon: "lucide:rss",
		url: "/rss.xml",
		noSwup: true,
	},
	{
		name: "站点地图",
		icon: "lucide:map",
		url: "/sitemap.xml",
		noSwup: true,
	},
];
