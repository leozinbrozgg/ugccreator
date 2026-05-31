import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Download, Check, Eye } from 'lucide-react';
import { copyToClipboard } from '../../lib/utils';

interface JsonViewerProps {
  data: unknown;
  label?: string;
}

export function JsonViewer({ data, label = 'JSON Técnico' }: JsonViewerProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonStr = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    await copyToClipboard(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ border: '1px solid var(--color-border)', borderRadius: '0.875rem', overflow: 'hidden' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="accordion-trigger"
        style={{ borderRadius: 0 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Eye size={14} color="var(--color-purple-400)" />
          <span>{label}</span>
        </div>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div style={{ background: 'var(--color-bg-base)' }}>
          {/* Actions bar */}
          <div style={{ display: 'flex', gap: '0.5rem', padding: '0.625rem 0.875rem', borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-elevated)' }}>
            <button onClick={handleCopy} className="btn btn-ghost btn-sm" style={{ gap: '0.375rem', fontSize: '0.75rem' }}>
              {copied ? <Check size={12} color="var(--color-green-400)" /> : <Copy size={12} />}
              {copied ? 'Copiado!' : 'Copiar JSON'}
            </button>
            <button onClick={handleDownload} className="btn btn-ghost btn-sm" style={{ gap: '0.375rem', fontSize: '0.75rem' }}>
              <Download size={12} />
              Baixar JSON
            </button>
          </div>
          {/* Code */}
          <pre className="code-block" style={{ margin: 0, borderRadius: 0, maxHeight: '400px', overflowY: 'auto' }}>
            {jsonStr}
          </pre>
        </div>
      )}
    </div>
  );
}
