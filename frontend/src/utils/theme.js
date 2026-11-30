// Theme engine: light, dark or system mode, plus a brand colour.
// Brand shades are derived from one colour and adjusted until they pass WCAG contrast
// against the current surface, so any custom colour stays readable.

export const PALETTES = [
  { id: 'navy', name: 'Navy', color: '#12284b' },
  { id: 'teal', name: 'Teal', color: '#0f766e' },
  { id: 'forest', name: 'Forest', color: '#1f5f3f' },
  { id: 'plum', name: 'Plum', color: '#5b2a6e' },
  { id: 'maroon', name: 'Maroon', color: '#7a1f2b' },
]

export const DEFAULT_THEME = { mode: 'system', palette: 'navy', customColor: '#2b5597' }

const STORAGE_KEY = 'finbridge_theme'
const SURFACE = { light: '#ffffff', dark: '#111a2e' }

export function loadTheme() {
  try {
    return { ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return DEFAULT_THEME
  }
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(theme))
}

function toRgb(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function toHex(rgb) {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

// Moves colour `a` towards colour `b` by amount t (0 to 1).
function mix(a, b, t) {
  const A = toRgb(a)
  const B = toRgb(b)
  return toHex(A.map((v, i) => v + (B[i] - v) * t))
}

function luminance(hex) {
  const weights = [0.2126, 0.7152, 0.0722]
  return toRgb(hex)
    .map((v) => {
      const c = v / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    .reduce((sum, c, i) => sum + c * weights[i], 0)
}

export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

function toHsl(hex) {
  const [r, g, b] = toRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h / 6, s, l]
}

function fromHsl([h, s, l]) {
  if (s === 0) return toHex([l * 255, l * 255, l * 255])
  const hue = (p, q, t) => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return toHex([hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)].map((v) => v * 255))
}

// Lightens (on dark backgrounds) or darkens (on light ones) while keeping the hue,
// until the colour reaches the minimum contrast ratio.
function ensureContrast(color, background, minimum) {
  const [h, s, l] = toHsl(color)
  const step = luminance(background) > 0.5 ? -0.02 : 0.02
  let lightness = l
  let result = color
  while (contrast(result, background) < minimum && lightness > 0 && lightness < 1) {
    lightness = Math.min(1, Math.max(0, lightness + step))
    result = fromHsl([h, s, lightness])
  }
  return result
}

export function isDarkMode(mode) {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function brandColor(theme) {
  if (theme.palette === 'custom') return theme.customColor
  return (PALETTES.find((p) => p.id === theme.palette) || PALETTES[0]).color
}

export function applyTheme(theme) {
  const dark = isDarkMode(theme.mode)
  const surface = dark ? SURFACE.dark : SURFACE.light
  const brand = brandColor(theme)

  const fill = ensureContrast(brand, surface, 3)
  const fillText = contrast('#ffffff', fill) >= 4.5 ? '#ffffff' : '#0b1120'
  const fillHover = mix(fill, dark ? '#ffffff' : '#000000', 0.12)

  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  root.style.setProperty('--brand-fill', fill)
  root.style.setProperty('--brand-fill-hover', fillHover)
  root.style.setProperty('--brand-fg', fillText)
  root.style.setProperty('--brand-strong', ensureContrast(brand, surface, dark ? 11 : 7))
  root.style.setProperty('--brand-text', ensureContrast(brand, surface, dark ? 6.5 : 4.5))
}
