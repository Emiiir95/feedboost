import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { useStore } from '../store/store';
import { articlesByBoutique } from '../data/catalog';
import './products.css';
import './module.css';

export function ArticlesPage() {
  const { currentBoutique, toast } = useStore();
  const articles = articlesByBoutique[currentBoutique.id] ?? [];

  return (
    <>
      <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Articles' }]} />
      <div className="page">
        <div className="page__head">
          <div>
            <h1 className="page__title">
              Articles <span className="page__count">({articles.length})</span>
            </h1>
            <p className="page__sub">Contenu éditorial / blog</p>
          </div>
          <button className="btn btn--gold" type="button" onClick={() => toast('Nouvel article (à venir)', 'info')}>
            <Icon name="plus" size={16} />
            <span>Ajouter un article</span>
          </button>
        </div>

        <div className="mod-list">
          {articles.map((a) => (
            <div className="mod-row" key={a.id}>
              <span className="mod-row__icon">
                <Icon name="blog" size={20} />
              </span>
              <div className="mod-row__main">
                <div className="mod-row__title">{a.title}</div>
                <div className="mod-row__sub">{a.date}</div>
              </div>
              <span className={`badge ${a.status === 'published' ? 'badge--green' : 'badge--gray'}`}>
                {a.status === 'published' ? 'Publié' : 'Brouillon'}
              </span>
            </div>
          ))}
          {articles.length === 0 && <div className="dt__empty">Aucun article.</div>}
        </div>
      </div>
    </>
  );
}
