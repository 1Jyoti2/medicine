import { createContext, useCallback, useEffect, useMemo, useState } from 'react'

import translations from '../data/translations.js'

const LanguageContext = createContext(null)

const STORAGE_KEY = 'medleaf-lang'

const LOCALE_MAP = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
  ml: 'ml-IN',
}

function getInitialLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && translations[stored]) return stored
  } catch {
    // localStorage may be unavailable (SSR, private browsing edge cases).
  }
  return 'en'
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const changeLanguage = useCallback((code) => {
    if (translations[code]) {
      setLanguage(code)
      try {
        localStorage.setItem(STORAGE_KEY, code)
      } catch {
        // Silently ignore storage errors.
      }
      document.documentElement.lang = code
    }
  }, [])

  const t = useCallback(
    (key, vars) => {
      const template = translations[language]?.[key] ?? translations.en[key] ?? key
      if (!vars || typeof template !== 'string') return template
      return template.replace(/\{(\w+)\}/g, (_, name) =>
        vars[name] != null ? String(vars[name]) : `{${name}}`,
      )
    },
    [language],
  )

  const locale = LOCALE_MAP[language] ?? 'en-IN'

  const value = useMemo(
    () => ({ language, locale, changeLanguage, t }),
    [language, locale, changeLanguage, t],
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export default LanguageContext