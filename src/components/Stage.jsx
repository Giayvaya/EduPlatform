import { useRef, useState } from 'react'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L(
    'စာမေးပွဲပြင်ဆင်မှုကို မြန်မာ\u2060လို ရှင်းရှင်းလင်းလင်း',
    'Exam preparation, made clear in Burmese',
    '시험 준비, 미얀마어로 명쾌하게',
  ),
  intro: L(
    'ကိုရီးယားဘာသာ၊ IELTS၊ GED နှင့် IGCSE ဗီဒီယိုသင်ခန်းစာများ ပြင်ဆင်နေပါသည်။',
    'Video lessons for Korean, IELTS, GED and IGCSE are in preparation.',
    '한국어, IELTS, GED, IGCSE 영상 강의를 준비하고 있습니다.',
  ),
  courses: L('သင်တန်းများ ကြည့်ရန်', 'See the courses', '강좌 보기'),
  freeTitle: L('ပထမဆုံး ကိုရီးယားစာလုံးကို ယခုပဲ ဖတ်ကြည့်ပါ', 'Read your first Korean word today', '첫 한국어 글자, 지금 읽어 보세요'),
  freeBody: L('အခမဲ့ ဖြစ်သည်။ အကောင့် မလိုပါ။', 'Free, with no account needed.', '무료이고 가입할 필요도 없습니다.'),
  free: L('အခမဲ့သင်ခန်းစာ ဖွင့်ရန်', 'Open the free lesson', '무료 강의 열기'),
  testTitle: L('ဘယ်ကစရမလဲ။ မေးခွန်း ၁၀ ခုဖြင့် သိနိုင်သည်', 'Where should you start? Ten questions will tell you', '어디서 시작할까요? 10문제면 알 수 있습니다'),
  testBody: L('အမည်နှင့် ဖုန်းနံပါတ် မလိုပါ။', 'No name or phone number needed.', '이름도 전화번호도 묻지 않습니다.'),
  test: L('အဆင့်စစ်ရန်', 'Check your level', '수준 확인하기'),
  setTitle: L('သင်ခန်းစာတစ်ခုတွင် လေ့လာစရာ ငါးမျိုး', 'One lesson, five ways to learn it', '강의 하나에 학습 자료 다섯 가지'),
  setBody: L('ဗီဒီယို၊ စာရွက်၊ လေ့ကျင့်ခန်းစာအုပ်၊ ဉာဏ်စမ်းနှင့် အနှစ်ချုပ်။', 'Video, handout, workbook, quiz and summary.', '영상, 강의 자료, 교재, 퀴즈, 핵심 요약을 함께 준비합니다.'),
  set: L('ဘာပါသလဲ ကြည့်ရန်', 'See what is included', '구성 보기'),
  tabs: L('အဓိက အကြောင်းအရာများ', 'Highlights', '주요 소식'),
}

const SLIDES = [
  { id: 'main', tab: L('သင်တန်းများ', 'Courses', '강좌 소개'), title: TEXT.title, body: TEXT.intro, link: TEXT.courses, href: '#/courses', art: <Syllable /> },
  { id: 'free', tab: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의'), title: TEXT.freeTitle, body: TEXT.freeBody, link: TEXT.free, href: '#/free', art: <Lecture /> },
  { id: 'test', tab: L('အဆင့်စစ်ခြင်း', 'Level check', '수준 확인'), title: TEXT.testTitle, body: TEXT.testBody, link: TEXT.test, href: '#/level-test', art: <Answers /> },
  { id: 'set', tab: L('လေ့လာရေးအစုံ', 'Study set', '학습 세트'), title: TEXT.setTitle, body: TEXT.setBody, link: TEXT.set, scrollTo: 'study-set', art: <Sheets /> },
]

/** The promotional stage. It moves only when the visitor moves it. */
export default function Stage() {
  const { t } = useLang()
  const track = useRef(null)
  const [current, setCurrent] = useState(0)
  const show = (index) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.current.scrollTo({ left: track.current.clientWidth * index, behavior: calm ? 'auto' : 'smooth' })
  }
  return (
    <section className="stage" aria-label={t(TEXT.tabs)}>
      <div
        className="stage__track"
        ref={track}
        onScroll={(event) => setCurrent(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {SLIDES.map((slide, index) => {
          const Title = index === 0 ? 'h1' : 'h2'
          return (
            <div key={slide.id} className={`slide slide--${slide.id}`} inert={index !== current}>
              <div className="slide__text">
                <Title>{t(slide.title)}</Title>
                <p>{t(slide.body)}</p>
                {slide.scrollTo ? (
                  <button type="button" className="button" onClick={() => document.getElementById(slide.scrollTo).scrollIntoView()}>
                    {t(slide.link)}
                  </button>
                ) : (
                  <a className="button" href={slide.href}>
                    {t(slide.link)}
                  </a>
                )}
              </div>
              <div className="slide__art" aria-hidden="true">
                {slide.art}
              </div>
            </div>
          )
        })}
      </div>
      <div className="stage__tabs">
        {SLIDES.map((slide, index) => (
          <button key={slide.id} type="button" aria-pressed={index === current} onClick={() => show(index)}>
            {t(slide.tab)}
          </button>
        ))}
      </div>
    </section>
  )
}

function Syllable() {
  return (
    <div className="art-syllable" lang="ko">
      <span className="art-syllable__whole">한</span>
      <span className="art-syllable__parts">
        <i>ㅎ</i>
        <i>ㅏ</i>
        <i>ㄴ</i>
      </span>
    </div>
  )
}

function Lecture() {
  return (
    <div className="art-lecture">
      <span lang="ko">가 나 다</span>
      <b />
    </div>
  )
}

function Answers() {
  return (
    <div className="art-answers" lang="ko">
      {['너', '나', '노', '누'].map((letter) => (
        <span key={letter} className={letter === '나' ? 'is-picked' : undefined}>
          {letter}
        </span>
      ))}
    </div>
  )
}

function Sheets() {
  return (
    <div className="art-sheets">
      <i />
      <i />
      <i />
    </div>
  )
}
