import type { AnnouncementConfig } from "../types/config";

export type StatsConfig = {
	items: ("running-days" | "last-update" | "total-words")[];
};

type SidebarComponent = {
	enable: boolean;
	showPost: boolean;
	order: number;
	position: "top" | "sticky";
	class?: string;
	animationDelay?: number;
} & (
	| { type: "announcement"; config: AnnouncementConfig }
	| { type: "stats"; config: StatsConfig }
	| { type: "techInfo" | "toc" }
);

type SidebarLayoutConfig = {
	components: SidebarComponent[];
	defaultAnimation: { enable: boolean; baseDelay: number; increment: number };
};

export const rightSidebarConfig: SidebarLayoutConfig = {
	// 同组按 order 从小到大显示。showPost 控制文章页是否显示，目录仅用于文章页。
	// top 随页面滚动，sticky 在桌面端吸顶。
	components: [
		{
			type: "announcement",
			enable: true,
			showPost: false,
			order: 1,
			position: "top",
			class: "onload-animation",
			animationDelay: 0,
			config: {
				title: "重要提醒",
				content: "<p>天上白玉京，十二楼五城。仙人抚我顶，结发受长生</p>",
			},
		},
		{
			type: "stats",
			enable: true,
			showPost: false,
			order: 2,
			position: "top",
			class: "onload-animation",
			config: {
				// 按数组顺序显示运行时间、最近更新和总字数，移除对应项即可隐藏。
				items: ["running-days", "last-update", "total-words"],
			},
		},
		{
			type: "techInfo",
			enable: true,
			showPost: false,
			order: 3,
			position: "top",
			class: "onload-animation",
		},
		{
			type: "toc",
			enable: true,
			showPost: true,
			order: 4,
			position: "sticky",
			class: "onload-animation",
			animationDelay: 0,
		},
	],
	defaultAnimation: { enable: true, baseDelay: 0, increment: 50 },
};
