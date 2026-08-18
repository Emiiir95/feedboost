import type { ReactNode } from 'react';
import { Sidebar } from '../sidebar/Sidebar';

export function AppLayout({ children }: { children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main
        style={{
          flex: '1 1 auto',
          padding: '40px 48px',
          color: 'var(--fb-text-dim)',
        }}
      >
        {children ?? (
          <div style={{ maxWidth: 640 }}>
            <h1 style={{ color: 'var(--fb-text)', fontSize: 22, marginBottom: 12 }}>
              Produits
            </h1>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>
              Zone de contenu du module courant. La sidebar de gauche reproduit la maquette :
              sélecteur de boutique en haut, navigation catalogue, opérations, carte d'affiliation
              et compte utilisateur.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
