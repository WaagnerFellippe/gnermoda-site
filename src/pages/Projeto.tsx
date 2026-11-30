import { Link, useParams } from 'react-router-dom'
import { getProject, listPublishedProjects } from '../lib/api'
import { PROJECT_STATUS, byPosition, coverOf } from '../lib/format'
import type { Project } from '../lib/types'
import { PieceCard } from '../components/PieceCard'
import { PageHero } from '../components/PageHero'
import { ProjectStack } from '../components/ProjectStack'
import { ContactCta } from '../components/ContactCta'
import { ButtonLink, Img, LoadError, SectionHead, useAsync, useMeta } from '../components/ui'
import NotFound from './NotFound'

export default function Projeto() {
  const { slug = '' } = useParams()
  const { data, error, loading } = useAsync(() => getProject(slug), [slug])
  useMeta(data?.title, data?.short_description ?? undefined)
  if (loading) return <div className="page"><div className="skeleton skeleton--hero" /></div>
  if (error) return <div className="page"><LoadError message={error} /></div>
  if (!data) return <NotFound />
  return <ProjectView project={data} />
}

function ProjectView({ project }: { project: Project }) {
  const images = byPosition(project.project_images)
  const cover = coverOf(images)
  const gallery = images.filter((i) => i !== cover)
  const credits = byPosition(project.project_credits).filter((c) => c.name)
  const pieces = byPosition(project.project_pieces).map((pp) => pp.pieces).filter(Boolean)
  const others = useAsync(listPublishedProjects, [project.id])
  const more = (others.data ?? []).filter((p) => p.id !== project.id).slice(0, 3)
  const meta: [string, string | null | undefined][] = [
    ['Artista', project.artist],
    ['Stylist', project.stylist],
    ['Categoria', project.category],
    ['Ano', project.project_date],
  ]
  const shown = meta.filter(([, v]) => v)

  return (
    <article className="page project page--cta">
      {project.status !== 'published' && (
        <div className="preview-bar" role="status">
          Pré-visualização — {PROJECT_STATUS[project.status]}. Visível apenas para administradores.{' '}
          <Link to={`/admin/projetos/${project.id}`}>Voltar ao editor</Link>
        </div>
      )}

      {/* topo como os cards de projeto da home: a foto inteira e, atrás, ela mesma desfocada */}
      <PageHero
        title={project.title}
        kicker={[project.category, project.artist].filter(Boolean).join(' · ') || undefined}
        lead={project.short_description ?? undefined}
        photo={cover}
      >
        <nav className="crumbs crumbs--hero" aria-label="Caminho">
          <Link to="/projetos">Projetos</Link> / <span>{project.title}</span>
        </nav>
      </PageHero>

      {(shown.length > 0 || project.body) && (
        <section className="project__intro">
          {shown.length > 0 && (
            <dl className="project__meta">
              {shown.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {project.body && (
            <div className="project__text">
              {project.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          )}
        </section>
      )}

      {gallery.length > 0 && (
        <section className="block block--first" aria-labelledby="h-fotos">
          <SectionHead id="h-fotos" title="Fotos" />
          <div className="gallery">
            {gallery.map((im) => (
              <figure key={im.id ?? im.path} className={im.width > im.height ? 'gallery__wide' : ''}>
                <Img image={im} sizes={im.width > im.height ? '100vw' : '(max-width: 700px) 100vw, 50vw'} />
                {im.caption && <figcaption>{im.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {credits.length > 0 && (
        <section className="block credits" aria-labelledby="h-cred">
          <SectionHead id="h-cred" title="Créditos" />
          <dl>
            {credits.map((c, i) => (
              <div key={c.id ?? i}>
                <dt>{c.role || '—'}</dt>
                <dd>{c.name}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {pieces.length > 0 && (
        <section className="block" aria-labelledby="h-pecas">
          <SectionHead id="h-pecas" title="Peças usadas" />
          <div className="grid grid--4">
            {pieces.map((p) => (
              <PieceCard key={p!.id} piece={p!} />
            ))}
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="block block--projects" aria-labelledby="h-outros">
          <SectionHead id="h-outros" title="Outros projetos" />
          <ProjectStack projects={more} />
          <div className="pstack__end">
            <ButtonLink to="/projetos">Ver todos os projetos</ButtonLink>
          </div>
        </section>
      )}

      <ContactCta title="Bora criar?" lead="Clipe, capa, editorial ou desfile: vamos montar o próximo juntos." />
    </article>
  )
}
