import { fontConfig } from "@/config/fontConfig";

function wrapText(
	context: CanvasRenderingContext2D,
	text: string,
	width: number,
	limit: number,
): string[] {
	const lines: string[] = [];
	let line = "";
	const words = new Intl.Segmenter("zh", { granularity: "word" });

	for (const { segment } of words.segment(text.trim().replace(/\s+/g, " "))) {
		const parts =
			context.measureText(segment).width > width ? Array.from(segment) : [segment];
		for (const part of parts) {
			if (context.measureText(line + part).width > width) {
				lines.push(line.trimEnd());
				line = "";
			}
			line = line ? line + part : part.trimStart();
		}
	}
	if (line) lines.push(line.trimEnd());
	if (lines.length <= limit) return lines;

	const last = Array.from(lines[limit - 1]);
	while (context.measureText(`${last.join("")}…`).width > width) last.pop();
	return [...lines.slice(0, limit - 1), `${last.join("").trimEnd()}…`];
}

async function loadCover(
	cover: string | undefined,
	banner: string | undefined,
): Promise<HTMLImageElement | undefined> {
	for (const src of new Set([cover, banner])) {
		if (!src) continue;
		const image = new Image();
		image.crossOrigin = "anonymous";
		image.src = src;
		try {
			await image.decode();
			return image;
		} catch {
			// A remote cover must allow cross-origin reads to be exported in the PNG.
		}
	}
}

export async function renderSharePoster(
	dialog: HTMLDialogElement,
	qr: HTMLImageElement,
): Promise<string> {
	const { title, description, byline, site, cover, banner, accent } = dialog.dataset;
	const [coverImage] = await Promise.all([loadCover(cover, banner), qr.decode()]);
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas 2D is unavailable");

	const width = 768;
	const inset = 52;
	const textWidth = width - inset * 2;
	const titleFont = `700 40px "${fontConfig.body.family}", system-ui, sans-serif`;
	const summaryFont = "28px system-ui, sans-serif";

	await document.fonts.load(titleFont, `${title!}…`);
	context.font = titleFont;
	const titleLines = wrapText(context, title!, textWidth, 6);
	context.font = summaryFont;
	const summaryLines = wrapText(context, description || "", textWidth, 4);

	const coverHeight = coverImage ? Math.round(textWidth * 9 / 16) : 0;
	const titleTop = inset + (coverImage ? coverHeight + 32 : 0);
	const summaryTop = titleTop + titleLines.length * 53 + 20;
	const footerTop = summaryTop + summaryLines.length * 44 + 18;
	const qrSize = 160;
	const qrLeft = width - inset - qrSize;
	const qrTop = footerTop + 28;
	canvas.width = width;
	canvas.height = qrTop + qrSize + inset;

	context.fillStyle = "#ffffff";
	context.fillRect(0, 0, width, canvas.height);
	if (coverImage) {
		const scale = Math.max(textWidth / coverImage.naturalWidth, coverHeight / coverImage.naturalHeight);
		const imageWidth = coverImage.naturalWidth * scale;
		const imageHeight = coverImage.naturalHeight * scale;
		context.save();
		context.beginPath();
		context.roundRect(inset, inset, textWidth, coverHeight, 18);
		context.clip();
		context.drawImage(
			coverImage,
			inset + (textWidth - imageWidth) / 2,
			inset + (coverHeight - imageHeight) / 2,
			imageWidth,
			imageHeight,
		);
		context.restore();
	}

	context.textBaseline = "top";
	context.fillStyle = "#1e293b";
	context.font = titleFont;
	titleLines.forEach((line, index) => {
		context.fillText(line, inset, titleTop + index * 53);
	});
	context.fillStyle = "#64748b";
	context.font = summaryFont;
	summaryLines.forEach((line, index) => {
		context.fillText(line, inset, summaryTop + index * 44);
	});

	context.fillStyle = "#e2e8f0";
	context.fillRect(inset, footerTop, textWidth, 2);
	context.fillStyle = accent!;
	context.font = "700 32px system-ui, sans-serif";
	context.fillText(site!, inset, qrTop + 37, textWidth - qrSize - 24);
	context.fillStyle = "#64748b";
	context.font = "24px system-ui, sans-serif";
	context.fillText(byline!, inset, qrTop + 84, textWidth - qrSize - 24);
	context.drawImage(qr, qrLeft, qrTop, qrSize, qrSize);

	return canvas.toDataURL("image/png");
}
