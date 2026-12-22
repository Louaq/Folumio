import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { normalizePostDate } from "@/utils/date-utils";

const postDate = z.union([
	z.date(),
	z.string().regex(/^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?)?$/)
		.transform((value) => new Date(value.length === 10 ? value : `${value.replace(" ", "T")}Z`))
		.pipe(z.date()),
]).transform(normalizePostDate);

const postsCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
	schema: z.object({
		title: z.string(),
		/** 自定义 /posts/ 路径段。不设则自动生成稳定的短 hash。 */
		slug: z.string().optional(),
		published: postDate,
		updated: postDate.optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),
		pinned: z.boolean().optional().default(false),
		author: z.string().optional().default(""),
		sourceLink: z.string().optional().default(""),
		licenseName: z.string().optional().default(""),
		licenseUrl: z.string().optional().default(""),
		comment: z.boolean().optional().default(true),
		pdf: z.boolean().optional().default(false),
		video: z.boolean().optional().default(false),
	}),
});

export const collections = {
	posts: postsCollection,
};
