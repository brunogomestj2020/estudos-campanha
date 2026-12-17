// Dá acesso a este site para outra pessoa. Só o responsável pode.
// Se o e-mail ainda não tem conta no Supabase, a pessoa recebe um convite para criar a senha.
// Dar acesso aqui NÃO dá acesso ao Relatórios de Congregação.
import { json, usuarioDoPedido, rest, SUPA, ANON, SERVICE, env } from '../lib/supa.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);
  const eu = await usuarioDoPedido(req);
  if (!eu) return json({ erro: 'Entre no site novamente.' }, 401);

  const { congregacao_id, nome = '', email = '', papel } = await req.json().catch(() => ({}));
  const mail = String(email).trim().toLowerCase();
  if (!congregacao_id || !/^\S+@\S+\.\S+$/.test(mail) || !['responsavel', 'auxiliar'].includes(papel))
    return json({ erro: 'Informe nome, e-mail e perfil.' }, 400);

  // Pergunta ao banco, como a própria pessoa (com a verificação em duas etapas dela), qual é o perfil dela.
  const r = await fetch(`${SUPA()}/rest/v1/rpc/estudos_papel`, {
    method: 'POST',
    headers: { apikey: ANON(), Authorization: req.headers.get('authorization'), 'content-type': 'application/json', 'x-dispositivo': req.headers.get('x-dispositivo') || '' },
    body: JSON.stringify({ c: congregacao_id })
  });
  if (!r.ok || (await r.json()) !== 'responsavel') return json({ erro: 'Só o responsável dá acesso a outras pessoas.' }, 403);

  let userId = await rest('rpc/user_id_por_email', { method: 'POST', body: JSON.stringify({ e: mail }) });
  let convidado = false;
  if (!userId) {
    const inv = await fetch(`${SUPA()}/auth/v1/invite`, {
      method: 'POST',
      headers: { apikey: SERVICE(), Authorization: `Bearer ${SERVICE()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ email: mail, data: { nome }, redirect_to: env('URL') || new URL(req.url).origin })
    });
    const body = await inv.json().catch(() => ({}));
    if (!inv.ok) return json({ erro: body.msg || body.error_description || 'Não foi possível enviar o convite.' }, 502);
    userId = body.id;
    convidado = true;
  }

  await rest('estudos_membros', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ congregacao_id, user_id: userId, papel, nome, email: mail })
  });
  return json({ ok: true, convidado });
};

export const config = { path: '/api/acessos' };
