/// <reference types="astro/client" />
/// <reference path="../.astro/types.d.ts" />

declare global {
	interface Window {
		backToTop: () => void;
		backToBottom: () => void;
		// swup is defined in global.d.ts
	}
}

export {};
