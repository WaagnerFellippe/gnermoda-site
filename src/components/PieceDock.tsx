import { useEffect, useState } from 'react'
import type { Piece } from '../lib/types'
import { bag, useBag } from '../lib/bag'
import { waPiece } from '../lib/format'
import { BagIcon } from './Bag'
import { WhatsIcon } from './ui'

/**
 * Celular: barra fixa no rodapé da tela com "Sacola" e "WhatsApp" para a peça.
 * Aparece quando os botões da página saem da tela e some no fecho de contato,
 * para não ficar por cima dele.
 */
export function PieceDock({ piece }: { piece: Piece }) {
  const codes = useBag()
  const inBag = codes.includes(piece.code)
  const [show, setShow] = useState(false)

  useEffect(() => {
    // confere na rolagem: os botões da página já passaram e o fecho ainda não chegou
    let frame = 0
    const check = () => {
      frame = 0
      const main = document.querySelector('.addbag')?.getBoundingClientRect()
      const end = document.querySelector('.block.cta, .footer')?.getBoundingClientRect()
      const gone = !!main && main.bottom < 0
      const endIn = !!end && end.top < window.innerHeight
      setShow(gone && !endIn)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check) }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [piece.id])

  return (
    <div className={`piece-dock${show ? ' is-on' : ''}`} aria-hidden={!show}>
      <div className="piece-dock__name">
        <span className="piece-dock__code">{piece.code}</span>
        <span className="piece-dock__title">{piece.name}</span>
      </div>
      <button
        type="button"
        className={`piece-dock__btn piece-dock__btn--bag${inBag ? ' is-on' : ''}`}
        aria-pressed={inBag}
        tabIndex={show ? 0 : -1}
        onClick={() => bag.toggle(piece.code)}
        aria-label={inBag ? 'Remover da sacola' : 'Adicionar à sacola'}
      >
        <BagIcon filled={inBag} />
      </button>
      <a
        className="piece-dock__btn piece-dock__btn--wa"
        href={waPiece(piece)}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={show ? 0 : -1}
      >
        <WhatsIcon /> <span>Pedir</span>
      </a>
    </div>
  )
}
