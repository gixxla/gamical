import {
  calendarDateOf,
  gameDayOfDate,
  gameDayOfEnd,
  gameDayOfStart,
  nextDayChangeTimestamp,
  todayGameDay,
} from '../gameDay';
import { dateOf, timestampOf } from '../testing/sampleGame';

function startDate(kst: string, resetTime = '05:00') {
  return dateOf(gameDayOfStart(timestampOf(kst), resetTime));
}

function endDate(kst: string, resetTime = '05:00') {
  return dateOf(gameDayOfEnd(timestampOf(kst), resetTime));
}

describe('게임일(design-rules.md 게임일)', () => {
  it('리셋 시각부터 새 게임일', () => {
    expect(startDate('2026-11-05 04:59')).toBe('2026-11-04');
    expect(startDate('2026-11-05 05:00')).toBe('2026-11-05');
  });

  it('리셋이 04:00인 게임', () => {
    expect(startDate('2026-11-05 03:59', '04:00')).toBe('2026-11-04');
    expect(startDate('2026-11-05 04:00', '04:00')).toBe('2026-11-05');
  });

  it('리셋 정각에 끝나면 전날', () => {
    expect(endDate('2026-11-05 05:00')).toBe('2026-11-04');
    expect(endDate('2026-11-05 05:01')).toBe('2026-11-05');
  });

  it('문서의 예: 11/6 03:00 종료는 11/5', () => {
    expect(endDate('2026-11-06 03:00')).toBe('2026-11-05');
  });

  it('해가 바뀌는 새벽은 전해 12/31', () => {
    expect(endDate('2027-01-01 04:59')).toBe('2026-12-31');
  });
});

describe('오늘(design-rules.md 달력: 가장 늦은 리셋 시각에 전환)', () => {
  const games = [{ resetTime: '04:00' }, { resetTime: '05:00' }];

  it('00~05시에는 전날', () => {
    expect(dateOf(todayGameDay(timestampOf('2026-11-05 00:00'), games))).toBe('2026-11-04');
    expect(dateOf(todayGameDay(timestampOf('2026-11-05 04:30'), games))).toBe('2026-11-04');
    expect(dateOf(todayGameDay(timestampOf('2026-11-05 05:00'), games))).toBe('2026-11-05');
  });

  it('다음 전환은 05:00', () => {
    expect(nextDayChangeTimestamp(timestampOf('2026-11-05 04:59'), games)).toBe(timestampOf('2026-11-05 05:00'));
    expect(nextDayChangeTimestamp(timestampOf('2026-11-05 05:00'), games)).toBe(timestampOf('2026-11-06 05:00'));
  });
});

describe('게임일과 달력 날짜 변환', () => {
  it('요일은 일요일이 0', () => {
    expect(calendarDateOf(gameDayOfDate(2026, 11, 5))).toEqual({
      year: 2026,
      month: 11,
      day: 5,
      weekday: 4,
      key: '2026-11-05',
    });
  });

  it('13월은 다음 해 1월', () => {
    expect(dateOf(gameDayOfDate(2026, 13, 1))).toBe('2027-01-01');
  });
});
