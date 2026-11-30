import { useEffect, type RefObject } from 'react'

/**
 * Cena que reage ao mouse (hero da home e topo das páginas): grava a posição do
 * cursor em --mx/--my (0 a 1, com suavização) e liga a classe "is-lit" enquanto
 * o mouse está por cima. O CSS usa isso para a luz que acompanha o cursor e para
 * as camadas se mexerem de leve. Sem mouse ou com "reduzir movimento", fica parada.
 */
export function useSceneLight(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(any-pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0, tx = 0.5, ty = 0.5, x = 0.5, y = 0.5
    const step = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.setProperty('--mx', x.toFixed(4))
      el.style.setProperty('--my', y.toFixed(4))
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(step) : 0
    }
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      tx = (e.clientX - r.left) / r.width
      ty = (e.clientY - r.top) / r.height
      el.classList.add('is-lit')
      if (!frame) frame = requestAnimationFrame(step)
    }
    const onLeave = () => {
      tx = 0.5
      ty = 0.5
      el.classList.remove('is-lit')
      if (!frame) frame = requestAnimationFrame(step)
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [ref])
}
