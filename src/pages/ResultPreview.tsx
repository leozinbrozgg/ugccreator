import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, RefreshCw, Loader2, Copy, Check,
  ExternalLink, Sparkles, User, ShoppingBag, MapPin, Film,
  Info, Video,
} from 'lucide-react';
import { JsonViewer } from '../components/shared/JsonViewer';
import { getHistory, saveHistoryItem, getLibraryItems } from '../lib/storage';
import { gerarRoteiroEMovimentos, getErrorMessage } from '../lib/groq';
import type { ProdutoJSON } from '../types';

export function ResultPreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const history = getHistory();
  const item = history.find((h) => h.id === id);

  const [roteiro, setRoteiro] = useState(item?.roteiro_ugc || '');
  const [movimentos, setMovimentos] = useState(item?.movimentos_video || '');
  const [generatingRoteiro, setGeneratingRoteiro] = useState(false);
  const [roteiroError, setRoteiroError] = useState<string | null>(null);
  const [copiedRoteiro, setCopiedRoteiro] = useState(false);
  const [copiedMovimentos, setCopiedMovimentos] = useState(false);
  const [copiedState, setCopiedState] = useState<Record<string, boolean>>({});
  const [copiedComplete, setCopiedComplete] = useState(false);

  if (!item) {
    return (
      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>Criativo não encontrado.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          <ArrowLeft size={16} /> Criar novo
        </button>
      </div>
    );
  }

  // Buscar imagens das referências na biblioteca
  const allModels = getLibraryItems('modelo');
  const allProducts = getLibraryItems('produto');
  const allEnvironments = getLibraryItems('ambiente');

  const modeloImg = allModels.find((m) => m.id === item.modelo_id)?.imagem_base64 || null;
  const produtoImg = allProducts.find((p) => p.id === item.produto_id)?.imagem_base64 || null;
  const ambienteImg = allEnvironments.find((a) => a.id === item.ambiente_id)?.imagem_base64 || null;

  const handleNewRoteiro = async () => {
    setGeneratingRoteiro(true);
    setRoteiroError(null);
    try {
      const json = item.json_combinado.produto.json_extraido as ProdutoJSON;
      const { roteiro: novoRoteiro, movimentos: novosMovimentos } = await gerarRoteiroEMovimentos(json, item.cena);
      setRoteiro(novoRoteiro);
      setMovimentos(novosMovimentos);
      saveHistoryItem({ ...item, roteiro_ugc: novoRoteiro, movimentos_video: novosMovimentos });
    } catch (err) {
      setRoteiroError(getErrorMessage(err));
    }
    setGeneratingRoteiro(false);
  };

  const handleCopyRoteiro = async () => {
    await navigator.clipboard.writeText(roteiro);
    setCopiedRoteiro(true);
    setTimeout(() => setCopiedRoteiro(false), 2000);
  };

  const handleCopyMovimentos = async () => {
    await navigator.clipboard.writeText(movimentos);
    setCopiedMovimentos(true);
    setTimeout(() => setCopiedMovimentos(false), 2000);
  };

  const handleCopyIndividualJson = async (key: 'modelo' | 'produto' | 'ambiente') => {
    const jsonVal = item.json_combinado[key]?.json_extraido;
    if (!jsonVal) return;
    await navigator.clipboard.writeText(JSON.stringify(jsonVal, null, 2));
    setCopiedState((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedState((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const handleCopyCompleteJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(item.json_combinado, null, 2));
    setCopiedComplete(true);
    setTimeout(() => setCopiedComplete(false), 2000);
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', padding: '1.5rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.75rem' }}>
        <button onClick={() => navigate('/')} className="btn btn-secondary btn-icon">
          <ArrowLeft size={16} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            Criativo gerado com sucesso
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.375rem' }}>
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
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>·</span>
            <span className="badge badge-purple">
              <Film size={10} /> {item.cena_nome}
            </span>
          </div>
        </div>
        <button onClick={() => navigate('/')} className="btn btn-primary btn-sm" style={{ gap: '0.375rem', flexShrink: 0 }}>
          <RefreshCw size={13} /> Nova variação
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* ── REFERÊNCIAS ── */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
              Referências analisadas pela IA
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={handleCopyCompleteJson}
                className="btn btn-secondary btn-sm"
                style={{ gap: '0.375rem', padding: '0.3rem 0.6rem' }}
              >
                {copiedComplete ? <Check size={12} color="#4ade80" /> : <Copy size={12} />}
                {copiedComplete ? 'JSON Completo Copiado!' : 'Copiar JSON Completo'}
              </button>
              <span className="badge badge-green">
                <Sparkles size={10} /> JSON extraído
              </span>
            </div>
          </div>

          {/* Composição das 3 imagens */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.625rem', marginBottom: '1rem' }}>
            {[
              { key: 'modelo' as const, label: 'Modelo', img: modeloImg, icon: User, color: '#8b5cf6' },
              { key: 'produto' as const, label: 'Produto', img: produtoImg, icon: ShoppingBag, color: '#6366f1' },
              { key: 'ambiente' as const, label: 'Ambiente', img: ambienteImg, icon: MapPin, color: '#8b5cf6' },
            ].map(({ key, label, img, icon: Icon, color }) => {
              const hasJson = !!item.json_combinado[key]?.json_extraido;
              return (
                <div key={label} style={{ position: 'relative', borderRadius: '0.75rem', overflow: 'hidden', aspectRatio: '4/5', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
                  {hasJson && (
                    <button
                      onClick={() => handleCopyIndividualJson(key)}
                      style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        zIndex: 10,
                        background: 'rgba(15, 23, 42, 0.75)',
                        backdropFilter: 'blur(4px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '0.5rem',
                        padding: '0.3rem 0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: '#fff',
                        fontSize: '0.6875rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      title={`Copiar JSON do ${label}`}
                    >
                      {copiedState[key] ? <Check size={10} color="#4ade80" /> : <Copy size={10} />}
                      <span>{copiedState[key] ? 'Copiado!' : 'JSON'}</span>
                    </button>
                  )}
                  {img ? (
                    <>
                      <img src={img} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 55%)' }} />
                    </>
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(${color === '#8b5cf6' ? '139,92,246' : '99,102,241'},0.1)` }}>
                      <Icon size={28} color={color} style={{ opacity: 0.5 }} />
                    </div>
                  )}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.5rem 0.625rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Icon size={11} color="rgba(255,255,255,0.8)" />
                    <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Banner explicativo */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
            background: 'rgba(99,102,241,0.08)',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: '0.875rem',
            padding: '0.875rem 1rem',
          }}>
            <Info size={16} color="#818cf8" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
            <div>
              <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#818cf8', marginBottom: '0.25rem' }}>
                Como funciona a geração de imagem?
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                O Groq analisou suas referências e gerou <strong style={{ color: 'var(--color-text-primary)' }}>prompts detalhados</strong> prontos para uso.
                Cole o prompt de imagem abaixo em uma ferramenta como Midjourney, FLUX ou Leonardo AI para gerar a imagem final com suas referências.
              </p>
            </div>
          </div>

          {/* Visualizador de JSON */}
          <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem' }}>
            <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              ⚙️ JSON Técnico Avançado (Combinado)
            </h3>
            <JsonViewer data={item.json_combinado} label="JSON Combinado Completo" />
          </div>
        </div>

        {/* ── ROTEIRO E DIREÇÃO DE VÍDEO UGC ── */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Roteiro & Vídeo UGC
            </h2>
            <button
              onClick={handleNewRoteiro}
              disabled={generatingRoteiro}
              className="btn btn-ghost btn-sm"
              style={{ gap: '0.375rem' }}
            >
              {generatingRoteiro ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              Gerar novo
            </button>
          </div>

          {roteiroError && (
            <p style={{ fontSize: '0.75rem', color: 'var(--color-red-400)', marginBottom: '0.75rem' }}>{roteiroError}</p>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            
            {/* Seção Roteiro */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                🎙️ Roteiro (O que falar)
              </h3>
              <div style={{
                background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(99,102,241,0.05))',
                border: '1px solid rgba(124,58,237,0.2)',
                borderLeft: '3px solid var(--color-purple-600)',
                borderRadius: '0.875rem',
                borderTopLeftRadius: '0.25rem',
                borderBottomLeftRadius: '0.25rem',
                padding: '1rem',
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                marginBottom: '0.75rem',
              }}>
                <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-primary)', lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
                  "{roteiro}"
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button onClick={handleCopyRoteiro} className="btn btn-primary btn-sm" style={{ gap: '0.375rem', alignSelf: 'flex-start' }}>
                  {copiedRoteiro ? <Check size={13} /> : <Copy size={13} />}
                  {copiedRoteiro ? 'Copiado!' : 'Copiar roteiro'}
                </button>
              </div>
            </div>

            {/* Seção Movimentos */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Video size={14} color="var(--color-purple-400)" /> Movimentos & Direções (O que gravar)
              </h3>
              <div style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(124,58,237,0.05))',
                border: '1px solid rgba(99,102,241,0.2)',
                borderLeft: '3px solid var(--color-indigo-500)',
                borderRadius: '0.875rem',
                borderTopLeftRadius: '0.25rem',
                borderBottomLeftRadius: '0.25rem',
                padding: '1rem',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                marginBottom: '0.75rem',
              }}>
                {movimentos ? (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {movimentos}
                  </p>
                ) : (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>
                    Nenhum movimento gerado. Clique em "Gerar novo" para obter as recomendações de movimento.
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button 
                  onClick={handleCopyMovimentos} 
                  disabled={!movimentos}
                  className="btn btn-secondary btn-sm" 
                  style={{ gap: '0.375rem', alignSelf: 'flex-start' }}
                >
                  {copiedMovimentos ? <Check size={13} /> : <Copy size={13} />}
                  {copiedMovimentos ? 'Copiado!' : 'Copiar movimentos'}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* ── COMO GERAR SEU CRIATIVO NO GEMINI OU CHATGPT ── */}
        <div style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '1rem',
          padding: '1.25rem',
        }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={15} color="var(--color-purple-400)" />
            Como gerar a imagem do criativo no Gemini ou ChatGPT
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
            Para obter a montagem perfeita e consistente com a modelo, o produto e o ambiente que você enviou, siga este guia:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {[
              {
                step: '1',
                title: 'Copie o JSON Técnico Avançado',
                desc: 'Vá até o final desta página e copie o código JSON combinado completo. Ele contém todos os detalhes que a IA precisa.'
              },
              {
                step: '2',
                title: 'Abra o Gemini ou ChatGPT Plus',
                desc: 'Acesse o Google Gemini (gemini.google.com) ou o ChatGPT (chat.openai.com) garantindo que esteja em um modelo multimodal que aceita imagens.'
              },
              {
                step: '3',
                title: 'Anexe as 03 fotos de referência',
                desc: 'Faça o upload das mesmas três fotos originais que você usou aqui: a da Modelo, do Produto e do Ambiente.'
              },
              {
                step: '4',
                title: 'Envie o comando estruturado',
                desc: 'Use o comando: "Mescle as 3 imagens anexadas em um único criativo realista e consistente. A modelo deve estar segurando/interagindo com o produto no ambiente fornecido. Siga rigorosamente os parâmetros de consistência detalhados neste JSON: [cole o JSON copiado aqui]"'
              }
            ].map(({ step, title, desc }) => (
              <div key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{
                  width: '1.5rem', height: '1.5rem', borderRadius: '9999px',
                  background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: '0.125rem',
                }}>
                  <span style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--color-purple-400)' }}>{step}</span>
                </div>
                <div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-primary)', fontWeight: 600, marginBottom: '0.125rem' }}>{title}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href="https://gemini.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ gap: '0.375rem', textDecoration: 'none' }}
            >
              Abrir Google Gemini <ExternalLink size={12} />
            </a>
            <a
              href="https://chatgpt.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ gap: '0.375rem', textDecoration: 'none' }}
            >
              Abrir ChatGPT <ExternalLink size={12} />
            </a>
          </div>
        </div>



      </div>
    </div>
  );
}
