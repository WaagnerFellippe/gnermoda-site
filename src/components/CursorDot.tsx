import { useEffect, useRef } from 'react'

/**
 * Cursor do site: uma pequena esfera na cor principal no lugar da seta.
 * Só entra em aparelhos com mouse; no toque nada muda. Sobre links e botões
 * vira um anel vazado; em campos de texto volta o cursor de digitação.
 * Com "reduzir movimento" ligado, segue o mouse sem atraso.
 */
export function CursorDot() {
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = dot.current
    if (!el || !window.matchMedia('(any-pointer: fine)').matches) return
    const root = document.documentElement
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = -100, y = -100, cx = -100, cy = -100, frame = 0

    const draw = () => {
      cx += (x - cx) * (instant ? 1 : 0.35)
      cy += (y - cy) * (instant ? 1 : 0.35)
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(draw) : 0
    }
    const onMove = (e: PointerEvent) => {
      // toque não usa a esfera; mouse e caneta sim
      if (e.pointerType === 'touch') return
      x = e.clientX
      y = e.clientY
      if (!el.classList.contains('is-on')) {
        cx = x
        cy = y
        el.classList.add('is-on')
        root.classList.add('has-cursor-dot')
      }
      const t = e.target as Element | null
      el.classList.toggle('is-link', !!t?.closest('a, button, [role="button"], label, select, summary, [tabindex="0"]'))
      el.classList.toggle('is-text', !!t?.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    // mouse saiu da janela: esconde a esfera
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) el.classList.remove('is-on')
    }
    const onTouch = () => {
      el.classList.remove('is-on')
      root.classList.remove('has-cursor-dot')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerout', onOut)
    window.addEventListener('touchstart', onTouch, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerout', onOut)
      window.removeEventListener('touchstart', onTouch)
      root.classList.remove('has-cursor-dot')
    }
  }, [])

  return <div ref={dot} className="cursor-dot" aria-hidden="true" />
}
