import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Cursor do site: uma pequena esfera na cor principal no lugar da seta.
 * Usa eventos de mouse comuns (funcionam igual no Chrome, Safari e Firefox)
 * e fica direto no <body>, fora de qualquer caixa que possa prendê-la.
 * A seta só some depois que a esfera aparece; no toque nada muda.
 * Sobre links e botões vira um anel vazado; em campos de texto volta o
 * cursor de digitação. Com "reduzir movimento", segue sem atraso.
 */
export function CursorDot() {
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = dot.current
    if (!el) return
    const root = document.documentElement
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 0, y = 0, cx = 0, cy = 0, frame = 0, on = false, lastTouch = 0

    const place = () => {
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
    }
    const draw = () => {
      cx += (x - cx) * (instant ? 1 : 0.35)
      cy += (y - cy) * (instant ? 1 : 0.35)
      place()
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(draw) : 0
    }
    const show = (v: boolean) => {
      if (v === on) return
      on = v
      el.classList.toggle('is-on', v)
      root.classList.toggle('has-cursor-dot', v)
    }
    const onMove = (e: MouseEvent) => {
      // mousemove "fantasma" logo depois de um toque: ignora
      if (Date.now() - lastTouch < 800) return
      x = e.clientX
      y = e.clientY
      if (!on) {
        cx = x
        cy = y
        place()
        show(true)
      }
      const t = e.target instanceof Element ? e.target : null
      el.classList.toggle('is-link', !!t?.closest('a, button, [role="button"], label, select, summary'))
      // sobre o rodapé vermelho a esfera fica preta, para não sumir
      el.classList.toggle('is-on-red', !!t?.closest('.footer, .about-band, .red-band'))
      el.classList.toggle('is-text', !!t?.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    // mouse saiu da janela: esconde a esfera e devolve a seta
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) show(false)
    }
    const onTouch = () => {
      lastTouch = Date.now()
      show(false)
    }

    document.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseout', onOut)
    const onBlur = () => show(false)
    window.addEventListener('blur', onBlur)
    document.addEventListener('touchstart', onTouch, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseout', onOut)
      document.removeEventListener('touchstart', onTouch)
      window.removeEventListener('blur', onBlur)
      root.classList.remove('has-cursor-dot')
    }
  }, [])

  return createPortal(<div ref={dot} className="cursor-dot" aria-hidden="true" />, document.body)
}
