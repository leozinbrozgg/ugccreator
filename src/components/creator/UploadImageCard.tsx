import { useRef, useState, useCallback } from 'react';
import { Upload, X, Loader2, Library, CheckCircle, AlertCircle, Save } from 'lucide-react';
import type { LibraryItem, ItemType, JSONTecnico } from '../../types';
import { analisarImagem, getErrorMessage } from '../../lib/groq';
import { fileToBase64, getBase64Size, generateId, saveLibraryItem } from '../../lib/storage';

interface UploadImageCardProps {
  tipo: ItemType;
  titulo: string;
  subtitulo: string;
  selected: LibraryItem | null;
  onSelect: (item: LibraryItem) => void;
  onOpenLibrary: () => void;
}

const TIPO_LABELS: Record<ItemType, string> = {
  modelo: 'modelo',
  produto: 'produto',
  ambiente: 'ambiente',
};

const ANALYZE_LABELS: Record<ItemType, string> = {
  modelo: 'Analisar modelo',
  produto: 'Analisar produto',
  ambiente: 'Analisar ambiente',
};

const LOADING_LABELS: Record<ItemType, string> = {
  modelo: 'Analisando modelo...',
  produto: 'Extraindo informações do produto...',
  ambiente: 'Analisando ambiente...',
};

export function UploadImageCard({ tipo, titulo, subtitulo, selected, onSelect, onOpenLibrary }: UploadImageCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewBase64, setPreviewBase64] = useState<string | null>(null);
  const [analyzedJSON, setAnalyzedJSON] = useState<JSONTecnico | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setSaved(false);
    setAnalyzedJSON(null);

    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/i)) {
      setError('Formato não suportado. Use PNG, JPG ou WEBP.');
      return;
    }

    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      const size = getBase64Size(base64);
      if (size > 4 * 1024 * 1024) {
        setError('A imagem é muito grande. Use uma imagem menor que 4MB.');
        setUploading(false);
        return;
      }
      setPreviewBase64(base64);
      setSaveName(file.name.replace(/\.[^/.]+$/, ''));
    } catch {
      setError('Erro ao processar a imagem.');
    }
    setUploading(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!previewBase64) return;
    setAnalyzing(true);
    setError(null);
    try {
      const json = await analisarImagem(previewBase64, tipo);
      setAnalyzedJSON(json);
      setShowSaveDialog(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setAnalyzing(false);
  };

  const handleSave = () => {
    if (!previewBase64 || !analyzedJSON) return;
    const item: LibraryItem = {
      id: generateId(),
      nome: saveName || `${TIPO_LABELS[tipo]} ${Date.now()}`,
      tipo,
      imagem_base64: previewBase64,
      json_tecnico: analyzedJSON,
      data_criacao: new Date().toISOString(),
    };
    saveLibraryItem(item);
    onSelect(item);
    setSaved(true);
    setShowSaveDialog(false);
  };

  const handleUseWithoutSave = () => {
    if (!previewBase64 || !analyzedJSON) return;
    const item: LibraryItem = {
      id: `temp-${Date.now()}`,
      nome: `${TIPO_LABELS[tipo]} temporário`,
      tipo,
      imagem_base64: previewBase64,
      json_tecnico: analyzedJSON,
      data_criacao: new Date().toISOString(),
    };
    onSelect(item);
    setShowSaveDialog(false);
  };

  const clearSelection = () => {
    setPreviewBase64(null);
    setAnalyzedJSON(null);
    setError(null);
    setSaved(false);
    setShowSaveDialog(false);
  };

  return (
    <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{titulo}</h3>
          {selected && (
            <span className="badge badge-purple">
              <CheckCircle size={10} />
              Selecionado
            </span>
          )}
        </div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>{subtitulo}</p>
      </div>

      {/* Preview or Upload */}
      {selected ? (
        <div style={{ position: 'relative' }}>
          <img
            src={selected.imagem_base64}
            alt={selected.nome}
            className="img-preview"
            style={{ height: '160px', objectFit: 'cover' }}
          />
          <button
            onClick={clearSelection}
            className="btn btn-secondary btn-icon"
            style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}
            title="Remover"
          >
            <X size={14} />
          </button>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem', textAlign: 'center' }}>
            {selected.nome}
          </p>
        </div>
      ) : previewBase64 ? (
        <div style={{ position: 'relative' }}>
          <img
            src={previewBase64}
            alt="Preview"
            className="img-preview"
            style={{ height: '160px', objectFit: 'cover' }}
          />
          <button
            onClick={clearSelection}
            className="btn btn-secondary btn-icon"
            style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          className={`dropzone ${dragging ? 'active' : ''}`}
          style={{ padding: '2rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <div style={{
            width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
            background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {uploading ? <Loader2 size={20} color="var(--color-purple-400)" className="animate-spin" /> : <Upload size={20} color="var(--color-purple-400)" />}
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
              Arraste ou clique para enviar
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>PNG, JPG, WEBP • Máx 4MB</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.625rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem' }}>
          <AlertCircle size={14} color="var(--color-red-400)" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
          <p style={{ fontSize: '0.75rem', color: 'var(--color-red-400)' }}>{error}</p>
        </div>
      )}

      {/* Saved badge */}
      {saved && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 0.75rem', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '0.75rem' }}>
          <CheckCircle size={13} color="var(--color-green-400)" />
          <span style={{ fontSize: '0.75rem', color: 'var(--color-green-400)' }}>Salvo na biblioteca!</span>
        </div>
      )}

      {/* Save dialog */}
      {showSaveDialog && (
        <div style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: '0.875rem', padding: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>Deseja salvar na biblioteca?</p>
          <input
            className="input"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder={`Nome do ${TIPO_LABELS[tipo]}...`}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handleSave} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
              <Save size={13} /> Salvar
            </button>
            <button onClick={handleUseWithoutSave} className="btn btn-ghost btn-sm" style={{ flex: 1 }}>
              Usar sem salvar
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      {!selected && (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {previewBase64 && !analyzedJSON && (
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              {analyzing ? (
                <><Loader2 size={13} className="animate-spin" />{LOADING_LABELS[tipo]}</>
              ) : (
                <>{ANALYZE_LABELS[tipo]}</>
              )}
            </button>
          )}
          <button
            onClick={onOpenLibrary}
            className="btn btn-secondary btn-sm"
            style={{ flex: previewBase64 && !analyzedJSON ? undefined : 1 }}
          >
            <Library size={13} />
            {previewBase64 ? 'Biblioteca' : 'Escolher da biblioteca'}
          </button>
        </div>
      )}

      {selected && (
        <button onClick={onOpenLibrary} className="btn btn-ghost btn-sm" style={{ width: '100%' }}>
          <Library size={13} /> Trocar da biblioteca
        </button>
      )}
    </div>
  );
}
