/** 计算站点运行总天数及年、月、日分解。 */
export function calcRuntime(start: Date, now: Date) {
	let years = now.getFullYear() - start.getFullYear();
	let months = now.getMonth() - start.getMonth();
	let days = now.getDate() - start.getDate();

	if (days < 0) {
		// 借上个月的天数
		const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
		days += lastMonth.getDate();
		months--;
	}
	if (months < 0) {
		months += 12;
		years--;
	}

	const totalDays = Math.max(
		0,
		Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
	);

	return {
		years: Math.max(0, years),
		months: Math.max(0, months),
		days: Math.max(0, days),
		totalDays,
	};
}
