# dsh-emergency-plan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 법규 시효 경보(2026-05-01)**: 위험화학물질 비상대응계획 조항은 2026-05-01 시행된 『중화인민공화국 위험화학물질안전법』(주석령 제64호)에 맞춰야 하며 기존 조례는 폐지되었습니다.

## 개요

`dsh-emergency-plan`은 안전 관리자와 비상계획 작성자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 점검 플러그인입니다. JSON/YAML 장·절 트리 또는 Markdown/텍스트 개요를 읽어 **GB/T 29639-2020** 기반 9개 데이터 주도 규칙(`EP-001`–`EP-009`)으로 종합·전문·현장조치 3유형 계획의 필수 요소, 빈 장, 순서, 중복 제목을 페이지 또는 행 번호 단위로 찾아냅니다.

![dsh-emergency-plan 도구 카드](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

### 2. 오프라인 빠른 검증 실행

빌드 후 기본 제공 샘플 `samples/quickstart/input/EP-001-unsafe.json`을 실행합니다:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 요약 출력: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0`(`skipped: 5`).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

DeepSeek Harness 대화창에 입력합니다:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 핵심 기능

- **유형별 GB/T 29639-2020 요소 점검**: 전문 계획(`EP-001`, 7.1–7.4), 종합 계획(`EP-002`, 6.1–6.5의 현행 5요소), 현장 조치 계획(`EP-003`, 8.1–8.4)을 검증하며 본문이 비어 있는 제목도 탐지합니다.
- **3단계 제목 매칭 및 페이지/행 위치 추적**: 번호 접두사를 제거해 정규화·포함·소편집거리로 별칭을 매칭하며, `page`가 없으면 `line`으로 자동 폴백합니다.
- **데이터 기반 규칙 팩 및 인용 가드**: 모든 요소 목록과 별칭이 `rules/emergency-plan.yaml`에 정의되며 로드 시 인용 길이와 심각도 상한을 검증합니다.
- **선택적 첨부·버전 점검**: `EP-009`(첨부 8종)와 `EP-008`(버전 표기)은 명시적 활성화 전까지 `skipped[]`에 기록됩니다.

## 작동 방식

![dsh-emergency-plan 워크플로 다이어그램](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`에서 JSON/YAML 장·절 트리나 Markdown/텍스트 개요를 읽기 전용으로 로드합니다.
2. `planType`에 따라 요소 목록을 선택하고 제목 3단계 별칭 매칭과 본문 비공백 여부를 검사합니다.
3. 횡단 검사(`EP-004`–`EP-009`)를 수행하여 `issues[]`와 `skipped[]`를 분리합니다.
4. 조항 출처, 위치 정보, 파싱 `warnings`가 포함된 `markdown`, `reportJson`, `summary`를 반환합니다.

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용(`R0`) 도구 1개를 등록합니다:

| 도구 이름 | 권한 등급 | 주요 역할 |
| --- | --- | --- |
| `emergency_plan` | `R0`(읽기 전용) | 로컬 비상계획을 읽어 GB/T 29639-2020 요소 완결성과 페이지/행 위치를 검증 |

전체 파라미터와 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

주요 설정 항목은 다음과 같습니다:

| 설정 항목 | 유형 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | 플러그인 루트 기준 YAML 규칙 팩 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 추가할 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

규칙별 옵션은 [docs/configuration.md](docs/configuration.md)에서 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 및 읽기 전용**: 원본 파일을 변경하지 않으며 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **권고성 차이만 보고**: GB/T 29639-2020은 권장 국가표준이므로 요소 누락은 `warn`으로 표시되며 기술적 적정성이나 법적 준수는 판정하지 않습니다.
- **페이지 번호는 위치 보조용**: `EP-005`와 `EP-006`은 `info` 상한이며 페이지가 없으면 행 번호로 폴백합니다.
- **작성 지침과 평가 지침 구분**: 본 플러그인은 **GB/T 29639-2020** 기준이며 평가 지침은 **YJ/T 9011-2019**(구 AQ/T 9011-2019)로 개편되었습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)

## 확장 및 고급 사용법

- **기관별 제목 별칭 추가**: `rules/emergency-plan.yaml`을 복사해 `elements[].aliases`를 확장하고 `rulesFile`로 지정하세요.
- **첨부·버전 감사 활성화**: `EP-009`의 `requireAttachments: true`와 `EP-008`의 `versionPatterns`를 설정하세요.
- **제거**: `dsh plugin --profile <name> remove dsh-emergency-plan`을 실행하세요.

## FAQ

**1. 종합 비상계획이 기존 8요소가 아니라 5요소만 점검하는 이유는 무엇인가요?**
8요소는 폐지된 GB/T 29639—2013 기준이며, 현행 **GB/T 29639-2020** 제6장은 5개 상위 요소(6.1–6.5)를 규정합니다.

**2. `EP-008`과 `EP-009`가 기본적으로 `skipped`에 표시되는 이유는?**
본문만 제출하는 경우가 많고 버전 표기 규칙이 기관마다 다르므로, 명시 설정 전까지 오탐 방지를 위해 `skipped`로 처리됩니다.

**3. 페이지 번호가 없는 Markdown 계획도 점검할 수 있나요?**
네. 제목 기준으로 장·절 트리를 구성하고 행 번호로 폴백합니다.

## 생태계 및 상호운용성

PerryLink DSH 플러그인 제품군에 속하며 `dsh-drill-script-check`, `dsh-hidden-risk-map`, `dsh-rulefile-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다.

본 프로젝트는 [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
