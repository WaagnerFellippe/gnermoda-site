import { useEffect, useMemo, useRef, useState } from 'react'
import { LOGO_PATH, LOGO_VIEWBOX } from '../assets/logo'
import { site } from '../config/site'

// A assinatura é um desenho preenchido. Para simular a escrita, cada pedaço
// dela ganha um contorno que é "traçado" da esquerda para a direita, enquanto
// o preenchimento vai sendo revelado logo atrás, como tinta da caneta.
const [VB_X, , VB_W, VB_H] = LOGO_VIEWBOX.split(' ').map(Number)
const DURATION = 1.9 // segundos da escrita toda

/** pedaços da assinatura com a posição horizontal (para a ordem da escrita) */
function splitStrokes(d: string) {
  return d
    .split(/(?=M)/)
    .map((part) => {
      const xs = [...part.matchAll(/[ML]\s*(-?[\d.]+)/g)].map((m) => Number(m[1]))
      return { d: part.trim(), x: xs.length ? Math.min(...xs) : 0 }
    })
    .filter((p) => p.d)
    .sort((a, b) => a.x - b.x)
}

let playedOnHome = false

export function WritingLogo({ playOnLoad = false }: { playOnLoad?: boolean }) {
  const strokes = useMemo(() => splitStrokes(LOGO_PATH), [])
  const svg = useRef<SVGSVGElement>(null)
  const [run, setRun] = useState(0) // cada número é uma "escrita"; 0 = parada
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // comprimento de cada traço, para o efeito de desenhar
  useEffect(() => {
    svg.current?.querySelectorAll<SVGPathElement>('.wlogo__stroke').forEach((p) => {
      p.style.setProperty('--len', String(Math.ceil(p.getTotalLength())))
    })
  }, [run])

  // primeira vez que a home aparece nesta visita
  useEffect(() => {
    if (!playOnLoad || playedOnHome || reduce) return
    playedOnHome = true
    setRun(1)
  }, [playOnLoad, reduce])

  const replay = () => {
    if (!reduce) setRun((n) => n + 1)
  }

  return (
    <svg
      ref={svg}
      className={`logo wlogo${run ? ' is-writing' : ''}`}
      key={run /* recomeça a animação a cada hover */}
      viewBox={LOGO_VIEWBOX}
      role="img"
      aria-label={site.name}
      focusable="false"
      onMouseEnter={replay}
      style={{ ['--dur' as string]: `${DURATION}s` }}
    >
      <defs>
        <clipPath id={`wlogo-ink-${run}`}>
          <rect className="wlogo__ink" x={VB_X} y="0" width={VB_W} height={VB_H} />
        </clipPath>
      </defs>
      <path className="wlogo__fill" fill="currentColor" fillRule="evenodd" d={LOGO_PATH} clipPath={run ? `url(#wlogo-ink-${run})` : undefined} />
      {run > 0 && (
        <g className="wlogo__strokes" aria-hidden="true">
          {strokes.map((s, i) => (
            <path
              key={i}
              className="wlogo__stroke"
              d={s.d}
              style={{ ['--d' as string]: `${(((s.x - VB_X) / VB_W) * DURATION * 0.7).toFixed(3)}s` }}
            />
          ))}
        </g>
      )}
    </svg>
  )
}
