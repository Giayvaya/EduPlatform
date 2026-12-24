import { createContext, useContext } from 'react'

// Burmese is the default. English is the second public language.
// Korean is included so the operator can review every screen.
export const LANGUAGES = [
  { code: 'my', label: 'မြန်မာ' },
  { code: 'en', label: 'English' },
  { code: 'ko', label: '한국어' },
]

/** Builds one translated text: Burmese, English, Korean. */
export const L = (my, en, ko) => ({ my, en, ko })

// Browsers sometimes break a line inside a Burmese word. An invisible word joiner
// keeps "Hangul", "website", "equivalent", a leading "not" and a polite ending in one piece.
const JOINER = '\u2060'
const NO_BREAK = /ဟ(?=န်ဂူးလ်)|(?<=ဟန)်(?=ဂူးလ်)|ဝ(?=ဘ်ဆိုက်)|အဆင့်(?=မီ)|(?<=^|[\s၊။])မ(?=[က-အ](?![့်္]))|.(?=ပါ(?:မည်|သည်)?။)/gu
const joined = new Map()

function keepWords(text) {
  if (!joined.has(text)) joined.set(text, text.replace(NO_BREAK, (part) => part + JOINER))
  return joined.get(text)
}

/** Puts values into a text: fill('{done} of {total}', { done: 1, total: 5 }). */
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name])

export const LangContext = createContext({ lang: 'my', setLang: () => {} })

export function useLang() {
  const { lang, setLang } = useContext(LangContext)
  const t = (text) => {
    if (!text || typeof text !== 'object') return text
    return lang === 'my' && text.my ? keepWords(text.my) : (text[lang] ?? text.en)
  }
  // Burmese text uses Burmese digits, so counts follow the same style.
  const n = (value) =>
    lang === 'my'
      ? String(value).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])
      : String(value)
  return { lang, setLang, t, n }
}
