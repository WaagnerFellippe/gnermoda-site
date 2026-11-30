import { kickers, projetos } from '../data/content'
import { listPublishedProjects } from '../lib/api'
import { ProjectStack } from '../components/ProjectStack'
import { PageHero } from '../components/PageHero'
import { ContactCta } from '../components/ContactCta'
import { LoadError, useAsync, useMeta } from '../components/ui'

export default function Projetos() {
  useMeta('Projetos', projetos.abertura)
  const { data, error, loading } = useAsync(listPublishedProjects, [])
  // os destaques da home vêm primeiro, como na home
  const list = (data ?? []).slice().sort((a, b) => Number(b.featured_home) - Number(a.featured_home))
  return (
    <div className="page page--cta">
      <PageHero title="Projetos" kicker={kickers.projetos} lead={projetos.abertura}>
        {list.length > 0 && <p className="page-hero__stat"><strong>{list.length}</strong> {list.length === 1 ? 'projeto' : 'projetos'}</p>}
      </PageHero>
      {error && <LoadError message={error} />}
      {/* os mesmos cards empilhados da home, com todos os projetos */}
      <section className="block block--projects block--first" aria-label="Lista de projetos">
        {loading && <div className="skeleton skeleton--hero" />}
        {list.length > 0 && <ProjectStack projects={list} level={2} />}
        {data && data.length === 0 && <p className="muted">Novos projetos em breve.</p>}
      </section>
      <ContactCta title="Bora criar?" lead="Clipe, capa, editorial ou desfile: vamos montar o próximo juntos." />
    </div>
  )
}
