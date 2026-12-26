import { getCollection } from "astro:content";
import { createHash } from "node:crypto";
import type { APIRoute } from "astro";
import { getPostUrlForEntry } from "@/utils/navigation";

function makeMeiliId(postId: string): string {
	const hash = createHash("sha256").update(postId).digest("hex"); // 64 chars, [a-f0-9]

	let base = postId
		.replace(/[^a-zA-Z0-9-_]/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "");

	if (!base) base = "doc";

	// 留出 hash 的空间，避免超过 511 bytes
	const maxBaseBytes = 430;
	// base 这里只包含 ASCII，直接 slice 字符即可
	if (Buffer.byteLength(base, "utf8") > maxBaseBytes) {
		base = base.slice(0, maxBaseBytes);
	}

	return `${base}-${hash.slice(0, 12)}`;
}

export const GET: APIRoute = async () => {
	const posts = await getCollection("posts", ({ data }) => !data.draft);
	const records = posts.map((post) => ({
		id: makeMeiliId(post.id),
		title: post.data.title,
		description: post.data.description || "",
		content: post.body ?? "",
		url: getPostUrlForEntry(post),
		tags: post.data.tags || [],
		category: post.data.category || "",
	}));

	return new Response(JSON.stringify(records), {
		headers: { "Content-Type": "application/json" },
	});
};
