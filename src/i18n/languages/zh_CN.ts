import Key from "../i18nKey";
import type { Translation } from "../translation";

export const zh_CN: Translation = {
	[Key.home]: "主页",
	[Key.about]: "关于",
	[Key.archive]: "归档",
	[Key.articles]: "文章",
	[Key.search]: "搜索",
	[Key.searchKbdSelect]: "选择",
	[Key.searchKbdSwitch]: "切换",
	[Key.searchNoResults]: "找不到相关结果。",
	[Key.searchLoading]: "正在搜索...",

	[Key.tags]: "标签",
	[Key.categories]: "分类",
	[Key.siteCategories]: "本站分类",
	[Key.tableOfContents]: "目录",
	[Key.tocEmpty]: "当前页面没有目录",

	// 公告栏
	[Key.announcement]: "公告",
	[Key.announcementClose]: "关闭",

	[Key.commentSection]: "评论区",
	[Key.commentSubtitle]: "分享你的想法，与大家交流讨论",
	[Key.friends]: "友链",
	[Key.essays]: "随笔",
	[Key.friendsDescription]: "这里是我的朋友们，欢迎互相访问交流",
	[Key.uncategorized]: "未分类",
	[Key.noTags]: "无标签",

	[Key.wordCount]: "字",
	[Key.wordsCount]: "字",
	[Key.postCount]: "篇文章",
	[Key.postsCount]: "篇文章",

	[Key.more]: "更多",
	[Key.collapse]: "收起",

	[Key.author]: "作者",
	[Key.publishedAt]: "发布于",
	[Key.license]: "许可协议",
	[Key.postShare]: "分享",
	[Key.postQrCode]: "二维码",
	[Key.postScanToVisit]: "扫码访问",
	[Key.postLinkCopied]: "链接已复制",
	[Key.postLinkCopyFailed]: "复制失败，请重试",
	[Key.watchlist]: "观影",
	[Key.watchlistTitle]: "观影清单",
	[Key.watchlistSubtitle]: "记录最近观看的动漫与影视作品",
	[Key.watchlistEmpty]: "暂无观影记录",
	[Key.watchlistEmptyReason]: "还没有添加任何观影记录，快去配置文件中添加吧",
	[Key.watchlistCategoryAnime]: "动漫",
	[Key.watchlistCategoryMovie]: "电影",
	[Key.watchlistCategoryTV]: "电视剧",
	[Key.watchlistCategoryDocumentary]: "纪录片",
	[Key.watchlistCategoryOther]: "其他",

	// 分页
	[Key.paginationPrev]: "上一页",
	[Key.paginationNext]: "下一页",
	[Key.paginationPage]: "第",
	[Key.paginationJumpTo]: "跳转到",
	[Key.paginationJumpPageUnit]: "页",
	[Key.paginationGo]: "前往",
	[Key.paginationJumpInvalid]: "请输入数字页码",

	// 404页面
	[Key.notFound]: "404",
	[Key.notFoundTitle]: "页面未找到",
	[Key.notFoundDescription]: "抱歉，您访问的页面不存在或已被移动。",
	[Key.backToHome]: "返回首页",

	[Key.rss]: "RSS 订阅",
	[Key.rssCopyLink]: "复制链接",

	//最后编辑时间卡片
	[Key.lastModifiedPrefix]: "最后更新于 ",
	[Key.lastModifiedOutdated]: "部分内容可能已过时",
	[Key.lastModifiedDaysAgo]: "距今已过 {days} 天",
	[Key.lastModifiedNoticeTitle]: "温馨提示",
	[Key.lastModifiedNoticeJoiner]: "。",

	// 访问量统计
	[Key.pageViews]: "浏览量",

	// 置顶
	[Key.pinned]: "置顶",

	// 壁纸模式

	// 横幅设置

	// 站点统计
	[Key.siteStats]: "站点统计",
	[Key.siteStatsPostCount]: "文章",
	[Key.siteStatsCategoryCount]: "分类",
	[Key.siteStatsTagCount]: "标签",
	[Key.siteStatsTotalWords]: "总字数",
	[Key.siteStatsRunningDays]: "运行时长",
	[Key.siteStatsLastUpdate]: "最后活动",
	[Key.siteStatsDaysAgo]: "{days} 天前",
	[Key.siteStatsDays]: "{days} 天",
	[Key.today]: "今天",

	// 站点运行时间
	[Key.siteRuntime]: "运行时间",
	[Key.siteRuntimeUnitDay]: "天",
	[Key.siteRuntimeUnitYear]: "年",
	[Key.siteRuntimeUnitMonth]: "月",
	[Key.eyeClock]: "眼睛时钟",

	[Key.music]: "音乐",
	// Player messages adapted from astro-koharu (AGPL-3.0).
	[Key.musicPlay]: "播放",
	[Key.musicPause]: "暂停",
	[Key.musicMute]: "静音",
	[Key.musicUnmute]: "取消静音",
	[Key.musicFullscreen]: "全屏",
	[Key.musicExitFullscreen]: "退出全屏",
	[Key.musicPictureInPicture]: "画中画",
	[Key.musicPlaybackSpeed]: "播放速度",
	[Key.musicDownload]: "下载",
	[Key.musicPrevTrack]: "上一曲",
	[Key.musicNextTrack]: "下一曲",
	[Key.musicVolume]: "音量 {percent}%",
	[Key.musicProgress]: "播放进度",
	[Key.musicPlayModeOrder]: "顺序播放",
	[Key.musicPlayModeRandom]: "随机播放",
	[Key.musicPlayModeLoop]: "单曲循环",
	[Key.musicLoading]: "加载播放列表…",
	[Key.musicLoadError]: "加载失败: {error}",
	[Key.musicRetry]: "重试",
	[Key.musicEmpty]: "暂无曲目",
	[Key.musicListTab]: "列表 {index}",
	[Key.musicClosePanel]: "关闭面板",

	// 页脚访客计数
	[Key.visitorSitePv]: "总访问量",
	[Key.visitorSiteUv]: "总访客数",

	// 代码块折叠配置
	[Key.codeCollapsibleExpanded]: "代码块已展开",
	[Key.codeCollapsibleCollapsed]: "代码块已折叠",
};
