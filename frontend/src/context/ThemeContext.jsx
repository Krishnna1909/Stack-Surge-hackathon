import { createContext, useContext, useEffect, useState } from 'react'
import { applyTheme, loadTheme, saveTheme } from '../utils/theme'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    if (theme.mode !== 'system') return undefined
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => applyTheme(theme)
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [theme])

  const updateTheme = (changes) => setTheme((prev) => ({ ...prev, ...changes }))

  return <ThemeContext.Provider value={{ theme, updateTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
