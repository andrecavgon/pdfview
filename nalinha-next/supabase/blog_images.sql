-- Imagem de introdução dos artigos do blogue.
-- Corre depois de blog_posts.sql. Substitui as três ocorrências de EDITOR_USER_UID
-- pelo mesmo User UID que usaste em blog_posts.sql. Depois: SQL Editor → New query → Run.
begin;

-- Caminho da imagem dentro do armazenamento (vazio quando o artigo não tem imagem).
alter table public.blog_posts add column if not exists image_path text;

-- Armazenamento público para leitura (as imagens aparecem a todos os visitantes), até 5 MB, só imagens.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Só o editor envia, substitui e apaga imagens.
create policy "Editor reads blog images"
  on storage.objects for select to authenticated
  using (bucket_id = 'blog-images' and (select auth.uid()) = 'EDITOR_USER_UID'::uuid);

create policy "Editor uploads blog images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'blog-images' and (select auth.uid()) = 'EDITOR_USER_UID'::uuid);

create policy "Editor updates blog images"
  on storage.objects for update to authenticated
  using (bucket_id = 'blog-images' and (select auth.uid()) = 'EDITOR_USER_UID'::uuid)
  with check (bucket_id = 'blog-images' and (select auth.uid()) = 'EDITOR_USER_UID'::uuid);

create policy "Editor deletes blog images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'blog-images' and (select auth.uid()) = 'EDITOR_USER_UID'::uuid);

commit;
