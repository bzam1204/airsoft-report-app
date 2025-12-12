import { useEffect, useMemo, useState } from 'react';
import { EntryCard } from './components/EntryCard';
import { ProfilePanel } from './components/ProfilePanel';
import { ReportForm } from './components/ReportForm';
import { useAuth } from './hooks/useAuth';
import { supabaseEnabled } from './lib/supabaseClient';
import {
  carregarPerfil,
  editarEntrada,
  enviarEntrada,
  listarFeed,
  removerEntrada,
  retratarDenuncia,
} from './services/feedService';
import type { Entrada, PerfilResumo } from './types';

function App() {
  const { usuario, carregando, loginGoogle, logout } = useAuth();
  const [feed, setFeed] = useState<Entrada[]>([]);
  const [perfil, setPerfil] = useState<PerfilResumo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loadingFeed, setLoadingFeed] = useState(true);

  const isAdmin = usuario?.role === 'admin';

  const carregarFeed = async () => {
    setLoadingFeed(true);
    try {
      const data = await listarFeed();
      setFeed(data);
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    carregarFeed();
  }, []);

  const handleSelecionarJogador = async (nome: string) => {
    const dados = await carregarPerfil(nome);
    setPerfil(dados);
  };

  const handleEnviar = async (payload: Omit<Entrada, 'id' | 'criadoEm' | 'status'>) => {
    const nova = await enviarEntrada({ ...payload, autorId: usuario?.id });
    setFeed((prev) => [nova, ...prev]);
    if (perfil && perfil.alvoNome.toLowerCase() === payload.alvoNome.toLowerCase()) {
      const atualizado = await carregarPerfil(payload.alvoNome);
      setPerfil(atualizado);
    }
    setToast('Conteúdo publicado no feed como Anônimo.');
    setTimeout(() => setToast(null), 4000);
  };

  const handleRetratar = async (entrada: Entrada) => {
    await retratarDenuncia(entrada.id, usuario?.id);
    setFeed((prev) => prev.map((item) => (item.id === entrada.id ? { ...item, status: 'retratada', texto: 'Denúncia retratada' } : item)));
    if (perfil) {
      const atualizado = await carregarPerfil(perfil.alvoNome);
      setPerfil(atualizado);
    }
    setToast('Denúncia retratada com sucesso.');
    setTimeout(() => setToast(null), 4000);
  };

  const handleEditar = async (entrada: Entrada, novoTexto: string) => {
    await editarEntrada(entrada.id, novoTexto);
    setFeed((prev) => prev.map((item) => (item.id === entrada.id ? { ...item, texto: novoTexto } : item)));
    if (perfil) {
      const atualizado = await carregarPerfil(perfil.alvoNome);
      setPerfil(atualizado);
    }
  };

  const handleRemover = async (entrada: Entrada) => {
    await removerEntrada(entrada.id);
    setFeed((prev) => prev.map((item) => (item.id === entrada.id ? { ...item, status: 'removida' } : item)));
    if (perfil) {
      const atualizado = await carregarPerfil(perfil.alvoNome);
      setPerfil(atualizado);
    }
  };

  const resumoPainel = useMemo(() => perfil, [perfil]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo">AI</div>
          <div>
            <h1>Airsoft Integrity</h1>
            <small>Pressão social — transparência e anonimato</small>
          </div>
        </div>
        <div className="top-actions">
          {!supabaseEnabled && <span className="badge badge-status">Modo demonstração local</span>}
          {usuario && usuario.role === 'admin' && <span className="admin-tag">Admin</span>}
          {carregando ? (
            <button className="btn" disabled>
              Carregando...
            </button>
          ) : usuario ? (
            <>
              <span className="small">Logado via Google</span>
              <button className="btn" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={loginGoogle}>
              Entrar com Google
            </button>
          )}
        </div>
      </header>

      <div className="layout-grid">
        <div className="feed">
          <ReportForm onEnviar={handleEnviar} desabilitado={!usuario || carregando} />
          <div className="card">
            <div className="section-title">
              <div>
                <h2>Feed público</h2>
                <p className="helper-text">Aberto para visitantes. Autor sempre oculto como Anônimo.</p>
              </div>
              <div>
                <span className="badge badge-status">Recarrega a cada publicação</span>
              </div>
            </div>
            {loadingFeed && <div className="helper-text">Carregando registros...</div>}
            <div className="feed-grid">
              {feed.map((entrada) => (
                <EntryCard
                  key={entrada.id}
                  entrada={entrada}
                  onSelecionarJogador={handleSelecionarJogador}
                  onRetratar={handleRetratar}
                  onEditar={handleEditar}
                  onRemover={handleRemover}
                  usuarioId={usuario?.id}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
            {feed.length === 0 && !loadingFeed && <div className="empty-state">Nenhum registro ainda. Seja o primeiro a publicar.</div>}
          </div>
        </div>

        <ProfilePanel
          perfil={resumoPainel}
          onSelecionarJogador={handleSelecionarJogador}
          onRetratar={handleRetratar}
          onEditar={handleEditar}
          onRemover={handleRemover}
          usuarioId={usuario?.id}
          isAdmin={isAdmin}
        />
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
