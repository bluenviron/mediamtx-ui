// days are identified by the timestamp of their local midnight.

export const startOfDay = (timeMs: number): number => new Date(timeMs).setHours(0, 0, 0, 0);

// takes daylight saving changes into account, unlike adding 24 hours
export const addDays = (dayMs: number, count: number): number => {
	const date = new Date(dayMs);
	return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count).getTime();
};

export const startOfMonth = (timeMs: number, monthOffset = 0): number => {
	const date = new Date(timeMs);
	return new Date(date.getFullYear(), date.getMonth() + monthOffset, 1).getTime();
};
