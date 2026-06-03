import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle, CheckCircle, User, ShoppingBag, MapPin, Film } from 'lucide-react';
import { UploadImageCard } from '../components/creator/UploadImageCard';
import { LibrarySelector } from '../components/creator/LibrarySelector';
import { SceneSelector } from '../components/creator/SceneSelector';
import { LoadingGenerationState } from '../components/creator/LoadingGenerationState';
import type { LibraryItem, ItemType, CenaID, CreatorState, CriativoJSON, HistoryItem } from '../types';
import { gerarPrompts, gerarRoteiroEMovimentos, getErrorMessage } from '../lib/groq';
import { generateId, saveHistoryItem } from '../lib/storage';
import { getCena } from '../lib/utils';

type LibrarySelectorState = { tipo: ItemType } | null;

export function CriarCriativo() {
  const navigate = useNavigate();
  const [state, setState] = useState<CreatorState>({
    modelo: null, produto: null, ambiente: null, cena: null,
  });
  const [libraryOpen, setLibraryOpen] = useState<LibrarySelectorState>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setItem = (tipo: ItemType, item: LibraryItem) => {
    setState((s) => ({ ...s, [tipo]: item }));
  };

  const validate = () => {
    if (!state.modelo) return 'Envie ou selecione uma modelo antes de continuar.';
    if (!state.produto) return 'Envie ou selecione um produto antes de continuar.';
    if (!state.ambiente) return 'Envie ou selecione um ambiente antes de continuar.';
    if (!state.cena) return 'Escolha uma cena para o criativo.';
    return null;
  };

  const handleGenerate = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setError(null);
    setGenerating(true);

    try {
      const modelo = state.modelo!.json_tecnico as Parameters<typeof gerarPrompts>[0];
      const produto = state.produto!.json_tecnico as Parameters<typeof gerarPrompts>[1];
      const ambiente = state.ambiente!.json_tecnico as Parameters<typeof gerarPrompts>[2];
      const cena = state.cena!;

      const [prompts, { roteiro, movimentos }] = await Promise.all([
        gerarPrompts(modelo, produto, ambiente, cena),
        gerarRoteiroEMovimentos(produto, cena),
      ]);

      const cenaObj = getCena(cena);
      const jsonCombinado: CriativoJSON = {
        modelo: { json_extraido: modelo },
        produto: { json_extraido: produto },
        ambiente: { json_extraido: ambiente },
        cena: {
          tipo: cena,
          descricao: cenaObj.descricao,
          acao_da_modelo: cenaObj.acao_da_modelo,
          posicao_do_produto: cenaObj.posicao_do_produto,
          orientacao_camera: cenaObj.orientacao_camera,
        },
        criativo_final: {
          formato: 'vertical 9:16',
          estilo: 'UGC realista para TikTok Shop',
          nivel_realismo: 'alto',
          objetivo: 'apresentar produto de forma natural e comercial',
          prompt_imagem: prompts.prompt_imagem,
        },
      };

      const historyItem: HistoryItem = {
        id: generateId(),
        modelo_id: state.modelo!.id,
        produto_id: state.produto!.id,
        ambiente_id: state.ambiente!.id,
        cena,
        imagem_gerada_base64: '',
        prompt_imagem: prompts.prompt_imagem,
        prompt_video: prompts.prompt_video,
        roteiro_ugc: roteiro,
        movimentos_video: movimentos,
        json_combinado: jsonCombinado,
        data_criacao: new Date().toISOString(),
        modelo_nome: state.modelo!.nome,
        produto_nome: state.produto!.nome,
        ambiente_nome: state.ambiente!.nome,
        cena_nome: cenaObj.nome,
      };

      saveHistoryItem(historyItem);
      navigate(`/resultado/${historyItem.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <LoadingGenerationState />
        </div>
      </div>
    );
  }

  const steps = [
    { id: 'modelo' as ItemType, label: 'Modelo', icon: User, done: !!state.modelo },
    { id: 'produto' as ItemType, label: 'Produto', icon: ShoppingBag, done: !!state.produto },
    { id: 'ambiente' as ItemType, label: 'Ambiente', icon: MapPin, done: !!state.ambiente },
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
          <div style={{ width: '2rem', height: '2rem', borderRadius: '0.625rem', background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={14} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            Criar Criativo UGC
          </h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', maxWidth: '560px', lineHeight: 1.6 }}>
          Envie uma modelo, um produto e um ambiente. A IA analisa e gera prompts consistentes para apresentar seus produtos de forma realista.
        </p>
      </div>

      {/* Progress steps */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {steps.map((step, i) => (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.25rem 0.625rem',
              borderRadius: '9999px',
              background: step.done ? 'rgba(34,197,94,0.1)' : 'var(--color-bg-elevated)',
              border: `1px solid ${step.done ? 'rgba(34,197,94,0.3)' : 'var(--color-border)'}`,
              fontSize: '0.75rem',
              fontWeight: 500,
              color: step.done ? 'var(--color-green-400)' : 'var(--color-text-secondary)',
            }}>
              {step.done ? <CheckCircle size={12} /> : <step.icon size={12} />}
              {step.label}
            </div>
            {i < steps.length - 1 && (
              <div className="hidden sm:block" style={{ width: '1.5rem', height: '1px', background: 'var(--color-border)' }} />
            )}
          </div>
        ))}
        <div className="hidden sm:block" style={{ width: '1.5rem', height: '1px', background: 'var(--color-border)' }} />
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.375rem',
          padding: '0.25rem 0.625rem',
          borderRadius: '9999px',
          background: state.cena ? 'rgba(34,197,94,0.1)' : 'var(--color-bg-elevated)',
          border: `1px solid ${state.cena ? 'rgba(34,197,94,0.3)' : 'var(--color-border)'}`,
          fontSize: '0.75rem', fontWeight: 500,
          color: state.cena ? 'var(--color-green-400)' : 'var(--color-text-secondary)',
        }}>
          {state.cena ? <CheckCircle size={12} /> : <Film size={12} />}
          Cena
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
          padding: '0.875rem 1rem',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '0.875rem',
          marginBottom: '1.5rem',
        }}>
          <AlertCircle size={16} color="var(--color-red-400)" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
          <p style={{ fontSize: '0.875rem', color: 'var(--color-red-400)' }}>{error}</p>
        </div>
      )}

      {/* Upload cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <UploadImageCard
          tipo="modelo"
          titulo="① Modelo"
          subtitulo="Quem aparecerá no criativo"
          selected={state.modelo}
          onSelect={(item) => setItem('modelo', item)}
          onOpenLibrary={() => setLibraryOpen({ tipo: 'modelo' })}
        />
        <UploadImageCard
          tipo="produto"
          titulo="② Produto"
          subtitulo="O produto a ser apresentado"
          selected={state.produto}
          onSelect={(item) => setItem('produto', item)}
          onOpenLibrary={() => setLibraryOpen({ tipo: 'produto' })}
        />
        <UploadImageCard
          tipo="ambiente"
          titulo="③ Ambiente"
          subtitulo="O cenário do criativo"
          selected={state.ambiente}
          onSelect={(item) => setItem('ambiente', item)}
          onOpenLibrary={() => setLibraryOpen({ tipo: 'ambiente' })}
        />
      </div>

      {/* Scene selector */}
      <div style={{ marginBottom: '1.5rem' }}>
        <SceneSelector
          selected={state.cena}
          onSelect={(id: CenaID) => setState((s) => ({ ...s, cena: id }))}
        />
      </div>

      {/* Generate button */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1.5rem',
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '1rem',
      }}>
        <button
          onClick={handleGenerate}
          className="btn btn-primary btn-lg"
          style={{ width: '100%', maxWidth: '400px', gap: '0.625rem' }}
        >
          <Sparkles size={18} />
          Gerar Criativo UGC
        </button>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
          A IA combinará os dados e gerará prompts de imagem, vídeo e roteiro
        </p>
      </div>

      {/* Library selector modal */}
      {libraryOpen && (
        <LibrarySelector
          tipo={libraryOpen.tipo}
          onSelect={(item) => setItem(libraryOpen.tipo, item)}
          onClose={() => setLibraryOpen(null)}
        />
      )}
    </div>
  );
}
