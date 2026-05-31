import { useState, useEffect, useRef } from 'react';
import { Zap, ExternalLink } from 'lucide-react';
import { getUsage, formatTokens } from '../../lib/storage';
import type { GroqUsage } from '../../types';

function getProgressColor(pct: number): string {
  if (pct < 0.7) return 'var(--color-green-400)';
  if (pct < 0.9) return 'var(--color-yellow-400)';
  return 'var(--color-red-400)';
}

export function CreditIndicator() {
  const [usage, setUsage] = useState<GroqUsage>(getUsage());
  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setUsage(getUsage());
    window.addEventListener('storage', update);
    // Poll every 2s for same-tab updates
    const interval = setInterval(update, 2000);
    return () => {
      window.removeEventListener('storage', update);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const pct = usage.tokens_used / usage.limit;
  const color = getProgressColor(pct);
  const pctDisplay = Math.min(100, Math.round(pct * 100));

  return (
    <div style={{ position: 'relative' }} ref={popoverRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '0.75rem',
          padding: '0.5rem 0.75rem',
          cursor: 'pointer',
          transition: 'border-color 0.15s',
          minWidth: '150px',
          height: '2.25rem',
        }}
      >
        <Zap size={13} color={color} fill={color} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}>
          {formatTokens(usage.tokens_used)} / {formatTokens(usage.limit)}
        </span>
      </button>

      {open && (
        <div
          className="popover animate-scale-in"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: '240px',
            zIndex: 100,
          }}
        >
          <div style={{ marginBottom: '0.875rem' }}>
            <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              Uso de Tokens Groq
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Usados no mês</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                {formatTokens(usage.tokens_used)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Limite configurado</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                {formatTokens(usage.limit)}
              </span>
            </div>
            <div className="progress-bar" style={{ height: '6px', marginBottom: '0.25rem' }}>
              {pctDisplay > 0 && (
                <div className="progress-fill" style={{ width: `${pctDisplay}%`, background: color }} />
              )}
            </div>
            <p style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', textAlign: 'right' }}>
              {pctDisplay}% utilizado
            </p>
            <div className="divider" style={{ margin: '0.75rem 0' }} />
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.375rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                background: 'rgba(139,92,246,0.08)',
                border: '1px solid rgba(139,92,246,0.2)',
                borderRadius: '0.5rem',
                height: '1.875rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(139,92,246,0.18)';
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(139,92,246,0.4)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(139,92,246,0.08)';
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(139,92,246,0.2)';
              }}
            >
              Obter chave gratuita
              <ExternalLink size={11} color="var(--color-purple-400)" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
