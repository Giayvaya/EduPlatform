# MiriStudy

미얀마 학생을 위한 온라인 강의 사이트입니다. 한국어(TOPIK, EPS-TOPIK), IELTS, GED, IGCSE를 다룹니다.

강사가 강의 영상을 보내면, 회사가 사이트에 올리고 강의 자료 PDF, 교재, 퀴즈, 핵심 요약을 만들어 함께 제공합니다.

- 한 장 요약(영어): `docs/MiriStudy-summary.pdf`
- 제작 지시서(영어): `docs/BUILD_PROMPT.md`, 화면 디자인은 `docs/FRONTEND_PROMPT.md`

**공개 사이트에서는 로그인, 강사 모집, 결제가 꺼져 있습니다.** 미얀마 교육업 등록 여부를 확인하기 전에는 켜지 않습니다.

## 화면 구성

| 주소 | 화면 | 언어 |
|---|---|---|
| `#/`, `#/courses` | 홈, 강좌 목록 (예시 데이터) | 3개 언어 |
| `#/lectures`, `#/lectures/korean-intro` | 영상 강의 예시 3개: 영상과 자막, 짧은 요약, 퀴즈, 시험, 교재, 선생님용 자료 | 3개 언어 |
| `#/dashboard` | 대시보드 예시: 내 강좌, 일정, 노트, 설정 | 3개 언어 |
| `#/classroom/...`, `#/quizzes` | 온라인 강의실, 퀴즈와 시험 (예시 데이터) | 3개 언어 |
| `#/free`, `#/level-test`, `#/exams`, `#/plans`, `#/teachers`, `#/help` | 무료 강의, 수준 확인, 시험 안내, 개설 예정 강좌, 선생님, 도움말 | 3개 언어 |
| `#/login`, `#/register`, `#/learn`, `#/studio`, `#/staff` | 로그인, 회원가입, 학생, 강사, 직원 화면 (로그인이 켜져 있을 때만) | 3개 언어 |

예시 데이터의 진도, 노트, 퀴즈 기록은 방문자의 브라우저에만 저장됩니다.

`main`에 올리면 GitHub Pages가 자동으로 다시 배포됩니다. Vercel은 `vercel deploy`로 따로 배포합니다.

## 내 컴퓨터에서 실행

```
npm install
npm run admin -- "09..." "이름"
```

두 번째 명령이 관리자 가입 링크를 만듭니다. 그다음 창을 두 개 열어 하나씩 실행하고, 링크를 열어 비밀번호를 정합니다.

```
npm run api
npm run dev
```

데이터베이스와 올린 파일은 `.data` 폴더에 저장됩니다. 이 폴더는 GitHub에 올라가지 않습니다.

학생 회원가입은 두 창만 실행하면 `http://localhost:5173/#/register`에서 바로 해 볼 수 있습니다.

## 회원가입과 로그인

- **학생**은 이름, 전화번호, 비밀번호로 직접 가입합니다. 강좌는 가입한 뒤 직원이 열어 줍니다.
- **강사와 직원**은 직원이 보낸 일회용 링크로만 가입합니다. 학생으로 먼저 가입한 사람도 링크를 열면 강사나 직원으로 바뀝니다.
- 전화번호를 문자로 확인하지 않습니다. 직접 가입한 사람은 직원 화면에 "전화번호 미확인"으로 표시됩니다.
- 비밀번호를 잊으면 직원이 재설정 링크를 만들어 보냅니다.
- `REGISTRATION_OPEN=0`으로 회원가입만 닫을 수 있습니다.

공개 사이트에서 켜려면 `DATABASE_URL`, `APP_SECRET`, `VITE_ACCOUNTS=1`을 설정하고 다시 배포해야 합니다.

## 일하는 순서

1. **강사 지원**: 직원이 지원서를 검토하고 승인하면 일회용 가입 링크가 나옵니다. Telegram이나 Viber로 보냅니다.
2. **강의 접수**: 강사가 영상과 강의 내용(대본이나 메모)을 보냅니다.
3. **제작**: 직원이 AI로 요약, 강의 자료, 교재, 퀴즈 초안을 만듭니다. 직접 쓸 수도 있습니다.
4. **검토**: 직원이 읽고 고친 뒤 승인합니다. 승인하지 않은 자료는 학생에게 보이지 않습니다.
5. **공개**: 네 가지 자료와 PDF가 모두 준비되어야 공개할 수 있습니다.

## 저장 공간

| 무엇 | 어디에 |
|---|---|
| 계정, 로그인 기록 | 데이터베이스 `users`, `sessions`, `invites`, `login_attempts` |
| 강사 지원, 약관 동의 | `applications`, `instructors` |
| 강의 제작 | `submissions`, `materials`, `ai_runs` |
| 공개 강의, 수강, 퀴즈 결과 | `lessons`, `enrollments`, `quiz_attempts` |
| 원본 영상 / 공개 영상 / PDF | 파일 폴더 `raw-video` / `published-video` / `materials` |

비밀번호는 되돌릴 수 없는 값(해시)으로만 저장합니다. 관리자도 볼 수 없으며, 잊어버리면 재설정 링크를 새로 만듭니다.
표 구조는 `server/db/migrations` 폴더에 있습니다(`001_init.sql`, `002_register.sql`). 구조를 바꿀 때는 있는 파일을 고치지 말고 다음 번호의 파일을 추가합니다.

## 설정

`.env.example`에 설명이 있습니다. 실제 값은 GitHub에 올리지 않습니다.
AI 연결에는 `ANTHROPIC_API_KEY`가 필요합니다. 연결하지 않아도 나머지 기능은 작동합니다.

## 검사

```
npm run lint
npm test
npm run test:browser
```

`test:browser`는 `npm run dev`를 켜고 `npm run api`를 끈 상태에서 실행합니다. 끝에 사이트 주소, 사진 폴더, `lessons` 또는 `site`를 붙이면 둘로 나눠 동시에 돌릴 수 있습니다.

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 강좌, 강의 목차 | `src/data/courses.js` |
| 영상 강의 예시 | `src/data/lectures.js`, `src/data/lectureContent.js`. 고친 뒤 `npm run lectures`로 영상, 자막, PDF를 다시 만듭니다(Chrome과 ffmpeg 필요). |
| 시험 정보, 선생님, 환불, 자주 묻는 질문, 수준 확인 문제 | `src/data/info.js` |
| 홈 화면, 강좌 목록 예시 | `src/data/homepageData.js`, `src/data/coursesData.js` |
| 대시보드, 강의실, 퀴즈 예시 | `src/data/dashboardData.js`, `classroomData.js`, `quizzesData.js` |
| 오류 문구 | `src/lib/errors.js` |
| 화면 문구 | 각 화면 파일의 `TEXT` |
| 색과 배치 | `src/index.css`, `src/study/study.css`, `src/account/account.css` |

문구는 `L('미얀마어', '영어', '한국어')` 순서로 적습니다. 미얀마어는 문어체(-သည်)가 아니라 공손한 구어체(-ပါတယ်)로 씁니다. 기본 언어는 영어이고, 한국어는 운영자 검토용입니다.
강좌를 추가하면 데이터베이스의 `courses` 표에도 같은 `slug`로 추가합니다.

## 공개 전에 할 일

- 미얀마어 문구를 원어민이 검수합니다.
- 교육업 등록, 개인정보, 강사 약관, 환불 규정을 미얀마 변호사에게 확인합니다.
- 운영용 데이터베이스와 영상 저장 서비스를 정합니다. 지금 영상과 PDF는 서버 컴퓨터의 디스크에 저장되므로 Vercel에서는 업로드가 작동하지 않습니다.
- 데이터베이스 백업과 복구를 시험합니다.
- 시험 정보를 공식 사이트와 다시 비교하고 `CHECKED_ON` 날짜를 바꿉니다.
- 홈과 강좌 목록의 학생 수, 평점, 강사 이름은 지어낸 예시입니다. 실제 기록으로 바꾸거나 지웁니다.
- 영상 강의 3개와 선생님 A, B, C도 지어낸 예시입니다. 실제 강의가 생기면 바꾸고, 정답이 있는 시험지는 선생님만 볼 수 있게 합니다.
- `index.html`의 `noindex` 줄을 지웁니다.
