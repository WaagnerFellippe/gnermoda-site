import { projetos } from '../data/content'
import { listPublishedProjects } from '../lib/api'
import { ProjectRow } from '../components/ProjectRow'
import { LoadError, PageHead, useAsync, useMeta } from '../components/ui'

export default function Projetos() {
  useMeta('Projetos', projetos.abertura)
  const { data, error, loading } = useAsync(listPublishedProjects, [])
  return (
    <div className="page">
      <PageHead title="Projetos" lead={projetos.abertura} />
      {error && <LoadError message={error} />}
      <div className="plist">
        {loading && Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton skeleton--row" />)}
        {data?.map((p) => <ProjectRow key={p.id} project={p} />)}
        {data && data.length === 0 && <p className="muted">Novos projetos em breve.</p>}
      </div>
    </div>
  )
}
