export type EssayLink = {
	title: string;
	url: string;
};

export type Essay = {
	date: string; // YYYY-MM-DD 或 YYYY-MM-DD HH:mm
	content: string; // 纯文本，支持换行
	images?: string[]; // 图片地址列表，可用 /assets/... 本地路径或 https:// 外链
	tags?: string[]; // 标签，如 ["日常", "摄影"]
	location?: string; // 地点，如 "上海"
	link?: EssayLink; // 附带链接卡片
	pinned?: boolean; // 是否置顶
};

export const essaysConfig: {
	title: string;
	description: string;
	items: Essay[];
} = {
	title: "随笔",
	description: "记录日常的片刻与想法。",
	items: [
		{
			date: "2026-12-29",
			content: "一条带扩展字段的随笔",
			location: "上海",
			tags: ["日常"],
			link: { title: "参考文章", url: "https://example.com" },
		},
		{
			date: "2026-12-29",
			content: "一条未置顶的的随笔",
			location: "上海",
			tags: ["日常"],
			link: { title: "跳转", url: "https://louaq.io" },
		},
		{
			date: "2026-12-29",
			content: "放假！！！",
			location: "上海",
	        tags: ["日常"],
			pinned: true,
			images: ["https://ss1.tupinayun.cn/autoupload/pzwl0/20261212/aTNx/0X0/34ba.png.webp"]
		},
		{
			date: "2026-12-12",
			content: "test",
			tags: ["测试"],
			images: ["https://ss1.tupinayun.cn/autoupload/pzwl0/20261212/1khs/0X0/%25E3%2580%2590%25E5%2593%25B2%25E9%25A3%258E%25E5%25A3%2581%25E7%25BA%25B8%25E3%2580%2591%25E4%25B8%25AA%25E6%2580%25A7%25E6%25B6%2582%25E9%25B8%25A6-%25E4%25BA%258C%25E6%25AC%25A1%25E5%2585%2583%25E8%25A7%2592%25E8%2589%25B2.jpg.webp"],
		},
		{
			date: "2026-11-10",
			content: "在这里写下一段随笔。\n也可以换行继续记录",
			tags: ["提示"],
			images: ["https://ss1.tupinayun.cn/autoupload/pzwl0/20261119/6Vpt/1920X1080/034ZMknGevJT4oWECLatyW.png"],
		},
	],
};
