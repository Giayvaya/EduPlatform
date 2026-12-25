import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_LANG, LANGUAGES, LangContext } from './lang'

const STORAGE_KEY = 'eduplatform-lang'

function readSavedLang() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return LANGUAGES.some((item) => item.code === saved) ? saved : DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
  }
}

export default function LangProvider({ children }) {
  const [lang, setLang] = useState(readSavedLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Private browsing can block storage. The choice then lasts one visit.
    }
  }, [lang])

  const value = useMemo(() => ({ lang, setLang }), [lang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}
