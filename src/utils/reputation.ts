import type { Entrada } from '../types';

export function calcularEstrelas(historico: Entrada[]): number {
  const ativos = historico.filter((item) => item.status === 'ativa');
  const denuncias = ativos.filter((item) => item.tipo === 'denuncia').length;
  const elogios = ativos.filter((item) => item.tipo === 'elogio').length;

  const perda = Math.floor(denuncias / 10);
  const ganho = Math.floor(elogios / 10);

  return Math.max(0, Math.min(10, 10 - perda + ganho));
}
