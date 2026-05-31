import { NavLink, useLocation } from 'react-router-dom';
import { Sparkles, BookOpen, Clock, Settings, Zap } from 'lucide-react';

const navItems = [
  { to: '/', icon: Sparkles, label: 'Criar Criativo' },
  { to: '/biblioteca', icon: BookOpen, label: 'Biblioteca' },
  { to: '/historico', icon: Clock, label: 'Histórico' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside
      className="sidebar-desktop"
      style={{
        width: '220px',
        minHeight: '100vh',
        background: 'var(--color-bg-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '1.25rem 1rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.625rem',
        }}
      >
        <div
          style={{
            width: '2rem',
            height: '2rem',
            borderRadius: '0.625rem',
            background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(124,58,237,0.4)',
            flexShrink: 0,
          }}
        >
          <Zap size={14} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
            UGC Creator
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--color-purple-400)', fontWeight: 500 }}>AI</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0.75rem 0.625rem', display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: '0.75rem',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            background: 'rgba(124,58,237,0.08)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '0.75rem',
            padding: '0.75rem',
          }}
        >
          <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-purple-400)', marginBottom: '0.25rem' }}>
            TikTok Shop UGC
          </p>
          <p style={{ fontSize: '0.625rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
            Crie criativos consistentes com IA para seus produtos.
          </p>
        </div>
      </div>
    </aside>
  );
}
