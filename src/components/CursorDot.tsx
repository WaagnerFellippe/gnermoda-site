import { useEffect, useRef } from 'react'

/**
 * Pequena esfera na cor principal do site que acompanha o mouse.
 * O cursor normal continua visível; a esfera só aparece em aparelhos com
 * mouse (não no toque) e, com "reduzir movimento" ligado, segue sem atraso.
 */
export function CursorDot() {
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = dot.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = -100, y = -100, cx = -100, cy = -100, frame = 0

    const draw = () => {
      cx += (x - cx) * (instant ? 1 : 0.25)
      cy += (y - cy) * (instant ? 1 : 0.25)
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(draw) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      el.classList.add('is-on')
      const t = e.target as Element | null
      el.classList.toggle('is-link', !!t?.closest('a, button, [role="button"], label, select, summary'))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const onLeave = () => el.classList.remove('is-on')

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <div ref={dot} className="cursor-dot" aria-hidden="true" />
}
