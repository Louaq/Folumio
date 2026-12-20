import { initPostRendering } from "./rendering";

function initPostShare(post: HTMLElement): void {
	let copyResetTimer: ReturnType<typeof setTimeout>;
	const button = post.querySelector<HTMLButtonElement>("#post-share")!;

	button.onclick = async () => {
		const label = button.querySelector("[data-share-label]")!;
		try {
			await navigator.clipboard.writeText(button.dataset.url!);
			label.textContent = button.dataset.copied!;
			button.title = button.dataset.copied!;
			clearTimeout(copyResetTimer);
			copyResetTimer = setTimeout(() => {
				label.textContent = button.dataset.label!;
				button.title = button.getAttribute("aria-label")!;
			}, 3000);
		} catch {
			label.textContent = button.dataset.failed!;
			button.title = button.dataset.failed!;
		}
	};
}

function initPostPoster(post: HTMLElement): void {
	const button = post.querySelector<HTMLButtonElement>("#post-poster")!;
	const dialog = post.querySelector<HTMLDialogElement>("#post-poster-dialog")!;
	const qr = post.querySelector<HTMLImageElement>("[data-share-qr]")!;
	const status = dialog.querySelector<HTMLElement>("[data-poster-status]")!;
	const preview = dialog.querySelector<HTMLImageElement>("[data-poster-image]")!;
	const download = dialog.querySelector<HTMLAnchorElement>("[data-poster-download]")!;
	let generating = false;

	button.onclick = async () => {
		dialog.showModal();
		if (generating || download.hasAttribute("href")) return;

		generating = true;
		status.textContent = dialog.dataset.loading!;
		try {
			const { renderSharePoster } = await import("./share-poster");
			const image = await renderSharePoster(dialog, qr);
			preview.src = image;
			download.href = image;
			preview.hidden = false;
			download.hidden = false;
			status.textContent = "";
		} catch (error) {
			status.textContent = dialog.dataset.failed!;
			console.warn("文章海报生成失败", error);
		} finally {
			generating = false;
		}
	};
}

export function initPostPage(post: HTMLElement): void {
	initPostShare(post);
	initPostPoster(post);

	initPostRendering(post);
}
