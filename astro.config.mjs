import svelte from "@astrojs/svelte";
import react from "@astrojs/react";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import createSwupIntegration from "@swup/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeComponents from "rehype-components"; /* Render the custom directive content */
import rehypeKatex from "rehype-katex";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import { pluginCollapsible } from "expressive-code-collapsible"; /* Collapsible */
import rehypeCallouts from "rehype-callouts";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive"; /* Handle directives */
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import { categoryConfig, expressiveCodeConfig, fontConfig, siteConfig } from "./src/config";
import I18nKey from "./src/i18n/i18nKey";
import { i18n } from "./src/i18n/translation";
import { pluginCompactTokenStyles } from "./src/plugins/expressive-code-compact-tokens.mjs";
import { pluginHeaderToolbar } from "./src/plugins/expressive-code-header-toolbar.mjs"; /* mac 风格标题栏：把复制/折叠按钮挪进 header */
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import { PdfEmbedComponent } from "./src/plugins/rehype-component-pdf-embed.mjs";
import { VideoEmbedComponent } from "./src/plugins/rehype-component-video-embed.mjs";
import rehypeExternalLinks from "./src/plugins/rehype-external-links.mjs";
import rehypeFigure from "./src/plugins/rehype-figure.mjs";
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import { remarkWordCount } from "./src/plugins/remark-word-count.mjs";
import meilisearch from "./src/utils/meilisearch.ts";

const isDev = process.env.NODE_ENV === "development";
const swupContainers = [
	"#swup-container",
	"#left-sidebar-wrapper",
	"#home-banner-wrapper",
];

function swup(options) {
	const integration = createSwupIntegration(options);
	const moduleId = "virtual:folumio-swup";
	const resolvedId = "\0" + moduleId;
	return {
		...integration,
		hooks: {
			"astro:config:setup": (params) => {
				integration.hooks["astro:config:setup"]({
					...params,
					// Load the generated script from the site layout instead of every page.
					injectScript(_stage, content) {
						params.updateConfig({
							vite: {
								plugins: [
									{
										name: "folumio:swup-script",
										resolveId: (id) => (id === moduleId ? resolvedId : null),
										load: (id) => (id === resolvedId ? content : null),
									},
								],
							},
						});
					},
				});
			},
		},
	};
}

const collapsibleConfig = expressiveCodeConfig.pluginCollapsible;
const collapsibleOptions =
	collapsibleConfig?.enable === true
		? {
				lineThreshold: collapsibleConfig.lineThreshold,
				previewLines: collapsibleConfig.previewLines,
				defaultCollapsed: collapsibleConfig.defaultCollapsed,
				expandedAnnouncement: i18n(I18nKey.codeCollapsibleExpanded),
				collapsedAnnouncement: i18n(I18nKey.codeCollapsibleCollapsed),
			}
		: null;
const collapsiblePlugin =
	collapsibleOptions &&
	Object.assign(pluginCollapsible(collapsibleOptions), {
		configDigest: collapsibleOptions,
	});

export default defineConfig({
	site: siteConfig.site_url,

	trailingSlash: "always",
	// Astro Font API 处理代码字体，正文字体使用 public 中的预生成切片。
	fonts: fontConfig.enable
		? [
				{
					name: fontConfig.code.family,
					cssVariable: fontConfig.code.cssVariable,
					provider: fontProviders.fontsource(),
					weights: fontConfig.code.weights,
					styles: fontConfig.code.styles,
					subsets: fontConfig.code.subsets,
					fallbacks: fontConfig.code.fallbacks,
				},
			]
		: [],
	integrations: [
		swup({
			theme: false,
			animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
			containers: swupContainers,
			cache: !isDev,
			updateHead: {
				awaitAssets: true,
				// Keep client-injected styles that are absent from fetched page HTML.
				persistTags: "#body-font-css, #katex-css, #twikoo-css, #twikoo-script, style[data-twikoo], style[data-vite-dev-id]",
			},
			updateBodyClass: false,
			globalInstance: true,
			loadOnIdle: false,
			reloadScripts: false,
			// @swup/astro 仅合并 data-no-swup 与其「ignore」选项到 ignoreVisit，单独的 ignoreVisit 配置不会生效
			ignore: (url) => {
				try {
					const pathname = new URL(url, "https://swup-ignore.local").pathname;
					return pathname.toLowerCase().endsWith(".xml");
				} catch {
					return false;
				}
			},
		}),
		icon({
			iconDir: "public/assets/images",
			include: {
				"fa6-brands": ["creative-commons"],
				"line-md": ["document-delete-twotone"],
				"lucide": [
					"check", "copy", "eye", "map", "monitor", "moon", "panel-left", "pencil-line", "pilcrow", "rotate-ccw-clock", "rss", "sun", "tag",
					...Object.values(categoryConfig).map(({ icon }) => icon.slice("lucide:".length)),
				],
				"ph": ["planet-duotone"],
				"ri": ["arrow-up-s-line", "arrow-down-s-line", "github-fill", "mail-line", "subway-line"],
				"tabler": [
					"archive", "arrow-left", "arrow-right", "arrow-up-right", "book", "chevron-down", "chevron-left", "chevron-right", "chevrons-down",
					"external-link", "eye", "file-pencil", "files", "folder-open", "home", "home-pin", "link", "map-pin", "movie", "pin", "pin-filled",
					"satellite", "star-filled", "tag", "user", "x",
				],
			},
		}),
		expressiveCode({
			// 外链 ec.*.css 由 MainGridLayout 提升至 <head>，兼顾跨页缓存与无 FOUC
			emitExternalStylesheet: true,
			themes: [expressiveCodeConfig.darkTheme, expressiveCodeConfig.lightTheme],
			useDarkModeMediaQuery: false,
			themeCssSelector: (theme) => `[data-theme='${theme.name}']`,
			// 去掉主题里所有斜体 token（catppuccin 的注释、关键字等默认斜体）
			customizeTheme: (theme) => {
				for (const { settings } of theme.settings) {
					if (settings.fontStyle)
						settings.fontStyle = settings.fontStyle
							.replace("italic", "")
							.trim();
				}
			},
			plugins: [
				pluginLineNumbers(),
				...(collapsiblePlugin ? [collapsiblePlugin] : []),
				// 必须排在 collapsiblePlugin 之后：把复制/折叠按钮挪进标题栏
				pluginHeaderToolbar(),
				pluginCompactTokenStyles(),
			],
			defaultProps: {
				wrap: false,
				overridesByLang: {
					shellsession: {
						showLineNumbers: false,
					},
				},
			},
			styleOverrides: {
				borderRadius: "0.75rem",
				codeFontSize: "13px",
				// 由 Astro Font API 提供（fontsource，自托管 + 子集化），变量已含回退
				codeFontFamily: `var(${fontConfig.code.cssVariable})`,
				codeLineHeight: "1.5rem",
				textMarkers: {
					delHue: 0,
					insHue: 180,
					markHue: 250,
				},
			},
			frames: {
				showCopyToClipboardButton: true,
			},
		}),
		svelte(),
		react(),
		mdx(),
		meilisearch(),
	],
	markdown: {
		processor: unified({
			remarkPlugins: [
				remarkMath,
				remarkWordCount,
				remarkExcerpt,
				remarkDirective,
				remarkSectionize,
				parseDirectiveNode,
			],
			rehypePlugins: [
				rehypeKatex,
				[rehypeCallouts, { theme: siteConfig.rehypeCallouts.theme }],
				rehypeSlug,
				rehypeFigure,
				[rehypeExternalLinks, { siteUrl: siteConfig.site_url }],
				[
					rehypeComponents,
					{
						components: {
							github: GithubCardComponent,
							pdf: PdfEmbedComponent,
							video: VideoEmbedComponent,
						},
					},
				],
				[
					rehypeAutolinkHeadings,
					{
						behavior: "append",
						properties: {
							className: ["anchor"],
						},
						content: {
							type: "element",
							tagName: "span",
							properties: {
								className: ["anchor-icon"],
							},
							children: [
								{
									type: "text",
									value: "#",
								},
							],
						},
					},
				],
			],
		}),
	},
	vite: {
		plugins: [tailwindcss()],
		// 开发时预打包 Swup 子入口，减少 504 Outdated Optimize Dep（依赖变更后仍建议重启 dev）
		optimizeDeps: {
			include: [
				"@swup/astro/client/Swup",
				"@swup/astro/client/SwupA11yPlugin",
				"@swup/astro/client/SwupHeadPlugin",
				"@swup/astro/client/SwupScrollPlugin",
				"@swup/astro/serialise",
				"@swup/astro/idle",
			],
		},
		resolve: {
			// 避免多份 svelte 运行时导致 onMount 报 lifecycle_outside_component
			dedupe: ["svelte"],
			alias: {
				"@rehype-callouts-theme": `rehype-callouts/theme/${siteConfig.rehypeCallouts.theme}`,
			},
		},
		build: {
			cssMinify: "esbuild",
		},
	},
});
