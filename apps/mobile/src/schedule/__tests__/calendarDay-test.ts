import {
  calendarDayToDate,
  dateToCalendarDay,
  getEndDay,
  getStartDay,
  getToday,
  getTomorrowStart,
  timestampToKstDateTime,
} from '../calendarDay';
import { formatDay, kstToTimestamp } from '../testing/sampleGame';

function getStartDate(kst: string, resetTime = '05:00') {
  return formatDay(getStartDay(kstToTimestamp(kst), resetTime));
}

function getEndDate(kst: string, resetTime = '05:00') {
  return formatDay(getEndDay(kstToTimestamp(kst), resetTime));
}

describe('달력 칸(design-rules.md 달력 칸)', () => {
  it('리셋 시각부터 새 칸', () => {
    expect(getStartDate('2026-11-05 04:59')).toBe('2026-11-04');
    expect(getStartDate('2026-11-05 05:00')).toBe('2026-11-05');
  });

  it('리셋이 04:00인 게임', () => {
    expect(getStartDate('2026-11-05 03:59', '04:00')).toBe('2026-11-04');
    expect(getStartDate('2026-11-05 04:00', '04:00')).toBe('2026-11-05');
  });

  it('리셋 정각에 끝나면 전날', () => {
    expect(getEndDate('2026-11-05 05:00')).toBe('2026-11-04');
    expect(getEndDate('2026-11-05 05:01')).toBe('2026-11-05');
  });

  it('문서의 예: 11/6 03:00 종료는 11/5', () => {
    expect(getEndDate('2026-11-06 03:00')).toBe('2026-11-05');
  });

  it('해가 바뀌는 새벽은 전해 12/31', () => {
    expect(getEndDate('2027-01-01 04:59')).toBe('2026-12-31');
  });
});

describe('오늘(design-rules.md 달력: 가장 늦은 리셋 시각에 전환)', () => {
  const games = [{ resetTime: '04:00' }, { resetTime: '05:00' }];

  it('00~05시에는 전날', () => {
    expect(formatDay(getToday(kstToTimestamp('2026-11-05 00:00'), games))).toBe('2026-11-04');
    expect(formatDay(getToday(kstToTimestamp('2026-11-05 04:30'), games))).toBe('2026-11-04');
    expect(formatDay(getToday(kstToTimestamp('2026-11-05 05:00'), games))).toBe('2026-11-05');
  });

  it('다음 전환은 05:00', () => {
    expect(getTomorrowStart(kstToTimestamp('2026-11-05 04:59'), games)).toBe(kstToTimestamp('2026-11-05 05:00'));
    expect(getTomorrowStart(kstToTimestamp('2026-11-05 05:00'), games)).toBe(kstToTimestamp('2026-11-06 05:00'));
  });
});

describe('달력 칸과 날짜 변환', () => {
  it('요일은 일요일이 0', () => {
    expect(calendarDayToDate(dateToCalendarDay(2026, 11, 5))).toEqual({
      year: 2026,
      month: 11,
      day: 5,
      weekday: 4,
      key: '2026-11-05',
    });
  });

  it('13월은 다음 해 1월', () => {
    expect(formatDay(dateToCalendarDay(2026, 13, 1))).toBe('2027-01-01');
  });
});

it('실제 날짜와 시각은 리셋과 상관없이 KST(design-rules.md 표시 시간대)', () => {
  expect(timestampToKstDateTime(kstToTimestamp('2026-11-06 03:05'))).toMatchObject({
    month: 11,
    day: 6,
    weekday: 5,
    hours: 3,
    minutes: 5,
  });
});
