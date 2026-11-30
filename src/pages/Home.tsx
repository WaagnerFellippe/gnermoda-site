import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { contato, fotos, home } from '../data/content'
import { instagramUrl, useContacts, useReferences } from '../lib/siteData'
import { listPieces, listPublishedProjects } from '../lib/api'
import { CATEGORIES, waGeneral } from '../lib/format'
import { PieceCard } from '../components/PieceCard'
import { ProjectStack } from '../components/ProjectStack'
import { HeroScene } from '../components/HeroScene'
import { InstagramFeed } from '../components/InstagramFeed'
import { ButtonLink, Img, SectionHead, Star, TextLink, WhatsButton, useAsync, useMeta } from '../components/ui'
import { ExternalArrow } from '../components/icons'


export default function Home() {
  const contacts = useContacts()
  useMeta()
  const pieces = useAsync(listPieces, [])
  const projects = useAsync(listPublishedProjects, [])

  // Prioriza peças disponíveis; completa com as demais (status sempre visível no cartão).
  // Uma peça por categoria, priorizando as disponíveis.
  const destaque = (() => {
    const all = (pieces.data ?? []).slice().sort((a, b) => Number(b.status === 'disponivel') - Number(a.status === 'disponivel'))
    const out: typeof all = []
    for (const p of all) if (out.length < 4 && !out.some((x) => x.category === p.category)) out.push(p)
    for (const p of all) if (out.length < 4 && !out.includes(p)) out.push(p)
    return out
  })()
  const projs = (projects.data ?? [])
    .slice()
    .sort((a, b) => Number(b.featured_home) - Number(a.featured_home))
    .slice(0, 4)

  return (
    <div className="page page--home">
      <HeroScene alt={fotos.hero.alt}>
        <div className="hero__copy">
          <p className="hero__kicker">{home.heroKicker}</p>
          <h1 className="hero__title">
            {/* trechos entre *asteriscos* ficam em branco (Vestir, história) */}
            {home.heroTitulo.split(/(\*[^*]+\*)/g).map((t, i) =>
              t.startsWith('*') ? <span key={i} className="hero__title-em">{t.slice(1, -1)}</span> : t,
            )}
          </h1>
          <p className="lead">{home.heroTexto}</p>
          <div className="hero__actions">
            <ButtonLink to="/acervo" variant="primary">Conheça o acervo</ButtonLink>
            <ButtonLink to="/sobre-mim" variant="ghost">Sobre mim</ButtonLink>
          </div>
        </div>
      </HeroScene>

      <section className="block" aria-labelledby="h-acervo">
        <SectionHead id="h-acervo" title="Acervo">
          <TextLink to="/acervo">Ver peças</TextLink>
        </SectionHead>
        <div className="tabs">
          {CATEGORIES.map((c) => (
            <Link key={c.value} className="tab" to={`/acervo?cat=${c.value}`}>
              {c.label}
            </Link>
          ))}
        </div>
        <div className="grid grid--4">
          {destaque.map((p) => (
            <PieceCard key={p.id} piece={p} />
          ))}
          {pieces.loading && Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton skeleton--card" />)}
        </div>
      </section>

      <section className="block block--projects" aria-labelledby="h-projetos">
        <SectionHead id="h-projetos" title="Projetos" />
        {projs.length > 0 && <ProjectStack projects={projs} />}
        {!projects.loading && projs.length === 0 && <p className="muted">Novos projetos em breve.</p>}
        {projs.length > 0 && (
          <div className="pstack__end">
            <ButtonLink to="/projetos">Ver todos os projetos</ButtonLink>
          </div>
        )}
      </section>

      {/* Sobre mim: faixa de ponta a ponta na cor principal, com o Gner recortado
          à direita e a cabeça vazando para fora da faixa */}
      <section className="block about-band" aria-labelledby="h-sobre">
        {/* forma da faixa com bordas tortas e recortes curvos (estica com a seção) */}
        <svg className="about-band__shape" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {/* celular: só as bordas tortas, sem recortes (a faixa é alta e estreita) */}
          <path className="about-band__shape-m" d="M0 26 L1000 0 L1000 588 L0 600 Z" />
          <path className="about-band__shape-d" d="M0 40 L400 47 C470 52 530 96 572 168 C606 120 640 70 690 38 L1000 26 L1000 570 L560 570 C505 570 445 540 380 482 C362 530 350 562 334 580 L0 586 Z" />
        </svg>
        <div className="about-band__inner">
          <div className="about-band__text">
            <SectionHead id="h-sobre" title="Sobre mim" />
            <p className="lead">{home.sobreResumo}</p>
            <ButtonLink to="/sobre-mim">Conheça a história</ButtonLink>
          </div>
          {/* palco atrás do Gner: um círculo vermelho mais escuro o assenta na faixa */}
          <span className="about-band__stage" aria-hidden="true" />
          <img
            className="about-band__cutout"
            src="/static/gner/sobre-recorte.webp"
            width={468}
            height={1600}
            alt="Gner de regata de crochê, boné e calça branca"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className="block" aria-labelledby="h-ref">
        <SectionHead id="h-ref" title="Referências">
          <TextLink to="/referencias">Ver referências</TextLink>
        </SectionHead>
        <RefGrid carousel />
      </section>

      <InstagramFeed />

      <section className="block block--contact" aria-labelledby="h-contato">
        <Star className="star--contact" />
        <SectionHead id="h-contato" title="Contato">
          <TextLink to="/contato">Falar com o Gner</TextLink>
        </SectionHead>
        <p className="lead">{contato.abertura}</p>
        <p className="handle">
          <a href={instagramUrl(contacts.instagram)} target="_blank" rel="noopener noreferrer">
            @{contacts.instagram}
          </a>
        </p>
        <div className="btn-row">
          <ButtonLink to="/contato">Contato</ButtonLink>
          <WhatsButton href={waGeneral()}>WhatsApp</WhatsButton>
        </div>
      </section>
    </div>
  )
}

export function RefGrid({ carousel = false }: { carousel?: boolean }) {
  const referencias = useReferences()
  if (!referencias.length) return null
  const list = (copy = false) => (
    <ul className="refs" aria-hidden={copy || undefined}>
      {referencias.map((r) => {
        const media = (
          <div className="ref__media">
            {r.path && r.width && r.height ? (
              <Img
                image={{ path: r.path, thumb: r.thumb, width: r.width, height: r.height, alt: r.alt || `Referência visual de ${r.handle}` }}
                sizes="(max-width: 700px) 50vw, 25vw"
              />
            ) : (
              <span className="ref__empty">{r.handle}</span>
            )}
            {r.url && (
              <span className="ref__cta" aria-hidden="true">
                <span className="ref__cta-long">{/instagram\.com/i.test(r.url) ? 'Ver no Instagram' : 'Ver perfil'} <ExternalArrow /></span>
                <span className="ref__cta-short">{/instagram\.com/i.test(r.url) ? 'Instagram' : 'Perfil'} <ExternalArrow /></span>
              </span>
            )}
          </div>
        )
        const text = (
          <>
            <span className="ref__handle">
              {r.handle}
              {r.url && <span className="ref__arrow" aria-hidden="true">{'\u2060'}<ExternalArrow /></span>}
            </span>
            {r.caption && <span className="ref__caption">{r.caption}</span>}
          </>
        )
        return (
          <li key={r.id} className="ref">
            {r.url ? (
              // o card inteiro (foto + nome) leva ao perfil
              <a className="ref__card" href={r.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>
                {media}
                {text}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              <div className="ref__card">
                {media}
                {text}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
  if (!carousel) return list()
  // carrossel: a lista se repete em sequência para o giro não ter emenda e
  // sempre cobrir a tela toda; as cópias ficam escondidas de leitores de tela e do teclado
  const copies = Math.max(2, Math.ceil(12 / referencias.length))
  return (
    <div className="refs-marquee" style={{ ['--count' as string]: referencias.length, ['--copies' as string]: copies }}>
      <div className="refs-marquee__track">
        {list()}
        {Array.from({ length: copies - 1 }, (_, i) => (
          <Fragment key={i}>{list(true)}</Fragment>
        ))}
      </div>
    </div>
  )
}
