import I18nKey from "@/i18n/i18nKey";
import { i18n } from "@/i18n/translation";

export function getSiteRuntimeLabels(startDate: string, lastPostDate: number, now = new Date()) {
	const start = new Date(startDate);
	let years = now.getFullYear() - start.getFullYear();
	let months = now.getMonth() - start.getMonth();

	if (now.getDate() < start.getDate()) months--;
	if (months < 0) {
		months += 12;
		years--;
	}

	const daysSinceLastUpdate = Math.max(0, Math.floor((now.getTime() - lastPostDate) / 86400000));
	return {
		runningTime: `${Math.max(0, years)}年${months}个月`,
		lastUpdate: lastPostDate === 0
			? "—"
			: daysSinceLastUpdate === 0
				? i18n(I18nKey.today)
				: i18n(I18nKey.siteStatsDaysAgo).replace("{days}", String(daysSinceLastUpdate)),
	};
}
