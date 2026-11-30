import { Link, useParams } from 'react-router-dom'
import { getLook, listPublishedLooks } from '../lib/api'
import { bag, useBag, waBag } from '../lib/bag'
import { byPosition, lookUrl } from '../lib/format'
import type { ImageRef, Look } from '../lib/types'
import { BagIcon } from '../components/Bag'
import { PieceCard } from '../components/PieceCard'
import { ButtonLink, Img, LoadError, SectionHead, TextLink, WhatsButton, useAsync, useMeta } from '../components/ui'
import { PageHero } from '../components/PageHero'
import { ContactCta } from '../components/ContactCta'
import { kickers } from '../data/content'
import NotFound from './NotFound'

/** Capa do look: a foto enviada no painel ou, sem ela, as fotos das peças lado a lado. */
function LookCover({ look, sizes, eager }: { look: Look; sizes: string; eager?: boolean }) {
  if (look.path && look.width && look.height) {
    const img: ImageRef = { path: look.path, thumb: look.thumb, width: look.width, height: look.height, alt: look.alt || look.title }
    return <div className="look-cover"><Img image={img} sizes={sizes} eager={eager} /></div>
  }
  const imgs = look.pieces.map((p) => byPosition(p.piece_images)[0]).filter(Boolean).slice(0, 4)
  return (
    <div className={`look-cover look-cover--grid look-cover--${Math.max(imgs.length, 1)}`}>
      {imgs.map((im, i) => (
        <span key={i} className="look-cover__cell"><Img image={im!} sizes="25vw" alt="" eager={eager} /></span>
      ))}
    </div>
  )
}

export function LookCard({ look }: { look: Look }) {
  return (
    <Link to={lookUrl(look)} className="look-card">
      <LookCover look={look} sizes="(max-width: 700px) 100vw, 33vw" />
      <span className="look-card__title">{look.title}</span>
      <span className="look-card__meta">{look.pieces.length} {look.pieces.length === 1 ? 'peça' : 'peças'}</span>
    </Link>
  )
}

export default function Looks() {
  useMeta('Looks', 'Looks prontos montados com peças do acervo GNER.MODA — alugue o look completo.')
  const { data, error, loading } = useAsync(() => listPublishedLooks(), [])
  return (
    <div className="page page--cta">
      <PageHero
        title="Looks"
        kicker={kickers.looks}
        lead="Combinações montadas com peças do acervo. Leve o look inteiro para a sacola e peça tudo de uma vez."
      >
        <div className="hero__actions">
          <ButtonLink to="/acervo" variant="ghost">Ver peças avulsas</ButtonLink>
        </div>
      </PageHero>
      <section className="block block--first" aria-label="Looks">
      {error ? (
        <LoadError message={error} />
      ) : loading ? (
        <div className="looks-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton skeleton--card" />)}</div>
      ) : !data?.length ? (
        <div className="empty">
          <p>Os primeiros looks estão sendo montados.</p>
          <div className="btn-row"><ButtonLink to="/acervo" variant="solid">Ver o acervo</ButtonLink></div>
        </div>
      ) : (
        <div className="looks-grid">{data.map((l) => <LookCard key={l.id} look={l} />)}</div>
      )}
      </section>
      <ContactCta title="Bora criar?" lead="Quer um look montado para a sua produção? Me conta a ideia." />
    </div>
  )
}

export function LookPage() {
  const { slug = '' } = useParams()
  const { data, error, loading } = useAsync(() => getLook(slug), [slug])
  useMeta(data?.title, data ? data.description || `Look ${data.title}, montado com ${data.pieces.length} peças do acervo GNER.MODA.` : undefined)
  const codes = useBag()

  if (loading) return <div className="page"><div className="skeleton skeleton--hero" /></div>
  if (error) return <div className="page"><LoadError message={error} /></div>
  if (!data) return <NotFound />

  const lookCodes = data.pieces.map((p) => p.code)
  const allIn = lookCodes.length > 0 && lookCodes.every((c) => codes.includes(c))

  return (
    <div className="page look page--cta">
      <nav className="crumbs" aria-label="Caminho"><Link to="/looks">Looks</Link> / <span>{data.title}</span></nav>
      {data.status !== 'published' && <p className="notice">Pré-visualização: este look ainda não está publicado.</p>}
      <div className="look__grid">
        <LookCover look={data} sizes="(max-width: 900px) 100vw, 50vw" eager />
        <div className="look__info">
          <h1 className="page-title">{data.title}</h1>
          {data.description && <p className="lead">{data.description}</p>}
          <p className="muted">{data.pieces.length} {data.pieces.length === 1 ? 'peça' : 'peças'} do acervo</p>
          <div className="btn-row">
            <button
              type="button"
              className={`btn btn--bag${allIn ? ' btn--on' : ''}`}
              onClick={() => (allIn ? lookCodes.forEach((c) => bag.remove(c)) : bag.addMany(lookCodes))}
              aria-pressed={allIn}
            >
              <BagIcon filled={allIn} />
              <span>{allIn ? 'Look na sacola — remover' : 'Adicionar look completo à sacola'}</span>
            </button>
            <WhatsButton href={waBag(data.pieces)} variant="outline">Pedir só este look</WhatsButton>
          </div>
          {allIn && <TextLink to="/sacola" red>Ver sacola ({codes.length})</TextLink>}
        </div>
      </div>
      <section className="block" aria-labelledby="h-pecas-look">
        <SectionHead id="h-pecas-look" title="Peças do look">
          <TextLink to="/looks">Ver outros looks</TextLink>
        </SectionHead>
        <div className="grid grid--4">{data.pieces.map((p) => <PieceCard key={p.id} piece={p} />)}</div>
      </section>
      <ContactCta title="Bora criar?" lead="Quer ajustar o look para a sua produção? Me chama." />
    </div>
  )
}
