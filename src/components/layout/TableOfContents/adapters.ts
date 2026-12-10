import { atom } from "nanostores";
import I18nKey from "@/i18n/i18nKey";
import { i18n } from "@/i18n/translation";

const keys = {
	"toc.title": I18nKey.tableOfContents,
	"toc.empty": I18nKey.tocEmpty,
	"toc.sectionProgress": I18nKey.tocSectionProgress,
};

export function useTranslation() {
	return { t: (key: keyof typeof keys) => i18n(keys[key]) };
}

export const $isDrawerOpen = atom(false);
