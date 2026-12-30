export const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const SUNDAY = 0;
const SATURDAY = 6;

export const isWeekend = (weekday: number) => weekday === SUNDAY || weekday === SATURDAY;
