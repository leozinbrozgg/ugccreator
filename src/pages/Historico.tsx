import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Trash2, Eye, Download, ArrowRight, AlertCircle, User, ShoppingBag, MapPin, Film, Calendar } from 'lucide-react';
import { EmptyState } from '../components/shared/EmptyState';
import { JsonViewer } from '../components/shared/JsonViewer';
import { getHistory, deleteHistoryItem, formatDate } from '../lib/storage';
import type { HistoryItem } from '../types';

export function Historico() {
  const navigate = useNavigate();
  const [items, setItems] = useState<HistoryItem[]>(getHistory);
  const [jsonItem, setJsonItem] = useState<HistoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteHistoryItem(id);
    setItems(getHistory());
    setDeleteId(null);
  };

  const handleDownloadImage = (item: HistoryItem) => {
    if (!item.imagem_gerada_base64) return;
    const a = document.createElement('a');
    a.href = item.imagem_gerada_base64;
    a.download = `ugc-${item.id.slice(0, 8)}.jpg`;
    a.click();
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.375rem' }}>
          <Clock size={20} color="var(--color-purple-400)" />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>Histórico</h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          {items.length} {items.length === 1 ? 'criativo gerado' : 'criativos gerados'}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="Nenhum criativo ainda"
          description="Crie seu primeiro criativo UGC e ele aparecerá aqui para fácil acesso."
          action={{ label: 'Criar criativo', onClick: () => navigate('/') }}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {items.map((item) => (
            <div key={item.id} className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              {/* Image */}
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '0.75rem',
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border)',
                flexShrink: 0,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {item.imagem_gerada_base64 ? (
                  <img src={item.imagem_gerada_base64} alt="Criativo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Film size={24} color="var(--color-text-muted)" />
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '0.5rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    <User size={11} /> {item.modelo_nome}
                  </span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>×</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    <ShoppingBag size={11} /> {item.produto_nome}
                  </span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>×</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    <MapPin size={11} /> {item.ambiente_nome}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
                  <span className="badge badge-purple">
                    <Film size={10} /> {item.cena_nome}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={10} />
                    {formatDate(item.data_criacao)}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => navigate(`/resultado/${item.id}`)}
                    className="btn btn-primary btn-sm"
                    style={{ gap: '0.375rem' }}
                  >
                    <ArrowRight size={12} /> Abrir resultado
                  </button>
                  <button
                    onClick={() => handleDownloadImage(item)}
                    disabled={!item.imagem_gerada_base64}
                    className="btn btn-secondary btn-sm"
                    style={{ gap: '0.375rem' }}
                  >
                    <Download size={12} /> Baixar
                  </button>
                  <button
                    onClick={() => setJsonItem(item)}
                    className="btn btn-secondary btn-sm"
                    style={{ gap: '0.375rem' }}
                  >
                    <Eye size={12} /> JSON
                  </button>
                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="btn btn-destructive btn-sm"
                    style={{ gap: '0.375rem' }}
                  >
                    <Trash2 size={12} /> Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* JSON Modal */}
      {jsonItem && (
        <div className="modal-overlay" onClick={() => setJsonItem(null)}>
          <div className="modal-content" style={{ maxWidth: '700px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>JSON do Criativo</h2>
              <button onClick={() => setJsonItem(null)} className="btn btn-ghost btn-icon">✕</button>
            </div>
            <JsonViewer data={jsonItem.json_combinado} label="JSON Combinado" />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-content" style={{ maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.875rem' }}>
              <div style={{ width: '3rem', height: '3rem', borderRadius: '0.875rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertCircle size={20} color="var(--color-red-400)" />
              </div>
              <div>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.375rem' }}>Excluir este criativo?</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Esta ação não pode ser desfeita.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.625rem', width: '100%' }}>
                <button onClick={() => setDeleteId(null)} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
                <button onClick={() => handleDelete(deleteId)} className="btn btn-destructive" style={{ flex: 1 }}>Excluir</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
