// Ajudantes das funções: chamam o Supabase por HTTP, sem bibliotecas.
export const env = k => (globalThis.Netlify?.env?.get?.(k)) ?? process.env[k];
// Só o endereço do projeto (https://xxxx.supabase.co): ignora /rest/v1 ou barra que venham colados por engano.
export const SUPA = () => { const u = (env('SUPABASE_URL') || '').trim(); try { return new URL(u).origin; } catch { return u; } };
export const ANON = () => env('SUPABASE_ANON_KEY');
export const SERVICE = () => env('SUPABASE_SERVICE_ROLE_KEY');
// O login de quem é cadastrado aqui é um nome de usuário. Por dentro, o Supabase guarda como e-mail:
// usuario@estudos.invalid (ninguém recebe nada nesse endereço). Quem já tem conta no Relatórios entra com o e-mail de lá.
export const DOMINIO = () => (env('LOGIN_DOMINIO') || 'estudos.invalid').trim().toLowerCase();
export const emailDoLogin = login => `${String(login).trim().toLowerCase()}@${DOMINIO()}`;
export const LOGIN_OK = /^[a-z0-9._-]{3,30}$/;

// Contas de login (API de administração do Supabase Auth).
export async function authAdmin(path, method = 'GET', body) {
  const r = await fetch(`${SUPA()}/auth/v1/admin/${path}`, {
    method,
    headers: { apikey: SERVICE(), Authorization: `Bearer ${SERVICE()}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(dados.msg || dados.message || dados.error_description || dados.error || `Erro ${r.status} no login`);
  return dados;
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

// Confirma quem está chamando a partir do token de login enviado pelo site.
export async function usuarioDoPedido(req) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tok) return null;
  const r = await fetch(`${SUPA()}/auth/v1/user`, { headers: { apikey: ANON(), Authorization: `Bearer ${tok}` } });
  return r.ok ? r.json() : null;
}

// Consulta/grava no banco como serviço (ignora RLS) — use só depois de checar permissões.
export async function rest(path, init = {}) {
  const r = await fetch(`${SUPA()}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SERVICE(), Authorization: `Bearer ${SERVICE()}`, 'content-type': 'application/json', ...(init.headers || {}) }
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}
