import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MobileNav } from './components/layout/MobileNav';
import { CriarCriativo } from './pages/CriarCriativo';
import { ResultPreview } from './pages/ResultPreview';
import { Biblioteca } from './pages/Biblioteca';
import { Historico } from './pages/Historico';
import { Configuracoes } from './pages/Configuracoes';

function AppLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar title={title} />
        <main
          className="main-content"
          style={{
            flex: 1,
            padding: '0',
            overflowY: 'auto',
          }}
        >
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <AppLayout title="Criar Criativo">
              <CriarCriativo />
            </AppLayout>
          }
        />
        <Route
          path="/resultado/:id"
          element={
            <AppLayout title="Resultado">
              <ResultPreview />
            </AppLayout>
          }
        />
        <Route
          path="/biblioteca"
          element={
            <AppLayout title="Biblioteca">
              <Biblioteca />
            </AppLayout>
          }
        />
        <Route
          path="/historico"
          element={
            <AppLayout title="Histórico">
              <Historico />
            </AppLayout>
          }
        />
        <Route
          path="/configuracoes"
          element={
            <AppLayout title="Configurações">
              <Configuracoes />
            </AppLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
