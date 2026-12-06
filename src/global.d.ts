import type { TOCManager } from "@/utils/post/toc";

declare global {
	interface Window {
		// biome-ignore lint/suspicious/noExplicitAny: External library
		swup: any;
		PostPageTOC?: {
			manager: TOCManager | null;
		};
	}
}
