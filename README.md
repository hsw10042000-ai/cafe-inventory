# 카페 재고 체크

`index.html`을 브라우저로 열면 바로 동작합니다. 설치나 빌드는 필요 없습니다.

- 주소: https://hsw10042000-ai.github.io/cafe-inventory/ — 폰에서 열고 "홈 화면에 추가"
- 품목 추가/삭제/순서 변경은 `index.html`의 `S` 배열을 수정 (자세한 구조는 CLAUDE.md)

## 직원끼리 입력값 공유 (구글 시트)

1. 구글 스프레드시트를 새로 만들고 **확장 프로그램 → Apps Script**
2. `apps-script.gs` 내용을 통째로 붙여넣고 `CODE`를 매장 코드로 바꾼 뒤 저장
3. **배포 → 새 배포 → 유형: 웹 앱**, 실행: *나*, 액세스: *모든 사용자* → 배포 → 권한 허용
4. 나온 웹 앱 URL(`https://script.google.com/macros/s/.../exec`)을 `index.html`의 `const API=''`에 넣고 다시 올리기
5. 앱 정보 화면에서 매장 코드 입력 → "코드 포함된 링크 복사"로 직원에게 공유
