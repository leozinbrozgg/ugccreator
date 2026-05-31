import { NavLink, useLocation } from 'react-router-dom';
import { Sparkles, BookOpen, Clock, Settings } from 'lucide-react';

const navItems = [
  { to: '/', icon: Sparkles, label: 'Criar' },
  { to: '/biblioteca', icon: BookOpen, label: 'Biblioteca' },
  { to: '/historico', icon: Clock, label: 'Histórico' },
  { to: '/configuracoes', icon: Settings, label: 'Config.' },
];

export function MobileNav() {
  const location = useLocation();

  return (
    <nav
      className="mobile-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '4rem',
        background: 'var(--color-bg-surface)',
        borderTop: '1px solid var(--color-border)',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 50,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {navItems.map(({ to, icon: Icon, label }) => {
        const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
        return (
          <NavLink
            key={to}
            to={to}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.5rem 1rem',
              borderRadius: '0.75rem',
              textDecoration: 'none',
              color: isActive ? 'var(--color-purple-400)' : 'var(--color-text-muted)',
              transition: 'color 0.15s',
            }}
          >
            <Icon size={20} />
            <span style={{ fontSize: '0.625rem', fontWeight: 500 }}>{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
