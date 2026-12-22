import type { FooterConfig } from "../types/config";

export const footerConfig: FooterConfig = {
	// 探索
	explore: {
		title: "探索",
		links: [
			{
				name: "RSS 订阅",
				url: "/rss.xml",
				icon: "lucide:rss",
				noSwup: true,
				showInNavbar: true,
			},
			{
				name: "站点地图",
				url: "/sitemap.xml",
				icon: "lucide:map",
				noSwup: true,
				showInNavbar: true,
			},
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
	// 社交
	social: {
		title: "社交",
		links: [
			{ name: "Email", url: "mailto:louaqo@gmail.com", icon: "ri:mail-line" },
			{ name: "GitHub", url: "https://github.com/Louaq", icon: "ri:github-fill" },
		],
	},
	// 信息
	information: {
		title: "信息",
		poweredBy: [
			{ name: "Astro", url: "https://astro.build" },
			{ name: "Folumio", url: "https://github.com/Louaq/Folumio" },
		],
		// 页脚访客计数（Vercount）
		visitorCount: {
			enable: true,
			apiUrl: "https://events.vercount.one/api/v2/log",
			showSitePv: true, // 全站访问量
			showSiteUv: true, // 全站访客数
		},
		copyright: { name: "Louaq", url: "/about/" },
	},
};
