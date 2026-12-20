export function initPdfEmbeds(post: HTMLElement): void {
	for (const iframe of post.querySelectorAll<HTMLIFrameElement>("iframe.pdf-embed-viewer[data-pdf-viewer-src]")) {
		const viewerSrc = iframe.dataset.pdfViewerSrc!;
		if (iframe.getAttribute("src") !== viewerSrc) iframe.src = viewerSrc;
	}
}
