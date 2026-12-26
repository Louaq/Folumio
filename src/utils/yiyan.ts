import { siteConfig } from "@/config/siteConfig";
import { isHomePage } from "@/utils/navigation";

let request: AbortController | undefined;
let timer: number | undefined;

export function usesBannerHitokoto(pathname: string): boolean {
	return siteConfig.homeBanner.hitokoto && isHomePage(pathname);
}

export async function updateHomeBannerDescription(pathname: string): Promise<void> {
	request?.abort();
	window.clearTimeout(timer);
	if (!usesBannerHitokoto(pathname)) return;

	const element = document.querySelector<HTMLElement>(".banner-stage__copy p")!;
	element.classList.add("is-typing");
	element.textContent = "";

	const controller = new AbortController();
	request = controller;
	let resume: (() => void) | undefined;

	function schedule(fn: () => void, delay: number) {
		resume = fn;
		if (document.hidden) return;
		timer = window.setTimeout(() => {
			resume = undefined;
			fn();
		}, delay);
	}

	document.addEventListener(
		"visibilitychange",
		() => {
			if (document.hidden) {
				window.clearTimeout(timer);
				return;
			}
			if (resume) {
				const fn = resume;
				resume = undefined;
				fn();
			}
		},
		{ signal: controller.signal },
	);

	async function nextSentence() {
		try {
			const response = await fetch("https://v1.hitokoto.cn/?c=d&encode=text", {
				signal: controller.signal,
			});
			if (!response.ok) throw new Error(`Hitokoto request failed: ${response.status}`);
			const characters = Array.from(await response.text());
			if (controller.signal.aborted) return;

			function type(index: number) {
				element.textContent = characters.slice(0, index).join("");
				schedule(
					() => (index < characters.length ? type(index + 1) : erase(index)),
					index < characters.length ? 100 : 2500,
				);
			}
			function erase(index: number) {
				element.textContent = characters.slice(0, index).join("");
				schedule(
					() => (index > 0 ? erase(index - 1) : void nextSentence()),
					index > 0 ? 50 : 500,
				);
			}
			if (document.hidden) {
				resume = () => type(1);
			} else {
				type(1);
			}
		} catch (error) {
			if (!controller.signal.aborted) console.error(error);
		}
	}

	if (document.hidden) {
		resume = () => void nextSentence();
	} else {
		await nextSentence();
	}
}
