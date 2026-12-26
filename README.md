# MiriStudy

미얀마 학생을 위한 온라인 강의 사이트입니다. 한국어(TOPIK, EPS-TOPIK), IELTS, GED, IGCSE를 다룹니다.

학생은 선생님을 고르고, 그 선생님의 커리큘럼에서 강좌를 사서 영상, 퀴즈, 교재를 씁니다. 선생님은 영상만 제공하고, 커리큘럼과 자료는 회사가 만듭니다.

설계와 단계별 계획은 `docs/superpowers/specs/2026-12-27-teacher-courses-design.md`에 있습니다. 지금은 1단계(선생님, 커리큘럼, 강좌 화면과 직원 관리)까지 만들었습니다. 결제는 아직 없습니다.

- 한 장 요약(영어): `docs/MiriStudy-summary.pdf`
- 제작 지시서(영어): `docs/BUILD_PROMPT.md`, 화면 디자인은 `docs/FRONTEND_PROMPT.md`

**공개 사이트에서는 로그인, 강사 모집, 결제가 꺼져 있습니다.** 미얀마 교육업 등록 여부를 확인하기 전에는 켜지 않습니다.

## 화면 구성

| 주소 | 화면 | 언어 |
|---|---|---|
| `#/` | 홈 (예시 데이터) | 3개 언어 |
| `#/courses`, `#/courses/teacher/<선생님>`, `#/courses/<강좌>` | 선생님과 강좌 목록, 선생님의 커리큘럼, 강좌 상세 (데이터베이스) | 3개 언어 |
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

예시 선생님과 강좌 3개를 넣거나 지우려면 `npm run api`를 끄고 아래를 실행합니다.

```
npm run samples -- add
npm run samples -- remove
```

데이터베이스와 올린 파일은 `.data` 폴더에 저장됩니다. 이 폴더는 GitHub에 올라가지 않습니다.

학생 회원가입은 두 창만 실행하면 `http://localhost:5173/#/register`에서 바로 해 볼 수 있습니다.

## 회원가입과 로그인

- **학생**은 이름, 전화번호, 비밀번호로 직접 가입합니다. 구매한 강좌가 학생 화면에 나타납니다. 결제를 연결하기 전에는 직원만 강좌를 줄 수 있습니다.
- **강사와 직원**은 직원이 보낸 일회용 링크로만 가입합니다. 학생으로 먼저 가입한 사람도 링크를 열면 강사나 직원으로 바뀝니다.
- 전화번호를 문자로 확인하지 않습니다. 직접 가입한 사람은 직원 화면에 "전화번호 미확인"으로 표시됩니다.
- 비밀번호를 잊으면 직원이 재설정 링크를 만들어 보냅니다.
- `REGISTRATION_OPEN=0`으로 회원가입만 닫을 수 있습니다.

공개 사이트에서 켜려면 `DATABASE_URL`, `APP_SECRET`, `VITE_ACCOUNTS=1`을 설정하고 다시 배포해야 합니다.

## 선생님과 강좌 올리기

직원 화면(`#/staff/catalogue`)에서 선생님, 커리큘럼 단계, 강좌, 강의 목록, 가격을 입력합니다. '사이트에 공개'를 켜기 전에는 직원에게만 보입니다. 가격을 비워 두면 '가격 준비 중'으로 나옵니다.

## 강의 자료를 만드는 순서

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
| 선생님, 커리큘럼, 강좌 | `teachers`, `stages`, `courses` |
| 강의 제작 | `submissions`, `materials`, `ai_runs` |
| 공개 강의, 수강, 퀴즈 결과 | `lessons`, `enrollments`, `quiz_attempts` |
| 원본 영상 / 공개 영상 / PDF | 파일 폴더 `raw-video` / `published-video` / `materials` |

비밀번호는 되돌릴 수 없는 값(해시)으로만 저장합니다. 관리자도 볼 수 없으며, 잊어버리면 재설정 링크를 새로 만듭니다.
표 구조는 `server/db/migrations` 폴더에 있습니다. 구조를 바꿀 때는 있는 파일을 고치지 말고 다음 번호의 파일을 추가합니다.

## 설정

`.env.example`에 설명이 있습니다. 실제 값은 GitHub에 올리지 않습니다.
AI 연결에는 `ANTHROPIC_API_KEY`가 필요합니다. 연결하지 않아도 나머지 기능은 작동합니다.

## 검사

```
npm run lint
npm test
npm run test:browser
```

`test:browser`는 `npm run dev`를 켜고 `npm run api`를 끈 상태에서 실행합니다.

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 선생님, 강좌, 강의 목록 | 직원 화면 `#/staff/catalogue` |
| 개설 예정 강좌 | `src/data/courses.js` |
| 시험 정보, 선생님, 환불, 자주 묻는 질문, 수준 확인 문제 | `src/data/info.js` |
| 홈 화면 예시 | `src/data/homepageData.js` |
| 대시보드, 강의실, 퀴즈 예시 | `src/data/dashboardData.js`, `coursesData.js`, `classroomData.js`, `quizzesData.js` |
| 오류 문구 | `src/lib/errors.js` |
| 화면 문구 | 각 화면 파일의 `TEXT` |
| 색과 배치 | `src/index.css`, `src/study/study.css`, `src/account/account.css` |

문구는 `L('미얀마어', '영어', '한국어')` 순서로 적습니다. 미얀마어는 문어체(-သည်)가 아니라 공손한 구어체(-ပါတယ်)로 씁니다. 기본 언어는 영어이고, 한국어는 운영자 검토용입니다.

## 공개 전에 할 일

- 미얀마어 문구를 원어민이 검수합니다.
- 교육업 등록, 개인정보, 강사 약관, 환불 규정을 미얀마 변호사에게 확인합니다.
- 운영용 데이터베이스와 영상 저장 서비스를 정합니다. 지금 영상과 PDF는 서버 컴퓨터의 디스크에 저장되므로 Vercel에서는 업로드가 작동하지 않습니다.
- 데이터베이스 백업과 복구를 시험합니다.
- 시험 정보를 공식 사이트와 다시 비교하고 `CHECKED_ON` 날짜를 바꿉니다.
- 예시 선생님과 강좌를 지웁니다(`npm run samples -- remove`).
- 홈의 학생 수, 평점, 강사 이름은 지어낸 예시입니다. 실제 기록으로 바꾸거나 지웁니다.
- `index.html`의 `noindex` 줄을 지웁니다.
