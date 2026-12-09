# Na Linha — site com editor

Site Next.js com o editor privado (artigos, página inicial, livros).

## Arrancar
1. `npm install`
2. Copia `.env.example` para `.env` e preenche (ver abaixo).
3. `npm run build && npm start` (ou `npm run dev` para desenvolver). Abre http://localhost:3000

## Configurar o Supabase (depois)
Guia completo em **BLOGUE.md**. Em resumo:
1. Cria o projeto no Supabase e a conta do editor (Authentication → Users). Copia o User UID.
2. No SQL Editor, corre por ordem (trocando `EDITOR_USER_UID` pelo UID): `supabase/blog_posts.sql`, `supabase/blog_images.sql`, `supabase/home_and_settings.sql`.
3. `.env`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `BLOG_EDITOR_USER_ID` (as variáveis `NEXT_PUBLIC_*` têm de existir antes do `npm run build`).
4. Editor em `/login/`.

## Folha Google (livros)
`/dashboard/livros/` explica como ligar a folha e o script para adicionar livros (`SHEETS_SCRIPT_URL`, `SHEETS_SCRIPT_TOKEN`).

Sem Supabase o site funciona na mesma, com o conteúdo original; só o editor precisa dele.
