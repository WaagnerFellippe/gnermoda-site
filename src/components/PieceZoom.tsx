import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { ImageRef } from '../lib/types'
import { imageUrl } from '../lib/supabase'
import { Img } from './ui'

/**
 * Foto principal da peça com zoom.
 * - Com mouse: ao passar por cima, a foto amplia e acompanha o cursor (lupa).
 * - Clique ou toque: abre a foto em tela cheia, em alta resolução. Lá, um clique
 *   (ou toque) aproxima no ponto escolhido e outro volta; dá para arrastar/rolar
 *   para ver os detalhes. As setas trocam de foto e Esc fecha.
 */
export function PieceZoom({
  images,
  current,
  onChange,
  name,
}: {
  images: ImageRef[]
  current: number
  onChange: (i: number) => void
  name: string
}) {
  const img = images[current]
  const box = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState(false)
  const [open, setOpen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // lupa: grava a posição do cursor (0–100%) para a origem da ampliação
  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!fine || !box.current) return
    const r = box.current.getBoundingClientRect()
    box.current.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`)
    box.current.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  const show = () => {
    setZoomed(false)
    setOpen(true)
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  // troca de foto pelo teclado dentro da tela cheia
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (images.length < 2) return
      if (e.key === 'ArrowRight') { onChange((current + 1) % images.length); setZoomed(false) }
      if (e.key === 'ArrowLeft') { onChange((current - 1 + images.length) % images.length); setZoomed(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, current, images.length, onChange])

  // clique na foto em tela cheia: aproxima no ponto clicado (ou volta)
  const toggleZoom = (e: MouseEvent<HTMLImageElement>) => {
    const el = e.currentTarget
    const st = stage.current
    if (!st) return
    if (zoomed) { setZoomed(false); return }
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    setZoomed(true)
    requestAnimationFrame(() => {
      st.scrollLeft = px * st.scrollWidth - st.clientWidth / 2
      st.scrollTop = py * st.scrollHeight - st.clientHeight / 2
    })
  }

  if (!img) return <div className="piece__main"><span className="pcard__noimg">Sem foto</span></div>

  return (
    <>
      <button
        ref={box}
        type="button"
        className={`piece__main zoom${hover && fine ? ' is-zooming' : ''}`}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onMouseMove={onMove}
        onClick={show}
        aria-label={`Ampliar foto: ${img.alt || name}`}
      >
        <Img image={img} sizes="(max-width: 900px) 100vw, 55vw" eager alt={img.alt || name} />
        <span className="zoom__hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M11 8v6M8 11h6" /></svg>
          {fine ? 'Clique para ampliar' : 'Toque para ampliar'}
        </span>
      </button>

      <dialog
        ref={dialog}
        className="zoombox"
        aria-label={`Foto ampliada: ${name}`}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) close() }}
      >
        <div className="zoombox__bar">
          <span className="zoombox__count">{images.length > 1 ? `${current + 1} / ${images.length}` : name}</span>
          <span className="zoombox__tip">{zoomed ? 'Clique para afastar · arraste para ver' : 'Clique na foto para aproximar'}</span>
          <button type="button" className="zoombox__close" onClick={close} aria-label="Fechar">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div ref={stage} className={`zoombox__stage${zoomed ? ' is-zoomed' : ''}`}>
          {open && (
            <img
              src={imageUrl(img.path)}
              width={img.width}
              height={img.height}
              alt={img.alt || name}
              onClick={toggleZoom}
              draggable={false}
            />
          )}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="zoombox__nav zoombox__nav--prev" aria-label="Foto anterior"
              onClick={() => { onChange((current - 1 + images.length) % images.length); setZoomed(false) }}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="zoombox__nav zoombox__nav--next" aria-label="Próxima foto"
              onClick={() => { onChange((current + 1) % images.length); setZoomed(false) }}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </>
        )}
      </dialog>
    </>
  )
}
