import pkg from "../../package.json";
import { siteConfig } from "./siteConfig";

type TechInfoConfig = {
	title: string;
	services: { label: string; value: string; icon?: string; href?: string }[];
	buildInfo: { label: string; value: string }[];
};

const [packageManager, packageManagerVersion] = pkg.packageManager.split("@");

export const techInfoConfig: TechInfoConfig = {
	title: "技术信息",
	services: [
		{
			label: "构建平台",
			value: "腾讯云",
			icon: "/assets/images/tencent-cloud.svg",
			href: "https://cloud.tencent.com/",
		},
		{
			label: "图片存储",
			value: "图床小镇",
			icon: "/assets/images/imgbed.png",
			href: "https://vip.imgbed.cn/",
		},
		{ label: "软件协议", value: "MIT" },
		{ label: "文章许可", value: siteConfig.license.name },
		{ label: "规范域名", value: new URL(siteConfig.site_url).hostname },
	],
	buildInfo: [
		{ label: "Blog", value: pkg.version },
		{ label: "Astro", value: pkg.dependencies.astro },
		{ label: "Svelte", value: pkg.dependencies.svelte },
		{ label: "React", value: pkg.dependencies.react },
		{ label: "Node", value: process.version },
		{ label: packageManager, value: packageManagerVersion },
		{ label: "OS", value: process.platform },
		{ label: "Arch", value: process.arch },
	],
};
