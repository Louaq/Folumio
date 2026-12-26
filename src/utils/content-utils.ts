import { type CollectionEntry, getCollection, render } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getResolvedPostPath, url } from "@utils/navigation";

type PostEntry = CollectionEntry<"posts">;

let sortedPostsPromise: Promise<PostEntry[]> | undefined;
let archivePostsPromise: Promise<ArchivePost[]> | undefined;
let archiveGroupsPromise: Promise<ArchiveGroups> | undefined;
let sitePostStatsPromise: Promise<{ totalWords: number; lastPostDate: number }> | undefined;

// Content collections are immutable during one build. Cache the shared derivations so
// every generated route does not scan and sort the complete collection again.
export function getSortedPosts(): Promise<PostEntry[]> {
	if (sortedPostsPromise) return sortedPostsPromise;

	sortedPostsPromise = getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	}).then((allBlogPosts) => {
		const sorted = [...allBlogPosts].sort((a, b) => {
			if (a.data.pinned && !b.data.pinned) return -1;
			if (!a.data.pinned && b.data.pinned) return 1;

			return a.data.published > b.data.published ? -1 : 1;
		});

		return sorted;
	});

	return sortedPostsPromise;
}

export type ArchivePost = {
	pathSlug: string;
	title: string;
	published: Date;
	tags: string[];
	category: string;
};
export function getArchivePostsList(): Promise<ArchivePost[]> {
	archivePostsPromise ??= getSortedPosts().then((posts) =>
		posts.map(({ id, data }) => ({
			pathSlug: getResolvedPostPath(id, data),
			title: data.title,
			published: data.published,
			tags: data.tags,
			category: data.category?.trim() ?? "",
		})),
	);
	return archivePostsPromise;
}

type Tag = {
	name: string;
	count: number;
};

type Category = Tag & { url: string };

type ArchiveGroups = {
	byTag: Map<string, ArchivePost[]>;
	byCategory: Map<string, ArchivePost[]>;
	tags: Tag[];
	categories: Category[];
};

function addToArchiveGroup(groups: Map<string, ArchivePost[]>, key: string, post: ArchivePost) {
	const group = groups.get(key);
	if (group) group.push(post);
	else groups.set(key, [post]);
}

function countArchiveGroups(groups: Map<string, ArchivePost[]>): Tag[] {
	return Array.from(groups, ([name, posts]) => ({ name, count: posts.length }))
		.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

export function getArchiveGroups(): Promise<ArchiveGroups> {
	archiveGroupsPromise ??= getArchivePostsList().then((posts) => {
		const byTag = new Map<string, ArchivePost[]>();
		const byCategory = new Map<string, ArchivePost[]>();
		const uncategorizedLabel = i18n(I18nKey.uncategorized);
		const uncategorizedKey = uncategorizedLabel.toLowerCase();

		for (const post of posts) {
			const category = !post.category || post.category.toLowerCase() === uncategorizedKey
				? uncategorizedLabel
				: post.category;
			addToArchiveGroup(byCategory, category, post);
			for (const tag of new Set(post.tags.map((tag) => tag.trim()))) {
				if (tag) addToArchiveGroup(byTag, tag, post);
			}
		}

		const tags = countArchiveGroups(byTag);
		const categories = countArchiveGroups(byCategory).map((category) => ({
			...category,
			url: getCategoryUrl(category.name),
		}));

		return { byTag, byCategory, tags, categories };
	});
	return archiveGroupsPromise;
}

export async function getTagList(): Promise<Tag[]> {
	return (await getArchiveGroups()).tags;
}

export async function getCategoryList(): Promise<Category[]> {
	return (await getArchiveGroups()).categories;
}

export function getCategoryUrl(category: string | null): string {
	const uncategorizedLabel = i18n(I18nKey.uncategorized);
	if (
		!category ||
		category.trim() === "" ||
		category.trim().toLowerCase() === uncategorizedLabel.toLowerCase()
	) {
		return url(`/categories/${encodeURIComponent(uncategorizedLabel)}/`);
	}
	return url(`/categories/${encodeURIComponent(category.trim())}/`);
}

const metadataCache = new Map<
	string,
	Promise<Awaited<ReturnType<typeof loadPostRenderMetadata>>>
>();

async function loadPostRenderMetadata(entry: CollectionEntry<"posts">) {
	const { remarkPluginFrontmatter } = await render(entry);
	return remarkPluginFrontmatter;
}

/** Reuse remark-derived metadata when the same post appears on multiple listing pages. */
export function getPostRenderMetadata(entry: CollectionEntry<"posts">) {
	let pending = metadataCache.get(entry.id);
	if (!pending) {
		pending = loadPostRenderMetadata(entry);
		metadataCache.set(entry.id, pending);
	}
	return pending;
}

/** Share sitewide totals across all pages that render the sidebar. */
export function getSitePostStats() {
	sitePostStatsPromise ??= getSortedPosts().then(async (posts) => {
		let lastPostDate = 0;
		const metadata = await Promise.all(posts.map((post) => {
			lastPostDate = Math.max(lastPostDate, post.data.published.getTime(), post.data.updated?.getTime() ?? 0);
			return getPostRenderMetadata(post);
		}));
		const totalWords = metadata.reduce(
			(total, { words }) => total + (typeof words === "number" ? words : 0),
			0,
		);
		return { totalWords, lastPostDate };
	});
	return sitePostStatsPromise;
}
