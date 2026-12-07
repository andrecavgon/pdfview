-- Tabela de artigos do blogue Na Linha.
-- Substitui as duas ocorrências de EDITOR_USER_UID pelo User UID da conta do editor
-- (Supabase → Authentication → Users). Mantém as aspas. Depois: SQL Editor → New query → Run.
-- Quando published_at está vazio, o artigo é um rascunho.
begin;

create table public.blog_posts (
  id bigint generated always as identity primary key,
  category text,
  title text not null check (length(btrim(title)) > 0),
  subtitle text,
  body text not null check (length(btrim(body)) > 0),
  author_name text,
  tags text[] not null default '{}',
  card_variant text,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.blog_posts enable row level security;

revoke all on table public.blog_posts from anon, authenticated;
grant select on table public.blog_posts to anon, authenticated;
grant insert, update, delete on table public.blog_posts
  to authenticated;
grant usage on sequence public.blog_posts_id_seq to authenticated;

create policy "Read published posts"
  on public.blog_posts for select to anon, authenticated
  using (published_at is not null);

create policy "Editor manages all posts"
  on public.blog_posts for all to authenticated
  using ((select auth.uid()) = 'EDITOR_USER_UID'::uuid)
  with check ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);

commit;
