import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { coverOf, projectUrl } from '../lib/format'
import type { Project } from '../lib/types'
import { Arrow, Img } from './ui'

/**
 * Projetos da home: cards de ponta a ponta que ficam presos no topo da tela
 * enquanto o próximo sobe por cima. O card que está sendo coberto recua e
 * escurece um pouco. Com "reduzir movimento" ligado, os cards só se empilham.
 */
export function ProjectStack({ projects, level = 3 }: { projects: Project[]; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3'
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const el = list.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = [...el.querySelectorAll<HTMLElement>('.pstack__card')]
    let frame = 0
    const update = () => {
      frame = 0
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        // 0 quando o próximo card ainda está embaixo, 1 quando ele cobriu este
        const top = card.getBoundingClientRect().top
        const nextTop = next.getBoundingClientRect().top
        const h = card.offsetHeight || 1
        const p = Math.min(1, Math.max(0, 1 - (nextTop - top) / h))
        card.style.setProperty('--covered', p.toFixed(3))
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [projects])

  return (
    <ol className="pstack" ref={list}>
      {projects.map((p, i) => {
        const cover = coverOf(p.project_images)
        const meta = [p.category, p.artist].filter(Boolean).join(' · ')
        return (
          <li key={p.id} className="pstack__card" style={{ zIndex: i + 1 }}>
            {cover && (
              <div className="pstack__media" aria-hidden="true">
                {/* fundo: a mesma foto ampliada e desfocada preenche o 16:9 */}
                <Img image={cover} sizes="40vw" className="pstack__bg" alt="" />
                {/* frente: a foto inteira, sem cortar a pessoa */}
                <Img image={cover} sizes="(max-width: 760px) 60vw, 40vw" className="pstack__img" alt="" />
              </div>
            )}
            <div className="pstack__shade" aria-hidden="true" />
            <div className="pstack__body">
              {meta && <p className="pstack__meta">{meta}</p>}
              <H className="pstack__title">
                <Link to={projectUrl(p)} className="pstack__link">
                  {p.title}
                </Link>
              </H>
              {p.short_description && <p className="pstack__desc">{p.short_description}</p>}
              <span className="pstack__cta" aria-hidden="true">
                Ver projeto <Arrow />
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
