import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const read = (k: string) => {
  try { return sessionStorage.getItem(k) } catch { return null }
}
const write = (k: string, v: string) => {
  try { sessionStorage.setItem(k, v) } catch { /* sem armazenamento: só não lembra */ }
}

/** Texto (busca, filtro) que continua como estava ao sair da lista e voltar, enquanto a guia estiver aberta. */
export function useRemembered(key: string) {
  const k = `painel:${key}`
  const [v, setV] = useState(() => read(k) ?? '')
  useEffect(() => write(k, v), [k, v])
  return [v, setV] as const
}

/** Item editado em outra guia: atualiza a lista ao voltar, sem recarregar a tela. */
export function useRefreshOnReturn<T>(load: () => Promise<T>, apply: (v: T) => void) {
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') load().then(apply, () => {})
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [load, apply])
}

const LISTS = /^\/admin\/(projetos|acervo|looks|referencias)\/?$/

/** Listas voltam na altura em que a pessoa parou; as outras telas abrem no topo. */
export function ScrollMemory() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (!LISTS.test(pathname)) {
      window.scrollTo(0, 0)
      return
    }
    const k = `painel:altura:${pathname.replace(/\/$/, '')}`
    const target = Number(read(k)) || 0
    let restoring = target > 0
    window.scrollTo(0, 0)

    // A lista chega do banco depois da tela: espera ela ter altura suficiente.
    const restore = () => {
      if (!restoring || document.documentElement.scrollHeight < target + window.innerHeight) return
      window.scrollTo(0, target)
      stop()
    }
    const ro = new ResizeObserver(restore)
    const inputs = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    const stop = () => {
      restoring = false
      ro.disconnect()
      inputs.forEach((e) => window.removeEventListener(e, stop))
    }
    const save = () => {
      if (!restoring) write(k, String(Math.round(window.scrollY)))
    }
    if (restoring) {
      ro.observe(document.body)
      // se a pessoa rolar ou clicar antes, vale o que ela fez
      inputs.forEach((e) => window.addEventListener(e, stop, { passive: true }))
    }
    window.addEventListener('scroll', save, { passive: true })
    return () => {
      stop()
      window.removeEventListener('scroll', save)
    }
  }, [pathname])
  return null
}
