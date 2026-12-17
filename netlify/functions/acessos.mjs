// Cria os acessos deste site e troca senhas. Só o responsável pode.
// O responsável já define o nome de usuário e a senha: ninguém recebe e-mail.
// Por dentro, a conta fica como usuario@estudos.invalid. Ter acesso aqui NÃO dá acesso ao Relatórios.
import { json, usuarioDoPedido, rest, SUPA, ANON, DOMINIO, emailDoLogin, LOGIN_OK, authAdmin } from '../lib/supa.mjs';

const q = encodeURIComponent;
const falha = (msg, status = 400) => Object.assign(new Error(msg), { status });
const limpa = (s, n = 120) => String(s ?? '').trim().slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);
  const eu = await usuarioDoPedido(req);
  if (!eu) return json({ erro: 'Entre no site novamente.' }, 401);
  const d = await req.json().catch(() => ({}));
  const c = d.congregacao_id;
  if (!c) return json({ erro: 'Congregação não informada.' }, 400);

  // Pergunta ao banco, como a própria pessoa (com a verificação em duas etapas dela), qual é o perfil dela.
  const r = await fetch(`${SUPA()}/rest/v1/rpc/estudos_papel`, {
    method: 'POST',
    headers: { apikey: ANON(), Authorization: req.headers.get('authorization'), 'content-type': 'application/json', 'x-dispositivo': req.headers.get('x-dispositivo') || '' },
    body: JSON.stringify({ c })
  });
  if (!r.ok || (await r.json()) !== 'responsavel') return json({ erro: 'Só o responsável cria acessos e troca senhas.' }, 403);

  try {
    if (d.acao === 'criar') return json(await criar(c, d));
    if (d.acao === 'senha') return json(await novaSenha(c, d, eu));
    return json({ erro: 'Ação desconhecida.' }, 400);
  } catch (e) {
    return json({ erro: e.message || String(e) }, e.status || 500);
  }
};

const idPorLogin = login => rest('rpc/estudos_user_id_por_email', { method: 'POST', body: JSON.stringify({ e: emailDoLogin(login) }) });
const acessosDe = uid => rest(`estudos_membros?select=congregacao_id&user_id=eq.${q(uid)}`);

async function criar(c, d) {
  const nome = limpa(d.nome), login = limpa(d.login, 30).toLowerCase(), senha = String(d.senha || '');
  if (!nome) throw falha('Escreva o nome.');
  if (!LOGIN_OK.test(login)) throw falha('O nome de usuário precisa ter de 3 a 30 caracteres: letras minúsculas sem acento, números, ponto, hífen ou _.');
  if (senha.length < 8) throw falha('A senha precisa ter pelo menos 8 caracteres.');
  if (!['responsavel', 'auxiliar'].includes(d.papel)) throw falha('Escolha o perfil.');
  const meta = { nome, trocar_senha: !!d.trocar };
  let uid = await idPorLogin(login);
  if (uid) {
    // o nome já existe: só reaproveita se a pessoa não tem mais nenhum acesso (por exemplo, foi removida antes)
    if ((await acessosDe(uid)).length) throw falha(`O nome de usuário ${login} já existe. Escolha outro.`, 409);
    const u = await authAdmin(`users/${uid}`);
    await authAdmin(`users/${uid}`, 'PUT', { password: senha, user_metadata: { ...(u.user_metadata || {}), ...meta } });
  } else {
    uid = (await authAdmin('users', 'POST', { email: emailDoLogin(login), password: senha, email_confirm: true, user_metadata: meta })).id;
  }
  await rest('estudos_membros', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ congregacao_id: c, user_id: uid, papel: d.papel, nome, login, email: '' }) });
  return { ok: true, user_id: uid };
}

// Senha nova para quem foi cadastrado aqui. Contas do Relatórios (com e-mail de verdade) não são mexidas.
async function novaSenha(c, d, eu) {
  const senha = String(d.senha || '');
  if (senha.length < 8) throw falha('A senha precisa ter pelo menos 8 caracteres.');
  if (d.user_id === eu.id) throw falha('Para trocar a sua própria senha, use "Esqueci a senha" na tela de entrar.');
  const acessos = await acessosDe(d.user_id || '');
  if (!acessos.some(a => a.congregacao_id === c)) throw falha('Essa pessoa não tem acesso a esta congregação.', 404);
  if (acessos.some(a => a.congregacao_id !== c)) throw falha('Essa pessoa também acessa outra congregação. Peça ao responsável de lá.', 403);
  const u = await authAdmin(`users/${d.user_id}`);
  if (!String(u.email || '').endsWith('@' + DOMINIO())) throw falha('Essa conta é do Relatórios. A senha dela só muda por lá, com "Esqueci a senha".', 403);
  await authAdmin(`users/${d.user_id}`, 'PUT', { password: senha, user_metadata: { ...(u.user_metadata || {}), trocar_senha: d.trocar !== false } });
  return { ok: true };
}

export const config = { path: '/api/acessos' };
