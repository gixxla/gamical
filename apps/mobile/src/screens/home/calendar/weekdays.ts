export const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const SUNDAY = 0;
const SATURDAY = 6;

export function isWeekend(weekday: number) {
  return weekday === SUNDAY || weekday === SATURDAY;
}
