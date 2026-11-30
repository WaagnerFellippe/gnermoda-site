import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../lib/supabase'
import type { ImageRef, PieceStatus } from '../lib/types'
import { STATUS } from '../lib/format'
import { site } from '../config/site'
import { LOGO_PATH, LOGO_VIEWBOX } from '../assets/logo'
import { ExternalArrow, NavArrow, WhatsIcon } from './icons'

export { WhatsIcon } from './icons'

/** Logo: assinatura GNER.MODA® em vetor. Herda a cor do texto (muda com o tema). */
export function Logo({ className = '' }: { invert?: boolean; className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox={LOGO_VIEWBOX} role="img" aria-label={site.name} focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  )
}

/** Estrela/swoosh vermelho — elemento gráfico da identidade. */
export function Star({ className = '' }: { className?: string }) {
  return (
    <svg className={`star ${className}`} viewBox="0 0 400 200" aria-hidden="true" focusable="false">
      <path d="M200 0C206 70 228 92 400 100C228 108 206 130 200 200C194 130 172 108 0 100C172 92 194 70 200 0Z" />
    </svg>
  )
}

/** Mantido por compatibilidade: a seta de navegação do site. */
export const Arrow = NavArrow

/** Imagem com proporção reservada (sem “pulo” de layout). `src` aceita caminho do Storage ou /static sem extensão. */
export function Img({
  image,
  sizes = '100vw',
  className = '',
  eager = false,
  alt,
}: {
  image: Pick<ImageRef, 'path' | 'thumb' | 'width' | 'height' | 'alt'>
  sizes?: string
  className?: string
  eager?: boolean
  alt?: string
}) {
  const big = imageUrl(image.path)
  const small = image.thumb ? imageUrl(image.thumb) : null
  return (
    <img
      className={className}
      src={big}
      srcSet={small ? `${small} 800w, ${big} ${Math.max(image.width, 801)}w` : undefined}
      sizes={small ? sizes : undefined}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt ?? ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

/** Atalho para imagens estáticas do site (/static/x → x.webp e x-sm.webp). */
export const staticImg = (src: string, w: number, h: number, alt = ''): ImageRef => ({
  path: `${src}.webp`,
  thumb: `${src}-sm.webp`,
  width: w,
  height: h,
  alt,
})

export function StatusBadge({ status }: { status: PieceStatus }) {
  const s = STATUS[status]
  return <span className={`badge badge--${status}${s.available ? '' : ' badge--off'}`}>{s.label}</span>
}

type Variant = 'outline' | 'primary' | 'ghost' | 'solid'
const btnClass = (variant: Variant) => `btn${variant === 'outline' ? '' : ` btn--${variant}`}`

/**
 * Botão que leva a outra página do site. Variantes: outline (padrão, contorno),
 * primary (vermelho cheio), ghost (contorno claro, sobre fotos), solid (preto cheio).
 */
export function ButtonLink({ to, children, variant = 'outline', external = false }: { to: string; children: ReactNode; variant?: Variant; external?: boolean }) {
  return external ? (
    <a className={btnClass(variant)} href={to} target="_blank" rel="noopener noreferrer">
      <span>{children}</span>
      <ExternalArrow />
    </a>
  ) : (
    <Link className={btnClass(variant)} to={to}>
      <span>{children}</span>
      <NavArrow />
    </Link>
  )
}

/** Botão do WhatsApp (abre a conversa em nova aba). */
export function WhatsButton({ href, children, variant = 'solid' }: { href: string; children: ReactNode; variant?: Variant }) {
  return (
    <a className={btnClass(variant)} href={href} target="_blank" rel="noopener noreferrer">
      <WhatsIcon /> <span>{children}</span>
    </a>
  )
}

/** Link de texto para outra página do site. */
export function TextLink({ to, children, red = false }: { to: string; children: ReactNode; red?: boolean }) {
  return (
    <Link className={`tlink${red ? ' tlink--red' : ''}`} to={to}>
      {children} <NavArrow />
    </Link>
  )
}

/** Link de texto para outro site (abre em nova aba). */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="tlink" href={href} target="_blank" rel="noopener noreferrer">
      {children} <ExternalArrow />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

/** Cabeçalho de seção: título (h2) e, à direita, uma ação opcional. */
export function SectionHead({ id, title, children }: { id: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="block__head">
      <h2 id={id} className="block__title">{title}</h2>
      {children}
    </div>
  )
}

/** Cabeçalho de página: título (h1), texto de abertura e a estrela do canto. */
export function PageHead({ title, lead, star = true, children }: { title: ReactNode; lead?: ReactNode; star?: boolean; children?: ReactNode }) {
  return (
    <>
      {star && <Star className="star--corner" />}
      <header className="page-head">
        <h1 className="page-title">{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </header>
    </>
  )
}

/** Renderiza *trechos* em itálico (marcação usada no texto do Sobre mim). */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g)
  return (
    <>
      {parts.map((p, i) => (p.startsWith('*') && p.endsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>))}
    </>
  )
}

/** Carregamento simples de dados com estado de erro. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true })
  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true }))
    fn().then(
      (data) => alive && setState({ data, loading: false }),
      (e: Error) => alive && setState({ error: e.message, loading: false }),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

export function LoadError({ message }: { message: string }) {
  return (
    <p className="state-msg" role="alert">
      Não foi possível carregar o conteúdo agora. Tente novamente em instantes.
      <small>{message}</small>
    </p>
  )
}

/** Título da aba + meta description no navegador (os robôs de prévia recebem isso pelo Netlify). */
export function useMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : `${site.name} — Gner, stylist e direção de estilo`
    const d = document.querySelector('meta[name="description"]')
    if (d) d.setAttribute('content', description || site.description)
  }, [title, description])
}
