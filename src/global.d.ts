export {};

declare global {
	interface Window {
		// biome-ignore lint/suspicious/noExplicitAny: External library
		swup: any;
	}
}
