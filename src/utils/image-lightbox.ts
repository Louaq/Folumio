// Adapted from KazariEX/bikariya (MIT), with blog-v3's 80% viewport sizing.
// See LICENSES/bikariya.md.
import lightboxStyles from "@/styles/image-lightbox.css?raw";

if (!document.getElementById("image-lightbox-css")) {
	const style = document.createElement("style");
	style.id = "image-lightbox-css";
	style.textContent = lightboxStyles;
	document.head.appendChild(style);
}

type Frame = { left: number; top: number; width: number; height: number };
type Point = { x: number; y: number };

let dismiss: (() => void) | undefined;

export function open(target: HTMLImageElement) {
    close();
    const dialog = document.createElement("dialog");
    dialog.className = "image-lightbox";
    dialog.setAttribute("aria-label", "图片预览");
    const image = document.createElement("img");
    image.src = target.currentSrc || target.src;
    image.alt = target.alt;
    image.draggable = false;

    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250;
    const ratio = target.naturalWidth / target.naturalHeight;
    const fit = (cover = false): Frame => {
        const width = innerWidth * 0.8;
        const height = innerHeight * 0.8;
        const scale = (cover ? Math.max : Math.min)(width / ratio, height);
        return {
            width: scale * ratio,
            height: scale,
            left: (innerWidth - scale * ratio) / 2,
            top: (innerHeight - scale) / 2,
        };
    };

    const base = fit();
    image.style.width = `${base.width}px`;
    image.style.height = `${base.height}px`;

    const tooltip = document.createElement("div");
    tooltip.className = "image-lightbox-tooltip";
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "关闭图片预览");
    button.textContent = "×";
    tooltip.append(button);
    dialog.append(image, tooltip);
    document.body.append(dialog);
    dialog.showModal();

    const transformFor = (frame: Frame) =>
        `translate3d(${frame.left}px, ${frame.top}px, 0) scale(${frame.width / base.width}, ${frame.height / base.height})`;
    const keyframe = (frame: Frame): Keyframe => ({
        transform: transformFor(frame),
    });
    const fullImage = "inset(0px round 0px)";
    const original = (): Keyframe => {
        const rect = target.getBoundingClientRect();
        const { objectFit, borderRadius } = getComputedStyle(target);
        const radius = Number.parseFloat(borderRadius) || 0;
        if (objectFit !== "cover" && objectFit !== "contain") {
            const sx = rect.width / base.width;
            return { ...keyframe(rect), clipPath: `inset(0px round ${radius / sx}px)` };
        }

        const height = objectFit === "cover"
            ? Math.max(rect.height, rect.width / ratio)
            : Math.min(rect.height, rect.width / ratio);
        const width = height * ratio;
        const x = (width - rect.width) / 2;
        const y = (height - rect.height) / 2;
        const sx = width / base.width;
        const sy = height / base.height;
        return {
            ...keyframe({ left: rect.left - x, top: rect.top - y, width, height }),
            clipPath: `inset(${Math.max(0, y / sy)}px ${Math.max(0, x / sx)}px round ${radius / sx}px)`,
        };
    };
    const currentKeyframe = (): Keyframe => ({
        ...keyframe(image.getBoundingClientRect()),
        clipPath: getComputedStyle(image).clipPath,
    });
    let animation: Animation;
    const move = (frame: Frame, animate = false) => {
        if (!animate) {
            animation.cancel();
            image.style.transform = transformFor(frame);
            image.style.clipPath = fullImage;
            return;
        }
        const from = currentKeyframe();
        image.style.transform = "";
        image.style.clipPath = "";
        animation.cancel();
        animation = image.animate([from, { ...keyframe(frame), clipPath: fullImage }], {
            duration, easing: "ease", fill: "forwards",
        });
    };
    animation = image.animate([original(), { ...keyframe(base), clipPath: fullImage }], {
        duration, easing: "ease", fill: "forwards",
    });

    const pointers = new Map<number, Point>();
    let start: Frame;
    let center: Point;
    let distance: number;
    const gesture = () => {
        const [first, second] = [...pointers.values()];
        return second ? {
            center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
            distance: Math.hypot(first.x - second.x, first.y - second.y),
        } : { center: first, distance: 0 };
    };
    const initialize = () => {
        const { left, top, width, height } = image.getBoundingClientRect();
        start = { left, top, width, height };
        ({ center, distance } = gesture());
    };
    const zoom = (frame: Frame, point: Point, scale: number, animate = false) => {
        const width = frame.width * scale;
        const height = frame.height * scale;
        if (scale > 1 && width > Math.max(innerWidth, target.width, target.naturalWidth)
            && height > Math.max(innerHeight, target.height, target.naturalHeight)) return;
        if (scale < 1 && width < Math.min(innerWidth, target.width, target.naturalWidth)
            && height < Math.min(innerHeight, target.height, target.naturalHeight)) return;
        move({
            left: point.x - (point.x - frame.left) * scale,
            top: point.y - (point.y - frame.top) * scale,
            width, height,
        }, animate);
    };
    image.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        image.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        initialize();
    });
    let moveFrame = 0;
    const cancelMoveFrame = () => {
        if (!moveFrame) return;
        cancelAnimationFrame(moveFrame);
        moveFrame = 0;
    };
    image.addEventListener("pointermove", (event) => {
        if (!pointers.has(event.pointerId)) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (moveFrame) return;
        moveFrame = requestAnimationFrame(() => {
            moveFrame = 0;
            if (!pointers.size) return;
            const current = gesture();
            zoom({ ...start, left: start.left + current.center.x - center.x, top: start.top + current.center.y - center.y },
                current.center, distance ? current.distance / distance : 1);
        });
    });
    const release = (event: PointerEvent) => {
        cancelMoveFrame();
        pointers.delete(event.pointerId);
        if (pointers.size) initialize();
    };
    image.addEventListener("pointerup", release);
    image.addEventListener("pointercancel", release);
    image.addEventListener("wheel", (event) => {
        event.preventDefault();
        if (pointers.size) return;
        const scale = 1 + Math.abs(event.deltaY) / (event.ctrlKey ? 20 : 200);
        zoom(image.getBoundingClientRect(), { x: event.clientX, y: event.clientY }, event.deltaY > 0 ? 1 / scale : scale, true);
    }, { passive: false });
    image.addEventListener("dblclick", (event) => {
        const rect = image.getBoundingClientRect();
        const cover = fit(true);
        if (rect.width < cover.width - 1) {
            const scale = cover.width / rect.width;
            move({ ...cover,
                left: cover.width > innerWidth * 0.8 ? event.clientX - (event.clientX - rect.left) * scale : cover.left,
                top: cover.height > innerHeight * 0.8 ? event.clientY - (event.clientY - rect.top) * scale : cover.top,
            }, true);
        } else move(fit(), true);
    });

    const cleanup = () => {
        cancelMoveFrame();
        dialog.close();
        dialog.remove();
        dismiss = undefined;
    };
    dismiss = cleanup;
    const hide = () => {
        if (dialog.classList.contains("is-closing")) return;
        cancelMoveFrame();
        const from = currentKeyframe();
        image.style.transform = "";
        image.style.clipPath = "";
        animation.cancel();
        dialog.classList.add("is-closing");
        pointers.clear();
        animation = image.animate([from, original()], {
            duration, easing: "ease", fill: "forwards",
        });
        animation.onfinish = () => { if (dialog.isConnected) cleanup(); };
    };
    button.addEventListener("click", hide);
    dialog.addEventListener("click", (event) => { if (event.target === dialog) hide(); });
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); hide(); });
}

export function close() {
    dismiss?.();
}
