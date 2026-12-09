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

## Editor da página inicial e folha Google do catálogo

**SQL:** corre também `supabase/home_and_settings.sql` (depois de `blog_posts.sql` e `blog_images.sql`; substitui `EDITOR_USER_UID` pelo mesmo UID). Cria as tabelas `home_slots` e `site_settings`.

**Página inicial** (`/dashboard/pagina-inicial/`): 11 espaços fixos (2 destaques, 3 cartões com foto, 2 da faixa larga, 4 “E mais”). Em cada um mudas rubrica, título, texto, imagem e ligação, com pré-visualização no tamanho real. Não se editam o cabeçalho, os menus, o rodapé nem os tamanhos: o site usa as mesmas classes e a mesma estrutura de sempre. “Repor original” volta ao conteúdo que vem com o site. A ligação só pode apontar para páginas do próprio site.

**Livros (folha Google)** (`/dashboard/livros/`): cola o link de uma folha publicada na web (Ficheiro → Partilhar → Publicar na Web → CSV). Só se aceitam endereços `https://docs.google.com/spreadsheets/…`. Cabeçalhos: `titulo`, `autores`, `editora`, `tema`, `tema2`. “Testar” mostra quantos livros leu; “Guardar” liga a folha. O site relê-a de 5 em 5 minutos (ou logo, com “Atualizar o site agora”). Se a folha falhar, o site usa o catálogo `data/catalogo.csv`. As páginas dos livros são geradas sob pedido, por isso livros novos na folha ganham página sem nova compilação.

**Cor do texto:** em cada campo de texto de um espaço (rubrica, título, texto) há um ícone “A” que alterna a cor entre preto e branco, com pré-visualização. Corre outra vez `supabase/home_and_settings.sql` para criar as colunas de cor (o SQL pode ser corrido várias vezes sem problema).

## Adicionar livros pelo editor (liga à folha Google)

Em `/dashboard/livros/` → **Adicionar um livro**: escreves o título (ou o ISBN) e o editor sugere livros (Google Books) e preenche autor e editora; escolhes o tema, confirmas e carregas em **Adicionar à folha**. O livro é acrescentado à tua folha por um pequeno script do Google (Apps Script); recusa repetidos e campos que comecem por `=` ou `@`.

**Ligar uma única vez:** a própria página mostra o código do script e os passos (Extensões → Apps Script → Implementar como Aplicação Web, acesso “Qualquer pessoa”). Depois define no servidor `SHEETS_SCRIPT_URL` (endereço `…/exec`) e `SHEETS_SCRIPT_TOKEN` (o segredo que pões no script) e volta a publicar. O segredo fica só no servidor.

O site lê a folha publicada na web (CSV), que o Google só atualiza passados alguns minutos; o livro novo aparece no site nessa altura.
