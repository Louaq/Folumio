import type { ProfileConfig } from "../types/config";

export const profileConfig: ProfileConfig = {
	avatar: "/assets/images/avatar.webp",
	name: "Louaq",
	bio: "晚来天欲雪,能饮一杯无",
	links: [
		{
			name: "Email",
			icon: "ri:mail-line",
			color: "#55acd5",
			url: "mailto:louaqo@gmail.com",
		},
		{
			name: "GitHub",
			icon: "ri:github-fill",
			color: "#191717",
			url: "https://github.com/Louaq",
		},
		// {
		// 	name: "CSDN",
		// 	icon: "/assets/images/CSDN.24mmyqv-nyyoc.svg",
		// 	color: "#ce000d",
		// 	url: "#",
		// },
		// {
		// 	name: "Gitee",
		// 	icon: "/assets/images/Gitee.0jouzwjw2-b4e.svg",
		// 	color: "#c71d23",
		// 	url: "#",
		// },
		{
			name: "RSS",
			icon: "ri:rss-line",
			color: "#ff6600",
			url: "/rss.xml",
		},
	],
};
