import { useState } from 'react';
import type { Entrada } from '../types';

interface Props {
  entrada: Entrada;
  onSelecionarJogador: (nome: string) => void;
  onRetratar: (entrada: Entrada) => Promise<void>;
  onEditar: (entrada: Entrada, novoTexto: string) => Promise<void>;
  onRemover: (entrada: Entrada) => Promise<void>;
  usuarioId?: string;
  isAdmin?: boolean;
}

export function EntryCard({
  entrada,
  onSelecionarJogador,
  onRetratar,
  onEditar,
  onRemover,
  usuarioId,
  isAdmin,
}: Props) {
  const [editando, setEditando] = useState(false);
  const [novoTexto, setNovoTexto] = useState(entrada.texto);
  const [salvando, setSalvando] = useState(false);

  const data = new Date(entrada.criadoEm);
  const dataFormatada = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(data);

  const podeRetratar = entrada.tipo === 'denuncia' && entrada.status === 'ativa' && entrada.autorId && entrada.autorId === usuarioId;

  const handleSalvar = async () => {
    setSalvando(true);
    await onEditar(entrada, novoTexto);
    setEditando(false);
    setSalvando(false);
  };

  return (
    <article className="entry-card">
      <div className="entry-avatar">
        {entrada.alvoAvatar ? (
          <img src={entrada.alvoAvatar} alt={`Avatar de ${entrada.alvoNome}`} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
            {entrada.alvoNome.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div>
        <div className="entry-meta">
          <button className="player-button" onClick={() => onSelecionarJogador(entrada.alvoNome)}>
            {entrada.alvoNome}
          </button>
          <span>•</span>
          <span>{dataFormatada}</span>
          <span className={`badge ${entrada.tipo === 'denuncia' ? 'badge-report' : 'badge-praise'}`}>
            {entrada.tipo === 'denuncia' ? 'Denúncia' : 'Elogio'}
          </span>
          {entrada.status !== 'ativa' && <span className="badge badge-status">{entrada.status}</span>}
        </div>
        {editando ? (
          <textarea
            className="input"
            value={novoTexto}
            onChange={(e) => setNovoTexto(e.target.value)}
            disabled={salvando}
          />
        ) : (
          <p className="entry-text">{entrada.texto}</p>
        )}
        <p className="small">Autor: Anônimo</p>
        <div className="entry-actions">
          {podeRetratar && (
            <button className="btn btn-ghost" onClick={() => onRetratar(entrada)} disabled={salvando}>
              Retratar denúncia
            </button>
          )}
          {isAdmin && entrada.status !== 'removida' && (
            <>
              {!editando ? (
                <button className="btn btn-ghost" onClick={() => setEditando(true)}>
                  Editar texto
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleSalvar} disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar edição'}
                </button>
              )}
              <button className="btn btn-ghost" onClick={() => onRemover(entrada)} disabled={salvando}>
                Remover do feed
              </button>
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', placeItems: 'center', textAlign: 'right' }}>
        <div style={{ fontWeight: 700, color: entrada.tipo === 'denuncia' ? '#f87171' : '#4ade80' }}>
          {entrada.tipo === 'denuncia' ? '-1/10' : '+1/10'}
        </div>
        <div className="small">Impacto reputação</div>
      </div>
    </article>
  );
}
