import type { ProfileConfig } from "../types/config";

export const profileConfig: ProfileConfig = {
	avatar: "/assets/images/avatar.webp",
	name: "Louaq",
	bio: "晚来天欲雪,能饮一杯无",
	quickLinks: [
		{ 
			name: "GitHub", 
			icon: "ri:github-fill", 
			url: "https://github.com/Louaq", 
			external: true 
		},
		{ 
			name: "Email", 
			icon: "ri:mail-line", 
			url: "mailto:louaqo@gmail.com", 
			noSwup: true 
		},
		{ 
			name: "RSS 订阅", 
			icon: "lucide:rss", 
			url: "/rss.xml", 
			noSwup: true 
		},
		{ 
			name: "站点地图", 
			icon: "lucide:map", 
			url: "/sitemap.xml", 
			noSwup: true 
		},
	],
};
