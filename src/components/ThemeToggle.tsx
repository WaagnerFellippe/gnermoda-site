import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from './icons'

// Tema claro/escuro. A escolha fica salva no aparelho de cada visitante;
// sem escolha salva, segue o modo do sistema (script em index.html aplica
// o tema antes da página aparecer, sem "piscar").
export type Theme = 'dark' | 'light'
const KEY = 'gner-theme'
const THEME_COLOR: Record<Theme, string> = { dark: '#0c0a09', light: '#ebe6dd' }

function current(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(t: Theme, save = true) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[t])
  if (save) {
    try { localStorage.setItem(KEY, t) } catch { /* modo privado: só não salva */ }
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => (typeof document === 'undefined' ? 'dark' : current()))

  // acompanha o sistema enquanto o visitante não escolheu um tema
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      let saved: string | null = null
      try { saved = localStorage.getItem(KEY) } catch { /* ignora */ }
      if (saved) return
      const t: Theme = mq.matches ? 'light' : 'dark'
      applyTheme(t, false)
      setTheme(t)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? 'Ativar modo claro' : 'Ativar modo escuro'
  return (
    <button
      type="button"
      className="theme-btn"
      onClick={() => { applyTheme(next); setTheme(next) }}
      aria-label={label}
      title={label}
    >
      {/* mostra para onde vai: sol no escuro, lua no claro */}
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      <span className="theme-btn__txt">{next === 'light' ? 'Claro' : 'Escuro'}</span>
    </button>
  )
}
