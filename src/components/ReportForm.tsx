import { type FormEvent, useState } from 'react';
import type { Entrada, EntradaTipo } from '../types';

interface Props {
  onEnviar: (payload: Omit<Entrada, 'id' | 'criadoEm' | 'status'>) => Promise<void>;
  desabilitado?: boolean;
}

export function ReportForm({ onEnviar, desabilitado }: Props) {
  const [tipo, setTipo] = useState<EntradaTipo>('denuncia');
  const [alvoNome, setAlvoNome] = useState('');
  const [alvoAvatar, setAlvoAvatar] = useState('');
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    await onEnviar({ alvoNome, alvoAvatar, texto, tipo });
    setTexto('');
    setAlvoNome('');
    setAlvoAvatar('');
    setTipo('denuncia');
    setEnviando(false);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="section-title">
        <div>
          <h2>Registrar</h2>
          <p className="helper-text">Denúncias e elogios publicados imediatamente e sempre anônimos.</p>
        </div>
        <div className="pill-group">
          <button type="button" className={tipo === 'denuncia' ? 'active' : ''} onClick={() => setTipo('denuncia')}>
            Denúncia
          </button>
          <button type="button" className={tipo === 'elogio' ? 'active' : ''} onClick={() => setTipo('elogio')}>
            Elogio
          </button>
        </div>
      </div>
      <div className="form-grid">
        <div>
          <label className="small">Nome do jogador</label>
          <input
            className="input"
            value={alvoNome}
            onChange={(e) => setAlvoNome(e.target.value)}
            placeholder="Ex.: João Silva"
            required
            disabled={enviando || desabilitado}
          />
        </div>
        <div>
          <label className="small">Avatar (URL opcional)</label>
          <input
            className="input"
            value={alvoAvatar}
            onChange={(e) => setAlvoAvatar(e.target.value)}
            placeholder="https://..."
            disabled={enviando || desabilitado}
          />
        </div>
      </div>
      <div>
        <label className="small">Relato em texto</label>
        <textarea
          className="input"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Conte o que aconteceu. Apenas texto."
          required
          disabled={enviando || desabilitado}
        />
      </div>
      <div className="section-title">
        <div className="helper-text">Impacto calculado automaticamente na reputação do alvo.</div>
        <button className="btn btn-primary" type="submit" disabled={enviando || desabilitado}>
          {enviando ? 'Publicando...' : 'Publicar agora'}
        </button>
      </div>
    </form>
  );
}
