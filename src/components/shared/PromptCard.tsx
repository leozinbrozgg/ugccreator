import { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { copyToClipboard, downloadText } from '../../lib/utils';

interface PromptCardProps {
  label: string;
  content: string;
  filename: string;
  accent?: boolean;
}

export function PromptCard({ label, content, filename, accent }: PromptCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        background: 'var(--color-bg-elevated)',
        border: `1px solid ${accent ? 'rgba(124,58,237,0.3)' : 'var(--color-border)'}`,
        borderRadius: '0.875rem',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.625rem 0.875rem',
        borderBottom: '1px solid var(--color-border)',
        background: accent ? 'rgba(124,58,237,0.08)' : 'transparent',
      }}>
        <span style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          color: accent ? 'var(--color-purple-400)' : 'var(--color-text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {label}
        </span>
        <div style={{ display: 'flex', gap: '0.375rem' }}>
          <button onClick={handleCopy} className="btn btn-ghost btn-sm" style={{ gap: '0.375rem', fontSize: '0.75rem' }}>
            {copied ? <Check size={12} color="var(--color-green-400)" /> : <Copy size={12} />}
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
          <button onClick={() => downloadText(content, filename)} className="btn btn-ghost btn-sm" style={{ gap: '0.375rem', fontSize: '0.75rem' }}>
            <Download size={12} />
            .TXT
          </button>
        </div>
      </div>
      {/* Content */}
      <div style={{ padding: '0.875rem', maxHeight: '200px', overflowY: 'auto' }}>
        <p style={{
          fontSize: '0.8125rem',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.7,
          whiteSpace: 'pre-wrap',
        }}>
          {content}
        </p>
      </div>
    </div>
  );
}
