import { useEffect, useRef, type ReactNode } from 'react'
import { Star } from './ui'

/**
 * Hero da home: a foto do Gner na porta de aço, estendida para os lados
 * (hero-wide.webp), ocupa a tela toda. Os textos ficam "pintados" na porta
 * e a cena reage ao mouse: a luz acompanha o cursor e as camadas se mexem
 * um pouco (profundidade). Sem mouse ou com "reduzir movimento", fica parada.
 */
export function HeroScene({ alt, children }: { alt: string; children: ReactNode }) {
  const scene = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = scene.current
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
  }, [])

  return (
    <section className="hero" ref={scene}>
      <div className="hero__bg">
        {/* AVIF (~5x menor) para quem suporta; WebP para os demais */}
        <picture>
          <source type="image/avif" srcSet="/static/gner/hero-wide-sm.avif 2200w, /static/gner/hero-wide.avif 3600w" sizes="360vh" />
          <img
            src="/static/gner/hero-wide.webp"
            srcSet="/static/gner/hero-wide-sm.webp 2200w, /static/gner/hero-wide.webp 3600w"
            sizes="360vh"
            width={3600}
            height={2000}
            alt={alt}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <Star className="star--hero-low" />
      <div className="hero__light" aria-hidden="true" />
      <div className="hero__text">{children}</div>
    </section>
  )
}
