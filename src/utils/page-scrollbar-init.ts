const root = document.documentElement;
const rail = document.createElement("div");
const thumb = document.createElement("div");
rail.className = "page-scrollbar";
thumb.className = "page-scrollbar-thumb";
rail.tabIndex = 0;
rail.setAttribute("role", "scrollbar");
rail.setAttribute("aria-label", "页面滚动条");
rail.setAttribute("aria-orientation", "vertical");
rail.setAttribute("aria-valuemin", "0");
rail.setAttribute("aria-valuemax", "100");
rail.appendChild(thumb);
document.body.appendChild(rail);

let hideTimer: ReturnType<typeof setTimeout>;
let frame = 0;
let metricsFrame = 0;
let scrolling = false;
let viewportHeight = 0;
let scrollRange = 0;
let thumbHeight = 0;
let trackRange = 0;
let lastPercent = -1;

function updateThumb(): void {
	if (scrollRange <= 0) return;
	const progress = Math.min(1, Math.max(0, window.scrollY / scrollRange));
	thumb.style.transform = `translateY(${progress * trackRange}px)`;
	const percent = Math.round(progress * 100);
	if (percent !== lastPercent) {
		lastPercent = percent;
		rail.setAttribute("aria-valuenow", String(percent));
	}
}

function updateMetrics(): void {
	viewportHeight = root.clientHeight;
	const scrollHeight = root.scrollHeight;
	scrollRange = scrollHeight - viewportHeight;
	rail.hidden = scrollRange <= 0;
	if (rail.hidden) return;
	thumbHeight = Math.max(32, (viewportHeight * viewportHeight) / scrollHeight);
	trackRange = viewportHeight - thumbHeight;
	thumb.style.height = `${thumbHeight}px`;
	updateThumb();
}

function scheduleThumb(): void {
	if (frame) return;
	frame = requestAnimationFrame(() => {
		frame = 0;
		updateThumb();
	});
}

window.addEventListener(
	"scroll",
	() => {
		scheduleThumb();
		if (!scrolling) {
			scrolling = true;
			root.classList.add("is-page-scrolling");
		}
		clearTimeout(hideTimer);
		hideTimer = setTimeout(() => {
			scrolling = false;
			root.classList.remove("is-page-scrolling");
		}, 800);
	},
	{ passive: true },
);

rail.onpointerdown = (event) => {
	if (event.button !== 0) return;
	event.preventDefault();
	rail.focus();
	rail.setPointerCapture(event.pointerId);
	rail.classList.add("dragging");
	const offset =
		event.target === thumb
			? event.clientY - thumb.getBoundingClientRect().top
			: thumbHeight / 2;
	const move = (clientY: number) => {
		const progress = Math.min(
			1,
			Math.max(0, (clientY - offset) / trackRange),
		);
		window.scrollTo({ top: progress * scrollRange, behavior: "instant" });
	};
	move(event.clientY);
	rail.onpointermove = (pointer) => move(pointer.clientY);
	rail.onpointerup = (pointer) => rail.releasePointerCapture(pointer.pointerId);
};
rail.onlostpointercapture = () => {
	rail.classList.remove("dragging");
	rail.onpointermove = null;
	rail.onpointerup = null;
};
rail.onkeydown = (event) => {
	const targets: Record<string, number> = {
		ArrowUp: window.scrollY - 40,
		ArrowDown: window.scrollY + 40,
		PageUp: window.scrollY - viewportHeight,
		PageDown: window.scrollY + viewportHeight,
		Home: 0,
		End: scrollRange,
	};
	if (!(event.key in targets)) return;
	event.preventDefault();
	window.scrollTo({ top: targets[event.key], behavior: "instant" });
};
function scheduleMetrics(): void {
	if (metricsFrame) return;
	metricsFrame = requestAnimationFrame(() => {
		metricsFrame = 0;
		updateMetrics();
	});
}

window.addEventListener("resize", scheduleMetrics, { passive: true });
new ResizeObserver(scheduleMetrics).observe(document.body);
updateMetrics();
