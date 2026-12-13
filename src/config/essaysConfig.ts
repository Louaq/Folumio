type Essay = {
	date: string; // YYYY-MM-DD
	content: string; // 纯文本，支持换行
	images?: string[]; // 图片地址列表，可用 /assets/... 本地路径或 https:// 外链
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
			date: "2026-12-13",
			content: "wallpapers",
			images: [
				"https://ss1.tupinayun.cn/autoupload/pzwl0/20261213/Jnci/2688X4736/%E3%80%90%E5%93%B2%E9%A3%8E%E5%A3%81%E7%BA%B8%E3%80%91%E4%BA%8C%E6%AC%A1%E5%85%83-%E5%8A%A8%E6%BC%AB%E5%B0%91%E5%A5%B32.jpg?imageMogr2/thumbnail/300x",
				"https://ss1.tupinayun.cn/autoupload/pzwl0/20261213/gXWJ/2160X4676/%E3%80%90%E5%93%B2%E9%A3%8E%E5%A3%81%E7%BA%B8%E3%80%91%E4%BA%8C%E6%AC%A1%E5%85%83-%E5%8A%A8%E6%BC%AB%E4%BA%BA%E7%89%A9.jpg?imageMogr2/thumbnail/300x",
			],
		},
		{
			date: "2026-12-12",
			content: "test",
			images: ["https://ss1.tupinayun.cn/autoupload/pzwl0/20261212/1khs/0X0/%25E3%2580%2590%25E5%2593%25B2%25E9%25A3%258E%25E5%25A3%2581%25E7%25BA%25B8%25E3%2580%2591%25E4%25B8%25AA%25E6%2580%25A7%25E6%25B6%2582%25E9%25B8%25A6-%25E4%25BA%258C%25E6%25AC%25A1%25E5%2585%2583%25E8%25A7%2592%25E8%2589%25B2.jpg.webp"],
		},
		{
			date: "2026-11-10",
			content: "在这里写下一段随笔。\n也可以换行继续记录",
			images: ["https://ss1.tupinayun.cn/autoupload/pzwl0/20261119/6Vpt/1920X1080/034ZMknGevJT4oWECLatyW.png"],
		},
	],
};
