import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { LinkPreset, type NavBarLink } from "@/types/config";

export const LinkPresets: { [key in LinkPreset]: NavBarLink } = {
	[LinkPreset.Home]: {
		name: i18n(I18nKey.home),
		url: "/",
		icon: "tabler:home",
	},
	[LinkPreset.About]: {
		name: i18n(I18nKey.about),
		url: "/about/",
		icon: "tabler:user",
	},
	[LinkPreset.Archive]: {
		name: i18n(I18nKey.archive),
		url: "/archive/",
		icon: "tabler:archive",
	},
	[LinkPreset.Articles]: {
		name: i18n(I18nKey.articles),
		url: "/archive/",
		icon: "tabler:files",
		children: [LinkPreset.Archive, LinkPreset.Categories, LinkPreset.Tags],
	},
	[LinkPreset.Essays]: {
		name: i18n(I18nKey.essays),
		url: "/essays/",
		icon: "tabler:file-pencil",
	},
	[LinkPreset.Friends]: {
		name: i18n(I18nKey.friends),
		url: "/friends/",
		icon: "tabler:link",
	},
	[LinkPreset.Watchlist]: {
		name: i18n(I18nKey.watchlist),
		url: "/watchlist/",
		icon: "tabler:movie",
	},
	[LinkPreset.Categories]: {
		name: i18n(I18nKey.categories),
		url: "/categories/",
		icon: "tabler:folder-open",
	},
	[LinkPreset.Tags]: {
		name: i18n(I18nKey.tags),
		url: "/tags/",
		icon: "tabler:tag",
	},
};
