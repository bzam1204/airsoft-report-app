import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseEnabled } from '../lib/supabaseClient';
import type { UsuarioSeguro } from '../types';

interface UseAuth {
  session: Session | null;
  usuario: UsuarioSeguro | null;
  carregando: boolean;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuth {
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState<boolean>(supabaseEnabled);

  useEffect(() => {
    if (!supabaseEnabled) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCarregando(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCarregando(false);
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const usuario: UsuarioSeguro | null = session
    ? {
        id: session.user.id,
        email: session.user.email ?? undefined,
        role: (session.user.app_metadata as Record<string, string | undefined>)?.role,
      }
    : null;

  const loginGoogle = async () => {
    if (!supabaseEnabled) return;
    await supabase.auth.signInWithOAuth({ provider: 'google' });
  };

  const logout = async () => {
    if (!supabaseEnabled) return;
    await supabase.auth.signOut();
  };

  return { session, usuario, carregando, loginGoogle, logout };
}
