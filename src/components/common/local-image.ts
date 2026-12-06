import * as path from "node:path";
import type { ImageMetadata } from "astro";

const images = import.meta.glob<ImageMetadata>(
	"../../**/*.{png,jpg,jpeg,webp,gif,avif,svg}",
	{ import: "default" },
);

export function getLocalImage(src: string, basePath: string) {
	const key = path.join("../../", basePath, src).replace(/\\/g, "/");
	return images[key];
}

export function isLocalImage(src: string): boolean {
	return !(src.startsWith("/") || src.startsWith("http") || src.startsWith("data:"));
}
