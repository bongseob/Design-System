# DailyMaker Design System (DMDS)

토스 디자인 시스템(TDS)의 명확한 정보 위계와 토큰 기반 확장성을 참조하여, **신뢰와 명료함 중심의 모던 뱅킹**을 목표로 설계한 금융 특화 디자인 시스템입니다.

자세한 디자인 원칙, 파운데이션 규격, 금융 UX 라이팅 가이드는 [DESIGN.md](./DESIGN.md)에서 확인할 수 있습니다.

---

## 쇼케이스 배포 정보 (GitHub Pages)

- **라이브 쇼케이스 URL**: https://bongseob.github.io/Design-System/
- **배포 방식**: GitHub Pages (`Source: GitHub Actions`)
- **워크플로우 파일**: [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)
- **배포 트리거**: `main` 브랜치 푸시(`push`) 또는 GitHub Actions 탭에서 수동 실행(`workflow_dispatch`)
- **배포 포함 범위**: 루트 쇼케이스 정적 파일 (`index.html`, `tokens/`, `components/`)

### 쇼케이스에서 바로 체험할 수 있는 기능
- 라이트 모드 ↔ 다크 모드 실시간 전환
- 금융 수익률 시맨틱 팔레트 전환: **한국형(상승 빨강 / 하락 파랑) ↔ 글로벌형(상승 초록 / 하락 빨강)**
- 컬러 스와치 클릭 시 CSS 토큰명 클립보드 복사 및 토스트 알림
- 금융 금액 입력기 (천 단위 자동 콤마, 실시간 한글 금액 병기, 한도 초과 검증)
- DailyMaker 뱅킹 모바일 앱 데모 (홈/잔액 숨김 마스킹 → 송금/적정 마찰 바텀시트 → 실시간 거래내역 연동)

---

## 폴더 구조

```text
DesignSystem/
├── README.md                              # 프로젝트 개요 및 배포 정보
├── DESIGN.md                              # 디자인 원칙, 토큰 규격, 금융 UX 라이팅 가이드
├── index.html                             # 인터랙티브 웹 쇼케이스 & 모바일 금융 앱 데모
├── tokens/
│   ├── tokens.json                        # W3C Design Tokens 포맷 JSON 명세
│   └── tokens.css                         # CSS Custom Properties (--dm-* 라이트/다크/금융 팔레트)
├── components/
│   ├── components.css                     # 핵심 금융 UI 컴포넌트 스타일
│   └── components.js                      # 금액 포맷/한글 변환, 바텀시트, 토스트, 데모 인터랙션
├── packages/
│   └── react/                             # @dailymaker/design-system-react (React + TypeScript)
└── .github/
    └── workflows/
        └── deploy-pages.yml               # GitHub Pages 자동 배포 워크플로우
```

---

## 로컬 실행 방법

### 1. 순수 웹 쇼케이스
별도 빌드 없이 루트의 `index.html`을 브라우저에서 바로 열어 확인할 수 있습니다.

### 2. React / TypeScript 컴포넌트 패키지 (`packages/react`)

```powershell
# 의존성 설치
npm --prefix packages/react install

# 로컬 React 데모 앱 실행
npm --prefix packages/react run dev

# TypeScript 타입 검사 및 라이브러리 빌드
npm --prefix packages/react run typecheck
npm --prefix packages/react run build
```
