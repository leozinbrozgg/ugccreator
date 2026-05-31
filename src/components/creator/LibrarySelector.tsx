import { useState } from 'react';
import { X, Search, Calendar, CheckCircle } from 'lucide-react';
import type { LibraryItem, ItemType } from '../../types';
import { getLibraryItems, formatDate } from '../../lib/storage';

interface LibrarySelectorProps {
  tipo: ItemType;
  onSelect: (item: LibraryItem) => void;
  onClose: () => void;
}

const TIPO_LABELS: Record<ItemType, string> = {
  modelo: 'Modelos',
  produto: 'Produtos',
  ambiente: 'Ambientes',
};

export function LibrarySelector({ tipo, onSelect, onClose }: LibrarySelectorProps) {
  const [search, setSearch] = useState('');
  const items = getLibraryItems(tipo);
  const filtered = items.filter((i) => i.nome.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content animate-scale-in"
        style={{ maxWidth: '560px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
              {TIPO_LABELS[tipo]} salvos
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '0.125rem' }}>
              {items.length} {items.length === 1 ? 'item' : 'itens'} na biblioteca
            </p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-icon">
            <X size={16} />
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <Search size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar..."
            style={{ paddingLeft: '2.25rem' }}
            autoFocus
          />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '0.875rem', background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
              <Search size={20} color="var(--color-text-muted)" />
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
              {items.length === 0 ? 'Nenhum item na biblioteca' : 'Nenhum resultado encontrado'}
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
              {items.length === 0 ? 'Envie imagens e salve-as para reutilizar.' : 'Tente outro termo de busca.'}
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '0.75rem',
            maxHeight: '400px',
            overflowY: 'auto',
            paddingRight: '0.25rem',
          }}>
            {filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => { onSelect(item); onClose(); }}
                style={{
                  background: 'var(--color-bg-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.875rem',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left',
                  padding: 0,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-purple-600)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 1px rgba(124,58,237,0.3)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)';
                  (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                }}
              >
                <img
                  src={item.imagem_base64}
                  alt={item.nome}
                  style={{ width: '100%', height: '100px', objectFit: 'cover' }}
                />
                <div style={{ padding: '0.5rem 0.625rem' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.nome}
                  </p>
                  <p style={{ fontSize: '0.625rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={9} />
                    {formatDate(item.data_criacao).split(',')[0]}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Footer */}
        {filtered.length > 0 && (
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <CheckCircle size={13} color="var(--color-purple-400)" />
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              Clique em um item para selecioná-lo
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
