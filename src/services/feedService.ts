import { formatISO } from 'date-fns';
import { supabase, supabaseEnabled } from '../lib/supabaseClient';
import type { Entrada, PerfilResumo } from '../types';
import { calcularEstrelas } from '../utils/reputation';

const baseMock: Entrada[] = [
  {
    id: 'demo-1',
    alvoNome: 'Gabriel Rocha',
    alvoAvatar: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=300&q=80',
    texto: 'Marcação honesta, chamou todos os hits na última operação. Recomendado para missões longas.',
    criadoEm: formatISO(new Date(Date.now() - 1000 * 60 * 60 * 6)),
    tipo: 'elogio',
    status: 'ativa',
    autorId: 'demo-user',
  },
  {
    id: 'demo-2',
    alvoNome: 'Caio Menezes',
    alvoAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80',
    texto: 'Tomou dois disparos claros no corredor estreito e continuou avançando. Equipe pediu revisão.',
    criadoEm: formatISO(new Date(Date.now() - 1000 * 60 * 60 * 12)),
    tipo: 'denuncia',
    status: 'ativa',
    autorId: 'demo-user',
  },
  {
    id: 'demo-3',
    alvoNome: 'Vitória Lemos',
    alvoAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80',
    texto: 'Retratou disparos após checar a ação. Atitude correta e transparente.',
    criadoEm: formatISO(new Date(Date.now() - 1000 * 60 * 60 * 24)),
    tipo: 'denuncia',
    status: 'retratada',
    autorId: 'demo-user',
  },
];

let cacheLocal = [...baseMock];

function mapFromSupabase(rows: any[]): Entrada[] {
  return rows.map((row) => ({
    id: row.id,
    alvoNome: row.alvo_nome ?? row.target_name,
    alvoAvatar: row.alvo_avatar ?? row.target_avatar,
    texto: row.texto ?? row.content,
    criadoEm: row.created_at ?? row.criado_em,
    tipo: row.tipo ?? row.kind,
    status: row.status ?? 'ativa',
    autorId: row.autor_id ?? row.author_id ?? null,
  }));
}

export async function listarFeed(): Promise<Entrada[]> {
  if (!supabaseEnabled) {
    return cacheLocal.sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  }

  const { data, error } = await supabase
    .from('registros')
    .select('id, alvo_nome, alvo_avatar, texto, created_at, tipo, status, autor_id')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return mapFromSupabase(data ?? []);
}

export async function enviarEntrada(payload: {
  alvoNome: string;
  alvoAvatar?: string;
  texto: string;
  tipo: 'denuncia' | 'elogio';
  autorId?: string;
}): Promise<Entrada> {
  const novaEntrada: Entrada = {
    id: crypto.randomUUID(),
    alvoNome: payload.alvoNome,
    alvoAvatar: payload.alvoAvatar,
    texto: payload.texto,
    criadoEm: new Date().toISOString(),
    tipo: payload.tipo,
    status: 'ativa',
    autorId: payload.autorId,
  };

  if (!supabaseEnabled) {
    cacheLocal = [novaEntrada, ...cacheLocal];
    return novaEntrada;
  }

  const { data, error } = await supabase
    .from('registros')
    .insert({
      id: novaEntrada.id,
      alvo_nome: payload.alvoNome,
      alvo_avatar: payload.alvoAvatar,
      texto: payload.texto,
      tipo: payload.tipo,
      status: 'ativa',
      autor_id: payload.autorId,
    })
    .select()
    .single();

  if (error) throw error;
  return mapFromSupabase([data])[0];
}

export async function retratarDenuncia(id: string, autorId?: string): Promise<void> {
  if (!supabaseEnabled) {
    cacheLocal = cacheLocal.map((item) =>
      item.id === id && item.autorId === autorId && item.tipo === 'denuncia'
        ? { ...item, status: 'retratada', texto: 'Denúncia retratada' }
        : item,
    );
    return;
  }

  const { error } = await supabase
    .from('registros')
    .update({ status: 'retratada', texto: 'Denúncia retratada' })
    .eq('id', id)
    .eq('autor_id', autorId);

  if (error) throw error;
}

export async function editarEntrada(id: string, texto: string): Promise<void> {
  if (!supabaseEnabled) {
    cacheLocal = cacheLocal.map((item) => (item.id === id ? { ...item, texto } : item));
    return;
  }

  const { error } = await supabase.from('registros').update({ texto }).eq('id', id);
  if (error) throw error;
}

export async function removerEntrada(id: string): Promise<void> {
  if (!supabaseEnabled) {
    cacheLocal = cacheLocal.map((item) => (item.id === id ? { ...item, status: 'removida' } : item));
    return;
  }

  const { error } = await supabase.from('registros').update({ status: 'removida' }).eq('id', id);
  if (error) throw error;
}

export async function carregarPerfil(alvoNome: string): Promise<PerfilResumo> {
  const historico = supabaseEnabled
    ? await (async () => {
        const { data, error } = await supabase
          .from('registros')
          .select('id, alvo_nome, alvo_avatar, texto, created_at, tipo, status, autor_id')
          .ilike('alvo_nome', alvoNome);
        if (error) throw error;
        return mapFromSupabase(data ?? []);
      })()
    : cacheLocal.filter((item) => item.alvoNome.toLowerCase() === alvoNome.toLowerCase());

  const estrelas = calcularEstrelas(historico);
  const totalDenuncias = historico.filter((item) => item.tipo === 'denuncia').length;
  const totalElogios = historico.filter((item) => item.tipo === 'elogio').length;

  return {
    alvoNome,
    alvoAvatar: historico.find((item) => item.alvoAvatar)?.alvoAvatar,
    estrelas,
    totalDenuncias,
    totalElogios,
    historico: historico.sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1)),
  };
}
