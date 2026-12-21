-- Evolução v2 — comprovantes, identidade institucional e período operacional
-- Execute uma única vez no SQL Editor do projeto Supabase já existente.

alter table public.configuracoes add column if not exists documento text;
alter table public.configuracoes add column if not exists endereco text;
alter table public.configuracoes add column if not exists cidade text;
alter table public.configuracoes add column if not exists pastor_presidente text;
alter table public.configuracoes add column if not exists tesoureiro text;
alter table public.configuracoes add column if not exists data_inicio_atividade date;

update public.configuracoes
set data_inicio_atividade = date_trunc('month', current_date)::date
where data_inicio_atividade is null;

alter table public.configuracoes
  alter column data_inicio_atividade set default date_trunc('month', current_date)::date,
  alter column data_inicio_atividade set not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'comprovantes',
  'comprovantes',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Usuários autenticados podem ler comprovantes" on storage.objects;
drop policy if exists "Usuários autenticados podem enviar comprovantes" on storage.objects;
drop policy if exists "Usuários autenticados podem atualizar comprovantes" on storage.objects;
drop policy if exists "Usuários autenticados podem excluir comprovantes" on storage.objects;

create policy "Usuários autenticados podem ler comprovantes"
on storage.objects for select to authenticated
using (bucket_id = 'comprovantes' and auth.role() = 'authenticated');

create policy "Usuários autenticados podem enviar comprovantes"
on storage.objects for insert to authenticated
with check (bucket_id = 'comprovantes' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Usuários autenticados podem excluir comprovantes"
on storage.objects for delete to authenticated
using (bucket_id = 'comprovantes' and auth.role() = 'authenticated');
