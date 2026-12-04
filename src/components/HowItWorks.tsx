import { SectionHead } from './ui'

/** Como funciona a locação, em 3 passos (Acervo e Contato). */
const STEPS = [
  { t: 'Escolha', d: 'Navegue pelo acervo e adicione à sacola as peças que combinam com a sua produção.' },
  { t: 'Envie a sacola', d: 'Mande a lista pelo WhatsApp com as datas de retirada e devolução. Sem cadastro e sem pagamento no site.' },
  { t: 'Combine', d: 'O Gner confirma a disponibilidade, o valor e a retirada direto com você.' },
]

export function HowItWorks({ title = 'Como funciona a locação' }: { title?: string }) {
  return (
    <section className="block how" aria-labelledby="h-how">
      <SectionHead id="h-how" title={title} />
      <ol className="how__list">
        {STEPS.map((s, i) => (
          <li key={s.t} className="how__step">
            <span className="how__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="how__title">{s.t}</h3>
            <p className="how__text">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
