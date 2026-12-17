-- Estudos e Revisitas — tabelas no MESMO projeto do Supabase do Relatórios de Congregação.
-- Como usar: Supabase → SQL Editor → New query → cole tudo → Run.
-- Não mexe em nada do Relatórios: só cria tabelas e funções novas, todas começando com "estudos_".
-- Pode rodar de novo sem perder dados.

-- ============ Tabelas ============

-- Quem acessa este site. Ser membro aqui NÃO dá acesso ao Relatórios.
-- Os administradores da congregação no Relatórios já entram aqui como responsáveis, sem precisar estar nesta tabela.
create table if not exists public.estudos_membros (
  congregacao_id uuid not null references public.congregacoes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  papel text not null check (papel in ('responsavel','auxiliar')),
  nome text not null default '',
  email text not null default '',
  criado_em timestamptz not null default now(),
  primary key (congregacao_id, user_id)
);
-- Nome de usuário de quem entra sem e-mail (por dentro, a conta fica como usuario@estudos.invalid).
alter table public.estudos_membros add column if not exists login text not null default '';

-- Usada só pela função de acessos (com a chave de serviço): acha a conta de um nome de usuário.
create or replace function public.estudos_user_id_por_email(e text) returns uuid
language sql stable security definer set search_path = public, auth as $$
  select id from auth.users where lower(email) = lower(e) limit 1
$$;
revoke all on function public.estudos_user_id_por_email(text) from public, anon, authenticated;
grant execute on function public.estudos_user_id_por_email(text) to service_role;

-- Irmãos que dão continuidade. publicador_id liga o irmão ao cadastro do Relatórios (privilégios e grupo vêm de lá).
create table if not exists public.estudos_irmaos (
  id text primary key,
  congregacao_id uuid not null references public.congregacoes(id) on delete cascade,
  nome text not null,
  tel text not null default '',
  publicador_id uuid references public.publicadores(id) on delete set null,
  atualizado_em timestamptz not null default now()
);
create index if not exists estudos_irmaos_cong_idx on public.estudos_irmaos(congregacao_id);

-- Cada pessoa encontrada na campanha.
create table if not exists public.estudos_registros (
  id text primary key,
  congregacao_id uuid not null references public.congregacoes(id) on delete cascade,
  campanha text not null default 'recife-2026',
  data date not null,
  nome text not null,
  tipo text not null default 'revisita' check (tipo in ('estudo','revisita')),
  status text not null default 'novo' check (status in ('novo','andamento','naoenc','parado','encerrado')),
  endereco text not null default '',
  referencia text not null default '',
  telefone text not null default '',
  publicacao text not null default '',
  obs text not null default '',
  companheiro text not null default '',       -- nome do irmão que dá continuidade
  voltas jsonb not null default '[]'::jsonb,   -- [{data:'aaaa-mm-dd', nota:'...'}]
  virou_estudo boolean not null default false,
  origem text not null default 'manual',
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists estudos_registros_cong_idx on public.estudos_registros(congregacao_id, campanha, data);

-- Link de leitura: o que aparece nele e o código secreto do link.
create table if not exists public.estudos_config (
  congregacao_id uuid primary key references public.congregacoes(id) on delete cascade,
  leitura jsonb not null default '{"tel":false,"end":false,"obs":false}'::jsonb,
  token text unique,
  atualizado_em timestamptz not null default now()
);

-- ============ Funções ============

-- Segunda etapa: quem ativou o aplicativo autenticador (como no Relatórios) precisa confirmar o código
-- ou estar num aparelho confiável. Quem nunca ativou entra só com e-mail e senha.
create or replace function public.estudos_etapa_ok() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2'
      or public.dispositivo_confiavel()
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;

-- Perfil neste site: 'responsavel', 'auxiliar' ou nada.
create or replace function public.estudos_papel(c uuid) returns text
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or not public.estudos_etapa_ok() then null else coalesce(
    (select m.papel from public.estudos_membros m where m.congregacao_id = c and m.user_id = auth.uid()),
    (select 'responsavel' from public.membros m where m.congregacao_id = c and m.user_id = auth.uid() and m.papel = 'admin')
  ) end
$$;

-- As congregações que a pessoa pode abrir aqui.
create or replace function public.estudos_minhas() returns table (congregacao_id uuid, nome text, papel text)
language sql stable security definer set search_path = public as $$
  select c.id, c.nome, public.estudos_papel(c.id)
  from public.congregacoes c
  where public.estudos_papel(c.id) is not null
  order by c.nome
$$;

-- Publicadores do Relatórios, só o que este site precisa: nome, sexo, grupo e privilégios.
-- Pioneiro auxiliar vem do relatório do mês atual. Nascimento, batismo e esperança não saem daqui.
create or replace function public.estudos_publicadores(c uuid) returns table (
  id uuid, nome text, sexo text, grupo text, anciao boolean, servo boolean, regular boolean,
  especial boolean, missionario boolean, auxiliar boolean, nao_batizado boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.nome, p.sexo, p.grupo, p.anciao, p.servo, p.pioneiro_regular, p.pioneiro_especial, p.missionario,
    exists (select 1 from public.relatorios r where r.publicador_id = p.id
            and r.mes = to_char(now() at time zone 'America/Recife', 'YYYY-MM') and r.auxiliar),
    coalesce(p.batismo, '') = ''
  from public.publicadores p
  where p.congregacao_id = c and public.estudos_papel(c) is not null
    and (p.arquivado_desde is null or p.arquivado_desde > to_char(now() at time zone 'America/Recife', 'YYYY-MM'))
  order by p.nome
$$;

-- Link de leitura (sem login): devolve só o que o responsável liberou.
-- Telefone, endereço completo, referência e observações saem em branco quando não estão marcados.
create or replace function public.estudos_ler(t text) returns json
language plpgsql stable security definer set search_path = public as $$
declare cfg public.estudos_config; l jsonb;
begin
  if length(coalesce(t, '')) < 16 then return null; end if;
  select * into cfg from public.estudos_config where token = t;
  if not found then return null; end if;
  l := cfg.leitura;
  return json_build_object(
    'leitura', l,
    'registros', coalesce((select json_agg(json_build_object(
      'id', r.id, 'data', r.data, 'nome', r.nome, 'tipo', r.tipo, 'status', r.status,
      'endereco', case when (l->>'end')::boolean then r.endereco
                       else trim(regexp_replace(split_part(r.endereco, ',', 1), '\s+(n[ºo°.]*\s*)?\d+\w*\s*$', '', 'i')) end,
      'referencia', case when (l->>'end')::boolean then r.referencia else '' end,
      'telefone', case when (l->>'tel')::boolean then r.telefone else '' end,
      'publicacao', r.publicacao,
      'obs', case when (l->>'obs')::boolean then r.obs else '' end,
      'companheiro', r.companheiro,
      'voltas', case when (l->>'obs')::boolean then r.voltas
                     else coalesce((select jsonb_agg(jsonb_build_object('data', v->>'data', 'nota', '')) from jsonb_array_elements(r.voltas) v), '[]'::jsonb) end,
      'virou_estudo', r.virou_estudo, 'criado_em', r.criado_em) order by r.data, r.criado_em)
      from public.estudos_registros r where r.congregacao_id = cfg.congregacao_id), '[]'::json));
end $$;

-- O publicador é da mesma congregação? (Auxiliar não lê a tabela publicadores, por isso a função.)
create or replace function public.estudos_publicador_da(p uuid, c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.publicadores x where x.id = p and x.congregacao_id = c)
$$;
revoke execute on function public.estudos_publicador_da(uuid, uuid) from public, anon;
grant execute on function public.estudos_publicador_da(uuid, uuid) to authenticated;

revoke execute on function public.estudos_etapa_ok() from public, anon;
revoke execute on function public.estudos_papel(uuid) from public, anon;
revoke execute on function public.estudos_minhas() from public, anon;
revoke execute on function public.estudos_publicadores(uuid) from public, anon;
grant execute on function public.estudos_etapa_ok() to authenticated;
grant execute on function public.estudos_papel(uuid) to authenticated;
grant execute on function public.estudos_minhas() to authenticated;
grant execute on function public.estudos_publicadores(uuid) to authenticated;
grant execute on function public.estudos_ler(text) to anon, authenticated;

-- Guarda a hora da última mudança.
create or replace function public.estudos_tocar() returns trigger language plpgsql as $$
begin new.atualizado_em := now(); return new; end $$;
drop trigger if exists trg_estudos_registros_tocar on public.estudos_registros;
create trigger trg_estudos_registros_tocar before update on public.estudos_registros for each row execute function public.estudos_tocar();
drop trigger if exists trg_estudos_irmaos_tocar on public.estudos_irmaos;
create trigger trg_estudos_irmaos_tocar before update on public.estudos_irmaos for each row execute function public.estudos_tocar();

-- ============ Segurança (RLS) ============
-- Responsável e auxiliar: veem, registram e atualizam tudo. Só o responsável apaga registros,
-- cuida do link de leitura e de quem tem acesso.

alter table public.estudos_membros enable row level security;
alter table public.estudos_irmaos enable row level security;
alter table public.estudos_registros enable row level security;
alter table public.estudos_config enable row level security;

drop policy if exists em_ler on public.estudos_membros;
create policy em_ler on public.estudos_membros for select using (public.estudos_papel(congregacao_id) is not null);
drop policy if exists em_editar on public.estudos_membros;
create policy em_editar on public.estudos_membros for update
  using (public.estudos_papel(congregacao_id) = 'responsavel') with check (public.estudos_papel(congregacao_id) = 'responsavel');
drop policy if exists em_remover on public.estudos_membros;
create policy em_remover on public.estudos_membros for delete
  using (public.estudos_papel(congregacao_id) = 'responsavel' and user_id <> auth.uid());

drop policy if exists ei_ler on public.estudos_irmaos;
create policy ei_ler on public.estudos_irmaos for select using (public.estudos_papel(congregacao_id) is not null);
drop policy if exists ei_escrever on public.estudos_irmaos;
create policy ei_escrever on public.estudos_irmaos for all
  using (public.estudos_papel(congregacao_id) is not null)
  with check (public.estudos_papel(congregacao_id) is not null
    and (publicador_id is null or public.estudos_publicador_da(publicador_id, congregacao_id)));

drop policy if exists er_ler on public.estudos_registros;
create policy er_ler on public.estudos_registros for select using (public.estudos_papel(congregacao_id) is not null);
drop policy if exists er_criar on public.estudos_registros;
create policy er_criar on public.estudos_registros for insert with check (public.estudos_papel(congregacao_id) is not null);
drop policy if exists er_editar on public.estudos_registros;
create policy er_editar on public.estudos_registros for update
  using (public.estudos_papel(congregacao_id) is not null) with check (public.estudos_papel(congregacao_id) is not null);
drop policy if exists er_apagar on public.estudos_registros;
create policy er_apagar on public.estudos_registros for delete using (public.estudos_papel(congregacao_id) = 'responsavel');

drop policy if exists ec_tudo on public.estudos_config;
create policy ec_tudo on public.estudos_config for all
  using (public.estudos_papel(congregacao_id) = 'responsavel') with check (public.estudos_papel(congregacao_id) = 'responsavel');
