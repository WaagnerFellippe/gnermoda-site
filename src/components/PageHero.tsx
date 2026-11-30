import { useRef, type ReactNode } from 'react'
import type { ImageRef } from '../lib/types'
import { useSceneLight } from '../lib/sceneLight'
import { Img, Star } from './ui'

/** Trechos entre *asteriscos* ficam em branco (como "Vestir" e "história" na home). */
export function Painted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((t, i) =>
        t.startsWith('*') && t.endsWith('*') ? <span key={i} className="hero__title-em">{t.slice(1, -1)}</span> : t,
      )}
    </>
  )
}

/**
 * Topo das páginas internas, na mesma linguagem da hero da home: a porta de aço
 * de ponta a ponta por baixo do menu (que fica branco), o título "pintado" na
 * porta em vermelho, a luz que acompanha o mouse, as camadas que se mexem de leve
 * e a estrela branca girando e vazando para fora.
 *
 * - figure: um recorte (PNG sem fundo) em pé na porta, à direita (Sobre mim)
 * - photo: no lugar da porta, a foto do projeto desfocada no fundo e inteira à
 *   direita, como nos cards de projeto da home
 */
export function PageHero({
  title,
  kicker,
  lead,
  children,
  figure,
  photo,
  size = 'md',
}: {
  title: string
  kicker?: ReactNode
  lead?: ReactNode
  children?: ReactNode
  figure?: { src: string; width: number; height: number; alt: string }
  photo?: ImageRef
  size?: 'md' | 'sm'
}) {
  const scene = useRef<HTMLElement>(null)
  useSceneLight(scene)
  const cls = ['page-hero', `page-hero--${size}`, figure && 'page-hero--figure', photo && 'page-hero--photo'].filter(Boolean).join(' ')

  return (
    <section className={cls} ref={scene}>
      <div className="page-hero__bg" aria-hidden="true">
        {photo ? (
          <>
            <Img image={photo} sizes="40vw" className="page-hero__blur" alt="" eager />
            <Img image={photo} sizes="(max-width: 760px) 100vw, 50vw" className="page-hero__photo" alt="" eager />
          </>
        ) : (
          <picture>
            <source type="image/avif" srcSet="/static/gner/porta-sm.avif 1300w, /static/gner/porta.avif 2400w" sizes="110vw" />
            <img
              className="page-hero__door"
              src="/static/gner/porta.webp"
              srcSet="/static/gner/porta-sm.webp 1300w, /static/gner/porta.webp 2400w"
              sizes="110vw"
              width={2400}
              height={1316}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        )}
      </div>
      {figure && (
        <div className="page-hero__figure">
          <img src={figure.src} width={figure.width} height={figure.height} alt={figure.alt} decoding="async" fetchPriority="high" />
        </div>
      )}
      <Star className="star--hero-low" />
      <div className="hero__light" aria-hidden="true" />
      <div className="page-hero__inner">
        <div className="page-hero__copy">
          {kicker && <p className="hero__kicker">{kicker}</p>}
          <h1 className="page-title page-hero__title">
            <Painted text={title} />
          </h1>
          {lead && <p className="lead">{lead}</p>}
          {children && <div className="page-hero__extra">{children}</div>}
        </div>
      </div>
    </section>
  )
}
