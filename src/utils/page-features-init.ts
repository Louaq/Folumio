/** 首载与 Swup 换页共用入口，仅导入当前页面需要的功能。 */
export async function initPageFeatures(): Promise<void> {
	const tasks: Promise<unknown>[] = [];
	const archive = document.getElementById("archive-list");
	if (archive) {
		tasks.push(import("./archive-init").then(({ initArchivePage }) => {
			if (archive.isConnected) initArchivePage(archive);
		}));
	}

	if (document.querySelector(".post-card-wrapper[data-url]")) {
		tasks.push(import("./post-list-init"));
	}

	const codeBlock = document.querySelector(".expressive-code");
	if (codeBlock) {
		tasks.push(import("./code-block-init").then(({ initCodeBlocks }) => {
			if (codeBlock.isConnected) initCodeBlocks();
		}));
	}

	if (document.querySelector(".card-github.fetch-waiting[data-github-repo]")) {
		tasks.push(import("./github-card-init").then(({ initGithubCards }) => initGithubCards()));
	}

	const post = document.getElementById("post-container");
	if (post) {
		if (post.dataset.pdf === "true") {
			for (const iframe of post.querySelectorAll<HTMLIFrameElement>("iframe.pdf-embed-viewer[data-pdf-viewer-src]")) {
				const viewerSrc = iframe.dataset.pdfViewerSrc!;
				if (iframe.getAttribute("src") !== viewerSrc) iframe.src = viewerSrc;
			}
		}
		if (post.dataset.video === "true") {
			tasks.push(import("./post/video-embed-init").then(({ initVideoEmbeds }) => {
				if (post.isConnected) return initVideoEmbeds(post);
			}));
		}
		tasks.push(import("./post/rendering").then(({ initPostRendering }) => {
			if (post.isConnected) initPostRendering(post);
		}));
		const tocNav = document.querySelector<HTMLElement>("#post-toc .toc-tree");
		const article = post.querySelector<HTMLElement>("article");
		if (tocNav && article) {
			tasks.push(import("./post/toc-init").then(({ initPostToc }) => {
				if (tocNav.isConnected && article.isConnected) initPostToc(tocNav, article);
			}));
		}
	}

	await Promise.all(tasks);
}
