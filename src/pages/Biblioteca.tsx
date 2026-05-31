import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Pencil, Trash2, Eye, CheckCircle, User, ShoppingBag, MapPin, Calendar, AlertCircle } from 'lucide-react';
import { EmptyState } from '../components/shared/EmptyState';
import { JsonViewer } from '../components/shared/JsonViewer';
import type { LibraryItem, ItemType } from '../types';
import {
  getLibraryItems, deleteLibraryItem, updateLibraryItemName, formatDate,
} from '../lib/storage';

const TABS: { id: ItemType; label: string; icon: typeof User }[] = [
  { id: 'modelo', label: 'Modelos', icon: User },
  { id: 'produto', label: 'Produtos', icon: ShoppingBag },
  { id: 'ambiente', label: 'Ambientes', icon: MapPin },
];

export function Biblioteca() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ItemType>('modelo');
  const [items, setItems] = useState<LibraryItem[]>(() => getLibraryItems('modelo'));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [jsonItem, setJsonItem] = useState<LibraryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const switchTab = (tipo: ItemType) => {
    setActiveTab(tipo);
    setItems(getLibraryItems(tipo));
    setEditingId(null);
  };

  const refreshItems = () => setItems(getLibraryItems(activeTab));

  const handleDelete = (id: string) => {
    deleteLibraryItem(id, activeTab);
    refreshItems();
    setDeleteId(null);
  };

  const handleSaveName = (id: string) => {
    if (editName.trim()) {
      updateLibraryItemName(id, activeTab, editName.trim());
      refreshItems();
    }
    setEditingId(null);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.375rem' }}>
          <BookOpen size={20} color="var(--color-purple-400)" />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>Biblioteca</h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Reutilize modelos, produtos e ambientes salvos na sua biblioteca.
        </p>
      </div>

      {/* Tabs */}
      <div className="tabs-list" style={{ marginBottom: '1.5rem' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => switchTab(id)}
            className={`tab-trigger ${activeTab === id ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <Icon size={14} />
            {label}
            <span className="badge badge-purple" style={{ fontSize: '0.6875rem', padding: '0 0.375rem' }}>
              {getLibraryItems(id).length}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {items.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`Nenhum ${activeTab} salvo`}
          description="Envie imagens e salve-as ao analisar. Elas aparecerão aqui para reutilização."
          action={{ label: 'Criar criativo', onClick: () => navigate('/') }}
        />
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '0.875rem',
        }}>
          {items.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{ overflow: 'hidden', padding: 0 }}
            >
              {/* Image */}
              <div style={{ position: 'relative' }}>
                <img
                  src={item.imagem_base64}
                  alt={item.nome}
                  style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)',
                }} />
              </div>

              {/* Info */}
              <div style={{ padding: '0.875rem' }}>
                {/* Name */}
                {editingId === item.id ? (
                  <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '0.625rem' }}>
                    <input
                      className="input"
                      style={{ height: '1.75rem', fontSize: '0.8125rem' }}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName(item.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                    />
                    <button onClick={() => handleSaveName(item.id)} className="btn btn-primary btn-icon" style={{ flexShrink: 0, width: '1.75rem', height: '1.75rem' }}>
                      <CheckCircle size={12} />
                    </button>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.nome}
                  </p>
                )}

                <p style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.75rem' }}>
                  <Calendar size={10} />
                  {formatDate(item.data_criacao)}
                </p>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => navigate('/')}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1, fontSize: '0.75rem' }}
                    title="Usar neste item"
                  >
                    <CheckCircle size={11} /> Usar
                  </button>
                  <button
                    onClick={() => setJsonItem(item)}
                    className="btn btn-secondary btn-icon btn-sm"
                    title="Ver JSON"
                  >
                    <Eye size={12} />
                  </button>
                  <button
                    onClick={() => { setEditingId(item.id); setEditName(item.nome); }}
                    className="btn btn-secondary btn-icon btn-sm"
                    title="Editar nome"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="btn btn-destructive btn-icon btn-sm"
                    title="Excluir"
                  >
                    <Trash2 size={12} />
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
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                JSON — {jsonItem.nome}
              </h2>
              <button onClick={() => setJsonItem(null)} className="btn btn-ghost btn-icon">✕</button>
            </div>
            <JsonViewer data={jsonItem.json_tecnico} label={`JSON ${jsonItem.tipo}`} />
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
                <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.375rem' }}>Confirmar exclusão</p>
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
