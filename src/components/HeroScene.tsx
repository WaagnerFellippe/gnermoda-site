import { useRef, type ReactNode } from 'react'
import { Star } from './ui'
import { useSceneLight } from '../lib/sceneLight'

/**
 * Hero da home: a foto do Gner na porta de aço, estendida para os lados
 * (hero-wide.webp), ocupa a tela toda. Os textos ficam "pintados" na porta
 * e a cena reage ao mouse: a luz acompanha o cursor e as camadas se mexem
 * um pouco (profundidade). Sem mouse ou com "reduzir movimento", fica parada.
 */
export function HeroScene({ alt, children }: { alt: string; children: ReactNode }) {
  const scene = useRef<HTMLElement>(null)
  useSceneLight(scene)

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
