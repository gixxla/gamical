import type { MarkerKind } from './calendarTypes';

// 여러 마커를 Path 하나로 합치려면 시작점만 절대 좌표이고 나머지는 상대 좌표여야 함.
// 임시 도형이며, 실제 아이콘도 같은 형태로 변환 필요
export function markerPath(kind: MarkerKind, left: number, top: number, size: number): string {
  const r = size / 2;
  if (kind === 'pickup') return circlePath(left + r, top + r, r * 0.84);
  if (kind === 'event') return `M${left + r} ${top}l${r} ${r}l${-r} ${r}l${-r} ${-r}z`;

  const u = size / 24;
  return (
    `M${left + 12 * u} ${top + 21 * u}` +
    `c${-7 * u} ${-6 * u} ${-10 * u} ${-9 * u} ${-10 * u} ${-13 * u}` +
    `a${5 * u} ${5 * u} 0 0 1 ${10 * u} ${-2 * u}` +
    `a${5 * u} ${5 * u} 0 0 1 ${10 * u} ${2 * u}` +
    `c0 ${4 * u} ${-3 * u} ${7 * u} ${-10 * u} ${13 * u}z`
  );
}

export function circlePath(centerX: number, centerY: number, r: number): string {
  return `M${centerX - r} ${centerY}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
}

export function capsulePath(left: number, top: number, width: number, height: number): string {
  const r = height / 2;
  const straight = width - height;
  return `M${left + r} ${top}h${straight}a${r} ${r} 0 0 1 0 ${height}h${-straight}a${r} ${r} 0 0 1 0 ${-height}z`;
}
