import type { PerfilResumo } from '../types';
import { EntryCard } from './EntryCard';

interface Props {
  perfil?: PerfilResumo | null;
  onSelecionarJogador: (nome: string) => void;
  onRetratar: PerfilAction;
  onEditar: PerfilEditAction;
  onRemover: PerfilRemoveAction;
  usuarioId?: string;
  isAdmin?: boolean;
}

type PerfilAction = (entrada: PerfilResumo['historico'][number]) => Promise<void>;
type PerfilEditAction = (
  entrada: PerfilResumo['historico'][number],
  novoTexto: string,
) => Promise<void>;
type PerfilRemoveAction = (entrada: PerfilResumo['historico'][number]) => Promise<void>;

export function ProfilePanel({ perfil, onSelecionarJogador, onRetratar, onEditar, onRemover, usuarioId, isAdmin }: Props) {
  if (!perfil) {
    return (
      <div className="card profile">
        <h2>Perfil público</h2>
        <p className="helper-text">Selecione um jogador no feed para abrir o histórico completo.</p>
        <div className="empty-state">Nenhum jogador selecionado.</div>
      </div>
    );
  }

  return (
    <div className="card profile">
      <div className="profile-header">
        {perfil.alvoAvatar ? (
          <img src={perfil.alvoAvatar} alt={`Avatar de ${perfil.alvoNome}`} />
        ) : (
          <div className="entry-avatar" style={{ width: 56, height: 56, display: 'grid', placeItems: 'center' }}>
            {perfil.alvoNome.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div>
          <h2 style={{ margin: 0 }}>{perfil.alvoNome}</h2>
          <div className="helper-text">Histórico público — acessível sem login</div>
        </div>
      </div>
      <div className="stats-row">
        <div className="stat-card">
          <strong>{perfil.estrelas}</strong>
          <span>Estrelas (0–10)</span>
        </div>
        <div className="stat-card">
          <strong>{perfil.totalDenuncias}</strong>
          <span>Denúncias recebidas</span>
        </div>
        <div className="stat-card">
          <strong>{perfil.totalElogios}</strong>
          <span>Elogios recebidos</span>
        </div>
      </div>
      <div className="divider" />
      <div className="timeline">
        <h3 style={{ margin: 0 }}>Histórico</h3>
        {perfil.historico.length === 0 && <div className="empty-state">Nenhum registro encontrado.</div>}
        {perfil.historico.map((entrada) => (
          <EntryCard
            key={entrada.id}
            entrada={entrada}
            onSelecionarJogador={onSelecionarJogador}
            onRetratar={onRetratar}
            onEditar={onEditar}
            onRemover={onRemover}
            usuarioId={usuarioId}
            isAdmin={isAdmin}
          />
        ))}
      </div>
    </div>
  );
}
