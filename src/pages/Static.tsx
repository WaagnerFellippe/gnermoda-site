import { contato, fotos, referenciasAbertura, sobreMim } from '../data/content'
import { waGeneral } from '../lib/format'
import { instagramUrl, useContacts } from '../lib/siteData'
import { ButtonLink, Img, PageHead, Rich, Star, TextLink, WhatsButton, staticImg, useMeta } from '../components/ui'
import { EnvelopeIcon } from '../components/icons'
import { RefGrid } from './Home'

export function SobreMim() {
  useMeta('Sobre mim', sobreMim.subtitulo)
  return (
    <div className="page about">
      <Star className="star--about" />
      <PageHead title={sobreMim.titulo} star={false}>
        <p className="kicker">{sobreMim.subtitulo}</p>
      </PageHead>
      <div className="about__grid">
        <div className="about__text">
          {sobreMim.paragrafos.map((p, i) => (
            <p key={i}>
              <Rich text={p} />
            </p>
          ))}
          <p className="about__end">
            <Rich text={sobreMim.fecho} />
          </p>
        </div>
        <div className="about__photos">
          {fotos.sobre.map((f) => (
            <Img key={f.src} image={staticImg(f.src, f.w, f.h, f.alt)} sizes="(max-width: 900px) 50vw, 25vw" className="bw" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function Referencias() {
  useMeta('Referências', referenciasAbertura)
  return (
    <div className="page">
      <PageHead title="Referências" lead={referenciasAbertura} />
      <RefGrid />
    </div>
  )
}

export function Contato() {
  useMeta('Contato', contato.abertura)
  const c = useContacts()
  return (
    <div className="page contact">
      <PageHead title="Contato" lead={contato.abertura} />
      <p className="handle handle--big">
        <a href={instagramUrl(c.instagram)} target="_blank" rel="noopener noreferrer">
          @{c.instagram}
        </a>
      </p>
      <div className="btn-row">
        <a className="btn" href={`mailto:${c.email}`}>
          <EnvelopeIcon /> <span>Enviar e-mail ({c.email})</span>
        </a>
        <WhatsButton href={waGeneral()}>WhatsApp</WhatsButton>
      </div>
    </div>
  )
}

export default function NotFoundPage() {
  useMeta('Página não encontrada')
  return (
    <div className="page">
      <PageHead title="404" lead="Esta página não existe ou não está publicada." star={false} />
      <div className="btn-row">
        <ButtonLink to="/acervo">Ver o acervo</ButtonLink>
        <TextLink to="/">Voltar ao início</TextLink>
      </div>
    </div>
  )
}
