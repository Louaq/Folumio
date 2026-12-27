import {
	LinkPreset,
	type NavBarConfig,
	type NavBarLink,
	type ProfileConfig,
	type QuickLink,
} from "../types/config";
import { siteConfig } from "./siteConfig";

export const profileConfig: ProfileConfig = {
	avatar: "/assets/images/avatar.webp",
	name: "Louaq",
	bio: "晚来天欲雪,能饮一杯无",
};

const getDynamicNavBarConfig = (): NavBarConfig => {
	const links: (NavBarLink | LinkPreset)[] = [
		LinkPreset.Home,
	];

	if (siteConfig.pages.essays) {
		links.push(LinkPreset.Essays);
	}
	
	if (siteConfig.pages.watchlist) {
		links.push(LinkPreset.Watchlist);
	}
	
	if (siteConfig.pages.friends) {
		links.push(LinkPreset.Friends);
	}

	links.push(LinkPreset.About);
	links.push({
		name: "状态",
		url: "https://status.louaq.io/",
		external: true,
		icon: "tabler:satellite",
	});

	return { links } as NavBarConfig;
};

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

export const navBarConfig: NavBarConfig = getDynamicNavBarConfig();
