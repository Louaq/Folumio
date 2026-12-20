// Video.js 10 仅在 video: true 的文章动态加载；hls.js 只在有 .m3u8 时加载。
export async function initVideoEmbeds(post: HTMLElement) {
	// 同步插入媒体元素并摘掉标记再 await，避免首屏直调与 astro:page-load 重复初始化
	const players = Array.from(post.querySelectorAll<HTMLElement>("video-player[data-video-src]"));
	if (players.length === 0) return;
	// player 必须先于 skin 注册，否则 skin 拿不到 feature，控制条偶发不显示
	const playerReady = Promise.all([
		import("@videojs/html/i18n"),
		import("@videojs/html/i18n/locales/zh-CN/register"),
	]).then(() => import("@videojs/html/video/player"));
	const skinReady = playerReady.then(() => import("@videojs/html/video/skin"));
	let hasHls = false;
	for (const player of players) {
		const { videoSrc, videoTitle } = player.dataset;
		player.removeAttribute("data-video-src");
		const isHls = new URL(videoSrc!, location.href).pathname.endsWith(".m3u8");
		hasHls ||= isHls;
		const media = document.createElement(isHls ? "hlsjs-video" : "video");
		media.setAttribute("muted", "");
		if (media instanceof HTMLVideoElement) media.muted = true;
		media.setAttribute("src", videoSrc!);
		media.setAttribute("playsinline", "");
		if (videoTitle) media.setAttribute("title", videoTitle);
		// 原生 video 的元数据可能早于 skin 模块到达，等控制条渲染后再一起淡入
		media.addEventListener("loadedmetadata", () => skinReady.then(() => player.removeAttribute("data-loading")), {
			once: true,
		});
		player.querySelector("video-skin")!.append(media);
	}
	await Promise.all([skinReady, hasHls && playerReady.then(() => import("@videojs/html/media/hlsjs-video"))]);
}
