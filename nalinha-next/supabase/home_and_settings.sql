-- Editor da página inicial e folha Google do catálogo.
-- Corre depois de blog_posts.sql e blog_images.sql. Substitui as ocorrências de EDITOR_USER_UID
-- pelo mesmo User UID de blog_posts.sql. Depois: SQL Editor → New query → Run.
begin;

-- Conteúdo dos 11 espaços da página inicial (só texto, imagem e ligação; nunca o tamanho nem a estrutura).
create table if not exists public.home_slots (
  slot       text primary key,
  tag        text,
  title      text,
  text       text,
  image_path text,
  href       text,
  updated_at timestamptz not null default now()
);
alter table public.home_slots add column if not exists tag_color text check (tag_color in ('branco','preto'));
alter table public.home_slots add column if not exists title_color text check (title_color in ('branco','preto'));
alter table public.home_slots add column if not exists text_color text check (text_color in ('branco','preto'));
alter table public.home_slots enable row level security;

drop policy if exists "Anyone reads home slots" on public.home_slots;
create policy "Anyone reads home slots" on public.home_slots for select to anon, authenticated using (true);
drop policy if exists "Editor inserts home slots" on public.home_slots;
create policy "Editor inserts home slots" on public.home_slots for insert to authenticated
  with check ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);
drop policy if exists "Editor updates home slots" on public.home_slots;
create policy "Editor updates home slots" on public.home_slots for update to authenticated
  using ((select auth.uid()) = 'EDITOR_USER_UID'::uuid) with check ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);
drop policy if exists "Editor deletes home slots" on public.home_slots;
create policy "Editor deletes home slots" on public.home_slots for delete to authenticated
  using ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);

-- Definições do site (por agora: o endereço da folha Google do catálogo). O endereço é de uma folha já publicada na web.
create table if not exists public.site_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

drop policy if exists "Anyone reads site settings" on public.site_settings;
create policy "Anyone reads site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Editor inserts site settings" on public.site_settings;
create policy "Editor inserts site settings" on public.site_settings for insert to authenticated
  with check ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);
drop policy if exists "Editor updates site settings" on public.site_settings;
create policy "Editor updates site settings" on public.site_settings for update to authenticated
  using ((select auth.uid()) = 'EDITOR_USER_UID'::uuid) with check ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);
drop policy if exists "Editor deletes site settings" on public.site_settings;
create policy "Editor deletes site settings" on public.site_settings for delete to authenticated
  using ((select auth.uid()) = 'EDITOR_USER_UID'::uuid);

commit;
