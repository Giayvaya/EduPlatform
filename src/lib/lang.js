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

export const LangContext = createContext({ lang: 'my', setLang: () => {} })

export function useLang() {
  const { lang, setLang } = useContext(LangContext)
  const t = (text) =>
    text && typeof text === 'object' ? (text[lang] ?? text.en) : text
  // Burmese text uses Burmese digits, so counts follow the same style.
  const n = (value) =>
    lang === 'my'
      ? String(value).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])
      : String(value)
  return { lang, setLang, t, n }
}
