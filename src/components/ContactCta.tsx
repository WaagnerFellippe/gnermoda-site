import { contato } from '../data/content'
import { waGeneral } from '../lib/format'
import { instagramUrl, useContacts } from '../lib/siteData'
import { ContactPile } from './ContactPile'
import { ButtonLink, ExternalLink, WhatsButton } from './ui'

/**
 * Fecho das páginas: título, texto e botões centralizados e, embaixo, a pilha de
 * peças que cai quando a seção aparece e encosta no rodapé (só onde pile=true).
 * É o mesmo bloco da home, para todas as páginas terminarem do mesmo jeito.
 */
export function ContactCta({
  title = 'Contato',
  lead = contato.abertura,
  desc = '',
  contactButton = true,
  pile = false,
}: {
  title?: string
  lead?: string
  desc?: string
  /** na própria página de Contato o botão "Contato" não faz sentido */
  contactButton?: boolean
  /** a pilha de peças que cai: só na home, no Sobre mim e na página da peça */
  pile?: boolean
}) {
  const contacts = useContacts()
  return (
    <section className={`block cta${pile ? '' : ' cta--plain'}`} aria-labelledby="h-cta">
      <div className="cta__copy">
        <h2 id="h-cta" className="block__title cta__title">{title}</h2>
        {lead && <p className="lead">{lead}</p>}
        {desc && <p className="cta__desc">{desc}</p>}
        <div className="btn-row cta__actions">
          <WhatsButton href={waGeneral()}>WhatsApp</WhatsButton>
          {contactButton ? (
            <ButtonLink to="/contato">Contato</ButtonLink>
          ) : (
            <ButtonLink to="/acervo">Ver o acervo</ButtonLink>
          )}
        </div>
        <p className="cta__handle">
          <ExternalLink href={instagramUrl(contacts.instagram)}>@{contacts.instagram}</ExternalLink>
        </p>
      </div>
      {pile && <ContactPile />}
    </section>
  )
}
