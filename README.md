# Stacknote · RBAC & Helm

[학습 앱 열기](https://crc1217dev.github.io/rbac-helm-til/)

SolidJS와 Vite로 만든 한국어 학습 SPA입니다. 흐름도의 각 단계를 누르면 설명이 바뀝니다. 퀴즈를 맞힌 단원과 테마는 현재 브라우저의 localStorage에 저장합니다.

- [RBAC](https://crc1217dev.github.io/rbac-helm-til/#rbac) · Kubernetes RBAC, EKS Access Entry, Spring Security, Supabase, API Gateway와 Lambda
- [Helm](https://crc1217dev.github.io/rbac-helm-til/#helm) · 차트, IRSA, AWS Load Balancer Controller, ALB, 장애 진단과 롤백

예제는 개념 학습용입니다. 앱은 AWS에 연결하지 않습니다. 명령을 직접 실행하기 전에 대상 계정과 컨텍스트, 버전 및 비용을 확인하세요.

## 로컬 실행

.node-version에 지정한 Node.js에서 npm ci 후 npm run dev를 실행합니다. npm run build는 dist를 만들고 정적 파일 경로와 단원 데이터를 검사합니다. npm run preview로 결과를 확인합니다.

## 배포

main에 푸시하면 GitHub Actions가 빌드하고 GitHub Pages에 dist만 배포합니다. Actions 탭에서 수동 재실행도 가능합니다. Pages의 소스는 GitHub Actions입니다. 상대 경로와 해시 라우팅을 사용해 저장소 하위 경로에서 단원별 새로고침을 지원합니다.

Solid 1용 vite-plugin-solid의 peer dependency 범위에 맞추어 Solid 1을 사용합니다. jsdom 재정의는 빌드 도구가 parse5 수정 버전을 사용하도록 유지합니다.

## 실습 안내

각 단원의 **실습 따라하기**에서 준비물, 단계별 명령, 예상 결과와 오류 해결 방법을 확인합니다. 터미널은 Bash 기준입니다. IRSA → 컨트롤러 → ALB 순서로 진행하고 정리는 역순으로 진행합니다. 전용 테스트 환경을 사용하세요. 클라우드 작업에는 권한 및 비용이 필요할 수 있습니다.

Linux 빌드에서 Bash 구문과 로컬 Lambda 모의 이벤트를 검사합니다. CI가 EKS, Supabase 또는 AWS API에 실습 요청을 보내지는 않습니다.
