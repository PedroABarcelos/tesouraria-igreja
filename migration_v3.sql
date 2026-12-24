-- Execute depois de schema.sql ou migration_v2.sql.
begin;

create table if not exists public.perfis_financeiros (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  perfil text not null check (perfil in ('tesoureiro', 'pastor'))
);

alter table public.perfis_financeiros enable row level security;
revoke all on public.perfis_financeiros from public, anon, authenticated;
grant select on public.perfis_financeiros to authenticated;

drop policy if exists clareza_perfil_proprio on public.perfis_financeiros;
create policy clareza_perfil_proprio on public.perfis_financeiros
for select to authenticated using (usuario_id = (select auth.uid()));

-- Em uma instalação existente com uma única conta confirmada, preserve seu
-- acesso. Havendo várias contas, atribua o perfil explicitamente antes do corte.
do $$
declare
  contas uuid[];
begin
  if exists (select 1 from public.perfis_financeiros where perfil = 'tesoureiro') then
    return;
  end if;

  select array_agg(id) into contas
  from auth.users
  where email_confirmed_at is not null and not is_anonymous
    and encrypted_password is not null and encrypted_password <> ''
    and (banned_until is null or banned_until <= now());

  if cardinality(contas) = 1 and (select count(*) from auth.users) = 1 then
    insert into public.perfis_financeiros (usuario_id, perfil)
    values (contas[1], 'tesoureiro')
    on conflict (usuario_id) do nothing;
  end if;

  if exists (select 1 from auth.users)
    and not exists (select 1 from public.perfis_financeiros where perfil = 'tesoureiro') then
    raise exception 'Atribua o perfil tesoureiro à conta correta antes de ativar as permissões.';
  end if;
end;
$$;

create or replace function public.clareza_perfil_atual()
returns text language sql stable security invoker set search_path = '' as $$
  select perfil from public.perfis_financeiros where usuario_id = (select auth.uid());
$$;
revoke all on function public.clareza_perfil_atual() from public, anon;
grant execute on function public.clareza_perfil_atual() to authenticated;

-- Restrições cumulativas também limitam as políticas das versões anteriores.
do $$
declare
  tabela text;
  regra_leitura text;
begin
  foreach tabela in array array['lancamentos', 'categorias', 'configuracoes'] loop
    regra_leitura := case when tabela = 'lancamentos'
      then '(select public.clareza_perfil_atual()) = ''tesoureiro'''
      else '(select public.clareza_perfil_atual()) in (''tesoureiro'', ''pastor'')'
    end;
    execute format('drop policy if exists clareza_leitura on public.%I', tabela);
    execute format('drop policy if exists clareza_insercao on public.%I', tabela);
    execute format('drop policy if exists clareza_edicao on public.%I', tabela);
    execute format('drop policy if exists clareza_exclusao on public.%I', tabela);
    execute format('create policy clareza_leitura on public.%I as restrictive for select to authenticated using (%s)', tabela, regra_leitura);
    execute format('create policy clareza_insercao on public.%I as restrictive for insert to authenticated with check ((select public.clareza_perfil_atual()) = ''tesoureiro'')', tabela);
    execute format('create policy clareza_edicao on public.%I as restrictive for update to authenticated using ((select public.clareza_perfil_atual()) = ''tesoureiro'') with check ((select public.clareza_perfil_atual()) = ''tesoureiro'')', tabela);
    execute format('create policy clareza_exclusao on public.%I as restrictive for delete to authenticated using ((select public.clareza_perfil_atual()) = ''tesoureiro'')', tabela);
  end loop;
end;
$$;

-- A visão é criada pelo administrador para disponibilizar apenas os campos
-- usados no painel e no relatório, filtrando o perfil de quem a consulta.
create or replace view public.lancamentos_consulta
with (security_barrier = true, security_invoker = false) as
select l.id, l.data, l.valor, l.tipo, l.categoria_id, l.forma_pagamento,
       l.descricao, l.created_at, l.updated_at,
       null::text as ofertante, null::text as comprovante_url,
       case when c.id is not null
         then jsonb_build_object('id', c.id, 'nome', c.nome, 'tipo', c.tipo)
       end as categorias
from public.lancamentos l
left join public.categorias c on c.id = l.categoria_id
where (select public.clareza_perfil_atual()) = 'pastor';

revoke all on public.lancamentos_consulta from public, anon, authenticated;
grant select on public.lancamentos_consulta to authenticated;

drop policy if exists clareza_acesso_comprovantes on storage.objects;
create policy clareza_acesso_comprovantes on storage.objects
as restrictive for all to authenticated
using (bucket_id <> 'comprovantes' or (select public.clareza_perfil_atual()) = 'tesoureiro')
with check (bucket_id <> 'comprovantes' or (select public.clareza_perfil_atual()) = 'tesoureiro');

commit;
