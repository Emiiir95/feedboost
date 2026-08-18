import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useStore } from '../store/store';
import type { IconKey } from '../icons';
import './product-detail.css';

export function ProductDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const {
    products,
    currentBoutique,
    patchProduct,
    saveProduct,
    saveAndPublish,
    undoProduct,
    generateText,
    generateImages,
    addTag,
    removeTag,
  } = useStore();

  const descRef = useRef<HTMLTextAreaElement>(null);
  const [metaOpen, setMetaOpen] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <>
        <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Produits' }]} />
        <div className="pd">
          <p className="dt__empty">Produit introuvable.</p>
          <button className="btn btn--ghost" type="button" onClick={() => navigate('/produits')}>
            ← Retour aux produits
          </button>
        </div>
      </>
    );
  }

  const siblings = products.filter((p) => p.boutiqueId === product.boutiqueId);
  const index = siblings.findIndex((p) => p.id === product.id);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];

  // --- Toolbar : édition markdown sur la sélection ---
  const applyWrap = (mark: string) => {
    const ta = descRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e) || 'texte';
    const insert = `${mark}${sel}${mark}`;
    const nextValue = value.slice(0, s) + insert + value.slice(e);
    patchProduct(product.id, { description: nextValue });
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + mark.length, s + mark.length + sel.length);
    });
  };
  const applyPrefix = (prefix: string) => {
    const ta = descRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const nextValue = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    patchProduct(product.id, { description: nextValue });
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + prefix.length, s + prefix.length);
    });
  };
  const insertText = (text: string) => {
    const ta = descRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const nextValue = value.slice(0, s) + text + value.slice(s);
    patchProduct(product.id, { description: nextValue });
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + text.length, s + text.length);
    });
  };

  const TOOLBAR: { key: IconKey; label: string; run: () => void }[] = [
    { key: 'tbBold', label: 'Gras', run: () => applyWrap('**') },
    { key: 'tbItalic', label: 'Italique', run: () => applyWrap('*') },
    { key: 'tbCode', label: 'Code', run: () => applyWrap('`') },
    { key: 'tbHeading', label: 'Titre', run: () => applyPrefix('## ') },
    { key: 'tbList', label: 'Liste', run: () => applyPrefix('- ') },
    { key: 'tbListOrdered', label: 'Liste ordonnée', run: () => applyPrefix('1. ') },
    { key: 'tbQuote', label: 'Citation', run: () => applyPrefix('> ') },
    { key: 'tbRule', label: 'Séparateur', run: () => insertText('\n\n---\n\n') },
  ];

  const commitTag = () => {
    if (tagInput.trim()) {
      addTag(product.id, tagInput);
      setTagInput('');
    }
  };

  return (
    <>
      <TopBar
        crumbs={[
          { label: currentBoutique.name, muted: true },
          { label: 'Produits', muted: true },
          { label: product.title },
        ]}
      />

      <div className="pd">
        {/* En-tête produit */}
        <div className="pd__head">
          <span className="pd__tag">
            <Icon name="tag" size={22} />
          </span>
          <div className="pd__headtext">
            <h1 className="pd__title">{product.title}</h1>
            <div className="pd__meta">
              <StatusBadge status={product.status} />
              {product.modified && <span className="pd__dirty">Modifications non enregistrées</span>}
            </div>
            <p className="pd__slug">{product.slug}</p>
          </div>
          <div className="pd__nav">
            <button
              className="sb-iconbtn"
              type="button"
              aria-label="Produit précédent"
              disabled={!prev}
              onClick={() => prev && navigate(`/produits/${prev.id}`)}
            >
              <Icon name="chevronLeft" size={18} />
            </button>
            <button
              className="sb-iconbtn"
              type="button"
              aria-label="Produit suivant"
              disabled={!next}
              onClick={() => next && navigate(`/produits/${next.id}`)}
            >
              <Icon name="chevronRight" size={18} />
            </button>
          </div>
        </div>

        <div className="pd__grid">
          {/* Colonne principale */}
          <div className="pd__main">
            {/* Titre */}
            <section className="card">
              <label className="field">
                <span className="field__label">Titre</span>
                <input
                  className="input"
                  value={product.title}
                  onChange={(e) => patchProduct(product.id, { title: e.target.value })}
                />
              </label>
            </section>

            {/* Description */}
            <section className="card">
              <div className="card__head">
                <div className="card__headline">
                  <span className="field__label">Description produit</span>
                  <span className="muted-icon">
                    <Icon name="info" size={15} />
                  </span>
                </div>
                <span className="card__meta">{product.wordCount} mots</span>
              </div>

              <div className="editor">
                <div className="editor__toolbar">
                  {TOOLBAR.map((t) => (
                    <button
                      key={t.key}
                      className="editor__tool"
                      type="button"
                      aria-label={t.label}
                      title={t.label}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={t.run}
                    >
                      <Icon name={t.key} size={16} />
                    </button>
                  ))}
                  <span className="editor__spacer" />
                  <button
                    className="editor__tool"
                    type="button"
                    aria-label="Voir le code"
                    title="Voir le code"
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    <span className="editor__code">{'</>'}</span>
                  </button>
                </div>
                <textarea
                  ref={descRef}
                  className="editor__body"
                  value={product.description}
                  placeholder="Décrivez le produit, ou cliquez sur « Générer »…"
                  onChange={(e) => patchProduct(product.id, { description: e.target.value })}
                />
              </div>
            </section>

            {/* Images */}
            <section className="card">
              <div className="card__head">
                <div className="card__headline">
                  <span className="field__label">Images du produit</span>
                  <span className="card__meta">
                    {Math.min(1, product.imagesCount)}/{product.sourcesCount} sources
                  </span>
                </div>
                <button
                  className="btn btn--ghost btn--sm"
                  type="button"
                  onClick={() => generateImages(product.id)}
                >
                  <Icon name="image" size={15} />
                  <span>Générer des images</span>
                </button>
              </div>

              {product.imagesCount === 0 ? (
                <div className="info__empty">Aucune image. Cliquez sur « Générer des images ».</div>
              ) : (
                <div className="gallery">
                  <div className="gallery__main" style={{ background: `hsl(${product.hue} 16% 20%)` }}>
                    <span className="gallery__star">
                      <Icon name="generation" size={14} />
                    </span>
                    <span className="gallery__mainlabel">Source principale</span>
                    <span className="gallery__check">
                      <Icon name="check" size={14} />
                    </span>
                  </div>
                  <div className="gallery__thumbs">
                    {Array.from({ length: Math.max(0, product.imagesCount - 1) }).map((_, i) => (
                      <div
                        key={i}
                        className="gallery__thumb"
                        style={{ background: `hsl(${(product.hue + (i + 1) * 24) % 360} 14% 18%)` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Métachamps */}
            <section className="card">
              <button className="card__collapse" type="button" onClick={() => setMetaOpen((v) => !v)}>
                <span className="field__label">Métachamps produit ({product.metafieldsCount})</span>
                <span style={{ transform: metaOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>
                  <Icon name="chevronDown" size={18} />
                </span>
              </button>
              {metaOpen && (
                <div className="meta">
                  {Array.from({ length: product.metafieldsCount }).map((_, i) => (
                    <div className="meta__row" key={i}>
                      <span className="meta__key">custom.field_{i + 1}</span>
                      <span className="meta__val">—</span>
                    </div>
                  ))}
                  {product.metafieldsCount === 0 && (
                    <div className="info__empty">Aucun métachamp.</div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Colonne latérale */}
          <aside className="pd__side">
            <section className="card">
              <h2 className="card__title">Actions</h2>
              <button
                className="btn btn--gold btn--block"
                type="button"
                onClick={() => generateText(product.id)}
              >
                <Icon name="generation" size={16} />
                <span>Générer</span>
              </button>
              <button
                className="side-action"
                type="button"
                disabled={!product.modified}
                onClick={() => undoProduct(product.id)}
              >
                <Icon name="undo" size={16} />
                <span>Annuler les modifications</span>
              </button>
              <button
                className="side-action"
                type="button"
                disabled={!product.modified}
                onClick={() => saveProduct(product.id)}
              >
                <Icon name="save" size={16} />
                <span>Enregistrer les modifications</span>
              </button>
              <button
                className="side-action"
                type="button"
                onClick={() => saveAndPublish(product.id)}
              >
                <Icon name="publish" size={16} />
                <span>Enregistrer et publier les modifications</span>
              </button>
            </section>

            <section className="card">
              <h2 className="card__title">Informations</h2>

              <div className="info">
                <span className="info__label">SKU produit</span>
                <span className="info__value info__value--mono">{product.sku}</span>
              </div>
              <div className="info">
                <span className="info__label">Vendeur du produit</span>
                <span className="info__value">{product.vendor}</span>
              </div>
              <div className="info">
                <span className="info__label">Collections</span>
                {product.collections.length === 0 ? (
                  <div className="info__empty">Aucune collection pour le moment.</div>
                ) : (
                  <div className="chips">
                    {product.collections.map((c) => (
                      <span key={c} className="chip">{c}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="info">
                <span className="info__label">Balises</span>
                {product.tags.length > 0 && (
                  <div className="chips">
                    {product.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="chip chip--removable"
                        onClick={() => removeTag(product.id, t)}
                        title="Retirer"
                      >
                        {t} ✕
                      </button>
                    ))}
                  </div>
                )}
                <input
                  className="input input--sm"
                  placeholder="Ajouter une balise + Entrée"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitTag()}
                  onBlur={commitTag}
                />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
