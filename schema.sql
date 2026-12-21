-- Controle de Caixa e Tesouraria de uma Igreja Local
-- Execute este arquivo no SQL Editor do Supabase.

create extension if not exists "pgcrypto";

create type public.tipo_lancamento as enum ('entrada', 'saida');
create type public.forma_pagamento as enum ('PIX', 'Dinheiro em Espécie', 'Transferência/TED', 'Cartão');

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(trim(nome)) between 2 and 100),
  tipo public.tipo_lancamento not null,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  constraint categorias_nome_tipo_unique unique (nome, tipo)
);

create table public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  data date not null default current_date,
  valor numeric(14,2) not null check (valor > 0),
  tipo public.tipo_lancamento not null,
  categoria_id uuid not null references public.categorias(id) on update cascade on delete restrict,
  forma_pagamento public.forma_pagamento not null,
  descricao text not null check (char_length(trim(descricao)) between 2 and 180),
  ofertante text,
  comprovante_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.configuracoes (
  id smallint primary key default 1 check (id = 1),
  nome_igreja text not null default 'Igreja Local' check (char_length(trim(nome_igreja)) between 2 and 150),
  documento text,
  endereco text,
  cidade text,
  pastor_presidente text,
  tesoureiro text,
  data_inicio_atividade date not null default date_trunc('month', current_date)::date,
  updated_at timestamptz not null default now()
);

create index lancamentos_data_idx on public.lancamentos (data desc);
create index lancamentos_tipo_idx on public.lancamentos (tipo);
create index lancamentos_categoria_idx on public.lancamentos (categoria_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger lancamentos_set_updated_at before update on public.lancamentos
for each row execute function public.set_updated_at();

create trigger configuracoes_set_updated_at before update on public.configuracoes
for each row execute function public.set_updated_at();

alter table public.categorias enable row level security;
alter table public.lancamentos enable row level security;
alter table public.configuracoes enable row level security;

-- Concede privilégios SQL somente ao papel autenticado. O RLS abaixo
-- continua sendo a camada que autoriza cada operação.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.categorias to authenticated;
grant select, insert, update, delete on table public.lancamentos to authenticated;
grant select, insert, update, delete on table public.configuracoes to authenticated;

-- Garante que visitantes não autenticados não acessem os dados financeiros.
revoke all on table public.categorias from anon;
revoke all on table public.lancamentos from anon;
revoke all on table public.configuracoes from anon;

create policy "Usuários autenticados podem ler categorias" on public.categorias for select to authenticated using (auth.role() = 'authenticated');
create policy "Usuários autenticados podem inserir categorias" on public.categorias for insert to authenticated with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem editar categorias" on public.categorias for update to authenticated using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem excluir categorias" on public.categorias for delete to authenticated using (auth.role() = 'authenticated');

create policy "Usuários autenticados podem ler lançamentos" on public.lancamentos for select to authenticated using (auth.role() = 'authenticated');
create policy "Usuários autenticados podem inserir lançamentos" on public.lancamentos for insert to authenticated with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem editar lançamentos" on public.lancamentos for update to authenticated using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem excluir lançamentos" on public.lancamentos for delete to authenticated using (auth.role() = 'authenticated');

create policy "Usuários autenticados podem ler configurações" on public.configuracoes for select to authenticated using (auth.role() = 'authenticated');
create policy "Usuários autenticados podem inserir configurações" on public.configuracoes for insert to authenticated with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem editar configurações" on public.configuracoes for update to authenticated using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Usuários autenticados podem excluir configurações" on public.configuracoes for delete to authenticated using (auth.role() = 'authenticated');

-- Armazenamento privado de comprovantes. Os arquivos só podem ser acessados
-- por usuários autenticados e são limitados a 10 MB.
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

create policy "Usuários autenticados podem ler comprovantes" on storage.objects for select to authenticated using (bucket_id = 'comprovantes' and auth.role() = 'authenticated');
create policy "Usuários autenticados podem enviar comprovantes" on storage.objects for insert to authenticated with check (bucket_id = 'comprovantes' and (storage.foldername(name))[1] = (select auth.uid()::text));
create policy "Usuários autenticados podem excluir comprovantes" on storage.objects for delete to authenticated using (bucket_id = 'comprovantes' and auth.role() = 'authenticated');

insert into public.configuracoes (id, nome_igreja) values (1, 'Igreja Local') on conflict (id) do nothing;

insert into public.categorias (nome, tipo) values
  ('Dízimos', 'entrada'),
  ('Ofertas Gerais (Cultos)', 'entrada'),
  ('Ofertas de Missões', 'entrada'),
  ('Doações Específicas', 'entrada'),
  ('Outras Entradas', 'entrada'),
  ('Aluguel e Condomínio', 'saida'),
  ('Água / Luz / Internet', 'saida'),
  ('Manutenção e Limpeza', 'saida'),
  ('Som e Multimídia', 'saida'),
  ('Missões e Ação Social', 'saida'),
  ('Papelaria e Materiais', 'saida'),
  ('Santa Ceia / Eventos', 'saida'),
  ('Taxas Bancárias', 'saida'),
  ('Outras Saídas', 'saida')
on conflict (nome, tipo) do nothing;
