import { Fragment, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { contato, fotos, home } from '../data/content'
import { instagramUrl, useContacts, useReferences } from '../lib/siteData'
import { listPieces, listPublishedProjects } from '../lib/api'
import { CATEGORIES, waGeneral } from '../lib/format'
import { PieceCard } from '../components/PieceCard'
import { ProjectStack } from '../components/ProjectStack'
import { HeroScene } from '../components/HeroScene'
import { InstagramFeed } from '../components/InstagramFeed'
import { ContactPile } from '../components/ContactPile'
import { ButtonLink, ExternalLink, Img, SectionHead, TextLink, WhatsButton, useAsync, useMeta } from '../components/ui'


export default function Home() {
  const contacts = useContacts()
  useMeta()
  const aboutRef = useRef<HTMLElement>(null)
  useAboutFeet(aboutRef)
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
      <section className="block about-band" aria-labelledby="h-sobre" ref={aboutRef}>
        {/* forma da faixa (estica com a seção) */}
        <svg className="about-band__shape" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {/* bordas de cima e de baixo levemente curvas para dentro */}
          <path className="about-band__shape-d" d="M0 0 Q500 80 1000 0 L1000 600 Q500 520 0 600 Z" />
          {/* celular: a faixa é alta, então a curva é mais suave */}
          <path className="about-band__shape-m" d="M0 0 Q500 30 1000 0 L1000 600 Q500 570 0 600 Z" />
        </svg>
        <div className="about-band__inner">
          <div className="about-band__text">
            <SectionHead id="h-sobre" title="Sobre mim" />
            <p className="lead">{home.sobreResumo}</p>
            <ButtonLink to="/sobre-mim">Conheça a história</ButtonLink>
          </div>
          {/* duotone vermelho aplicado à foto (filtro SVG, sem custo de carregamento) */}
          <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
            <filter id="duo-red" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 1 0" />
              <feComponentTransfer>
                <feFuncR type="table" tableValues="0.165 0.722 1" />
                <feFuncG type="table" tableValues="0.027 0.141 0.890" />
                <feFuncB type="table" tableValues="0.012 0.063 0.847" />
              </feComponentTransfer>
            </filter>
          </svg>
          <div className="about-band__figure">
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
        </div>
      </section>

      <section className="block" aria-labelledby="h-ref">
        <SectionHead id="h-ref" title="Referências">
          <TextLink to="/referencias">Ver referências</TextLink>
        </SectionHead>
        <RefGrid carousel />
      </section>

      <InstagramFeed />

      {/* Contato: título, texto e botões centralizados; embaixo, a pilha de
          peças que cai quando a seção aparece */}
      <section className="block cta" aria-labelledby="h-contato">
        <div className="cta__copy">
          <h2 id="h-contato" className="block__title cta__title">Contato</h2>
          <p className="lead">{contato.abertura}</p>
          <p className="cta__desc">{contato.descricao}</p>
          <div className="btn-row cta__actions">
            <WhatsButton href={waGeneral()}>WhatsApp</WhatsButton>
            <ButtonLink to="/contato">Contato</ButtonLink>
          </div>
          <p className="cta__handle">
            <ExternalLink href={instagramUrl(contacts.instagram)}>@{contacts.instagram}</ExternalLink>
          </p>
        </div>
        <ContactPile />
      </section>
    </div>
  )
}

/**
 * Sobre mim: a borda de baixo da faixa é uma curva (sobe 80/600 da altura no
 * meio). Calcula, pela posição do Gner, a altura da curva naquele ponto e
 * coloca os pés exatamente nela (--feet), em qualquer largura de tela.
 */
function useAboutFeet(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const band = ref.current
    if (!band) return
    const update = () => {
      const fig = band.querySelector<HTMLElement>('.about-band__figure')
      if (!fig) return
      const b = band.getBoundingClientRect()
      const f = fig.getBoundingClientRect()
      if (!b.width || !b.height) return
      const x = Math.min(1, Math.max(0, (f.left + f.width / 2 - b.left) / b.width))
      const curve = window.matchMedia('(max-width: 47.5em)').matches ? 30 : 80
      // altura da curva naquele x, em px, convertida para % da figura
      const rise = 2 * x * (1 - x) * (curve / 600) * b.height
      const fromFigBottom = b.bottom - f.bottom
      band.style.setProperty('--feet', `${Math.max(0, rise - fromFigBottom)}px`)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(band)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [ref])
}

export function RefGrid({ carousel = false }: { carousel?: boolean }) {
  const referencias = useReferences()
  if (!referencias.length) return null
  const list = (copy = false) => (
    <ul className="refs" aria-hidden={copy || undefined}>
      {referencias.map((r) => {
        // foto com degradê + desfoque na metade de baixo, o @ em branco por cima
        // e, no hover, "Ver no Instagram" em laranja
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
            <span className="ref__veil" aria-hidden="true" />
            <span className="ref__overlay">
              <span className="ref__handle">{r.handle}</span>
              {r.url && (
                <span className="ref__cta" aria-hidden="true">
                  {/instagram\.com/i.test(r.url) ? 'Ver no Instagram' : 'Ver perfil'}
                </span>
              )}
            </span>
          </div>
        )
        const text = r.caption ? <span className="ref__caption">{r.caption}</span> : null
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
  const copies = Math.max(2, Math.ceil(24 / referencias.length)) // cobre até telas de 5120px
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
