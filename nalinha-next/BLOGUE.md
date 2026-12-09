# Blogue Na Linha: publicação de artigos

Área privada em `/login` e `/dashboard`; artigos públicos em `/blog` e `/blog/{id}`.
Os artigos ficam no Supabase (tabela `blog_posts`) e o Next.js mostra-os.

## O que tens de fazer (manual, ver o guia em .docx)
1. Criar o projeto no Supabase e a conta do editor (Authentication → Users). Em Authentication: e-mail ativo, registo público e início de sessão anónimo desativados; no fornecedor Email, ativar *Require current password*.
2. Copiar os valores para o ficheiro `.env` (já existe vazio, está no `.gitignore`):
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `BLOG_EDITOR_USER_ID` (User UID do editor).
   `SUPABASE_SECRET_KEY` e `DATABASE_URL` podem ficar vazias.
3. Correr `supabase/blog_posts.sql` no SQL Editor, trocando as duas ocorrências de `EDITOR_USER_UID` pelo User UID.
   Depois correr `supabase/blog_images.sql` (imagem de introdução dos artigos): cria a coluna `image_path` e o armazenamento público `blog-images`; trocar também aqui as ocorrências de `EDITOR_USER_UID`. Sem este segundo SQL o blogue funciona só com texto e o editor avisa quando se tenta enviar uma imagem.
4. `npm install`, `npm run dev` (ou `npm run build` + `npm start`). O endereço de entrada é `/login`.

## Imagem de introdução
No formulário, o campo **Imagem de introdução** aceita JPG, PNG, WebP ou GIF até 5 MB. O servidor confirma o tipo verdadeiro do ficheiro, envia-o para o Supabase Storage (bucket `blog-images`) com a sessão do editor e guarda o caminho em `image_path`. A imagem aparece no topo do artigo, por baixo do título, e nos cartões com o tipo **Com foto**. Ao substituir, remover ou apagar o artigo, a imagem antiga é apagada do armazenamento.

## Alojamento
As variáveis `NEXT_PUBLIC_*` têm de estar definidas **antes do `npm run build`** (ficam incluídas no código gerado); depois de as mudares, volta a fazer o build.

Já **não é uma exportação estática**: precisa de um servidor Next.js (Node.js), por exemplo Vercel ou um servidor próprio com `npm run build && npm start`. Define as mesmas variáveis do `.env` nas definições privadas do alojamento. Também há `SITE_URL` (domínio) e, opcionalmente, `CATALOGO_URL`.

## Como funciona
- `lib/auth.ts`: verifica no servidor, com `getClaims()`, se o `sub` é o `BLOG_EDITOR_USER_ID`. Todas as páginas privadas e todas as operações de escrita passam por aqui.
- `proxy.ts`: renova a sessão e manda visitantes de `/dashboard` para `/login` (só corre na área privada).
- `app/(admin)/actions.ts`: Server Actions (entrar com campo-armadilha, terminar sessão, alterar palavra-passe, guardar e apagar artigos).
- Rascunho = `published_at` vazio. Publicar preenche-o uma única vez; editar mantém a data e o endereço.
- Páginas públicas com cache de 60 s e `revalidatePath` ao publicar, editar ou apagar.
