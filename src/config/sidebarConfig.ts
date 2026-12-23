import type { SidebarLayoutConfig } from "../types/config";

export const sidebarLayoutConfig: SidebarLayoutConfig = {
	// 组件位置position：top=顶部，sticky=粘性定位(会跟随页面滚动)
	components: [
		{
			// 组件类型：公告组件
			type: "announcement",
			// 是否启用该组件
			enable: true,
			showPost: false,
			// 组件显示顺序
			order: 1,
			// 组件位置
			position: "top",
			// CSS 类名
			class: "onload-animation",
			// 动画延迟时间
			animationDelay: 0,
		},
		{

			type: "stats",
			enable: true,
			showPost: false,
			order: 2,
			position: "top",
		},
		{
			type: "techInfo",
			enable: true,
			showPost: false,
			order: 3,
			position: "top",
		},
		// {
		// 	// 组件类型：分类组件
		// 	type: "categories",
		// 	// 是否启用该组件
		// 	enable: true,
		// 	showPost: false,
		// 	// 组件显示顺序
		// 	order: 4,
		// 	// 组件位置
		// 	position: "top",
		// 	// CSS 类名
		// 	class: "onload-animation",
		// 	// 动画延迟时间
		// 	animationDelay: 0,
		// 	// 响应式配置
		// 	responsive: {
		// 		// 折叠阈值：当分类数量超过5个时自动折叠
		// 		collapseThreshold: 20,
		// 	},
		// },
		{
			// 组件类型：文章目录组件（仅在文章详情页显示）
			type: "toc",
			enable: true,
			showPost: true,
			order: 4,
			position: "sticky",
			class: "onload-animation",
			animationDelay: 0,
		},
	],

	// 默认动画配置
	defaultAnimation: {
		// 是否启用默认动画
		enable: true,
		// 基础延迟时间（毫秒）
		baseDelay: 0,
		// 递增延迟时间（毫秒），每个组件依次增加的延迟
		increment: 50,
	},

	// 响应式布局配置
	responsive: {
		// 移动端布局模式
		// hidden:不显示侧边栏   drawer:抽屉模式(移动端不显示)   sidebar:显示侧边栏
		layout: {
			mobile: "drawer",
		},
	},
};
