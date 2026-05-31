import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const MESSAGES = [
  'Combinando referências...',
  'Gerando prompt de imagem...',
  'Gerando prompt de vídeo...',
  'Criando roteiro UGC...',
  'Finalizando criativo...',
];

export function LoadingGenerationState() {
  const [msgIdx, setMsgIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const total = MESSAGES.length;
    const interval = setInterval(() => {
      setMsgIdx((i) => {
        const next = Math.min(i + 1, total - 1);
        setProgress(Math.round(((next + 1) / total) * 100));
        return next;
      });
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '400px',
      padding: '2rem',
      gap: '2rem',
    }}>
      {/* Animated icon */}
      <div style={{ position: 'relative' }}>
        <div style={{
          width: '5rem',
          height: '5rem',
          borderRadius: '1.5rem',
          background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(124,58,237,0.1))',
          border: '1px solid rgba(124,58,237,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Sparkles size={28} color="var(--color-purple-400)" className="animate-pulse" />
        </div>
        {/* Orbit rings */}
        <div style={{
          position: 'absolute',
          inset: '-12px',
          borderRadius: '50%',
          border: '1px dashed rgba(124,58,237,0.3)',
          animation: 'spin 4s linear infinite',
        }} />
        <div style={{
          position: 'absolute',
          inset: '-24px',
          borderRadius: '50%',
          border: '1px dashed rgba(124,58,237,0.15)',
          animation: 'spin 6s linear infinite reverse',
        }} />
      </div>

      {/* Message */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
          Gerando seu criativo
        </h2>
        <p key={msgIdx} className="loading-message" style={{ fontSize: '0.9375rem', color: 'var(--color-purple-400)', fontWeight: 500 }}>
          {MESSAGES[msgIdx]}
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: '320px' }}>
        <div className="progress-bar" style={{ height: '6px' }}>
          <div
            className="progress-fill"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--color-purple-600), var(--color-purple-400))',
              transition: 'width 1s ease',
            }}
          />
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
          {progress}%
        </p>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {MESSAGES.map((_, i) => (
          <div
            key={i}
            className={`step-dot ${i < msgIdx ? 'done' : i === msgIdx ? 'active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
