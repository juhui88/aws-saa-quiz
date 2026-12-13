# AWS SAA-C03 Quiz

AWS Solutions Architect Associate (SAA-C03) 문제 724개를 웹에서 푸는 개인 학습용 사이트.

- **실전 모의고사**: 65문항 / 130분, 제출 후 채점, 🚩 검토 표시, 합격선 72%
- **랜덤 10문제**: 바로 채점, "안 푼 문제만" 옵션
- **전체 문제**: Q1부터 순서대로, 마지막 위치 기억, 번호로 이동
- **오답노트**: 틀린 문제 자동 저장, 연속 2번 맞히면 졸업
- **북마크 · 메모**, **진도 대시보드**, **백업 내보내기/불러오기**
- 단축키: `1~6`/`A~F` 보기 선택, `Enter` 확인·다음, `←/→` 이동

풀이 기록은 서버 없이 브라우저 localStorage에만 저장됩니다.

## 개발

```bash
npm install
npm run dev          # http://localhost:3000
npm run build:data   # data/source → public/data/questions.json, public/q/*
npm run build        # 정적 사이트 → out/
```

### 문제 데이터

| 파일 | 내용 |
| --- | --- |
| `data/source/questions.md` | 원본 문제집 (이미지는 base64 로 포함) |
| `data/source/answer-sheet.jpg` | 원본 정답표 |
| `data/source/answers.txt` | 정답표를 옮겨 적은 것 (`문항ID 정답`) |
| `scripts/build-data.mjs` | 파싱 + 검증 (정답 누락, 보기에 없는 정답, "N개 선택" 표기와 정답 개수 불일치) |

- Q354 (2)는 Q354 (1)과 같은 문제가 중복된 것이라 제외했습니다.
- 원본에는 Q355, Q662가 없습니다.
- 해설은 원본에 없습니다.

## 배포 (S3 + CloudFront)

구성: `out/` → 비공개 S3 버킷 → CloudFront (OAC) → `https://xxxx.cloudfront.net`

### 1. 인프라 만들기 (한 번만)

```bash
aws cloudformation deploy \
  --stack-name aws-saa-quiz \
  --template-file infra/cloudfront-site.yml \
  --capabilities CAPABILITY_IAM \
  --region ap-northeast-2

aws cloudformation describe-stacks --stack-name aws-saa-quiz \
  --query "Stacks[0].Outputs" --output table
```

계정에 GitHub OIDC provider가 이미 있으면 `--parameter-overrides CreateGitHubOidcProvider=false` 를 붙이세요.

템플릿이 만드는 것:
- S3 버킷: 퍼블릭 접근 차단, CloudFront OAC 로만 읽기 가능
- CloudFront 배포: HTTPS 리다이렉트, `/all/` → `/all/index.html` 로 바꾸는 CloudFront Function
- GitHub Actions 용 IAM 역할 (OIDC): 이 레포의 `main` 브랜치만 assume 가능, 버킷 업로드와 캐시 무효화 권한만 있음

### 2. GitHub 레포 변수 설정

Settings → Secrets and variables → Actions → **Variables** 에 Outputs 값을 넣습니다.

| 변수 | 값 |
| --- | --- |
| `AWS_ROLE_ARN` | `DeployRoleArn` |
| `AWS_REGION` | `ap-northeast-2` |
| `S3_BUCKET` | `BucketName` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `DistributionId` |

이후 `main` 에 push 하면 `.github/workflows/deploy.yml` 이 빌드 → S3 업로드 → CloudFront 무효화를 합니다.

### 수동 배포

```bash
npm run build
aws s3 sync out/ s3://<BucketName> --delete
aws cloudfront create-invalidation --distribution-id <DistributionId> --paths "/*"
```
