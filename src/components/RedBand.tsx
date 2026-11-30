import type { ReactNode } from 'react'

/**
 * Faixa vermelha de ponta a ponta com as bordas de cima e de baixo levemente
 * curvas para dentro — a mesma forma do "Sobre mim" da home.
 */
export function RedBand({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <section className="block red-band" aria-label={label}>
      <svg className="red-band__shape" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="red-band__d" d="M0 0 Q500 80 1000 0 L1000 600 Q500 520 0 600 Z" />
        <path className="red-band__m" d="M0 0 Q500 30 1000 0 L1000 600 Q500 570 0 600 Z" />
      </svg>
      <div className="red-band__inner">{children}</div>
    </section>
  )
}
