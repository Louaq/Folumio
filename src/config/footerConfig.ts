import type { FooterConfig } from "../types/config";
import { getEnabledFriendGroups } from "./friendsConfig";

const DEFAULT_VISITOR_API_URL = "https://events.vercount.one/api/v2/log";

export const footerConfig: FooterConfig = {
	// 探索
	explore: {
		title: "探索",
		links: [
			{
				name: "虫洞",
				url: "https://www.foreverblog.cn/go.html",
				icon: "ph:planet-duotone",
				external: true,
			},
			{
				name: "开往",
				url: "https://www.travellings.cn/go.html",
				icon: "ri:subway-line",
				external: true,
			},
		],
	},
	// 随机友链
	friends: {
		title: "友链",
		count: 2,
		links: getEnabledFriendGroups().flatMap((group) => group.friends),
	},
	// 信息
	information: {
		title: "信息",
		copyright: { name: "Louaq", url: "/about/" },
		poweredBy: [
			{ name: "Astro", url: "https://astro.build" },
			{ name: "Folumio", url: "https://github.com/Louaq/Folumio" },
		],
		// 页脚访客计数（Vercount）
		visitorCount: {
			enable: true,
			apiUrl: DEFAULT_VISITOR_API_URL,
			showSitePv: true, // 全站访问量
			showSiteUv: true, // 全站访客数
		},
	},
};

export const visitorApiUrl = footerConfig.information.visitorCount?.apiUrl || DEFAULT_VISITOR_API_URL;
