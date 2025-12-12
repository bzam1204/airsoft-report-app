# Airsoft Integrity

Aplicação front-end em React (Vite + TypeScript) que implementa o MVP descrito no PRD do Airsoft Integrity Platform. O app consome Supabase como backend (via SDK) e mantém um modo de demonstração local quando variáveis de ambiente não estão configuradas.

## Requisitos
- Node 18+
- Variáveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para uso real com Supabase.

## Scripts
- `npm install` — instala dependências
- `npm run dev` — sobe o front-end em modo desenvolvimento
- `npm run build` — build de produção (usa `tsc -b` + `vite build`)
- `npm run preview` — visualiza o build
- `npm run lint` — checa lint com ESLint

## Notas de privacidade
- Todo conteúdo criado é publicado como **Anônimo** na interface.
- Retratação de denúncia está disponível apenas ao autor (via sessão do Supabase).
- Admins (campo `role` = `admin` no metadata do usuário) podem editar/remover direto do feed.
