# 004 · holiday.json 필수 파일로 변경

- **날짜**: 2026-12-28
- **관련 PR**: [#19](https://github.com/gixxla/gamical/pull/19)
- **바뀐 문서**: erd.md 저장소 구조와 검사, api-spec.md GET /data/manifest.json 응답
- **이전 결정**: holiday.json이 없으면 공휴일 없이 배포. manifest의 holiday는 null
- **새 결정**: holiday.json이 없으면 검사 실패. manifest의 holiday는 항상 파일 이름
- **이유**: 공휴일 자동 수집으로 파일이 항상 있음. 실수로 지워진 채 배포되어 앱에서 공휴일이 사라지는 것 방지
