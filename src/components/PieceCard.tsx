import { Link } from 'react-router-dom'
import { byPosition, categoryLabel, pieceUrl, sizeLabel } from '../lib/format'
import type { Piece } from '../lib/types'
import { BagQuick } from './Bag'
import { Img, StatusBadge } from './ui'

/** level: nível do título do card (2 quando a lista vem logo abaixo do h1 da página) */
export function PieceCard({ piece, level = 3 }: { piece: Piece; level?: 2 | 3 }) {
  const Title = level === 2 ? 'h2' : 'h3'
  const img = byPosition(piece.piece_images)[0]
  const tam = sizeLabel(piece.sizes)
  return (
    <div className="pcard-wrap">
      <Link to={pieceUrl(piece)} className="pcard">
        <div className="pcard__media">
          {img ? <Img image={img} sizes="(max-width: 700px) 50vw, 30vw" alt={piece.name} /> : <span className="pcard__noimg">Sem foto</span>}
          {/* "Sob consulta" é o padrão: só aparece o selo quando diz algo (disponível, reservada, alugada) */}
          {piece.status !== 'sob_consulta' && <StatusBadge status={piece.status} />}
        </div>
        <div className="pcard__info">
          <Title className="pcard__name">{piece.name}</Title>
          <p className="pcard__meta">
            {categoryLabel(piece.category)}
            {tam && <> · Tam. {tam}</>}
          </p>
        </div>
      </Link>
      {/* fora do link: um botão não pode ficar dentro de outro elemento clicável */}
      <BagQuick piece={piece} />
    </div>
  )
}
