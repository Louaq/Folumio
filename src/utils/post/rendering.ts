const LOADING_CLASS = "markdown-img--loading";

function track(img: HTMLImageElement): void {
	// 已经处理过或已经加载完的，直接跳过
	if (img.dataset.mdImgTracked === "1") return;
	img.dataset.mdImgTracked = "1";

	if (img.complete && img.naturalWidth > 0) return;

	img.classList.add(LOADING_CLASS);

	const clear = () => {
		img.classList.remove(LOADING_CLASS);
		img.removeEventListener("load", clear);
		img.removeEventListener("error", clear);
	};

	img.addEventListener("load", clear);
	// 加载失败也要把模糊去掉，否则会留下一块糊掉的占位
	img.addEventListener("error", clear);
}

function initMarkdownImages(): void {
	const imgs = document.querySelectorAll<HTMLImageElement>(
		".custom-md img.markdown-img",
	);
	for (const img of imgs) {
		track(img);
	}
}

function collectDeferredBlocks(): HTMLElement[] {
	return Array.from(
		document.querySelectorAll<HTMLElement>(
			".custom-md .expressive-code, .custom-md .katex-display-container",
		),
	);
}

function renderOnceToRememberSizes(blocks: HTMLElement[]): void {
	for (const block of blocks) {
		block.style.contentVisibility = "visible";
	}
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			for (const block of blocks) {
				block.style.contentVisibility = "";
			}
		});
	});
}

export function warmBlocksBeforeElement(target: Element): void {
	const blocks = collectDeferredBlocks().filter(
		(block) =>
			target.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_PRECEDING,
	);
	if (blocks.length === 0) return;
	renderOnceToRememberSizes(blocks);
}

export function initPostRendering(post: HTMLElement): void {
	if (post.querySelector(".custom-md img.markdown-img")) initMarkdownImages();
}
