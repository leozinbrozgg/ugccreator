import type { CenaID } from '../../types';
import { CENAS } from '../../lib/utils';

interface SceneSelectorProps {
  selected: CenaID | null;
  onSelect: (id: CenaID) => void;
}

const SCENE_ICONS: Record<CenaID, string> = {
  segurando: '🤝',
  usando: '✨',
  mostrando: '📸',
  review: '⭐',
  unboxing: '📦',
  espelho: '🪞',
};

export function SceneSelector({ selected, onSelect }: SceneSelectorProps) {
  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
          Escolha a cena
        </h3>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
          Como a modelo interagirá com o produto?
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
        gap: '0.625rem',
      }}>
        {CENAS.map((cena) => (
          <button
            key={cena.id}
            onClick={() => onSelect(cena.id)}
            className={`scene-card ${selected === cena.id ? 'selected' : ''}`}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              {SCENE_ICONS[cena.id]}
            </div>
            <p style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: selected === cena.id ? 'var(--color-purple-300)' : 'var(--color-text-primary)',
              marginBottom: '0.25rem',
            }}>
              {cena.nome}
            </p>
            <p style={{
              fontSize: '0.6875rem',
              color: selected === cena.id ? 'var(--color-purple-400)' : 'var(--color-text-muted)',
              lineHeight: 1.4,
            }}>
              {cena.descricao}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
