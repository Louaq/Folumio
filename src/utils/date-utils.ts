import { siteConfig } from "@/config/siteConfig";

const dateFormatter = new Intl.DateTimeFormat("sv-SE", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	timeZone: siteConfig.timezone,
});

export function formatDateToYYYYMMDD(date: Date): string {
	return dateFormatter.format(date);
}

const monthDayFormatter = new Intl.DateTimeFormat("zh-CN", {
	month: "long",
	day: "numeric",
	timeZone: siteConfig.timezone,
});

export function formatDateMonthDay(date: Date): string {
	return monthDayFormatter.format(date);
}

const timezoneOffsetFormatter = new Intl.DateTimeFormat("en-US", {
	timeZone: siteConfig.timezone,
	timeZoneName: "longOffset",
});

export function normalizePostDate(date: Date): Date {
	// YAML 将无时区的时间按 UTC 解析，需要按站点时区解释原始年月日时分。
	const offset = timezoneOffsetFormatter.formatToParts(date)
		.find((part) => part.type === "timeZoneName")!.value.replace("GMT", "") || "Z";
	return new Date(date.toISOString().slice(0, -1) + offset);
}

const dateTooltipFormatter = new Intl.DateTimeFormat("zh-CN", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	weekday: "long",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
	timeZone: siteConfig.timezone,
	timeZoneName: "long",
});

export function formatDateTooltip(date: Date, label: "创建于" | "修改于"): string {
	return `${label}${dateTooltipFormatter.format(date)}`;
}
