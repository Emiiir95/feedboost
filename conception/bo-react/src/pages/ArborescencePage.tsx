import { Fragment } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { useStore } from '../store/store';
import { categoriesByBoutique } from '../data/catalog';
import './products.css';
import './module.css';

export function ArborescencePage() {
  const { currentBoutique, toast } = useStore();
  const tree = categoriesByBoutique[currentBoutique.id] ?? [];

  return (
    <>
      <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Arborescence' }]} />
      <div className="page">
        <div className="page__head">
          <div>
            <h1 className="page__title">Arborescence</h1>
            <p className="page__sub">Structure des catégories de la boutique</p>
          </div>
          <button className="btn btn--gold" type="button" onClick={() => toast('Nouvelle catégorie (à venir)', 'info')}>
            <Icon name="plus" size={16} />
            <span>Ajouter une catégorie</span>
          </button>
        </div>

        <section className="card">
          <div className="tree">
            {tree.map((cat) => (
              <Fragment key={cat.id}>
                <div className="tree__node">
                  <Icon name="tree" size={17} />
                  <span>{cat.name}</span>
                  <span className="tree__count">{cat.count} produits</span>
                </div>
                {cat.children?.map((child) => (
                  <div className="tree__node tree__node--child" key={child.id}>
                    <Icon name="collection" size={15} />
                    <span>{child.name}</span>
                    <span className="tree__count">{child.count}</span>
                  </div>
                ))}
              </Fragment>
            ))}
            {tree.length === 0 && <div className="info__empty">Aucune catégorie.</div>}
          </div>
        </section>
      </div>
    </>
  );
}
