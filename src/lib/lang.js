import { createContext, useContext } from 'react'

// English is shown first. Visitors can switch, and the choice is remembered.
// Korean is included so the operator can review every screen.
export const LANGUAGES = [
  { code: 'my', label: 'မြန်မာ' },
  { code: 'en', label: 'English' },
  { code: 'ko', label: '한국어' },
]

export const DEFAULT_LANG = 'en'

/** Builds one translated text: Burmese, English, Korean. */
export const L = (my, en, ko) => ({ my, en, ko })

// Browsers sometimes break a line inside a Burmese word. An invisible word joiner
// keeps "Hangul", "website", "equivalent", "or", a leading "not" and the ending of a sentence in one piece.
const JOINER = '\u2060'
const NO_BREAK = /ဟ(?=န်ဂူးလ်)|(?<=ဟန)်(?=ဂူးလ်)|(?<=ဟန်ဂ)ူး(?=လ်)|ဝ(?=ဘ်ဆိုက်)|အဆင့်(?=မီ)|(?<=^|[\s၊။])မ(?=[က-အ](?![့်္]))|ဒါ(?=မှမဟုတ်)|မှ(?=မဟုတ်)|\S(?=(?:ပါ|သေး|လိမ့်|တော့)*(?:ပါ|တယ်|မယ်|ဘူး|ပြီ|ရန်)(?:[။၊”)\s]|$))/gu
const joined = new Map()

function keepWords(text) {
  if (!joined.has(text)) joined.set(text, text.replace(NO_BREAK, (part) => part + JOINER))
  return joined.get(text)
}

/** Puts values into a text: fill('{done} of {total}', { done: 1, total: 5 }). '{count|day|days}' is "day" only for 1. */
export const fill = (text, values) =>
  text.replace(/\{(\w+)(?:\|(\w+)\|(\w+))?\}/g, (_, name, one, many) => (one ? (String(values[name]) === '1' ? one : many) : values[name]))

/** The same for a whole text. The values may be texts too, and each language gets its own. */
export const fillText = (text, values) =>
  Object.fromEntries(
    Object.entries(text).map(([lang, words]) => [
      lang,
      fill(words, Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value?.[lang] ?? value]))),
    ]),
  )

/** True when one of the texts has these words in any language. No words match everything. */
export function matches(query, ...texts) {
  // Words taken from the page can hold the invisible joiner.
  const words = query.replaceAll(JOINER, '').trim().toLowerCase()
  return texts.some((text) =>
    (typeof text === 'string' ? [text] : Object.values(text)).some((item) => item.toLowerCase().includes(words)),
  )
}

const BURMESE_MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'သြဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ']

/** Date and time. Browsers do not format Burmese dates the way people write them. */
function formatDate(value, lang) {
  // Records saved by an earlier version hold a finished English text.
  if (!/^\d{4}-\d\d-\d\dT/.test(value)) return value
  const date = new Date(value)
  // The year is told only when it is not this one.
  const old = date.getFullYear() !== new Date().getFullYear()
  if (lang === 'my') {
    const hour = date.getHours()
    const part = hour < 4 ? 'ည' : hour < 12 ? 'မနက်' : hour < 16 ? 'နေ့လယ်' : hour < 19 ? 'ညနေ' : 'ည'
    const time = `${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`
    return burmeseDigits(`${old ? `${date.getFullYear()} ခုနှစ် ` : ''}${BURMESE_MONTHS[date.getMonth()]} ${date.getDate()} ရက်၊ ${part} ${time} နာရီ`)
  }
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    ...(old && { year: 'numeric' }), month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(date)
}

const burmeseDigits = (value) => String(value).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])

export const LangContext = createContext({ lang: DEFAULT_LANG, setLang: () => {} })

export function useLang() {
  const { lang, setLang } = useContext(LangContext)
  const t = (text) => {
    if (!text || typeof text !== 'object') return text
    return lang === 'my' && text.my ? keepWords(text.my) : (text[lang] ?? text.en)
  }
  // Burmese text uses Burmese digits, so counts follow the same style.
  const n = (value) => (lang === 'my' ? burmeseDigits(value) : String(value))
  return { lang, setLang, t, n, date: (value) => formatDate(value, lang) }
}
