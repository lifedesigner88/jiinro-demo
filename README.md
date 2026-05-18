# jiinro-demo

로그인 없이 외부에 공유할 수 있는 진로 리포트 정적 데모입니다.

## Pages

- `/` — 1차 데모 / 2차 데모 선택 화면
- `/demo1` — 1차 데모 질문 화면
- `/demo1/summary` — 1차 데모 요약 리포트
- `/demo1/detail` — 1차 데모 상세 리포트
- `/demo0425` — 2차 데모 요약 리포트
- `/demo0425/questions` — 2차 데모 질문 확인
- `/demo0425/full-report` — 2차 데모 전체 리포트

## Local

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3410`.

## Static Build

```bash
pnpm build
```

The static output is generated in `dist/`.

## GitHub Pages

Pushes to `main` run `.github/workflows/deploy.yml` and publish the static build to GitHub Pages.
