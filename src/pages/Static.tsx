import { useState } from 'react'
import { contato, fotos, kickers, referenciasAbertura, sobreMim } from '../data/content'
import { waGeneral } from '../lib/format'
import { instagramUrl, useContacts } from '../lib/siteData'
import { ButtonLink, Img, Rich, SectionHead, TextLink, WhatsButton, staticImg, useMeta } from '../components/ui'
import { EnvelopeIcon, ExternalArrow, InstagramIcon, WhatsIcon } from '../components/icons'
import { PageHero } from '../components/PageHero'
import { ContactCta } from '../components/ContactCta'
import { RedBand } from '../components/RedBand'
import { HowItWorks } from '../components/HowItWorks'
import { RefGrid } from './Home'

export function SobreMim() {
  useMeta('Sobre mim', sobreMim.subtitulo)
  // no celular o texto é longo: mostra os 3 primeiros parágrafos e um "continuar lendo"
  const [full, setFull] = useState(false)
  return (
    <div className="page about page--cta">
      {/* o Gner recortado, em pé na porta de aço */}
      <PageHero
        title={sobreMim.titulo}
        kicker={sobreMim.subtitulo}
        lead="Gner, stylist e diretor de estilo da Zona Leste de São Paulo."
        figure={{ src: '/static/gner/sobre-recorte.webp', width: 468, height: 1600, alt: 'Gner de regata de crochê, boné e calça branca' }}
      >
        <div className="hero__actions">
          <ButtonLink to="/projetos" variant="primary">Ver projetos</ButtonLink>
          <ButtonLink to="/acervo" variant="ghost">Conheça o acervo</ButtonLink>
        </div>
      </PageHero>

      <section className="block block--first" aria-labelledby="h-historia">
        <SectionHead id="h-historia" title="Minha história" />
        <div className="about__grid">
          <div className={`about__text${full ? ' is-open' : ''}`} id="historia-texto">
            {sobreMim.paragrafos.map((p, i) => (
              <p key={i} className={i >= 3 ? 'about__more' : undefined}>
                <Rich text={p} />
              </p>
            ))}
            {!full && sobreMim.paragrafos.length > 3 && (
              <button type="button" className="btn about__readmore" aria-expanded={false} aria-controls="historia-texto" onClick={() => setFull(true)}>
                <span>Continuar lendo</span>
              </button>
            )}
          </div>
          <div className="about__photos">
            {fotos.sobre.map((f) => (
              <figure key={f.src} className="about__photo">
                <Img image={staticImg(f.src, f.w, f.h, f.alt)} sizes="(max-width: 900px) 50vw, 25vw" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* a frase final na faixa vermelha com bordas curvas, como na home */}
      <RedBand>
        <p className="red-band__quote">
          <Rich text={sobreMim.fecho} />
        </p>
        <div className="btn-row red-band__actions">
          <ButtonLink to="/projetos">Ver projetos</ButtonLink>
          <ButtonLink to="/referencias">Referências</ButtonLink>
        </div>
      </RedBand>

      <ContactCta pile />
    </div>
  )
}

export function Referencias() {
  useMeta('Referências', referenciasAbertura)
  return (
    <div className="page page--cta">
      <PageHero title="Referências" kicker={kickers.referencias} lead={referenciasAbertura} />
      <section className="block block--first" aria-labelledby="h-perfis">
        <SectionHead id="h-perfis" title="Perfis" />
        <RefGrid />
      </section>
      <ContactCta />
    </div>
  )
}

export function Contato() {
  useMeta('Contato', contato.abertura)
  const c = useContacts()
  const links = [
    { label: 'Instagram', value: `@${c.instagram}`, href: instagramUrl(c.instagram), icon: <InstagramIcon />, external: true },
    { label: 'WhatsApp', value: c.whatsappLabel, href: waGeneral(), icon: <WhatsIcon />, external: true },
    { label: 'E-mail', value: c.email, href: `mailto:${c.email}`, icon: <EnvelopeIcon />, external: false },
  ]
  return (
    <div className="page contact">
      <PageHero title="Contato" kicker={kickers.contato} lead={contato.abertura}>
        <div className="hero__actions">
          <WhatsButton href={waGeneral()} variant="primary">WhatsApp</WhatsButton>
          <a className="btn btn--ghost" href={`mailto:${c.email}`}>
            <EnvelopeIcon /> <span>Enviar e-mail</span>
          </a>
        </div>
      </PageHero>

      <section className="block block--first" aria-labelledby="h-canais">
        <SectionHead id="h-canais" title="Canais" />
        <ul className="channels">
          {links.map((l) => (
            <li key={l.label}>
              <a className="channel" href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                <span className="channel__icon">{l.icon}</span>
                <span className="channel__label">{l.label}</span>
                <span className={`channel__value${l.label === 'E-mail' ? ' channel__value--long' : ''}`}>{l.value}</span>
                <span className="channel__arrow"><ExternalArrow /></span>
                {l.external && <span className="sr-only"> (abre em nova aba)</span>}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <HowItWorks title="Locação do acervo" />
    </div>
  )
}

export default function NotFoundPage() {
  useMeta('Página não encontrada')
  return (
    <div className="page">
      <PageHero title="*4*0*4*" kicker="Página não encontrada" lead="Esta página não existe ou não está publicada." size="sm">
        <div className="hero__actions">
          <ButtonLink to="/acervo" variant="primary">Ver o acervo</ButtonLink>
          <ButtonLink to="/" variant="ghost">Voltar ao início</ButtonLink>
        </div>
      </PageHero>
      <p className="center">
        <TextLink to="/projetos">Ou veja os projetos</TextLink>
      </p>
    </div>
  )
}
