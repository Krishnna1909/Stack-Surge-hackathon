import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { PALETTES } from '../utils/theme'

const icons = {
  light: (
    <path d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
  ),
  dark: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  system: <path d="M4 5h16v11H4zM8 20h8m-4-4v4" />,
}

function Icon({ name, className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

const MODES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
]

export default function ThemeMenu() {
  const { theme, updateTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const closeOnOutside = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false)
    }
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="theme-panel"
        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:text-ink-900"
      >
        <Icon name="dark" />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {open && (
        <div
          id="theme-panel"
          className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-surface p-4 shadow-lg"
        >
          <p className="text-sm font-semibold text-slate-800">Appearance</p>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Appearance">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={theme.mode === m.id}
                onClick={() => updateTheme({ mode: m.id })}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium ${
                  theme.mode === m.id ? 'bg-surface text-ink-900 shadow-sm' : 'text-slate-600 hover:text-ink-900'
                }`}
              >
                <Icon name={m.id} className="h-3.5 w-3.5" />
                {m.label}
              </button>
            ))}
          </div>

          <p className="mt-5 text-sm font-semibold text-slate-800">Colour</p>
          <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Brand colour">
            {PALETTES.map((p) => {
              const selected = theme.palette === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  title={p.name}
                  aria-label={p.name}
                  aria-pressed={selected}
                  onClick={() => updateTheme({ palette: p.id })}
                  className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-surface ${selected ? 'ring-2 ring-slate-500' : ''}`}
                  style={{ backgroundColor: p.color }}
                />
              )
            })}

            <label
              title="Custom colour"
              className={`relative grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-dashed border-slate-400 ring-offset-2 ring-offset-surface ${
                theme.palette === 'custom' ? 'ring-2 ring-slate-500' : ''
              }`}
              style={theme.palette === 'custom' ? { backgroundColor: theme.customColor, borderStyle: 'solid' } : undefined}
            >
              {theme.palette !== 'custom' && <span className="text-base leading-none text-slate-500">+</span>}
              <span className="sr-only">Custom colour</span>
              <input
                type="color"
                value={theme.customColor}
                onChange={(e) => updateTheme({ palette: 'custom', customColor: e.target.value })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {theme.palette === 'custom'
              ? 'Custom colour. Text shades adjust automatically to stay readable.'
              : PALETTES.find((p) => p.id === theme.palette)?.name}
          </p>
        </div>
      )}
    </div>
  )
}
