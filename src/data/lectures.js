import { L } from '../lib/lang.js'

// Three made-up recorded lessons that show the service. The teachers are not real people.
// The videos, captions and PDFs are made from lectureContent.js by `npm run lectures`.
export const LECTURES = [
  {
    id: 'korean-intro',
    lang: 'ko',
    subject: L('ကိုရီးယားစာ', 'Korean', '한국어'),
    title: L('ကိုရီးယားလို မိတ်ဆက်ကြမယ်', 'Introduce yourself in Korean', '한국어로 자기소개하기'),
    about: L(
      '저는 … 입니다 ကို သုံးပြီး နာမည်နဲ့ အလုပ်အကိုင်ကို ပြောတတ်လာပါမယ်။',
      'Say your name and your job with 저는 … 입니다.',
      '‘저는 … 입니다’로 이름과 직업을 말합니다.',
    ),
    teacher: L('နမူနာဆရာ A', 'Sample teacher A', '예시 선생님 A'),
    level: L('အခြေခံ', 'Beginner', '입문'),
  },
  {
    id: 'english-tenses',
    lang: 'en',
    subject: L('အင်္ဂလိပ်စာ', 'English', '영어'),
    title: L('Past simple လား၊ Present perfect လား', 'Past simple or present perfect?', '과거형일까, 현재완료일까?'),
    about: L(
      'I went နဲ့ I have gone ကို ဘယ်အချိန်မှာ သုံးရမလဲ ခွဲတတ်လာပါမယ်။',
      'Know when to say I went and when to say I have gone.',
      'I went와 I have gone을 언제 쓰는지 구별합니다.',
    ),
    teacher: L('နမူနာဆရာ B', 'Sample teacher B', '예시 선생님 B'),
    level: L('အလယ်အလတ်', 'Intermediate', '중급'),
  },
  {
    id: 'japanese-this-that',
    lang: 'ja',
    subject: L('ဂျပန်စာ', 'Japanese', '일본어'),
    title: L('これ၊ それ၊ あれ ကို ခွဲသုံးကြမယ်', 'This and that: これ, それ, あれ', '이것, 그것, 저것: これ, それ, あれ'),
    about: L(
      'ပစ္စည်းတစ်ခုကို ညွှန်ပြပြီး ဘာလဲလို့ မေးတတ်၊ ဖြေတတ်လာပါမယ်။',
      'Point at a thing, ask what it is, and answer.',
      '물건을 가리키며 무엇인지 묻고 대답합니다.',
    ),
    teacher: L('နမူနာဆရာ C', 'Sample teacher C', '예시 선생님 C'),
    level: L('အခြေခံ', 'Beginner', '입문'),
  },
]

export const findLecture = (id) => LECTURES.find((lecture) => lecture.id === id)

/** Files in public/lectures. `kind` is report, textbook or test. */
export const pdfOf = (id, kind, lang) => `lectures/${id}/${kind}-${lang}.pdf`
export const videoOf = (id) => `lectures/${id}/video.mp4`
export const posterOf = (id) => `lectures/${id}/poster.jpg`
export const captionsOf = (id, lang) => `lectures/${id}/captions-${lang}.vtt`
