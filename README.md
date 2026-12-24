## Folumio

[![Deploy](https://github.com/Louaq/Folumio/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/Louaq/Folumio/actions/workflows/deploy.yml)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/Louaq/Folumio)
[![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![pnpm](https://img.shields.io/badge/pnpm-12.30.1-F69220?logo=pnpm&logoColor=white)](https://pnpm.io)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

基于 [Clarity](https://github.com/L33Z22L11/blog-v3) 主题二次开发的个人博客，专注于多模态医学图像分析领域的论文阅读笔记与技术分享。使用 [Astro](https://astro.build) 构建，站点内容全部为静态生成。

## 预览

在线预览：<a href="https://louaq.io" target="_blank" rel="noopener noreferrer">https://louaq.io</a>

**首页**
![首页](https://ss1.tupinayun.cn/autoupload/pzwl0/20261224/lFGR/1709X928/Snipaste_2026-12-24_15-07-12.png/webp)

**文章页**
![文章页](https://ss1.tupinayun.cn/autoupload/pzwl0/20261224/MnRE/1709X928/Snipaste_2026-12-24_15-07-18.png/webp)

**归档页**
![归档页](https://ss1.tupinayun.cn/autoupload/pzwl0/20261224/rRdR/1709X928/Snipaste_2026-12-24_15-07-25.png/webp)

**观影页**
![观影页](https://ss1.tupinayun.cn/autoupload/pzwl0/20261224/KAsd/1709X928/Snipaste_2026-12-24_15-07-37.png/webp)


## 特性

**写作**
- 📝 Markdown / MDX，KaTeX 数学公式、Expressive Code 代码高亮（可折叠、带标题栏工具条）
- 💡 GitHub 风格提示块（`> [!NOTE]` 等）
- 🧩 自定义指令：GitHub 仓库卡片、PDF 内嵌预览、视频播放（见下文）
- 🖼️ 点击图片原位放大，支持缩放、拖动
- 🔗 外链自动新窗口打开，标题自动生成锚点
- ⏱️ 字数统计、文章过期提醒

**页面与组件**
- 🏠 首页一言、文章置顶
- 🧭 桌面端三栏布局、移动端抽屉导航，主导航使用 Tabler 线性图标，有独立标题的页面使用 `页面标题 | 站点标题` 作为浏览器标签标题
- 🧩 右侧栏组件：重要提醒、博客统计、技术信息，文章详情页显示目录；支持配置组件开关、顺序和吸顶位置
- 🎵 悬浮音乐播放器（唱片封面、播放列表、进度和音量控制，可展开收起，Swup 换页不中断）
- 🏷️ 分类、标签、归档、RSS、站点地图
- 🎬 追番 / 观影清单（动画、电影、剧集）
- 🔗 友链分组与权重排序、紧凑头像列表、带动画的悬停详情、博客信息复制及申请友链选项卡


**性能**
- ⚡ Swup 页面过渡；KaTeX、评论、PDF / 视频播放器等按需懒加载
- 🖼️ 本地封面由 Astro 生成响应式 AVIF / WebP，远程封面直接加载
- 🔤 正文中文字体使用 [cn-font-split](https://github.com/KonghaYao/cn-font-split) 生成切片，按 unicode-range 加载

## 技术栈

[Astro](https://astro.build) 7 · [Svelte](https://svelte.dev) 5 · [React](https://react.dev) 19 · [Tailwind CSS](https://tailwindcss.com) 4 · TypeScript 7 · pnpm 12

## 快速开始

环境要求：Node.js 24.x（LTS），pnpm（`preinstall` 已强制要求使用 pnpm，版本见 `package.json` 的 `packageManager` 字段）。

```bash
pnpm install   # 安装依赖
pnpm dev       # 启动开发服务器
pnpm build     # 构建到 dist/
pnpm preview   # 本地预览构建产物
```

> [!WARNING]
> 配置了 Meilisearch 管理密钥时，`pnpm build` 会把文章上传到线上搜索索引，本地测试文章也会被推上去。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建生产环境静态站点 |
| `pnpm preview` | 本地预览构建产物 |
| `pnpm check` | Astro 类型/内容检查 |
| `pnpm type-check` | TypeScript 类型检查 |
| `pnpm format` | 使用 Biome 格式化代码 |
| `pnpm lint` | 使用 Biome 检查并修复代码 |
| `pnpm new-post -- <文件名>` | 在 `src/content/posts/` 创建带 front-matter 的新文章 |
| `pnpm prune-pdfjs` | 裁剪 `public/pdfjs/` 中用不到的 pdf.js 资源（升级 pdf.js 后重跑） |

## 写文章

文章放在 `src/content/posts/`，支持子目录。front-matter 字段：

```yaml
---
title: 标题                # 必填
published: 2026-10-07      # 必填
updated: 2026-10-08
description: 摘要
image: 封面图地址
tags: [标签A, 标签B]
category: 分类
draft: false               # true 时不发布
pinned: false              # 置顶
slug: custom-path          # 自定义 URL，不填则自动生成稳定的短 hash
comment: true              # 是否开启评论
author: ""                 # 转载文章的作者、来源与许可证
sourceLink: ""
licenseName: ""
licenseUrl: ""
lang: ""
---
```

文章封面推荐放在 `public/assets/covers/`，在 `image` 字段中填写 `/assets/covers/文件名.webp`。本地封面会生成适用于文章列表和详情页的响应式图片，外链地址也可直接使用。

### 首页一言

在 `src/config/siteConfig.ts` 中使用 `homeBanner.hitokoto` 控制首页一言。关闭后显示站点副标题 `subtitle`。

```ts
homeBanner: {
  hitokoto: true,
},
```

### 自定义指令

PDF 预览和视频播放默认关闭，使用对应指令时请在文章 frontmatter 中分别设置 `pdf: true` 或 `video: true`。

```md
::github{repo="owner/repo"}

::pdf{src="https://example.com/file.pdf" title="可选" height="660px"}

::video{src="https://example.com/video.mp4" poster="https://example.com/cover.jpg" title="视频说明"}
```

| 指令 | 属性 | 说明 |
| --- | --- | --- |
| `::github` | `repo` | GitHub 仓库卡片，格式 `owner/repo` |
| `::pdf` | `src`（或 `url`）、`title`、`height` | 使用自托管的 pdf.js viewer，带翻页/缩放/搜索/下载工具栏；跨域 PDF 需源站开启 CORS；`height` 默认 `90vh` |
| `::video` | `src`（或 `url`）、`poster`、`title` | Video.js 播放器，支持 mp4 / webm，`.m3u8` 自动走 hls.js；高度随视频比例自适应 |

## 悬浮音乐

- 页面右下角的音乐按钮可展开和收起播放器，组件位于 `src/components/controls/music`。
- 播放：支持上一首、下一首、进度拖动、音量和播放列表；收起面板或站内切换页面时继续播放
- 接口地址：固定使用同源 `/ncm`，由服务器反向代理到网易云兼容接口（适配层见 `src/utils/music-source.ts`）
- 歌单：站点根路径 `/music.json`，由服务器上的 `scan.mjs` 生成，不在仓库内
- 开发时 `/ncm`、`/music.json`、`/assets/music` 会被代理到线上站点（见 `astro.config.mjs`）
- 歌单在首次展开面板时加载，桌面端和移动端均可使用
- 首次播放通过 `/ncm/token` 完成 PoW 会话认证，随后携带同源 Cookie 获取 `standard` 音源；401 时只重新认证并重试一次
- 音源为短时签名地址，不缓存或记录；无音源的歌曲自动跳过，过期后重新取链；当前自有 API 不提供歌词

## 配置

站点外观与功能开关都在 `src/config/` 下：

| 文件 | 内容 |
| --- | --- |
| `siteConfig.ts` | 站点信息、首页一言、主题色、悬浮按钮开关、文章 URL 模式、文章许可证信息、过期提醒阈值、页面开关、分页 |
| `navBarConfig.ts` | 导航栏链接，预设入口及图标在 `src/constants/link-presets.ts` 中维护 |
| `profileConfig.ts` | 名称、头像、简介 |
| `quickLinksConfig.ts` | 导航栏和关于页共用的链接 |
| `sidebarConfig.ts` | 右侧栏组件配置、显示顺序、文章页可见性、吸顶定位及动画 |
| `categoryConfig.ts` | 分类名称、Lucide 图标和配色 |
| `announcementConfig.ts` | 侧边栏公告 |
| `essaysConfig.ts` | 随笔页标题、简介及随笔列表 |
| `commentConfig.ts` | 评论系统（Twikoo） |
| `expressiveCodeConfig.ts` | 代码块主题 |
| `fontConfig.ts` | 字体 |
| `footerConfig.ts` | 页脚探索、信息及版权配置，友链来自 `friendsConfig.ts` |
| `friendsConfig.ts` | 本站友链信息、友链分组、权重排序、申请信息区及评论区开关 |
| `watchlist/` | 追番 / 观影清单数据（动画、电影、剧集） |

### 友链页面

`/friends/` 使用分组式头像列表，鼠标悬停或键盘聚焦时展示网站地址和完整介绍。底部提供「我的博客信息」与「申请友链」两个选项卡，支持复制标题、介绍、网址、头像链接，以及编辑和复制申请友链的 JSON 配置。

- `friendSiteInfo` 管理本站的友链信息，站点标题读取 `siteConfig.title`。
- `friendGroups` 管理各分组及其友链，支持 `layout: "compact"` 或 `"default"`，使用 `includeSelf` 在分组开头显示本站。
- `weight` 数值越大排序越靠前，`enabled` 控制启用状态；`friendsPageConfig.randomizeSort` 可在构建时随机排列分组内的友链。
- `showCustomContent` 和 `showComment` 控制底部信息、申请入口及评论区，`siteConfig.pages.friends` 控制页面和导航入口。
- 申请说明与 JSON 示例在 `src/pages/_friends/ApplicationInfo.astro` 中维护。

### 图标配置

项目使用 `astro-icon` 管理 Iconify 图标。导航及常用界面采用 Tabler，分类图标使用 Lucide，404 页面采用 Line MD 动画图标。其他特定场景使用 Remix Icon、Phosphor 和 Font Awesome Brands。

在 `astro.config.mjs` 的 `icon({ include })` 中维护各图标库的注册项，新增图标时需注册对应名称。`categoryConfig.ts` 中的 Lucide 图标自动纳入注册列表。本地 SVG 图标目录配置为 `public/assets/images`。

## 环境变量

| 变量 | 用途 |
| --- | --- |
| `MEILISEARCH_HOST` / `PUBLIC_MEILISEARCH_HOST` | Meilisearch 地址 |
| `MEILISEARCH_ADMIN_KEY` | 构建时上传索引用的管理密钥 |
| `MEILISEARCH_INDEX_NAME` / `PUBLIC_MEILISEARCH_INDEX_NAME` | 索引名 |
| `PUBLIC_MEILISEARCH_SEARCH_KEY` | 前端搜索用的只读密钥 |

本地可写在根目录 `.env`（不要提交）。

## 部署

推送到 `master` 分支后，`.github/workflows/deploy.yml` 会自动构建，并通过 rsync 把 `dist/` 同步到自己的服务器。仅修改 `README.md` 不会触发部署，也可在 GitHub Actions 中手动运行该工作流。需要在仓库 Secrets 中配置：

- 构建：`MEILISEARCH_ADMIN_KEY`、`MEILISEARCH_INDEX_NAME`、`PUBLIC_MEILISEARCH_SEARCH_KEY`、`PUBLIC_MEILISEARCH_INDEX_NAME`
- 部署：`SSH_KEY`、`SSH_HOST`、`SSH_PORT`、`SSH_USER`、`DEPLOY_PATH`

仓库里也有 `vercel.json`、`netlify.toml`，可以托管 `dist/` 静态页面。音乐功能还需要同源 `/ncm` 接口、`/music.json` 歌单及 `/assets/music` 封面资源；这两个托管配置未提供对应服务，需另行部署并配置代理。

## 目录结构（节选）

```
src/
├── components/   # UI 组件（layout / widget / controls / misc …）
├── config/       # 站点配置
├── content/      # posts/ 文章
├── i18n/         # 多语言文案
├── layouts/      # 页面布局
├── pages/        # 路由页面，关于页的文案在 config/about.mdx 内维护
├── plugins/      # remark/rehype 自定义插件
└── styles/       # 全局样式
scripts/          # 新建文章、pdf.js 裁剪
public/           # 静态资源（含自托管 pdf.js）
```

## 随笔

导航栏的「随笔」对应 `/essays/`。编辑 `src/config/essaysConfig.ts` 可设置页面标题、简介和随笔列表：

```ts
items: [
  {
    date: "2026-11-11", // YYYY-MM-DD，按日期倒序展示
    content: "写下一段随笔。\n支持换行，内容按纯文本展示。",
    images: ["/assets/images/photo.jpg", "https://example.com/photo.jpg"], // 可选，多张图片
  },
],
```

图片展示在正文下方，按配置顺序排列。本地图片放在 `public` 目录中，例如 `public/assets/images/photo.jpg` 对应 `/assets/images/photo.jpg`；也可填写外链。不配 `images` 时仅展示文字。

修改后重新构建并部署即可更新。`src/config/siteConfig.ts` 中的 `pages.essays` 控制页面和导航入口是否启用。

## 贡献

欢迎提交 Issue / PR，提交前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。


## 感谢

参考样式：[Clarity](https://github.com/L33Z22L11/blog-v3)、[Ru-yu Blog](https://www.chichu.chat/)、[Cosine](https://blog.cosine.ren/)、[mandarava23](https://mandarava23.top/)

## 许可证

[MIT](LICENSE)。astro-koharu 衍生代码的来源和 AGPL-3.0 许可证见 [astro-koharu](LICENSES/astro-koharu.md)。图片预览 bikariya [Bikariya](./LICENSES/bikariya.md)
