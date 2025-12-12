export type EntradaTipo = 'denuncia' | 'elogio';
export type EntradaStatus = 'ativa' | 'retratada' | 'removida';

export interface Entrada {
  id: string;
  alvoNome: string;
  alvoAvatar?: string | null;
  texto: string;
  criadoEm: string;
  tipo: EntradaTipo;
  status: EntradaStatus;
  autorId?: string | null;
}

export interface PerfilResumo {
  alvoNome: string;
  alvoAvatar?: string | null;
  estrelas: number;
  totalDenuncias: number;
  totalElogios: number;
  historico: Entrada[];
}

export interface UsuarioSeguro {
  id: string;
  email?: string;
  role?: string;
}
