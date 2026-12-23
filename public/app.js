// Estudos e Revisitas · Fundão — código do site.
{
// ============================================================
// Base: datas, texto, campanha
// ============================================================
const LS = 'fundao-estudos:';
const CAMP = { nome: 'Campanha de Pregação — Recife', cong: 'Fundão', ini: '2026-12-07', fim: '2027-01-31' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isoDe = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dataDe = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const somarDias = (iso, n) => { const d = dataDe(iso); d.setDate(d.getDate() + n); return isoDe(d); };
const diasEntre = (a, b) => Math.round((dataDe(b) - dataDe(a)) / 864e5);
const hoje = () => isoDe(new Date());
const formatBR = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
const diaMes = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_L = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const diaSem = (iso, longo) => (longo ? DIAS_L : DIAS)[dataDe(iso).getDay()];
const TOTAL_DIAS = diasEntre(CAMP.ini, CAMP.fim) + 1;
const SEMANAS = Array.from({ length: Math.ceil(TOTAL_DIAS / 7) }, (_, i) => ({ n: i + 1, ini: somarDias(CAMP.ini, i * 7), fim: somarDias(CAMP.ini, i * 7 + 6) }));
const semanaDe = iso => (!iso || iso < CAMP.ini || iso > CAMP.fim) ? 0 : Math.floor(diasEntre(CAMP.ini, iso) / 7) + 1;
const faixaSem = s => { const a = SEMANAS[s - 1]; return a.ini.slice(5, 7) === a.fim.slice(5, 7) ? a.ini.slice(8) + ' a ' + diaMes(a.fim) : diaMes(a.ini) + ' a ' + diaMes(a.fim); };
const semanaAtual = () => { const h = hoje(); return h < CAMP.ini ? 1 : h > CAMP.fim ? SEMANAS.length : semanaDe(h); };
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const primeiroNome = n => String(n || '').replace(/^(ir\.?|irm[aã]o?|sr\.?|sra\.?|dona|d\.)\s+/i, '').trim().split(/\s+/)[0] || '';
const iniciais = n => { const p = String(n || '').replace(/^(ir\.?|irm[aã]o?)\s+/i, '').trim().split(/\s+/); return ((p[0] || '')[0] || '') + (p.length > 1 ? p[p.length - 1][0] : ''); };
const CORES_AV = ['#006CD3', '#00B1B9', '#0050B3', '#e0861b', '#8e5bd0', '#d2473b', '#1f8a6e', '#011F52'];
const corDe = n => { let h = 0; for(const c of semAcento(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CORES_AV[h % CORES_AV.length]; };
const avatar = (n, cls) => '<span class="avatar ' + (cls || '') + '" style="--av:' + corDe(n) + '">' + esc(iniciais(n).toUpperCase()) + '</span>';
const digitos = t => String(t || '').replace(/\D/g, '');
function telBR(t){
  let d = digitos(t).replace(/^0+/, '');
  if(d.length === 8 || d.length === 9) d = '81' + d;
  if(d.length === 10 || d.length === 11) d = '55' + d;
  return d.length >= 12 && d.length <= 13 ? d : '';
}
function formatarTel(t){ const d = telBR(t); if(!d) return t || ''; const n = d.slice(2); return '(' + n.slice(0, 2) + ') ' + n.slice(2, n.length - 4) + '-' + n.slice(-4); }
const linkZap = (tel, txt) => 'https://wa.me/' + (telBR(tel) || '') + (txt ? '?text=' + encodeURIComponent(txt) : '');
const linkMapa = end => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(end + ', Fundão, Recife - PE');
const nomeIrmao = n => String(n || '').replace(/^(ir\.?|irm[aã]o?)\s+/i, '').trim();

// ---------- situações ----------
const ST = {
  novo: { r: 'A iniciar', c: '#006CD3', d: 'Ainda não houve a primeira volta.', e: '🔵' },
  andamento: { r: 'Em andamento', c: '#00a3ab', d: 'As voltas ou o estudo estão acontecendo.', e: '🟢' },
  naoenc: { r: 'Não encontrado', c: '#8e5bd0', d: 'Já voltaram, mas não encontraram a pessoa.', e: '🟣' },
  parado: { r: 'Parado', c: '#7a8597', d: 'Parou por um tempo (viagem, saúde, trabalho...).', e: '⚪' },
  encerrado: { r: 'Não quis continuar', c: '#e2483b', d: 'A pessoa pediu para não voltar.', e: '🔴' }
};
const ORDEM_ST = Object.keys(ST);
const tagSt = s => '<span class="tag tag-st" style="--c:' + ST[s].c + '"><i></i>' + ST[s].r + '</span>';
const tagTipo = r => r.tipo === 'estudo' ? '<span class="tag tag-estudo">Estudo</span>' : '<span class="tag tag-revisita">Revisita</span>';
const PUBLICACOES = ['Seja Feliz para Sempre! (livro)', 'Seja Feliz para Sempre! (brochura)', 'Convite da campanha', 'Tratado', 'Vídeo do JW.ORG', 'A Sentinela', 'Despertai!', 'Ame as Pessoas'];

// ---------- ícones ----------
const IC = {
  inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  registros: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  semanas: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
  importar: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M12 8v6M9 11l3 3 3-3"/>',
  irmaos: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.2 5 2.6 5 5.8"/>',
  compartilhar: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  sair: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lua: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  livro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  nota: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  celular: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  computador: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  pdf: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  elo: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  zap: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>',
  seta: '<path d="M9 5l7 7-7 7"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  grade: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  tabela: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>',
  instalar: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  volta: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const icone = (n, st) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (st ? ' style="' + st + '"' : '') + '>' + IC[n] + '</svg>';

// ============================================================
// Dados
// ============================================================
// Publicadores da congregação no Relatórios de Congregação (mesmo Supabase), lidos pela função estudos_publicadores.
// Só nome, sexo, grupo e privilégios; o pioneiro auxiliar é o do mês atual.
let RELATORIOS = [];
const MES_ATUAL = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][new Date().getMonth()];
// Privilégios do publicador: designação primeiro, depois o serviço.
function privilegios(p){
  if(!p) return [];
  const l = [], o = p.sexo === 'F' ? 'a' : 'o';
  if(p.anciao) l.push(['Ancião', 'des']);
  else if(p.servo) l.push(['Servo ministerial', 'des']);
  if(p.missionario) l.push(['Missionári' + o + ' em campo', 'pio']);
  else if(p.especial) l.push(['Pioneir' + o + ' especial', 'pio']);
  else if(p.regular) l.push(['Pioneir' + o + ' regular', 'pio']);
  else if(p.auxiliar) l.push(['Pioneir' + o + ' auxiliar (' + MES_ATUAL + ')', 'aux']);
  if(!l.length) l.push(p.naoBatizado ? ['Publicador' + (p.sexo === 'F' ? 'a' : '') + ' não batizad' + o, 'nb'] : ['Publicador' + (p.sexo === 'F' ? 'a' : ''), 'pub']);
  return l;
}
const pubDe = c => c && c.pub ? RELATORIOS.find(p => p.id === c.pub) : null;
const pubDoNome = n => pubDe(DB.companheiros.find(c => c.nome === n));
const tagsPriv = (p, mini) => privilegios(p).map(x => '<span class="priv ' + x[1] + (mini ? ' mini' : '') + '">' + esc(x[0]) + '</span>').join('');

// ============================================================
// Dados no Supabase (mesmo projeto do Relatórios de Congregação)
// ============================================================
const SUPA_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
let sb = null, CONG = null;
let DB = { registros: [], companheiros: [], leitura: { tel: false, end: false, obs: false, token: '' }, rascunho: '' };
try{ DB.rascunho = localStorage.getItem(LS + 'rascunho') || ''; }catch(e){}
const APP = { sessao: null, estado: null, f: { q: '', tipo: 'todos', st: 'todos', sem: 0, comp: '' }, vista: 'cartoes', sem: semanaAtual(), achados: [], novos: new Set(), leitor: false, membros: [] };
try{ APP.vista = localStorage.getItem(LS + 'vista') || 'cartoes'; }catch(e){}
APP.ordem = 'recentes';
try{ const o = localStorage.getItem(LS + 'ordem'); if(/^(recentes|antigos|cadastro|parados|situacao|nome|nomeZ|irmao|convidado|endereco)$/.test(o)) APP.ordem = o; }catch(e){}
const ehResp = () => APP.sessao && APP.sessao.papel === 'responsavel';
const chk = r => { if(r && r.error) throw r.error; return r ? r.data : null; };
// Identificador secreto deste aparelho: serve para o "não pedir o código de novo" da verificação em duas etapas.
function tokenDispositivo(){
  let t = ''; try{ t = localStorage.getItem(LS + 'aparelho') || ''; }catch(e){}
  if(t.length < 32){ const a = new Uint8Array(24); crypto.getRandomValues(a); t = [...a].map(b => b.toString(16).padStart(2, '0')).join(''); try{ localStorage.setItem(LS + 'aparelho', t); }catch(e){} }
  return t;
}
const nomeAparelho = () => { const u = navigator.userAgent; return (/iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Navegador') + ' · Estudos e Revisitas'; };
const novoToken = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_'); };

// Linha do banco <-> registro do site
const deReg = x => ({ id: x.id, data: x.data, nome: x.nome, tipo: x.tipo, status: x.status, endereco: x.endereco || '', referencia: x.referencia || '', telefone: x.telefone || '', publicacao: x.publicacao || '', obs: x.obs || '', companheiro: x.companheiro || '', convidado: x.convidado || '', voltas: x.voltas || [], virouEstudo: !!x.virou_estudo, origem: x.origem || 'manual', criadoEm: Date.parse(x.criado_em) || 0 });
const paraReg = r => ({ id: r.id, congregacao_id: CONG, data: r.data, nome: r.nome, tipo: r.tipo, status: r.status, endereco: r.endereco || '', referencia: r.referencia || '', telefone: r.telefone || '', publicacao: r.publicacao || '', obs: r.obs || '', companheiro: r.companheiro || '', convidado: r.convidado || '', voltas: r.voltas || [], virou_estudo: !!r.virouEstudo, origem: r.origem || 'manual', criado_em: new Date(r.criadoEm || Date.now()).toISOString() });
const deIrm = x => ({ id: x.id, nome: x.nome, tel: x.tel || '', pub: x.publicador_id || null });
const paraIrm = c => ({ id: c.id, congregacao_id: CONG, nome: c.nome, tel: c.tel || '', publicador_id: c.pub || null });
const dePub = p => ({ id: p.id, nome: p.nome, sexo: p.sexo, grupo: p.grupo || '', anciao: p.anciao, servo: p.servo, regular: p.regular, especial: p.especial, missionario: p.missionario, auxiliar: p.auxiliar, naoBatizado: p.nao_batizado });
const cfgDe = () => ({ congregacao_id: CONG, leitura: { tel: !!DB.leitura.tel, end: !!DB.leitura.end, obs: !!DB.leitura.obs }, token: DB.leitura.token || null });

async function carregarTudo(){
  const resp = ehResp(), nada = Promise.resolve({ data: null });
  const [reg, irm, pubs, cfg, mem] = await Promise.all([
    sb.from('estudos_registros').select('*').eq('congregacao_id', CONG).order('data').order('criado_em'),
    sb.from('estudos_irmaos').select('*').eq('congregacao_id', CONG).order('nome'),
    sb.rpc('estudos_publicadores', { c: CONG }),
    resp ? sb.from('estudos_config').select('*').eq('congregacao_id', CONG).maybeSingle() : nada,
    resp ? sb.from('estudos_membros').select('user_id,papel,nome,email,login').eq('congregacao_id', CONG).order('nome') : nada
  ]);
  DB.registros = chk(reg).map(deReg);
  DB.companheiros = chk(irm).map(deIrm);
  RELATORIOS = (chk(pubs) || []).map(dePub);
  APP.membros = chk(mem) || [];
  if(resp){ const c = chk(cfg) || {}, l = c.leitura || {}; DB.leitura = { tel: !!l.tel, end: !!l.end, obs: !!l.obs, token: c.token || '' }; }
  marcarBase();
  APP.carregadoEm = Date.now();
  if(resp && !DB.leitura.token){ DB.leitura.token = novoToken(); salvar(); }
}

// Salvar: o site compara o que mudou desde a última vez e manda só isso para o banco.
const ENVIO = { base: { reg: new Map(), irm: new Map(), cfg: '' }, timer: 0, rodando: false, pendente: false, erro: false, versao: 0 };
function fotografia(){
  const reg = new Map(), irm = new Map();
  DB.registros.forEach(r => { if(!r.criadoEm) r.criadoEm = Date.now(); reg.set(r.id, JSON.stringify(paraReg(r))); });
  DB.companheiros.forEach(c => irm.set(c.id, JSON.stringify(paraIrm(c))));
  return { reg, irm, cfg: JSON.stringify(cfgDe()) };
}
function marcarBase(){ ENVIO.base = fotografia(); }
function salvar(){
  try{ localStorage.setItem(LS + 'rascunho', DB.rascunho || ''); }catch(e){}
  if(!APP.sessao || !sb) return;
  ENVIO.pendente = true; ENVIO.versao++; clearTimeout(ENVIO.timer); ENVIO.timer = setTimeout(enviar, 250);
}
async function enviar(){
  if(ENVIO.rodando){ clearTimeout(ENVIO.timer); ENVIO.timer = setTimeout(enviar, 400); return; }
  ENVIO.rodando = true;
  const v = ENVIO.versao, b = ENVIO.base, a = fotografia();
  const mudou = (A, B) => [...A].filter(([k, v]) => B.get(k) !== v).map(([, v]) => JSON.parse(v));
  const saiu = (A, B) => [...B.keys()].filter(k => !A.has(k));
  try{
    const irmUp = mudou(a.irm, b.irm), regUp = mudou(a.reg, b.reg), regDel = saiu(a.reg, b.reg), irmDel = saiu(a.irm, b.irm);
    if(irmUp.length) chk(await sb.from('estudos_irmaos').upsert(irmUp));
    if(regUp.length) chk(await sb.from('estudos_registros').upsert(regUp));
    if(regDel.length) chk(await sb.from('estudos_registros').delete().in('id', regDel));
    if(irmDel.length) chk(await sb.from('estudos_irmaos').delete().in('id', irmDel));
    if(ehResp() && a.cfg !== b.cfg) chk(await sb.from('estudos_config').upsert(JSON.parse(a.cfg)));
    ENVIO.base = a;
    if(ENVIO.versao === v) ENVIO.pendente = false;
    if(ENVIO.erro){ ENVIO.erro = false; faixaSalvando(false); aviso('Pronto, tudo salvo.'); }
  }catch(e){
    console.error(e);
    if(!ENVIO.erro) aviso('Não consegui salvar agora. Vou tentar de novo sozinho. Não feche o site.');
    ENVIO.erro = true; faixaSalvando(true);
    clearTimeout(ENVIO.timer); ENVIO.timer = setTimeout(enviar, 8000);
  }finally{ ENVIO.rodando = false; }
}
function faixaSalvando(on){
  let f = document.getElementById('faixa-salvando');
  if(!on){ if(f) f.remove(); return; }
  if(!f){ f = document.createElement('div'); f.id = 'faixa-salvando'; f.className = 'salvando'; f.setAttribute('role', 'status'); document.body.appendChild(f); }
  f.textContent = 'Sem conexão: as mudanças ainda não foram salvas';
}
addEventListener('beforeunload', e => { if(ENVIO.pendente || ENVIO.erro){ e.preventDefault(); e.returnValue = ''; } });
addEventListener('online', () => { if(ENVIO.erro) enviar(); });

// Quando outra pessoa registra algo, aparece aqui ao voltar para o site (ou a cada minuto).
async function atualizarDoBanco(){
  if(!APP.sessao || ENVIO.pendente || ENVIO.rodando || document.visibilityState !== 'visible') return;
  if(document.getElementById('modal-fundo').style.display === 'flex' || /^#?importar/.test(location.hash)) return;
  if(Date.now() - (APP.carregadoEm || 0) < 20000) return;
  const antes = JSON.stringify([DB.registros, DB.companheiros, RELATORIOS]);
  try{ await carregarTudo(); }catch(e){ return; }
  if(antes !== JSON.stringify([DB.registros, DB.companheiros, RELATORIOS]) && document.getElementById('modal-fundo').style.display !== 'flex') redesenhar();
}
document.addEventListener('visibilitychange', atualizarDoBanco);
setInterval(atualizarDoBanco, 60000);

// ---------- Entrar ----------
// Quem foi cadastrado aqui entra com um nome de usuário; por dentro a conta é usuario@estudos.invalid.
const emailDe = t => { t = String(t || '').trim(); return t.includes('@') ? t : t.toLowerCase() + '@' + (APP.dominio || 'estudos.invalid'); };
const loginDe = e => String(e || '').endsWith('@' + (APP.dominio || 'estudos.invalid')) ? String(e).split('@')[0] : String(e || '');
function senhaAleatoria(){ const L = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map(n => L[n % L.length]).join(''); }
const loginSugerido = n => { const p = semAcento(n).replace(/[^a-z ]/g, ' ').trim().split(/\s+/).filter(Boolean); return p.length > 1 ? p[0] + '.' + p[p.length - 1] : (p[0] || ''); };
const nomeDe = u => { const m = u.user_metadata || {}; const n = (m.nome || m.name || '').trim(); if(n) return n.split(/\s+/)[0]; const e = (u.email || '').split('@')[0]; return e.charAt(0).toUpperCase() + e.slice(1); };
// Abre a sessão: confere a segunda etapa, descobre a congregação e o perfil, e carrega os dados.
async function abrirSessao(){
  const u = chk(await sb.auth.getUser()).user;
  const nv = (await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data;
  if(nv && nv.nextLevel === 'aal2' && nv.currentLevel !== 'aal2'){
    const conf = await sb.rpc('dispositivo_confiavel');
    if(!conf.data) return 'codigo';
  }
  APP.email = u.email;
  if(u.user_metadata && u.user_metadata.trocar_senha){ APP.novaSenha = true; APP.provisoria = true; return null; }
  const lista = chk(await sb.rpc('estudos_minhas')) || [];
  if(!lista.length) return 'sem-acesso';
  const c = lista.find(x => /fund/.test(semAcento(x.nome))) || lista[0];
  CONG = c.congregacao_id;
  APP.sessao = { nome: nomeDe(u), papel: c.papel, email: u.email, congNome: c.nome };
  await carregarTudo();
  return null;
}
async function concluirEntrada(){
  try{ APP.estado = await abrirSessao(); }
  catch(e){ console.error(e); APP.estado = null; APP.sessao = null; aviso('Não consegui abrir os dados agora. Confira a internet e tente de novo.'); }
  if(location.hash === '#inicio') rotear(); else location.hash = 'inicio';
}
async function sairDaConta(){
  try{ await sb.auth.signOut(); }catch(e){}
  APP.sessao = null; APP.estado = null; APP.membros = []; CONG = null; RELATORIOS = [];
  DB.registros = []; DB.companheiros = []; DB.leitura = { tel: false, end: false, obs: false, token: '' };
  marcarBase(); ENVIO.pendente = false;
  if(location.hash === '#entrar') rotear(); else location.hash = 'entrar';
}
// Link de leitura: carrega só o que o responsável liberou, sem login.
async function carregarLeitura(){
  document.getElementById('app').innerHTML = '<div class="carregando">Carregando...</div>';
  let t = APP.token; if(!t){ try{ t = localStorage.getItem(LS + 'leitura') || ''; }catch(e){} }
  APP.lido = 'sem';
  if(t){
    try{
      const d = chk(await sb.rpc('estudos_ler', { t }));
      if(d){ DB.registros = (d.registros || []).map(deReg); DB.companheiros = []; DB.leitura = Object.assign({ tel: false, end: false, obs: false }, d.leitura, { token: t }); APP.lido = 'ok'; APP.token = t; }
    }catch(e){ APP.lido = 'erro'; }
  }
  rotear();
}
async function iniciar(){
  const h = location.hash, novaSenha = /type=(recovery|invite)/.test(h), erroLink = /error_description=/.test(h);
  try{
    const cfg = await fetch('/api/config').then(r => r.json());
    const { createClient } = await import(SUPA_JS);
    APP.dominio = cfg.dominio || 'estudos.invalid';
    sb = createClient(cfg.url, cfg.anonKey, { global: { headers: { 'x-dispositivo': tokenDispositivo() } } });
  }catch(e){
    document.getElementById('app').innerHTML = '<div class="carregando">Não consegui conectar. Confira a internet e recarregue a página.</div>';
    return;
  }
  if(erroLink){ history.replaceState(null, '', location.pathname + '#entrar'); setTimeout(() => aviso('Esse link do e-mail venceu ou já foi usado. Peça um novo.'), 600); }
  const { data } = await sb.auth.getSession();
  if(/access_token=/.test(location.hash)) history.replaceState(null, '', location.pathname + (novaSenha ? '#nova-senha' : '#inicio'));
  if(data.session){
    if(novaSenha) APP.novaSenha = true;
    else { try{ APP.estado = await abrirSessao(); }catch(e){ console.error(e); } }
  }
  rotear();
}

const porId = id => DB.registros.find(r => r.id === id);
const novoId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function atualizarListas(){
  const nomes = new Set(DB.companheiros.map(c => c.nome));
  DB.registros.forEach(r => r.companheiro && nomes.add(r.companheiro));
  document.getElementById('dl-companheiros').innerHTML = [...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')).map(n => '<option value="' + esc(n) + '">').join('');
  const pubs = new Set(PUBLICACOES); DB.registros.forEach(r => r.publicacao && pubs.add(r.publicacao));
  document.getElementById('dl-publicacoes').innerHTML = [...pubs].map(n => '<option value="' + esc(n) + '">').join('');
}
const chaveIrmao = s => semAcento(nomeIrmao(s)).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
// Procura um nome primeiro nos irmãos já cadastrados, depois nos publicadores do Relatórios.
// "Irmã Heronize" só procura irmãs; "Ir. Marcos" com dois Marcos fica em dúvida.
function acharIrmao(texto){
  const bruto = String(texto || '').trim(), a = chaveIrmao(bruto);
  if(!a) return { como: 'vazio', nome: '' };
  const sexo = /^irm[aã](\s|$)/i.test(bruto) ? 'F' : /^(irm[aã]o|ir\.?)(\s|$)/i.test(bruto) ? 'M' : '';
  const casa = lista => {
    const exato = lista.filter(x => chaveIrmao(x.nome) === a);
    if(exato.length) return exato;
    const pal = a.split(' ');
    return lista.filter(x => { const b = chaveIrmao(x.nome), bp = b.split(' '); return b.startsWith(a + ' ') || (pal.length > 1 && pal[0] === bp[0] && pal[pal.length - 1] === bp[bp.length - 1]) || (pal.length === 1 && bp[0] === a); });
  };
  const cad = casa(DB.companheiros);
  if(cad.length === 1) return { como: 'cadastrado', nome: cad[0].nome };
  const ligados = new Set(DB.companheiros.map(c => c.pub).filter(Boolean));
  let rel = casa(RELATORIOS.filter(p => !ligados.has(p.id)));
  if(sexo && rel.length > 1) rel = rel.filter(p => p.sexo === sexo);
  if(cad.length > 1 || rel.length > 1) return { como: 'duvida', nome: nomeIrmao(bruto), opcoes: cad.map(c => c.nome).concat(rel.map(p => p.nome)) };
  if(rel.length === 1) return { como: 'relatorios', nome: rel[0].nome, pub: rel[0] };
  return { como: 'novo', nome: tituloCaixa(nomeIrmao(bruto)) };
}
// Liga um nome digitado (ex.: "Ir. Jonas") ao irmão cadastrado ou ao publicador do Relatórios.
function casarIrmao(n){ return acharIrmao(n).nome; }
// Garante que o irmão exista na lista (traz do Relatórios ou cria). Devolve 'relatorios', 'novo' ou ''.
function garantirIrmao(nome){
  if(!nome) return '';
  const r = acharIrmao(nome);
  if(r.como === 'cadastrado') return '';
  if(DB.companheiros.some(c => chaveIrmao(c.nome) === chaveIrmao(r.nome))) return '';
  if(r.como === 'relatorios'){ DB.companheiros.push({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome: r.pub.nome, tel: '', pub: r.pub.id }); return 'relatorios'; }
  DB.companheiros.push({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome: r.nome, tel: '', pub: null }); return 'novo';
}
// Linha que aparece embaixo do campo "Irmão que continua" na conferência da importação.
function avisoIrmao(nome){
  const r = acharIrmao(nome);
  if(r.como === 'vazio') return '<span class="casa-irmao alerta">' + icone('alerta') + 'Sem irmão: escreva quem vai continuar</span>';
  if(r.como === 'cadastrado') return '<span class="casa-irmao ok">' + icone('check') + 'Já está na lista de irmãos</span>';
  if(r.como === 'relatorios') return '<span class="casa-irmao rel">' + icone('elo') + 'Vem do Relatórios: <b>' + esc(r.pub.nome) + '</b> (' + esc(r.pub.grupo) + ')</span>';
  if(r.como === 'duvida') return '<span class="casa-irmao alerta">' + icone('alerta') + 'Mais de um com esse nome: ' + r.opcoes.map(esc).join(' ou ') + '. Escreva o nome completo.</span>';
  return '<span class="casa-irmao novo">' + icone('mais') + 'Não está no Relatórios: vai ser cadastrado como <b>' + esc(r.nome) + '</b></span>';
}

// ============================================================
// Animações (as mesmas do Territórios Fundão)
// ============================================================
const semMov = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function mostrarAnimado(el, display){
  el.classList.remove('fechando'); el.style.display = display;
  if(semMov()) return;
  el.classList.remove('abrindo'); void el.offsetWidth; el.classList.add('abrindo');
  el.addEventListener('animationend', function f(e){ if(e.target === el){ el.classList.remove('abrindo'); el.removeEventListener('animationend', f); } });
}
function esconderAnimado(el, classe){
  classe = classe || 'fechando';
  if(semMov() || getComputedStyle(el).display === 'none'){ el.style.display = 'none'; return; }
  el.classList.remove('abrindo'); el.classList.add(classe);
  let feito = false;
  const fim = () => { if(feito) return; feito = true; el.style.display = 'none'; el.classList.remove(classe); };
  el.addEventListener('animationend', function f(e){ if(e.target === el){ el.removeEventListener('animationend', f); fim(); } });
  setTimeout(fim, 320);
}
function animarEntrada(app){
  if(semMov()) return;
  app.classList.remove('tela-nova');
  [...app.children].forEach((el, k) => el.style.setProperty('--k', Math.min(k, 8)));
  void app.offsetWidth; app.classList.add('tela-nova');
  setTimeout(() => app.classList.remove('tela-nova'), 1300);
  animarItens(app); contarNumeros(app);
}
function animarItens(raiz){
  if(semMov()) return;
  raiz.querySelectorAll('.reg, .irmao, .aba, .leg-st button, .sb').forEach((el, i) => {
    el.style.setProperty('--i', Math.min(i, 24)); el.classList.add('surgir');
    el.addEventListener('animationend', () => el.classList.remove('surgir'), { once: true });
  });
}
function contarNumeros(raiz){
  if(semMov()) return;
  raiz.querySelectorAll('.numero b, .mini b, .leg-st b').forEach(el => {
    const alvo = parseInt(el.textContent, 10); if(!alvo) return;
    const resto = el.textContent.replace(/^\d+/, ''), t0 = performance.now(), dur = 900;
    const passo = agora => { const p = Math.min(1, (agora - t0) / dur); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))) + resto; if(p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  });
}
document.addEventListener('pointerdown', e => {
  if(semMov() || e.button !== 0) return;
  const alvo = e.target.closest('.btn, .chip, .aba'); if(!alvo || alvo.disabled) return;
  const r = alvo.getBoundingClientRect(), tam = Math.max(r.width, r.height) * 2.2, o = document.createElement('span');
  if(getComputedStyle(alvo).position === 'static') alvo.style.position = 'relative';
  alvo.style.overflow = 'hidden';
  o.className = 'onda'; o.style.cssText = 'width:' + tam + 'px;height:' + tam + 'px;left:' + (e.clientX - r.left - tam / 2) + 'px;top:' + (e.clientY - r.top - tam / 2) + 'px';
  alvo.appendChild(o); setTimeout(() => o.remove(), 650);
});

// ---------- tema claro/escuro com círculo que se abre do botão ----------
let toqueTema = null;
document.addEventListener('pointerdown', e => { if(e.target.closest('[data-acao=tema]')) toqueTema = { x: e.clientX, y: e.clientY }; }, true);
const temaAtual = () => document.documentElement.getAttribute('data-modo') === 'dark' ? 'dark' : 'light';
const botaoTema = () => { const e = temaAtual() === 'dark'; return '<button class="btn btn-pequeno btn-icone btn-tema" type="button" data-acao="tema" title="' + (e ? 'Modo claro' : 'Modo escuro') + '" aria-label="' + (e ? 'Mudar para o modo claro' : 'Mudar para o modo escuro') + '">' + icone(e ? 'sol' : 'lua') + '</button>'; };
function alternarTema(){
  const novo = temaAtual() === 'dark' ? 'light' : 'dark';
  const aplicar = () => { document.documentElement.setAttribute('data-modo', novo); try{ localStorage.setItem(LS + 'tema', novo); }catch(e){} document.querySelectorAll('[data-acao=tema]').forEach(b => { b.outerHTML = botaoTema(); }); };
  if(semMov() || !document.startViewTransition){ aplicar(); return; }
  const p = toqueTema || { x: innerWidth - 40, y: 30 }, raio = Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y));
  try{
    const t = document.startViewTransition(aplicar);
    t.ready.then(() => document.documentElement.animate({ clipPath: ['circle(0px at ' + p.x + 'px ' + p.y + 'px)', 'circle(' + raio + 'px at ' + p.x + 'px ' + p.y + 'px)'] }, { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }catch(e){ aplicar(); }
}

// ---------- janelas, confirmações e avisos ----------
function abrirModal(o){
  const f = document.getElementById('modal-fundo');
  f.querySelector('.modal').classList.toggle('larga', !!o.larga);
  document.getElementById('m-eyebrow').textContent = o.eyebrow || 'Congregação ' + CAMP.cong;
  document.getElementById('m-titulo').innerHTML = o.titulo || '';
  document.getElementById('m-conteudo').innerHTML = o.html || '';
  mostrarAnimado(f, 'flex'); f.scrollTop = 0; f.querySelector('.modal').scrollTop = 0;
  if(o.depois) o.depois(document.getElementById('m-conteudo'));
}
const fecharModal = () => esconderAnimado(document.getElementById('modal-fundo'));
function confirmar(o){
  return new Promise(resolve => {
    const f = document.getElementById('dialogo-fundo');
    document.getElementById('d-titulo').textContent = o.titulo || 'Confirme';
    document.getElementById('d-texto').textContent = o.texto || '';
    document.getElementById('d-palavra-caixa').style.display = o.palavra ? '' : 'none';
    document.getElementById('d-palavra-rotulo').textContent = o.palavra ? 'Para confirmar, digite ' + o.palavra : '';
    const inp = document.getElementById('d-palavra'); inp.value = '';
    const ok = document.getElementById('d-ok'), nao = document.getElementById('d-nao');
    ok.textContent = o.ok || 'Sim'; ok.className = 'btn ' + (o.perigo ? 'btn-perigo' : 'btn-primario');
    const fim = v => { esconderAnimado(f); ok.onclick = nao.onclick = null; resolve(v); };
    ok.onclick = () => { if(o.palavra && inp.value.trim().toUpperCase() !== o.palavra){ inp.focus(); return; } fim(true); };
    nao.onclick = () => fim(false);
    mostrarAnimado(f, 'flex'); (o.palavra ? inp : ok).focus();
  });
}
let avisoT = null;
function aviso(txt){
  let el = document.querySelector('.aviso-flutuante');
  if(!el){ el = document.createElement('div'); el.className = 'aviso-flutuante'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = txt; el.classList.remove('saindo'); el.style.display = 'none'; void el.offsetWidth; el.style.display = '';
  clearTimeout(avisoT); avisoT = setTimeout(() => esconderAnimado(el, 'saindo'), 2600);
}
async function copiar(txt, msg){
  try{ await navigator.clipboard.writeText(txt); aviso(msg || 'Copiado.'); }
  catch(e){ abrirModal({ titulo: 'Copie o texto abaixo', html: '<textarea id="txt-copiar" style="min-height:240px" readonly>' + esc(txt) + '</textarea><p class="hint">Toque e segure no texto, escolha "Selecionar tudo" e depois "Copiar".</p>' }); }
}

// ============================================================
// Cabeçalho, menu e navegação (#nome)
// ============================================================
const MENU = [['inicio', 'inicio', 'Panorama', 'Início'], ['registros', 'registros', 'Registros', 'Registros'], ['semanas', 'semanas', 'Por semana', 'Semanas'], ['importar', 'importar', 'Importar do WhatsApp', 'Importar'], ['irmaos', 'irmaos', 'Irmãos', 'Irmãos'], ['compartilhar', 'compartilhar', 'Compartilhar', 'Link']];
// Marca própria: caderno aberto sobre o rio, com o sol.
const MARCA = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#FEA71C"/><circle cx="35" cy="14" r="6" fill="#fff" opacity=".9"/><path d="M9 15c5-2 10-2 15 1.5C29 13 34 13 39 15v17c-5-2-10-2-15 1.5C19 30 14 30 9 32z" fill="#fff" stroke="#011F52" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 16.5v17" stroke="#011F52" stroke-width="2.4"/><path d="M6 39c4-3 8-3 12 0s8 3 12 0 8-3 12 0" fill="none" stroke="#011F52" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ONDAS = '<svg class="ondas" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34c100-22 200-22 300 0s200 22 300 0 200-22 300 0 200 22 300 0v26H0z" fill="#00B1B9"/><path d="M0 46c150-14 300-14 450 0s300 14 450 0 300-14 300 0V60H0z" fill="#006CD3"/></svg>';
function progressoCampanha(){ const dia = Math.min(TOTAL_DIAS, Math.max(0, diasEntre(CAMP.ini, hoje()) + 1)); return { dia, pct: Math.round(100 * dia / TOTAL_DIAS) }; }
function blocoCampanha(){ const p = progressoCampanha(); return '<div class="campanha"><img src="logo.webp" alt="Recife"><div><small>Campanha Recife</small><b>Dia ' + p.dia + ' de ' + TOTAL_DIAS + ' · Semana ' + semanaAtual() + '</b><div class="mini-barra"><span style="width:' + p.pct + '%"></span></div></div></div>'; }
function cabecalho(ativa){
  const h = document.getElementById('topo'), s = APP.sessao, leitor = APP.leitor;
  document.body.classList.toggle('tela-entrar', /^(entrar|codigo|nova-senha|sem-acesso|link-invalido)$/.test(ativa));
  if(/^(entrar|codigo|nova-senha|sem-acesso|link-invalido)$/.test(ativa)){ h.innerHTML = ''; document.body.classList.remove('com-nav'); return; }
  const marca = '<a class="marca" href="' + (s && !leitor ? '#inicio' : '#leitura') + '">' + MARCA + '<span><b>Estudos &amp; Revisitas</b><small>Congregação ' + CAMP.cong + '</small></span></a>';
  const pend = leitor ? 0 : DB.registros.filter(precisaAtencao).length;
  const link = (i, cls) => '<a href="#' + i[0] + '" class="' + (cls || '') + (i[0] === ativa ? ' ativo' : '') + '"' + (i[0] === ativa ? ' aria-current="page"' : '') + '>';
  let itens, abas;
  if(leitor){
    itens = [['leitura', 'inicio', 'Panorama', 'Panorama'], ['leitura-semanas', 'semanas', 'Por semana', 'Semanas']];
    abas = itens;
  } else {
    itens = MENU.filter(i => i[0] !== 'compartilhar' || ehResp());
    abas = [MENU[0], MENU[1], ['novo', 'mais', 'Novo', 'Novo'], MENU[2], ['mais-opcoes', 'grade', 'Mais', 'Mais']];
  }
  const lateral = '<aside class="lateral" aria-label="Menu">' + marca + blocoCampanha() + (leitor ? '<span class="tag-leitor">' + icone('olho', 'width:15px;height:15px') + 'Somente leitura</span>' : '') +
    '<nav class="nav" aria-label="Páginas">' + itens.map(i => link(i) + icone(i[1]) + '<span>' + i[2] + '</span>' + (i[0] === 'inicio' && pend ? '<span class="n" title="Precisam de atenção">' + pend + '</span>' : '') + '</a>').join('') + '</nav>' +
    (leitor ? '' : '<button class="btn btn-sol lat-novo" type="button" data-acao="novo">' + icone('mais') + 'Novo registro</button>') +
    '<div class="lat-pe">' + (leitor ? '<span class="quem" style="color:#a9c3ea;font-size:13px">Congregação ' + CAMP.cong + '</span>' : '<span class="quem"><b>' + esc(s.nome) + '</b><small>' + (ehResp() ? 'Responsável' : 'Auxiliar') + '</small></span>') + botaoTema() +
    (leitor ? '' : '<button class="btn btn-pequeno btn-icone" type="button" data-acao="sair" title="Sair" aria-label="Sair">' + icone('sair') + '</button>') + '</div></aside>';
  const cima = '<div class="barra-cima">' + marca + (leitor ? '<span class="tag-leitor">Leitura</span>' : '') + botaoTema() + '</div>';
  const baixo = '<nav class="abas-baixo" aria-label="Páginas" style="--q:' + abas.length + '">' + abas.map(i => {
    if(i[0] === 'novo') return '<a href="#" class="mais" data-acao="novo" aria-label="Novo registro"><span class="ic">' + icone('mais') + '</span></a>';
    if(i[0] === 'mais-opcoes') return '<a href="#" data-acao="mais-opcoes" class="' + (['importar', 'irmaos', 'compartilhar'].includes(ativa) ? 'ativo' : '') + '"><span class="ic">' + icone('grade') + '</span>Mais</a>';
    return link(i) + '<span class="ic">' + icone(i[1]) + '</span>' + i[3] + (i[0] === 'inicio' && pend ? '<span class="n">' + pend + '</span>' : '') + '</a>';
  }).join('') + '</nav>';
  h.innerHTML = lateral + cima + baixo;
  document.body.classList.add('com-nav');
}
function abrirMais(){
  const it = (href, ic, txt, extra) => '<a href="#' + href + '" data-acao="fechar-ir"' + (extra || '') + '>' + icone(ic) + txt + '</a>';
  abrirModal({ eyebrow: APP.sessao.nome + ' · ' + (ehResp() ? 'Responsável' : 'Auxiliar'), titulo: 'Mais opções', html: '<div class="lista-mais">' +
    it('importar', 'importar', 'Importar do WhatsApp') + it('irmaos', 'irmaos', 'Irmãos que dão continuidade') + (ehResp() ? it('compartilhar', 'compartilhar', 'Compartilhar e exportar') : '') +
    '<button type="button" data-acao="instalar">' + icone('instalar') + 'Instalar como aplicativo</button><button type="button" class="perigo" data-acao="sair">' + icone('sair') + 'Sair</button></div>' });
}
const ROTAS = {
  entrar: { t: 'Entrar', publica: true, r: telaEntrar },
  inicio: { t: 'Panorama', r: telaPanorama },
  registros: { t: 'Registros', r: telaRegistros, fab: true },
  semanas: { t: 'Por semana', r: telaSemanas, fab: true },
  importar: { t: 'Importar do WhatsApp', r: telaImportar },
  irmaos: { t: 'Irmãos', r: telaIrmaos, fab: true },
  compartilhar: { t: 'Compartilhar', r: telaCompartilhar, resp: true },
  codigo: { t: 'Código do aplicativo', publica: true, r: telaCodigo },
  'nova-senha': { t: 'Criar senha', publica: true, r: telaNovaSenha },
  'sem-acesso': { t: 'Sem acesso', publica: true, r: telaSemAcesso },
  'link-invalido': { t: 'Link de leitura', publica: true, r: telaLinkInvalido },
  leitura: { t: 'Acompanhamento', publica: true, leitor: true, r: telaPanorama },
  'leitura-semanas': { t: 'Acompanhamento por semana', publica: true, leitor: true, r: telaSemanas }
};
function rotear(){
  let [nome, tk] = (location.hash || '').replace(/^#/, '').split('/');
  if(tk && /^leitura/.test(nome) && tk !== APP.token){ APP.token = tk; APP.lido = null; try{ localStorage.setItem(LS + 'leitura', tk); }catch(e){} }
  nome = nome || (APP.sessao ? 'inicio' : 'entrar');
  if(APP.novaSenha) nome = 'nova-senha';
  else if(APP.estado) nome = APP.estado;
  else if(/^(codigo|nova-senha|sem-acesso)$/.test(nome)) nome = APP.sessao ? 'inicio' : 'entrar';
  if(ROTAS[nome] && ROTAS[nome].leitor && !APP.sessao){
    if(!APP.lido){ carregarLeitura(); return; }
    if(APP.lido !== 'ok') nome = 'link-invalido';
  }
  let rota = ROTAS[nome];
  if(!rota){ nome = APP.sessao ? 'inicio' : 'entrar'; rota = ROTAS[nome]; }
  if(!rota.publica && !APP.sessao){ location.hash = 'entrar'; return; }
  if(nome === 'entrar' && APP.sessao){ location.hash = 'inicio'; return; }
  if(nome === 'link-invalido' && APP.sessao){ location.hash = 'inicio'; return; }
  if(rota.resp && !ehResp()){ location.hash = 'inicio'; return; }
  APP.leitor = !!rota.leitor;
  document.getElementById('modal-fundo').style.display = 'none';
  document.title = rota.t + ' · Estudos e Revisitas · Fundão';
  cabecalho(nome);
  atualizarListas();
  const app = document.getElementById('app');
  app.innerHTML = (APP.leitor && APP.sessao ? '<div class="faixa-leitor">Você está vendo o que aparece para quem recebe o link de leitura. <a class="btn" href="#compartilhar">Voltar ao site</a></div>' : '') + rota.r();
  APP.redesenhar = () => { const y = scrollY; app.innerHTML = (APP.leitor && APP.sessao ? '<div class="faixa-leitor">Você está vendo o que aparece para quem recebe o link de leitura. <a class="btn" href="#compartilhar">Voltar ao site</a></div>' : '') + rota.r(); cabecalho(nome); scrollTo(0, y); if(rota.depois) rota.depois(app); };
  scrollTo(0, 0);
  animarEntrada(app);
  if(nome === 'importar') prepararImportar(app);
}
addEventListener('hashchange', rotear);
const redesenhar = () => APP.redesenhar && APP.redesenhar();

// ============================================================
// Telas
// ============================================================
function casca(lado){
  return '<div class="entrar"><section class="painel"><span class="sol-entrar"></span><span class="marca">' + MARCA + '<span><b>Estudos &amp; Revisitas</b><small>Congregação ' + CAMP.cong + '</small></span></span>' +
    '<h1>Cada pessoa da campanha, <em>acompanhada</em> até o fim.</h1><p class="txt-max">Estudos bíblicos e revisitas iniciados pela Congregação ' + CAMP.cong + ' na Campanha de Pregação em Recife, de 07/12/2026 a 31/01/2027.</p>' +
    blocoCampanha() + '<img class="garca" src="garca-recorte.webp" alt="Garça, mascote da campanha">' + ONDAS + '</section>' +
    '<section class="lado">' + lado + '</section></div>';
}
function telaEntrar(){
  return casca('<h2>Entrar</h2><p class="hint" style="margin:0 0 16px">Use o nome de usuário e a senha que o responsável te passou. Quem usa o Relatórios de Congregação entra com o e-mail e a senha de lá.</p>' +
    '<form id="f-entrar"><label for="e-email">Usuário</label><input type="text" id="e-email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required>' +
    '<label for="e-senha">Senha</label><input type="password" id="e-senha" autocomplete="current-password" required><p class="erro" id="e-erro" role="alert"></p>' +
    '<button class="btn btn-primario" type="submit" style="width:100%;min-height:52px;font-size:16px">Entrar</button></form>' +
    '<div class="links-entrar"><button class="mini-link" type="button" data-acao="esqueci">Esqueci a senha</button></div>' +
    '<div class="leitura-link" style="cursor:default">' + icone('olho') + '<span><b>Só quer acompanhar o andamento?</b><small>Peça ao responsável o link de leitura. Ele abre direto, sem usuário nem senha.</small></span></div>');
}
function telaCodigo(){
  return casca('<h2>Código do aplicativo</h2><p class="hint" style="margin:0 0 16px">Sua conta usa a verificação em duas etapas, como no Relatórios. Abra o aplicativo autenticador e digite o código de 6 números.</p>' +
    '<form id="f-codigo"><label for="c-cod">Código</label><input type="text" id="c-cod" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required style="font-size:22px;letter-spacing:.3em;text-align:center">' +
    '<label class="check"><input type="checkbox" id="c-confiar" checked><span>Não pedir o código de novo neste aparelho por 30 dias</span></label><p class="erro" id="c-erro" role="alert"></p>' +
    '<button class="btn btn-primario" type="submit" style="width:100%;min-height:52px;font-size:16px">Confirmar</button></form>' +
    '<div class="links-entrar"><button class="mini-link" type="button" data-acao="recuperacao">Estou sem o aplicativo</button><button class="mini-link" type="button" data-acao="sair-direto">Entrar com outra conta</button></div>');
}
function telaNovaSenha(){
  return casca('<h2>Criar sua senha</h2><p class="hint" style="margin:0 0 16px">' + (APP.provisoria ? 'Troque a senha provisória que o responsável te passou por uma só sua, com pelo menos 8 caracteres.' : 'Escolha uma senha com pelo menos 8 caracteres. Ela vale também para o Relatórios, se você usa.') + '</p>' +
    '<form id="f-nova-senha"><label for="n-senha">Senha nova</label><input type="password" id="n-senha" autocomplete="new-password" minlength="8" required>' +
    '<label for="n-senha2">Repita a senha</label><input type="password" id="n-senha2" autocomplete="new-password" minlength="8" required><p class="erro" id="n-erro" role="alert"></p>' +
    '<button class="btn btn-primario" type="submit" style="width:100%;min-height:52px;font-size:16px">Salvar e entrar</button></form>');
}
function telaSemAcesso(){
  return casca('<h2>Ainda sem acesso</h2><p style="margin:0 0 16px">A conta <b>' + esc(loginDe(APP.email)) + '</b> entrou, mas ainda não tem acesso a este site.</p>' +
    '<p class="hint" style="margin:0 0 18px">Peça ao responsável pelos estudos da campanha para te dar acesso. Depois é só entrar de novo.</p>' +
    '<button class="btn btn-primario" type="button" data-acao="sair-direto" style="width:100%;min-height:52px">Entrar com outra conta</button>');
}
function telaLinkInvalido(){
  return casca('<h2>Link de leitura</h2><p style="margin:0 0 16px">' + (APP.lido === 'erro' ? 'Não consegui abrir agora. Confira a internet e tente de novo.' : 'Este link não funciona mais, ou foi copiado pela metade.') + '</p>' +
    '<p class="hint" style="margin:0 0 18px">Peça o link atualizado ao responsável pelos estudos da campanha.</p>' +
    (APP.lido === 'erro' ? '<button class="btn btn-primario" type="button" data-acao="recarregar" style="width:100%;min-height:52px">Tentar de novo</button>' : '<a class="btn" href="#entrar" style="width:100%;min-height:52px">Entrar com e-mail e senha</a>'));
}

// ---------- Panorama ----------
function precisaAtencao(r){
  const parado = diasEntre(ultimaData(r), hoje());
  return (r.status === 'novo' && parado >= 5) || (r.status === 'naoenc' && parado >= 4);
}
const ultimaData = r => r.voltas && r.voltas.length ? r.voltas[r.voltas.length - 1].data : r.data;
function contar(lista){
  const c = { total: lista.length, estudo: 0, revisita: 0, virou: 0 }; ORDEM_ST.forEach(s => c[s] = 0);
  lista.forEach(r => { c[r.tipo]++; c[r.status]++; if(r.virouEstudo) c.virou++; });
  return c;
}
function pilha(c, grande){
  return '<div class="pilha' + (grande ? ' grande' : '') + '">' + ORDEM_ST.map(s => c[s] ? '<span style="flex:' + c[s] + ';background:' + ST[s].c + '" title="' + ST[s].r + ': ' + c[s] + '"></span>' : '').join('') + '</div>';
}
function telaPanorama(){
  const L = DB.registros, c = contar(L), h = hoje(), sa = semanaAtual();
  const leitor = APP.leitor;
  const lk = (f, txt) => leitor ? '' : ' href="#registros" data-filtro=\'' + JSON.stringify(f) + '\'';
  const p = progressoCampanha();
  let html = '<section class="heroi"><div class="heroi-topo"><div class="txt"><span class="sem">' + icone('semanas', 'width:16px;height:16px') + 'Semana ' + sa + ' · ' + faixaSem(sa) + '</span>' +
    '<h1><em>' + c.total + '</em> pessoas encontradas na campanha</h1></div><p class="resumo">' + c.estudo + ' estudos e ' + c.revisita + ' revisitas registrados desde 07/12.' + (c.andamento ? ' ' + c.andamento + (c.andamento === 1 ? ' está' : ' estão') + ' em andamento.' : '') + '</p>' +
    '<div class="garca-pe"><img src="garca-recorte.webp" alt="Garça, mascote da campanha"></div>' +
    '<div class="numeros"><a class="numero destaque"' + lk({ tipo: 'estudo' }) + '><b>' + c.estudo + '</b><span>Estudos</span></a><a class="numero"' + lk({ tipo: 'revisita' }) + '><b>' + c.revisita + '</b><span>Revisitas</span></a>' +
    '<a class="numero"' + lk({ st: 'andamento' }) + '><b>' + c.andamento + '</b><span>Em andamento</span></a><a class="numero"' + lk({ virou: 1 }) + ' title="Revisitas que viraram estudo"><b>' + c.virou + '</b><span>Viraram estudo</span></a></div></div>' +
    '<div class="tempo"><div class="linha-t"><span style="width:' + p.pct + '%"></span><i class="hoje" style="left:' + p.pct + '%" title="Hoje"></i></div><div class="leg"><span>07/12</span><span><b>Hoje · dia ' + p.dia + ' de ' + TOTAL_DIAS + '</b></span><span>31/01</span></div></div>' + ONDAS + '</section>';
  // Situação
  html += '<div class="duas"><div><div class="card"><h2>Como estão os estudos e revisitas</h2>' + pilha(c, true) +
    '<div class="leg-st">' + ORDEM_ST.map(s => '<button type="button" style="--c:' + ST[s].c + '"' + (leitor ? ' disabled' : ' data-ir-filtro=\'' + JSON.stringify({ st: s }) + '\'') + ' title="' + ST[s].d + '"><i></i><span>' + ST[s].r + '</span><b>' + c[s] + '</b></button>').join('') + '</div></div>';
  // Semanas
  const porSem = SEMANAS.map(s => contar(L.filter(r => semanaDe(r.data) === s.n)));
  const max = Math.max(1, ...porSem.map(x => x.total));
  html += '<div class="card"><h2>Registros por semana <a class="mini-link" href="' + (leitor ? '#leitura-semanas' : '#semanas') + '">Ver listas</a></h2><div class="semanas-bar">' + SEMANAS.map((s, i) => {
    const x = porSem[i], fut = s.ini > h;
    return '<button class="sb' + (s.n === sa ? ' atual' : '') + (fut ? ' futura' : '') + '" type="button" data-ir-semana="' + s.n + '"><span class="r"><b>Semana ' + s.n + (s.n === sa ? ' · atual' : '') + '</b><small>' + faixaSem(s.n) + '</small></span>' +
      '<span class="t" style="width:' + Math.max(x.total ? 6 : 0, 100 * x.total / max) + '%">' + (x.estudo ? '<span class="cor-estudo" style="flex:' + x.estudo + '"></span>' : '') + (x.revisita ? '<span class="cor-revisita" style="flex:' + x.revisita + '"></span>' : '') + '</span><span class="q">' + (fut && !x.total ? '' : x.total) + '</span></button>';
  }).join('') + '</div><div class="legenda"><span><i class="cor-estudo"></i>Estudos</span><span><i class="cor-revisita"></i>Revisitas</span></div></div></div>';
  // Coluna direita
  html += '<div>';
  if(!leitor){
    const at = L.filter(precisaAtencao).sort((a, b) => ultimaData(a).localeCompare(ultimaData(b)));
    html += '<div class="card"><h2>Precisam de atenção' + (at.length ? ' <span class="tag tag-st" style="--c:#e2483b"><i></i>' + at.length + '</span>' : '') + '</h2>' +
      (at.length ? '<p class="sub">A iniciar há 5 dias ou mais, ou não encontrados há 4 dias ou mais.</p><ul class="lista-simples">' + at.slice(0, 6).map(r => '<li>' + avatar(r.companheiro) + '<div style="flex:1;cursor:pointer" data-abrir="' + r.id + '"><b>' + esc(r.nome) + '</b><small>' + ST[r.status].r + ' há ' + diasEntre(ultimaData(r), h) + ' dias · com ' + esc(r.companheiro || 'ninguém') + '</small></div>' +
        (telDoIrmao(r.companheiro) ? '<a class="btn btn-pequeno btn-icone" href="' + linkZap(telDoIrmao(r.companheiro), lembrete(r)) + '" target="_blank" rel="noopener" title="Lembrar ' + esc(primeiroNome(r.companheiro)) + ' pelo WhatsApp" aria-label="Lembrar pelo WhatsApp">' + icone('zap') + '</a>' : '') + '</li>').join('') + '</ul>' + (at.length > 6 ? '<button class="mini-link" type="button" data-ir-filtro=\'{"atencao":1}\'>Ver todos os ' + at.length + '</button>' : '')
        : '<div class="vazio"><img src="garca-recorte.webp" alt=""><b>Tudo em dia</b>Nenhum registro parado há muitos dias.</div>') + '</div>';
  }
  const porIrmao = {};
  L.forEach(r => { const k = r.companheiro || 'Sem irmão definido'; (porIrmao[k] = porIrmao[k] || []).push(r); });
  const ranking = Object.entries(porIrmao).sort((a, b) => b[1].length - a[1].length);
  html += '<div class="card"><h2>Quem está dando continuidade ' + (leitor ? '' : '<a class="mini-link" href="#irmaos">Irmãos</a>') + '</h2><ul class="lista-simples">' + ranking.slice(0, 7).map(([n, l]) => {
    const x = contar(l);
    return '<li>' + avatar(n) + '<div style="flex:1"><b>' + esc(n) + '</b><small>' + x.estudo + ' estudo' + (x.estudo === 1 ? '' : 's') + ' · ' + x.revisita + ' revisita' + (x.revisita === 1 ? '' : 's') + '</small></div><span class="barrinha">' + ORDEM_ST.map(s => x[s] ? '<span style="flex:' + x[s] + ';background:' + ST[s].c + '"></span>' : '').join('') + '</span></li>';
  }).join('') + '</ul></div>';
  if(!leitor) html += cardInstalar();
  html += '</div></div>';
  return html;
}
const telDoIrmao = n => { const c = DB.companheiros.find(c => c.nome === n); return c ? c.tel : ''; };
function cardInstalar(){
  return '<div class="card"><div class="instalar"><span class="ic"><img src="logo.webp" alt=""></span><div class="tx"><b>Instale como aplicativo</b><p>Fica na tela inicial do celular, abre em tela cheia e funciona mesmo com internet fraca.</p></div><button class="btn btn-sol btn-pequeno" type="button" data-acao="instalar">' + icone('instalar') + 'Instalar</button></div></div>';
}

// ---------- Registros ----------
// Ordens da tela de registros. Quem não tem o dado (sem irmão, sem endereço...) vai para o fim.
const maisNovo = (a, b) => b.data.localeCompare(a.data) || (b.criadoEm || 0) - (a.criadoEm || 0);
const maisAntigo = (a, b) => a.data.localeCompare(b.data) || (a.criadoEm || 0) - (b.criadoEm || 0);
const porTexto = (de, sinal) => (a, b) => { const x = de(a), y = de(b); return !x !== !y ? (x ? -1 : 1) : (sinal || 1) * x.localeCompare(y, 'pt-BR', { numeric: true, sensitivity: 'base' }) || maisNovo(a, b); };
const semTitulo = n => String(n || '').replace(/^(dona|d\.|seu|sr\.?|sra\.?)\s+/i, '').trim();
const ORDENS = {
  recentes: ['mais recentes primeiro', maisNovo],
  antigos: ['mais antigos primeiro', maisAntigo],
  cadastro: ['adicionados por último', (a, b) => (b.criadoEm || 0) - (a.criadoEm || 0)],
  parados: ['há mais tempo sem visita', (a, b) => ultimaData(a).localeCompare(ultimaData(b)) || maisAntigo(a, b)],
  situacao: ['situação', (a, b) => ORDEM_ST.indexOf(a.status) - ORDEM_ST.indexOf(b.status) || maisNovo(a, b)],
  nome: ['nome, A a Z', porTexto(r => semTitulo(r.nome))],
  nomeZ: ['nome, Z a A', porTexto(r => semTitulo(r.nome), -1)],
  irmao: ['irmão que continua', porTexto(r => r.companheiro || '')],
  convidado: ['convidado que iniciou', porTexto(r => r.convidado || '')],
  endereco: ['endereço', porTexto(r => r.endereco || '')]
};
const listaDaTela = () => filtrar(DB.registros, APP.f).sort(ORDENS[APP.ordem][1]);
const ordemPorData = () => APP.ordem === 'recentes' || APP.ordem === 'antigos';
function filtrar(lista, f){
  const q = semAcento(f.q).trim();
  return lista.filter(r => (f.tipo === 'todos' || r.tipo === f.tipo) && (f.st === 'todos' || r.status === f.st) && (!f.sem || semanaDe(r.data) === f.sem) && (!f.comp || r.companheiro === f.comp) && (!f.virou || r.virouEstudo) && (!f.atencao || precisaAtencao(r)) &&
    (!q || semAcento([r.nome, r.endereco, r.referencia, r.telefone, r.obs, r.publicacao, r.companheiro, r.convidado].join(' ')).includes(q) || digitos(r.telefone).includes(q.replace(/\D/g, '') || '§')));
}
function cartao(r){
  const L = APP.leitor ? DB.leitura : { tel: true, end: true, obs: true };
  const end = L.end ? r.endereco : (r.endereco || '').split(',')[0];
  return '<button class="reg' + (APP.novos.has(r.id) ? ' novo-imp' : '') + '" type="button" data-abrir="' + r.id + '" style="--c:' + ST[r.status].c + '">' +
    '<span class="topo-reg"><h3>' + esc(r.nome) + '</h3><span class="tags">' + tagTipo(r) + '</span></span>' +
    '<span class="tags">' + tagSt(r.status) + (r.virouEstudo ? '<span class="tag tag-virou">' + icone('estrela', 'width:12px;height:12px') + 'Era revisita</span>' : '') + '</span>' +
    (r.endereco ? '<span class="linha">' + icone('pin') + '<span><b>' + esc(end) + '</b>' + (r.referencia && L.end ? ' · ' + esc(r.referencia) : '') + '</span></span>' : '') +
    (r.telefone && L.tel ? '<span class="linha">' + icone('tel') + '<span>' + esc(formatarTel(r.telefone)) + '</span></span>' : '') +
    (r.publicacao ? '<span class="linha">' + icone('livro') + '<span>' + esc(r.publicacao) + '</span></span>' : '') +
    (r.convidado && !APP.leitor ? '<span class="linha">' + icone('irmaos') + '<span>Iniciado por ' + esc(r.convidado) + '</span></span>' : '') +
    '<span class="rodape-reg"><span class="quem">' + avatar(r.companheiro) + esc(r.companheiro || 'Sem irmão') + '</span><span style="color:var(--muted)">' + diaSem(r.data) + ' ' + diaMes(r.data) + '</span></span></button>';
}
function telaRegistros(){
  const f = APP.f, L = DB.registros, lista = listaDaTela();
  const base = filtrar(L, Object.assign({}, f, { st: 'todos' })), cs = contar(base), ct = contar(filtrar(L, Object.assign({}, f, { tipo: 'todos' })));
  const irmaos = [...new Set(L.map(r => r.companheiro).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  let h = '<div class="cab-pagina"><div><p class="eyebrow">Todos os estudos e revisitas</p><h1>Registros</h1></div><div class="acoes so-computador"><a class="btn" href="#importar">' + icone('importar') + 'Importar do WhatsApp</a><button class="btn btn-primario" type="button" data-acao="novo">' + icone('mais') + 'Novo registro</button></div></div>' +
    '<div class="ferramentas"><div class="busca">' + icone('busca') + '<input type="search" id="f-q" placeholder="Buscar nome, rua, telefone, observação..." value="' + esc(f.q) + '" aria-label="Buscar"></div>' +
    '<select id="f-sem" aria-label="Semana"><option value="0">Todas as semanas</option>' + SEMANAS.map(s => '<option value="' + s.n + '"' + (f.sem === s.n ? ' selected' : '') + '>Semana ' + s.n + ' · ' + faixaSem(s.n) + '</option>').join('') + '</select>' +
    '<select id="f-comp" aria-label="Irmão"><option value="">Todos os irmãos</option>' + irmaos.map(n => '<option' + (f.comp === n ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>' +
    '<select id="f-ordem" aria-label="Ordenar por" title="Ordenar por">' + Object.keys(ORDENS).map(k => '<option value="' + k + '"' + (APP.ordem === k ? ' selected' : '') + '>' + 'Ordem · ' + ORDENS[k][0] + '</option>').join('') + '</select></div>' +
    '<div class="filtros"><div class="chips">' + [['todos', 'Estudos e revisitas', ct.total], ['estudo', 'Estudos', ct.estudo], ['revisita', 'Revisitas', ct.revisita]].map(x => '<button class="chip' + (f.tipo === x[0] ? ' on' : '') + '" type="button" data-f-tipo="' + x[0] + '">' + x[1] + ' <span class="q">' + x[2] + '</span></button>').join('') + '</div>' +
    '<div class="chips"><button class="chip' + (f.st === 'todos' ? ' on' : '') + '" type="button" data-f-st="todos">Todas as situações <span class="q">' + cs.total + '</span></button>' + ORDEM_ST.map(s => '<button class="chip st' + (f.st === s ? ' on' : '') + '" type="button" data-f-st="' + s + '" style="--c:' + ST[s].c + '" title="' + ST[s].d + '"><i></i>' + ST[s].r + ' <span class="q">' + cs[s] + '</span></button>').join('') + '</div></div>' +
    '<div class="contagem"><span>' + lista.length + ' de ' + L.length + ' registros' + (f.virou ? ' · só revisitas que viraram estudo' : '') + (f.atencao ? ' · só os que precisam de atenção' : '') + ((f.q || f.tipo !== 'todos' || f.st !== 'todos' || f.sem || f.comp || f.virou || f.atencao) ? ' · <button class="mini-link" type="button" data-acao="limpar-filtros">Limpar filtros</button>' : '') + '</span>' +
    '<span class="acoes"><button class="btn btn-pequeno btn-icone' + (APP.vista === 'cartoes' ? ' btn-primario' : '') + '" type="button" data-vista="cartoes" title="Cartões" aria-label="Ver em cartões">' + icone('grade') + '</button><button class="btn btn-pequeno btn-icone' + (APP.vista === 'tabela' ? ' btn-primario' : '') + '" type="button" data-vista="tabela" title="Tabela" aria-label="Ver em tabela">' + icone('tabela') + '</button>' +
    '<button class="btn btn-pequeno" type="button" data-acao="copiar-lista">' + icone('copiar') + 'Copiar lista</button><button class="btn btn-pequeno" type="button" data-acao="pdf-lista">' + icone('pdf') + 'PDF</button></span></div>';
  if(!lista.length) return h + '<div class="card vazio"><img src="garca-recorte.webp" alt=""><b>Nada por aqui</b>Nenhum registro com esses filtros.</div>';
  if(APP.vista === 'tabela'){
    h += '<div class="card" style="padding:6px 10px"><div class="scroll"><table class="stack"><thead><tr><th>Data</th><th>Nome</th><th>Tipo</th><th>Situação</th><th>Endereço</th><th>Telefone</th><th>Irmão</th></tr></thead><tbody>' +
      lista.map(r => '<tr data-abrir="' + r.id + '"><td>' + diaMes(r.data) + '</td><td><b>' + esc(r.nome) + '</b></td><td>' + tagTipo(r) + '</td><td>' + tagSt(r.status) + '</td><td>' + esc(r.endereco) + (r.referencia ? '<br><small style="color:var(--muted)">' + esc(r.referencia) + '</small>' : '') + '</td><td>' + esc(formatarTel(r.telefone)) + '</td><td>' + esc(r.companheiro) + (r.convidado ? '<br><small style="color:var(--muted)">Iniciado por ' + esc(r.convidado) + '</small>' : '') + '</td></tr>').join('') + '</tbody></table></div></div>';
  } else h += '<div class="regs">' + lista.map(cartao).join('') + '</div>';
  return h;
}

// ---------- Ficha de um registro ----------
function abrirFicha(id){
  const r = porId(id); if(!r) return;
  const leitor = APP.leitor, L = leitor ? DB.leitura : { tel: true, end: true, obs: true };
  const oc = t => '<span class="oculto-txt">' + t + '</span>';
  const it = (rot, v) => '<div class="it"><span>' + rot + '</span><div>' + (v || '<span class="oculto-txt">—</span>') + '</div></div>';
  let h = '<div class="acoes" style="margin:6px 0 4px">' + tagTipo(r) + tagSt(r.status) + (r.virouEstudo ? '<span class="tag tag-virou">Começou como revisita</span>' : '') + (r.origem === 'whatsapp' ? '<span class="tag tag-zap">Veio do WhatsApp</span>' : '') + '</div>';
  if(!leitor){
    h += '<p class="hint" style="margin:12px 0 6px;font-weight:600">Mudar a situação</p><div class="chips" id="ficha-st">' + ORDEM_ST.map(s => '<button class="chip st' + (r.status === s ? ' on' : '') + '" type="button" data-mudar-st="' + s + '" data-id="' + r.id + '" style="--c:' + ST[s].c + '" title="' + ST[s].d + '"><i></i>' + ST[s].r + '</button>').join('') + '</div>';
  }
  h += '<div class="ficha">' +
    it('Data', diaSem(r.data, true) + ', ' + formatBR(r.data) + (semanaDe(r.data) ? ' · Semana ' + semanaDe(r.data) : ' · fora da campanha')) +
    it('Endereço', r.endereco ? (L.end ? esc(r.endereco) + (r.referencia ? '<br><small style="color:var(--muted)">Referência: ' + esc(r.referencia) + '</small>' : '') + '<br><a href="' + linkMapa(r.endereco) + '" target="_blank" rel="noopener">Abrir no mapa</a>' : esc(r.endereco.split(',')[0]) + ' ' + oc('(número oculto no link de leitura)')) : '') +
    it('Telefone', r.telefone ? (L.tel ? esc(formatarTel(r.telefone)) + ' · <a href="' + linkZap(r.telefone) + '" target="_blank" rel="noopener">WhatsApp</a>' : oc('Oculto no link de leitura')) : '') +
    it('Publicação', esc(r.publicacao)) +
    it('Observações', r.obs ? (L.obs ? esc(r.obs).replace(/\n/g, '<br>') : oc('Ocultas no link de leitura')) : '') +
    (leitor ? '' : it('Convidado que iniciou', esc(r.convidado))) +
    it('Irmão que continua', r.companheiro ? avatar(r.companheiro, 'avatar-mini') + esc(r.companheiro) + (pubDoNome(r.companheiro) ? '<div class="privs" style="margin-top:6px">' + tagsPriv(pubDoNome(r.companheiro), true) + '</div>' : '') : '') + '</div>';
  // Linha do tempo
  const ev = [{ data: r.data, nota: (r.tipo === 'estudo' && !r.virouEstudo && !(r.voltas || []).length ? 'Estudo iniciado' : 'Primeira conversa') + (r.origem === 'whatsapp' ? ' (registro importado do WhatsApp)' : ''), c: '#011F52' }].concat((r.voltas || []).map(v => ({ data: v.data, nota: v.nota, c: '#00a3ab' })));
  h += '<h4 style="margin:16px 0 4px">Histórico</h4><ul class="linha-tempo">' + ev.map(e => '<li style="--c:' + e.c + '"><b>' + diaSem(e.data) + ' ' + formatBR(e.data) + '</b><small>' + (leitor && !L.obs ? 'Volta registrada' : esc(e.nota || 'Volta registrada')) + '</small></li>').join('') + '</ul>';
  if(!leitor){
    h += '<div class="caixa"><b>Registrar uma volta</b><div class="grade" style="margin-top:8px"><div><label for="v-data">Data</label><input type="date" id="v-data" value="' + hoje() + '"></div><div><label for="v-st">Situação depois da volta</label><select id="v-st">' + ORDEM_ST.map(s => '<option value="' + s + '"' + (s === (r.status === 'novo' ? 'andamento' : r.status) ? ' selected' : '') + '>' + ST[s].r + '</option>').join('') + '</select></div><div class="inteiro"><label for="v-nota">Como foi</label><input type="text" id="v-nota" placeholder="Ex.: Lição 2, combinou quinta às 15h"></div></div><button class="btn btn-primario btn-pequeno" type="button" data-acao="registrar-volta" data-id="' + r.id + '">' + icone('check') + 'Registrar volta</button></div>';
    h += '<div class="acoes-ficha" style="margin-top:16px">' +
      (r.tipo === 'revisita' ? '<button class="btn btn-sol btn-pequeno" type="button" data-acao="virou-estudo" data-id="' + r.id + '">' + icone('estrela') + 'Virou estudo</button>' : '') +
      (telDoIrmao(r.companheiro) ? '<a class="btn btn-zap btn-pequeno" href="' + linkZap(telDoIrmao(r.companheiro), textoParaIrmao([r], r.companheiro)) + '" target="_blank" rel="noopener">' + icone('zap') + 'Enviar a ' + esc(primeiroNome(r.companheiro)) + '</a>' : '') +
      '<button class="btn btn-pequeno" type="button" data-acao="editar" data-id="' + r.id + '">' + icone('editar') + 'Editar</button>' +
      (ehResp() ? '<button class="btn btn-pequeno btn-fantasma" style="color:var(--error)" type="button" data-acao="apagar" data-id="' + r.id + '">' + icone('lixo') + 'Apagar</button>' : '') + '</div>';
  }
  abrirModal({ eyebrow: (r.tipo === 'estudo' ? 'Estudo bíblico' : 'Revisita') + ' · Congregação ' + CAMP.cong, titulo: esc(r.nome), html: h });
}

// ---------- Formulário (novo/editar) ----------
// Sugere os convidados já escritos em outros registros.
const dlConvidados = () => '<datalist id="dl-convidados">' + [...new Set(DB.registros.map(r => r.convidado).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>';
function abrirForm(id, pre){
  const r = id ? porId(id) : Object.assign({ data: hoje(), tipo: 'revisita', status: 'novo', nome: '', endereco: '', referencia: '', telefone: '', publicacao: '', obs: '', companheiro: '', convidado: '' }, pre || {});
  const chipsIrmaos = DB.companheiros.map(c => '<button class="chip" type="button" data-por-irmao="' + esc(c.nome) + '">' + esc(c.nome) + '</button>').join('');
  const h = '<form id="f-reg" data-id="' + (id || '') + '"><div class="segmento" role="radiogroup" aria-label="Tipo"><button type="button" class="' + (r.tipo === 'revisita' ? 'on' : '') + '" data-tipo="revisita" role="radio" aria-checked="' + (r.tipo === 'revisita') + '">' + icone('volta') + 'Revisita</button><button type="button" class="' + (r.tipo === 'estudo' ? 'on' : '') + '" data-tipo="estudo" role="radio" aria-checked="' + (r.tipo === 'estudo') + '">' + icone('livro') + 'Estudo bíblico</button></div>' +
    '<div class="grade"><div><label for="r-nome">Nome da pessoa</label><input type="text" id="r-nome" value="' + esc(r.nome) + '" placeholder="Ex.: Dona Maria" required></div><div><label for="r-data">Data</label><input type="date" id="r-data" value="' + r.data + '" min="2026-11-01" max="2027-03-31"></div>' +
    '<div class="inteiro"><label for="r-end">Endereço</label><input type="text" id="r-end" value="' + esc(r.endereco) + '" placeholder="Rua, número, bloco, apartamento"></div>' +
    '<div><label for="r-ref">Ponto de referência <small style="color:var(--muted);font-weight:500">(se tiver)</small></label><input type="text" id="r-ref" value="' + esc(r.referencia) + '" placeholder="Ex.: em frente à padaria"></div><div><label for="r-tel">Telefone <small style="color:var(--muted);font-weight:500">(se tiver)</small></label><input type="tel" id="r-tel" value="' + esc(r.telefone ? formatarTel(r.telefone) : '') + '" placeholder="(81) 9 0000-0000" inputmode="tel"></div>' +
    '<div class="inteiro"><label for="r-pub">Publicação usada</label><input type="text" id="r-pub" value="' + esc(r.publicacao) + '" list="dl-publicacoes" placeholder="Escolha ou escreva"></div>' +
    '<div class="inteiro"><label for="r-obs">Observações</label><textarea id="r-obs" placeholder="Melhor dia e horário, assunto conversado, família...">' + esc(r.obs) + '</textarea></div>' +
    '<div class="inteiro"><label for="r-conv">Convidado da campanha que iniciou <small style="color:var(--muted);font-weight:500">(se souber)</small></label><input type="text" id="r-conv" value="' + esc(r.convidado) + '" list="dl-convidados" autocomplete="off" placeholder="Nome de quem fez a primeira conversa"></div>' + dlConvidados() +
    '<div class="inteiro"><label for="r-comp">Irmão ou irmã que vai dar continuidade</label><input type="text" id="r-comp" value="' + esc(r.companheiro) + '" list="dl-companheiros" placeholder="Nome do companheiro de campo" style="margin-bottom:8px"><div class="chips" style="margin:0 0 14px;max-height:94px;overflow:auto">' + chipsIrmaos + '</div></div></div>' +
    '<label>Situação</label><div class="chips" id="r-st" style="margin:0 0 6px">' + ORDEM_ST.map(s => '<button class="chip st' + (r.status === s ? ' on' : '') + '" type="button" data-st="' + s + '" style="--c:' + ST[s].c + '" title="' + ST[s].d + '"><i></i>' + ST[s].r + '</button>').join('') + '</div><p class="hint" id="r-st-d">' + ST[r.status].d + '</p>' +
    '<p class="erro" id="r-erro"></p><div class="rodape-modal"><button class="btn" type="button" data-acao="fechar">Cancelar</button><button class="btn btn-primario" type="submit">' + icone('check') + (id ? 'Salvar alterações' : 'Salvar registro') + '</button></div></form>';
  abrirModal({ eyebrow: id ? 'Editar registro' : 'Novo registro · Congregação ' + CAMP.cong, titulo: id ? esc(r.nome) : 'Novo estudo ou revisita', html: h, depois: el => {
    const f = el.querySelector('#f-reg'); f.dataset.tipo = r.tipo; f.dataset.st = r.status;
    if(!id) setTimeout(() => el.querySelector('#r-nome').focus(), 350);
  } });
}
function salvarForm(f){
  const v = id => document.getElementById(id).value.trim();
  const dados = { nome: v('r-nome'), data: v('r-data'), endereco: v('r-end'), referencia: v('r-ref'), telefone: digitos(v('r-tel')), publicacao: v('r-pub'), obs: v('r-obs'), convidado: v('r-conv'), companheiro: (garantirIrmao(v('r-comp')), casarIrmao(v('r-comp'))), tipo: f.dataset.tipo, status: f.dataset.st };
  const erro = document.getElementById('r-erro');
  if(!dados.nome){ erro.textContent = 'Escreva o nome da pessoa (pode ser só o primeiro nome ou "Sr. da casa azul").'; document.getElementById('r-nome').classList.add('invalido'); document.getElementById('r-nome').focus(); return; }
  if(!dados.data){ erro.textContent = 'Escolha a data.'; return; }
  const id = f.dataset.id;
  if(id){ const r = porId(id); if(r.tipo === 'revisita' && dados.tipo === 'estudo') r.virouEstudo = true; Object.assign(r, dados); aviso('Alterações salvas.'); }
  else { const r = Object.assign({ id: novoId(), voltas: [], virouEstudo: false, origem: 'manual', criadoEm: Date.now() }, dados); DB.registros.push(r); APP.novos = new Set([r.id]); aviso('Registro salvo na Semana ' + (semanaDe(r.data) || '—') + '.'); }
  salvar(); fecharModal(); redesenhar();
}

// ---------- Por semana ----------
function telaSemanas(){
  const s = APP.sem, sem = SEMANAS[s - 1], h = hoje(), leitor = APP.leitor, sa = semanaAtual();
  const lista = DB.registros.filter(r => semanaDe(r.data) === s), c = contar(lista);
  let html = '<div class="cab-pagina"><div><p class="eyebrow">Campanha de 07/12 a 31/01 · ' + SEMANAS.length + ' semanas</p><h1>Semana ' + s + ' <span style="color:var(--muted);font-weight:600;font-size:.6em">' + faixaSem(s) + '</span></h1></div>' +
    (leitor ? '' : '<div class="acoes"><button class="btn" type="button" data-acao="copiar-semana">' + icone('copiar') + 'Copiar lista</button><button class="btn" type="button" data-acao="pdf-semana">' + icone('pdf') + 'PDF</button><a class="btn btn-zap" href="' + linkZap('', textoSemana(s)) + '" target="_blank" rel="noopener">' + icone('zap') + 'Enviar</a></div>') + '</div>' +
    '<div class="abas-sem" role="tablist" aria-label="Semanas da campanha">' + SEMANAS.map(x => { const n = DB.registros.filter(r => semanaDe(r.data) === x.n).length; return '<button class="aba' + (x.n === s ? ' on' : '') + (x.n === sa ? ' atual' : '') + (x.ini > h ? ' futura' : '') + '" type="button" role="tab" aria-selected="' + (x.n === s) + '" data-semana="' + x.n + '"><b>Semana ' + x.n + '</b><small>' + faixaSem(x.n) + '</small><span class="q">' + (x.ini > h && !n ? 'em breve' : n + ' registro' + (n === 1 ? '' : 's')) + '</span></button>'; }).join('') + '</div>' +
    '<div class="resumo-sem"><div class="mini"><b>' + c.total + '</b><span>Registros</span></div><div class="mini"><b>' + c.estudo + '</b><span>Estudos</span></div><div class="mini"><b>' + c.revisita + '</b><span>Revisitas</span></div><div class="mini"><b>' + c.andamento + '</b><span>Em andamento</span></div></div>';
  if(c.total) html += '<div class="card" style="padding:12px 16px">' + pilha(c) + '<div class="legenda" style="margin-top:2px">' + ORDEM_ST.filter(x => c[x]).map(x => '<span><i style="background:' + ST[x].c + '"></i>' + ST[x].r + ' ' + c[x] + '</span>').join('') + '</div></div>';
  html += '<div class="card">';
  for(let i = 0; i < 7; i++){
    const d = somarDias(sem.ini, i), doDia = lista.filter(r => r.data === d).sort((a, b) => (a.criadoEm || 0) - (b.criadoEm || 0)), fut = d > h;
    html += '<div class="dia' + (doDia.length ? '' : ' vazio-dia') + '"><div class="d"><b>' + d.slice(8) + '</b><small>' + diaSem(d, true) + ', ' + MESES[+d.slice(5, 7) - 1] + '</small><span class="q">' + (doDia.length ? doDia.length + ' registro' + (doDia.length === 1 ? '' : 's') : '') + '</span></div>' +
      '<div class="regs-dia">' + (doDia.length ? doDia.map(cartao).join('') : (fut ? 'Ainda não chegou.' : 'Nenhum registro neste dia.')) + '</div></div>';
  }
  return html + '</div>';
}
// ---------- PDF ----------
// jsPDF é carregado só quando alguém pede um PDF, para o site abrir rápido.
// As fontes são as mesmas do site (Outfit nos títulos, Geist no texto), guardadas em fontes/.
let jsPDFpronto = null, FONTES_PDF = null;
function carregarJsPDF(){
  if(jsPDFpronto) return jsPDFpronto;
  const js = src => new Promise((ok, erro) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = erro; document.head.appendChild(e); });
  const b64 = buf => { const b = new Uint8Array(buf); let t = ''; for(let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); };
  const fonte = n => fetch('fontes/' + n + '.ttf').then(r => { if(!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(b64);
  jsPDFpronto = Promise.all([
    js('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').then(() => js('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js')),
    Promise.all(['Geist-Regular', 'Geist-SemiBold', 'Geist-Bold', 'Outfit-SemiBold', 'Outfit-Bold'].map(fonte)).then(l => { FONTES_PDF = l; })
  ]).catch(e => { jsPDFpronto = null; throw e; });
  return jsPDFpronto;
}
// Geist: normal e bold; GeistSemi; Outfit: normal (600) e bold (700).
function fontesNoPDF(d){
  const reg = (i, arq, fam, est) => { d.addFileToVFS(arq + '.ttf', FONTES_PDF[i]); d.addFont(arq + '.ttf', fam, est); };
  reg(0, 'Geist-Regular', 'Geist', 'normal'); reg(2, 'Geist-Bold', 'Geist', 'bold'); reg(1, 'Geist-SemiBold', 'GeistSemi', 'normal');
  reg(3, 'Outfit-SemiBold', 'Outfit', 'normal'); reg(4, 'Outfit-Bold', 'Outfit', 'bold');
}
const RGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const COR = { marco: RGB('#011F52'), sol: RGB('#FEA71C'), capi: RGB('#006CD3'), link: RGB('#1d5fb4'), ink: RGB('#14213d'), muted: RGB('#5d6779'), line: RGB('#dde2ea'), bg: RGB('#f3f6fb'), azul: RGB('#e6f0fb'), branco: [255, 255, 255], claro: RGB('#d0def5') };
const ultimaVolta = r => r.voltas && r.voltas.length ? r.voltas[r.voltas.length - 1] : null;
// Etiqueta de tipo igual à do site: estudo azul-marco, revisita azul-claro.
function pilulaTipo(d, r, x, y, tam){
  const est = r.tipo === 'estudo', txt = est ? 'Estudo' : 'Revisita';
  d.setFont('Geist', 'bold'); d.setFontSize(tam);
  const w = d.getTextWidth(txt) + tam * .55, h = tam * .52;
  d.setFillColor(...(est ? COR.marco : COR.azul)); d.roundedRect(x, y, w, h, h / 2, h / 2, 'F');
  if(!est){ d.setDrawColor(...RGB('#99c2ed')); d.setLineWidth(.25); d.roundedRect(x, y, w, h, h / 2, h / 2, 'S'); }
  d.setTextColor(...(est ? COR.branco : COR.link)); d.text(txt, x + w / 2, y + h * .7, { align: 'center' });
  return w;
}
function situacaoPDF(d, st, x, y, tam){
  d.setFillColor(...RGB(ST[st].c)); d.circle(x + tam * .1, y - tam * .12, tam * .1, 'F');
  d.setFont('GeistSemi', 'normal'); d.setFontSize(tam); d.setTextColor(...RGB(ST[st].c)); d.text(ST[st].r, x + tam * .3, y);
}
function rodapePDF(d, M, W, H){
  const n = d.internal.getNumberOfPages();
  d.setFont('Geist', 'normal'); d.setFontSize(7.5); d.setTextColor(...COR.muted);
  d.text('Estudos e Revisitas · Congregação ' + CAMP.cong, M, H - 5);
  d.text(String(n), W - M, H - 5, { align: 'right' });
}

// ----- Computador: A4 deitado, em tabela -----
function pdfComputador(d, lista, titulo, sub, corrida){
  const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), M = 12;
  d.setFillColor(...COR.marco); d.rect(0, 0, W, 31, 'F'); d.setFillColor(...COR.sol); d.rect(0, 31, W, 1.4, 'F');
  d.setFont('Outfit', 'bold'); d.setFontSize(21); d.setTextColor(...COR.branco); d.text(titulo, M, 15);
  d.setFont('Geist', 'normal'); d.setFontSize(10); d.setTextColor(...COR.claro); d.text(sub, M, 23);
  d.text('Gerado em ' + formatBR(hoje()), W - M, 23, { align: 'right' });
  // números como os do site
  const c = contar(lista), nums = [[c.estudo, c.estudo === 1 ? 'Estudo' : 'Estudos', true], [c.revisita, c.revisita === 1 ? 'Revisita' : 'Revisitas']].concat(ORDEM_ST.filter(k => c[k]).map(k => [c[k], ST[k].r, false, ST[k].c]));
  const tw = (W - 2 * M - (nums.length - 1) * 3) / nums.length;
  nums.forEach((n, i) => {
    const x = M + i * (tw + 3), y = 38;
    d.setFillColor(...(n[2] ? COR.sol : COR.branco)); d.setDrawColor(...(n[2] ? COR.sol : COR.line)); d.setLineWidth(.3); d.roundedRect(x, y, tw, 17, 3, 3, 'FD');
    d.setFont('Outfit', 'bold'); d.setFontSize(17); d.setTextColor(...(n[3] ? RGB(n[3]) : COR.marco)); d.text(String(n[0]), x + 4, y + 8.6);
    d.setFont('GeistSemi', 'normal'); d.setFontSize(8); d.setTextColor(...(n[2] ? COR.marco : COR.muted)); d.text(n[1], x + 4, y + 13.6);
  });
  if(!lista.length){ d.setFont('Geist', 'normal'); d.setFontSize(11); d.setTextColor(...COR.muted); d.text('Nenhum registro nesta lista.', M, 66); rodapePDF(d, M, W, H); return; }
  const corpo = []; let sem = -1;
  lista.forEach(r => {
    const sm = semanaDe(r.data);
    if(!corrida && sm !== sem){ sem = sm; corpo.push([{ content: sm ? 'Semana ' + sm + '  ·  ' + faixaSem(sm) : 'Fora da campanha', colSpan: 8, styles: { fillColor: COR.azul, textColor: COR.marco, font: 'Outfit', fontStyle: 'bold', fontSize: 9.5 } }]); }
    const u = ultimaVolta(r);
    corpo.push([diaSem(r.data) + ' ' + diaMes(r.data), r.nome, { content: '', r }, { content: ST[r.status].r, st: r.status },
      (r.endereco || '—') + (r.referencia ? '\n' + r.referencia : ''), r.telefone ? formatarTel(r.telefone) : '—', r.companheiro || '—',
      [r.convidado ? 'Iniciado por: ' + r.convidado : '', r.publicacao ? 'Publicação: ' + r.publicacao : '', r.obs, u ? 'Última visita ' + diaMes(u.data) + (u.nota ? ': ' + u.nota : '') : ''].filter(Boolean).join('\n') || '—']);
  });
  d.autoTable({
    startY: 61, margin: { left: M, right: M, bottom: 13, top: 14 }, head: [['Data', 'Nome', 'Tipo', 'Situação', 'Endereço e referência', 'Telefone', 'Irmão que continua', 'Observações']], body: corpo, theme: 'plain',
    styles: { font: 'Geist', fontStyle: 'normal', fontSize: 8.6, cellPadding: { top: 2.6, bottom: 2.6, left: 2.4, right: 2.4 }, textColor: COR.ink, lineColor: COR.line, lineWidth: { bottom: .25 }, valign: 'top', overflow: 'linebreak' },
    headStyles: { fillColor: COR.marco, textColor: 255, font: 'GeistSemi', fontStyle: 'normal', fontSize: 8.4, lineWidth: 0 },
    columnStyles: { 0: { cellWidth: 22, textColor: COR.muted }, 1: { cellWidth: 35, font: 'Outfit', fontStyle: 'bold', fontSize: 9.6, textColor: COR.marco }, 2: { cellWidth: 21 }, 3: { cellWidth: 31 }, 4: { cellWidth: 48 }, 5: { cellWidth: 29 }, 6: { cellWidth: 29 }, 7: { cellWidth: 'auto' } },
    didParseCell: h => { if(h.section === 'body' && h.column.index === 3 && h.cell.raw && h.cell.raw.st) h.cell.styles.textColor = [255, 255, 255]; },
    didDrawCell: h => {
      if(h.section !== 'body' || !h.cell.raw) return;
      if(h.column.index === 2 && h.cell.raw.r) pilulaTipo(d, h.cell.raw.r, h.cell.x + 2.4, h.cell.y + 2.1, 7.6);
      if(h.column.index === 3 && h.cell.raw.st){ d.setFillColor(255, 255, 255); d.rect(h.cell.x + .3, h.cell.y + .5, h.cell.width - .6, 6, 'F'); situacaoPDF(d, h.cell.raw.st, h.cell.x + 2.4, h.cell.y + 5.4, 8.4); }
    },
    didDrawPage: () => rodapePDF(d, M, W, H)
  });
}

// ----- Celular: página estreita, em cartões como na tela do site -----
function pdfCelular(d, lista, titulo, sub, corrida){
  const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), M = 6, CW = W - 2 * M;
  const fundo = () => { d.setFillColor(...COR.bg); d.rect(0, 0, W, H, 'F'); };
  const novaPagina = () => { rodapePDF(d, M, W, H); d.addPage([W, H], 'portrait'); fundo(); return 10; };
  fundo();
  // topo
  d.setFont('Outfit', 'bold'); d.setFontSize(16);
  const tl = d.splitTextToSize(titulo, CW - 8);
  d.setFont('Geist', 'normal'); d.setFontSize(8);
  const sl = d.splitTextToSize(sub, CW - 8);
  const hTopo = 10 + tl.length * 6.2 + sl.length * 3.8 + 6;
  d.setFillColor(...COR.marco); d.roundedRect(M, M, CW, hTopo, 4, 4, 'F');
  d.setFont('Outfit', 'bold'); d.setFontSize(16); d.setTextColor(...COR.branco); d.text(tl, M + 4, M + 9);
  d.setFont('Geist', 'normal'); d.setFontSize(8); d.setTextColor(...COR.claro); d.text(sl, M + 4, M + 9 + tl.length * 6.2);
  d.text('Gerado em ' + formatBR(hoje()), M + 4, M + 9 + tl.length * 6.2 + sl.length * 3.8);
  let y = M + hTopo + 4;
  // Estudos e Revisitas como no site; situações num cartão só
  const c = contar(lista), tw = (CW - 3) / 2;
  [[c.estudo, c.estudo === 1 ? 'Estudo' : 'Estudos', true], [c.revisita, c.revisita === 1 ? 'Revisita' : 'Revisitas']].forEach((n, i) => {
    const x = M + i * (tw + 3);
    d.setFillColor(...(n[2] ? COR.sol : COR.branco)); d.setDrawColor(...(n[2] ? COR.sol : COR.line)); d.setLineWidth(.3); d.roundedRect(x, y, tw, 14, 3, 3, 'FD');
    d.setFont('Outfit', 'bold'); d.setFontSize(15); d.setTextColor(...COR.marco); d.text(String(n[0]), x + 3.5, y + 7);
    d.setFont('GeistSemi', 'normal'); d.setFontSize(7.5); d.setTextColor(...(n[2] ? COR.marco : COR.muted)); d.text(n[1], x + 3.5, y + 11.4);
  });
  y += 17;
  const sts = ORDEM_ST.filter(k => c[k]);
  if(sts.length){
    const hs = 5 + Math.ceil(sts.length / 2) * 5.4;
    d.setFillColor(...COR.branco); d.setDrawColor(...COR.line); d.roundedRect(M, y, CW, hs, 3, 3, 'FD');
    sts.forEach((k, i) => {
      const x = M + 4 + (i % 2) * (CW / 2), yy = y + 6.4 + Math.floor(i / 2) * 5.4;
      situacaoPDF(d, k, x, yy, 7.6);
      d.setFont('Outfit', 'bold'); d.setFontSize(9); d.setTextColor(...COR.marco); d.text(String(c[k]), x + CW / 2 - 9, yy, { align: 'right' });
    });
    y += hs + 3;
  }
  if(!lista.length){ d.setFont('Geist', 'normal'); d.setFontSize(10); d.setTextColor(...COR.muted); d.text('Nenhum registro nesta lista.', M, y + 6); rodapePDF(d, M, W, H); return; }
  let sem = -1;
  lista.forEach(r => {
    const sm = semanaDe(r.data);
    if(!corrida && sm !== sem){
      sem = sm;
      if(y + 30 > H - 10) y = novaPagina();
      y += 4; d.setFont('Outfit', 'bold'); d.setFontSize(11); d.setTextColor(...COR.marco); d.text(sm ? 'Semana ' + sm : 'Fora da campanha', M, y);
      const wS = d.getTextWidth(sm ? 'Semana ' + sm : 'Fora da campanha');
      if(sm){ d.setFont('Geist', 'normal'); d.setFontSize(8); d.setTextColor(...COR.muted); d.text(faixaSem(sm), M + wS + 2.5, y); }
      y += 4;
    }
    // linhas do cartão
    const u = ultimaVolta(r), LB = 19.5, lw = CW - 8 - LB;
    const linhas = [['Data', diaSem(r.data, true) + ', ' + formatBR(r.data)], ['Endereço', r.endereco || '—'], r.referencia ? ['Referência', r.referencia] : null, r.telefone ? ['Telefone', formatarTel(r.telefone)] : null,
      ['Irmão', r.companheiro || '—'], r.convidado ? ['Iniciado por', r.convidado] : null, r.publicacao ? ['Publicação', r.publicacao] : null, r.obs ? ['Observações', r.obs] : null, u ? ['Última visita', diaMes(u.data) + (u.nota ? ': ' + u.nota : '')] : null].filter(Boolean);
    d.setFont('Geist', 'normal'); d.setFontSize(8);
    const quebradas = linhas.map(l => [l[0], d.splitTextToSize(l[1], lw)]);
    d.setFont('Outfit', 'bold'); d.setFontSize(12);
    const nomeL = d.splitTextToSize(r.nome, CW - 8 - 22);
    const h = 6.5 + (nomeL.length - 1) * 5 + 10 + quebradas.reduce((s, l) => s + l[1].length * 3.6 + 1.4, 0) - 1;
    if(y + h > H - 10) y = novaPagina();
    d.setFillColor(...COR.branco); d.setDrawColor(...COR.line); d.setLineWidth(.3); d.roundedRect(M, y, CW, h, 3.5, 3.5, 'FD');
    d.setFillColor(...RGB(ST[r.status].c)); d.roundedRect(M, y, 1.6, h, .8, .8, 'F');
    d.setFont('Outfit', 'bold'); d.setFontSize(12); d.setTextColor(...COR.marco); d.text(nomeL, M + 4.5, y + 6.5);
    const wp = (() => { d.setFont('Geist', 'bold'); d.setFontSize(7.2); return d.getTextWidth(r.tipo === 'estudo' ? 'Estudo' : 'Revisita') + 7.2 * .55; })();
    pilulaTipo(d, r, M + CW - 4 - wp, y + 3, 7.2);
    let yy = y + 6.5 + (nomeL.length - 1) * 5 + 5;
    situacaoPDF(d, r.status, M + 4.5, yy, 8); yy += 5;
    quebradas.forEach(l => {
      d.setFont('GeistSemi', 'normal'); d.setFontSize(7); d.setTextColor(...COR.muted); d.text(l[0], M + 4.5, yy);
      d.setFont('Geist', 'normal'); d.setFontSize(8); d.setTextColor(...COR.ink); d.text(l[1], M + 4.5 + LB, yy);
      yy += l[1].length * 3.6 + 1.4;
    });
    y += h + 3;
  });
  rodapePDF(d, M, W, H);
}

// Monta o PDF e devolve um Blob. formato: 'pc' (A4 deitado) ou 'cel' (tela de celular).
// corrida: lista sem os títulos de semana (quando a ordem não é por data).
async function gerarPDF(lista, titulo, sub, formato, corrida){
  await carregarJsPDF();
  const { jsPDF } = window.jspdf;
  const d = formato === 'cel' ? new jsPDF({ orientation: 'portrait', unit: 'mm', format: [100, 290] }) : new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  fontesNoPDF(d);
  d.setProperties({ title: titulo, subject: sub, creator: 'Estudos e Revisitas · Fundão' });
  (formato === 'cel' ? pdfCelular : pdfComputador)(d, lista, titulo, sub, corrida);
  return d.output('blob');
}
// Salva um arquivo: dentro do Claude usa a permissão de download; no site normal, o download do navegador.
async function salvarArquivo(nome, blob){
  const dl = window.claude && window.claude.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 4000))]).catch(() => null) : null;
  if(dl){
    try{ await dl.save({ filename: nome, data: blob }); return true; }
    catch(e){ if(e && e.code === 'declined') return false; if(e && e.code === 'host_unavailable'){ aviso('Este aplicativo não salva arquivos. Abra no navegador para baixar.'); return false; } }
  }
  try{
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000); return true;
  }catch(e){ aviso('Não deu para baixar o PDF aqui.'); return false; }
}
// Pergunta antes se o PDF é para ver no celular ou no computador.
function baixarPDF(btn, lista, titulo, sub, nome, corrida){
  APP.pdf = { lista, titulo, sub, nome, corrida };
  let ult = 'pc'; try{ ult = localStorage.getItem(LS + 'pdf') || (matchMedia('(max-width: 720px)').matches ? 'cel' : 'pc'); }catch(e){}
  const op = (f, ic, t, dsc) => '<button class="op-pdf' + (ult === f ? ' on' : '') + '" type="button" data-acao="pdf-formato" data-f="' + f + '">' + icone(ic) + '<span><b>' + t + '</b><small>' + dsc + '</small></span></button>';
  abrirModal({ eyebrow: 'Baixar PDF', titulo: 'Onde você vai ver o PDF?', html: '<p class="sub" style="margin-top:0">' + lista.length + ' registro' + (lista.length === 1 ? '' : 's') + ' · ' + esc(sub.split(' · ').slice(-1)[0]) + '</p><div class="ops-pdf">' +
    op('cel', 'celular', 'No celular', 'Página estreita, com um cartão para cada pessoa. Fácil de ler sem dar zoom.') +
    op('pc', 'computador', 'No computador ou impresso', 'Folha A4 deitada, em tabela, com todas as colunas lado a lado.') + '</div>' });
}
async function fazerPDF(btn, formato){
  const J = APP.pdf; if(!J) return;
  try{ localStorage.setItem(LS + 'pdf', formato); }catch(e){}
  document.querySelectorAll('.op-pdf').forEach(b => { b.disabled = true; b.classList.toggle('on', b === btn); });
  const sm = btn.querySelector('small'), txt = sm.textContent; sm.textContent = 'Gerando o PDF…';
  try{
    const blob = await gerarPDF(J.lista, J.titulo, J.sub, formato, J.corrida);
    const ok = await salvarArquivo(J.nome.replace(/\.pdf$/, formato === 'cel' ? '-celular.pdf' : '.pdf'), blob);
    fecharModal();
    if(ok) aviso('PDF pronto (' + J.lista.length + ' registro' + (J.lista.length === 1 ? '' : 's') + ').');
  }catch(e){ sm.textContent = txt; document.querySelectorAll('.op-pdf').forEach(b => b.disabled = false); aviso('Não consegui gerar o PDF. Confira a internet e tente de novo.'); }
}
function descFiltro(f){
  const p = [];
  if(f.tipo !== 'todos') p.push(f.tipo === 'estudo' ? 'só estudos' : 'só revisitas');
  if(f.st !== 'todos') p.push(ST[f.st].r.toLowerCase());
  if(f.sem) p.push('semana ' + f.sem);
  if(f.comp) p.push('com ' + f.comp);
  if(f.q) p.push('busca "' + f.q + '"');
  return p.length ? p.join(' · ') : 'todos os registros';
}

// ---------- Mensagens para o WhatsApp ----------
// WhatsApp entende *negrito*, _itálico_ e ~riscado~ (em uma linha só cada).
const LINHA_ZAP = '━━━━━━━━━━━━━━━';
const itZap = s => String(s || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => '_' + l.replace(/_/g, ' ') + '_').join('\n');
const tipoZap = r => r.tipo === 'estudo' ? '📘 Estudo' : '🏠 Revisita';
const stZap = r => ST[r.status].e + ' _' + ST[r.status].r + '_';
function quandoZap(r){
  const u = ultimaData(r), d = diasEntre(u, hoje());
  return '🗓️ Desde ' + diaMes(r.data) + (r.voltas && r.voltas.length ? ' · última visita ' + (d === 0 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias') : '');
}
// Ficha de uma pessoa (para o irmão que continua)
function fichaZap(r, n, comTel){
  return '*' + (n ? n + '. ' : '') + r.nome + '*  ·  ' + tipoZap(r) + '\n' + stZap(r) + '\n' +
    (r.endereco ? '📍 ' + r.endereco + '\n' + (r.referencia ? '      ↳ ' + itZap(r.referencia) + '\n' : '') : '') +
    (comTel && r.telefone ? '📞 ' + formatarTel(r.telefone) + '\n' : '') +
    (r.convidado ? '🙋 Iniciado por ' + r.convidado + '\n' : '') +
    (r.publicacao ? '📖 ' + r.publicacao + '\n' : '') +
    (r.obs ? '📝 ' + itZap(r.obs) + '\n' : '') + quandoZap(r);
}
// Linha curta de uma pessoa (listas da semana e de registros)
function linhaZap(r, n){
  return n + '. *' + r.nome + '* — ' + tipoZap(r) + '\n' +
    '      📍 ' + (r.endereco ? r.endereco + (r.referencia ? ' _(' + r.referencia.replace(/_/g, ' ') + ')_' : '') : '_sem endereço_') + '\n' +
    '      🤝 ' + (r.companheiro || '_sem irmão_') + '  ·  ' + stZap(r);
}
function resumoZap(lista){
  const c = contar(lista);
  return '📊 *Resumo*\n• ' + c.total + ' registro' + (c.total === 1 ? '' : 's') + ': *' + c.estudo + '* estudo' + (c.estudo === 1 ? '' : 's') + ' e *' + c.revisita + '* revisita' + (c.revisita === 1 ? '' : 's') + '\n' +
    '• ' + ORDEM_ST.filter(s => c[s]).map(s => ST[s].e + ' ' + c[s] + ' ' + ST[s].r.toLowerCase()).join('  ·  ');
}
// Lista agrupada por dia
function listaZap(lista, titulo, sub, corrida){
  let t = titulo + '\n' + itZap(sub) + '\n\n';
  if(!lista.length) return t + '_Nenhum registro._';
  t += resumoZap(lista) + '\n';
  let dia = '', n = 0;
  if(corrida) t += '\n' + LINHA_ZAP + '\n';
  lista.forEach(r => {
    if(!corrida && r.data !== dia){ dia = r.data; t += '\n' + LINHA_ZAP + '\n🗓️ *' + diaSem(r.data, true).toUpperCase() + ', ' + diaMes(r.data) + '*\n\n'; }
    else t += '\n';
    t += linhaZap(r, ++n) + (corrida ? '  ·  ' + diaMes(r.data) : '') + '\n';
  });
  return t + '\n' + LINHA_ZAP + '\n_Congregação ' + CAMP.cong + ' · Campanha Recife_';
}
function textoSemana(s){
  const lista = DB.registros.filter(r => semanaDe(r.data) === s).sort((a, b) => a.data.localeCompare(b.data) || a.criadoEm - b.criadoEm);
  return listaZap(lista, '📋 *ESTUDOS E REVISITAS · SEMANA ' + s + '*', faixaSem(s) + ' · Congregação ' + CAMP.cong + ' · Campanha Recife');
}
function textoLista(lista, corrida){
  return listaZap(lista, '📋 *ESTUDOS E REVISITAS DA CAMPANHA*', lista.length + ' registro' + (lista.length === 1 ? '' : 's') + ' · atualizado em ' + formatBR(hoje()), corrida);
}
function textoParaIrmao(lista, irmao){
  const n = lista.length;
  let t = 'Olá, *' + primeiroNome(irmao) + '*! 👋\n' + (n > 1 ? 'Seguem as *' + n + ' pessoas* da campanha que ficaram com você' : 'Segue a pessoa da campanha que ficou com você') + ' para dar continuidade:\n';
  lista.forEach((r, i) => { t += '\n' + LINHA_ZAP + '\n' + fichaZap(r, n > 1 ? i + 1 : 0, true) + '\n'; });
  return t + LINHA_ZAP + '\n\n🙏 Quando voltar lá, me conte como foi para eu atualizar a lista. Obrigado!';
}
const lembrete = r => 'Olá, *' + primeiroNome(r.companheiro) + '*! Tudo bem? 😊\nPassando para lembrar ' + (r.tipo === 'estudo' ? 'do 📘 *estudo*' : 'da 🏠 *revisita*') + ' com *' + r.nome + '*:\n\n' +
  (r.endereco ? '📍 ' + r.endereco + (r.referencia ? '\n      ↳ ' + itZap(r.referencia) : '') + '\n' : '') + (r.telefone ? '📞 ' + formatarTel(r.telefone) + '\n' : '') + quandoZap(r) + '\n\n' +
  'Conseguiu voltar lá? Me conte como foi para eu atualizar a lista. 🙏';
function resumoTexto(){
  const c = contar(DB.registros), p = progressoCampanha();
  return '📊 *CAMPANHA RECIFE · CONGREGAÇÃO ' + CAMP.cong.toUpperCase() + '*\n' + itZap('Estudos e revisitas até ' + formatBR(hoje()) + ' · dia ' + p.dia + ' de ' + TOTAL_DIAS) + '\n\n' +
    '👥 *' + c.total + ' pessoas encontradas*\n• 📘 Estudos: *' + c.estudo + '*\n• 🏠 Revisitas: *' + c.revisita + '*\n• ⭐ Revisitas que viraram estudo: *' + c.virou + '*\n\n' +
    '*Como estão*\n' + ORDEM_ST.map(s => ST[s].e + ' ' + ST[s].r + ': *' + c[s] + '*').join('\n') + '\n\n' +
    '*Por semana*\n' + SEMANAS.map((x, i) => i + 1).filter(s => s <= semanaAtual()).map(s => '• Semana ' + s + ' _(' + faixaSem(s) + ')_: *' + DB.registros.filter(r => semanaDe(r.data) === s).length + '*').join('\n');
}
const textoLinkLeitura = () => '📖 *Estudos e revisitas da campanha*\n' + itZap('Congregação ' + CAMP.cong + ' · Campanha Recife') + '\n\nAcompanhe como está o andamento por este link. É só leitura e não precisa de senha:\n👉 ' + linkLeitura();

// ---------- Irmãos ----------
function telaIrmaos(){
  const L = DB.registros, cad = new Set(DB.companheiros.map(c => c.nome));
  const soNosRegistros = [...new Set(L.map(r => r.companheiro).filter(n => n && !cad.has(n)))];
  const card = (nome, tel, id, pub) => {
    const l = L.filter(r => r.companheiro === nome), x = contar(l);
    const P = pub ? RELATORIOS.find(p => p.id === pub) : null;
    return '<div class="irmao' + (id ? '' : ' sem-cadastro') + '"><div class="cab">' + avatar(nome) + '<div style="flex:1;min-width:0"><b>' + esc(nome) + '</b><small>' + (tel ? esc(formatarTel(tel)) : id ? 'Sem WhatsApp' : 'Aparece nos registros, mas não está cadastrado') + '</small>' + (id ? (pub ? '<span class="origem rel">' + icone('elo') + 'Relatórios</span>' : '<span class="origem">Só neste site</span>') : '') + '</div>' +
      (id ? '<button class="btn btn-pequeno btn-icone btn-fantasma" type="button" data-acao="editar-irmao" data-id="' + id + '" title="Editar" aria-label="Editar ' + esc(nome) + '">' + icone('editar') + '</button>' : '') + '</div>' +
      (P ? '<div class="privs">' + tagsPriv(P) + '<span class="priv grupo">' + esc(P.grupo) + '</span></div>' : '') +
      '<div class="nums"><span><b>' + x.estudo + '</b>estudo' + (x.estudo === 1 ? '' : 's') + '</span><span><b>' + x.revisita + '</b>revisita' + (x.revisita === 1 ? '' : 's') + '</span>' + (x.novo ? '<span><b>' + x.novo + '</b>a iniciar</span>' : '') + '</div>' +
      (l.length ? pilha(x) : '<p class="hint" style="margin:0">Nenhum registro ainda.</p>') +
      '<div class="acoes">' + (l.length ? '<button class="btn btn-pequeno" type="button" data-ir-filtro=\'' + esc(JSON.stringify({ comp: nome })) + '\'>Ver registros</button>' : '') +
      (l.length && tel ? '<a class="btn btn-zap btn-pequeno" href="' + linkZap(tel, textoParaIrmao(l, nome)) + '" target="_blank" rel="noopener">' + icone('zap') + 'Enviar a lista dele</a>' : '') +
      (!id ? '<button class="btn btn-pequeno" type="button" data-acao="cadastrar-irmao" data-nome="' + esc(nome) + '">' + icone('mais') + 'Cadastrar</button>' : '') + '</div></div>';
  };
  return '<div class="cab-pagina"><div><p class="eyebrow">Companheiros e acompanhantes de campo</p><h1>Irmãos que dão continuidade</h1><p class="sub">Com o WhatsApp cadastrado, dá para mandar a cada irmão a lista das pessoas que ficaram com ele.</p></div><div class="acoes" style="margin:0"><button class="btn" type="button" data-acao="trazer-rel">' + icone('elo') + 'Trazer do Relatórios</button><button class="btn btn-primario" type="button" data-acao="cadastrar-irmao">' + icone('mais') + 'Cadastrar irmão</button></div></div>' +
    '<div class="irmaos">' + DB.companheiros.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(c => card(c.nome, c.tel, c.id, c.pub)).join('') + soNosRegistros.map(n => card(n, '', '')).join('') + '</div>';
}
const faltamRel = () => { const lig = new Set(DB.companheiros.map(c => c.pub).filter(Boolean)); return RELATORIOS.filter(p => !lig.has(p.id) && !DB.companheiros.some(c => chaveIrmao(c.nome) === chaveIrmao(p.nome))); };
function trazerRelatorios(){
  const lista = faltamRel();
  if(!lista.length){ aviso('Todos os publicadores do Relatórios já estão na lista.'); return; }
  APP.rel = { sexo: '', q: '', marc: new Set() };
  abrirModal({ eyebrow: 'Relatórios Congregação', titulo: 'Trazer irmãos do Relatórios', html: '<p class="sub" style="margin-top:0">Escolha quem vai aparecer aqui. Nome e grupo vêm do Relatórios; o WhatsApp você cadastra depois, porque lá não tem telefone.</p>' +
    '<div class="chips" style="margin-bottom:10px"><button class="chip on" type="button" data-rel-sexo="">Todos</button><button class="chip" type="button" data-rel-sexo="M">Irmãos</button><button class="chip" type="button" data-rel-sexo="F">Irmãs</button><button class="chip" type="button" data-rel-sexo="P">Pioneiros</button><button class="chip" type="button" data-rel-sexo="D">Anciãos e servos</button><button class="mini-link" style="margin-left:auto" type="button" data-acao="rel-todos">Marcar todos</button></div>' +
    '<input type="search" id="rel-q" placeholder="Procurar pelo nome" autocomplete="off"><div class="lista-rel" id="lista-rel"></div>' +
    '<div class="rodape-modal"><button class="btn" type="button" data-acao="fechar">Cancelar</button><button class="btn btn-primario" type="button" data-acao="rel-trazer" id="btn-rel" disabled>Trazer</button></div>' });
  desenharRel();
}
function desenharRel(){
  const R = APP.rel, q = semAcento(R.q), box = document.getElementById('lista-rel'); if(!box) return;
  const l = faltamRel().filter(p => (!R.sexo || (R.sexo === 'P' ? (p.regular || p.especial || p.missionario || p.auxiliar) : R.sexo === 'D' ? (p.anciao || p.servo) : p.sexo === R.sexo)) && (!q || semAcento(p.nome).includes(q)));
  box.innerHTML = l.length ? l.map(p => '<label class="check"><input type="checkbox" data-rel="' + p.id + '"' + (R.marc.has(p.id) ? ' checked' : '') + '>' + avatar(p.nome) + '<span><b style="font-weight:600">' + esc(p.nome) + '</b><br><small style="color:var(--muted)">' + privilegios(p).map(x => x[0]).join(' · ') + ' · ' + esc(p.grupo) + '</small></span></label>').join('') : '<p class="hint">Ninguém com esse filtro.</p>';
  botaoRel();
}
function botaoRel(){ const n = APP.rel.marc.size, b = document.getElementById('btn-rel'); if(!b) return; b.disabled = !n; b.textContent = n ? 'Trazer ' + n : 'Trazer'; }
function formIrmao(id, nome){
  const c = id ? DB.companheiros.find(x => x.id === id) : { nome: nome || '', tel: '' };
  abrirModal({ eyebrow: 'Irmãos', titulo: id ? 'Editar irmão' : 'Cadastrar irmão', html: '<form id="f-irmao" data-id="' + (id || '') + '" data-antigo="' + esc(c.nome) + '"><label for="i-nome">Nome</label><input type="text" id="i-nome" value="' + esc(c.nome) + '" required>' + (c.pub ? '<div class="ligado-rel">' + icone('elo') + '<div><b>Ligado ao Relatórios Congregação</b><div class="privs">' + tagsPriv(pubDe(c)) + '<span class="priv grupo">' + esc(pubDe(c).grupo) + '</span></div><small>Privilégios e grupo vêm de lá e se atualizam sozinhos. Mudar o nome aqui não muda lá.</small></div></div>' : '') + '<label for="i-tel">WhatsApp</label><input type="tel" id="i-tel" value="' + esc(c.tel ? formatarTel(c.tel) : '') + '" placeholder="(81) 9 0000-0000" inputmode="tel"><p class="erro" id="i-erro"></p><div class="rodape-modal">' + (id ? '<button class="btn btn-fantasma" style="color:var(--error);margin-right:auto" type="button" data-acao="remover-irmao" data-id="' + id + '">Remover</button>' : '') + '<button class="btn" type="button" data-acao="fechar">Cancelar</button><button class="btn btn-primario" type="submit">Salvar</button></div></form>' });
}

// ---------- Compartilhar ----------
function linkLeitura(){ return location.origin + '/#leitura/' + (DB.leitura.token || ''); }
function telaCompartilhar(){
  const L = DB.leitura;
  const ck = (k, t, d) => '<label class="check"><input type="checkbox" data-leitura="' + k + '"' + (L[k] ? ' checked' : '') + '><span><b style="font-weight:600">' + t + '</b><br><small style="color:var(--muted)">' + d + '</small></span></label>';
  return '<div class="cab-pagina"><div><p class="eyebrow">Só o responsável vê esta página</p><h1>Compartilhar e exportar</h1></div></div><div class="duas"><div>' +
    '<div class="card"><h2>Link de leitura</h2><p class="sub">Quem abrir este link vê o panorama e as listas por semana, sem poder mudar nada e sem precisar de senha.</p>' +
    '<div class="link-caixa"><code>' + esc(linkLeitura()) + '</code><button class="btn btn-pequeno" type="button" data-acao="copiar-link">' + icone('copiar') + 'Copiar</button></div>' +
    '<div class="acoes" style="margin:0 0 18px"><a class="btn btn-zap" href="' + linkZap('', textoLinkLeitura()) + '" target="_blank" rel="noopener">' + icone('zap') + 'Enviar pelo WhatsApp</a><a class="btn" href="#leitura">' + icone('olho') + 'Ver como leitor</a></div>' +
    '<h3>O que aparece no link</h3><p class="hint" style="margin:-4px 0 12px">Nomes, tipo, situação, data, rua e irmão sempre aparecem. Os dados pessoais dos moradores ficam escondidos, a não ser que você marque abaixo.</p>' +
    ck('end', 'Endereço completo e ponto de referência', 'Sem marcar, mostra só o nome da rua.') + ck('tel', 'Telefones dos moradores', 'Recomendado deixar desmarcado.') + ck('obs', 'Observações e anotações das voltas', 'Podem ter detalhes pessoais da família.') +
    '<div class="caixa"><b>Trocar o link</b><p class="hint" style="margin:4px 0 10px">Se o link foi parar onde não devia, gere outro. O antigo para de funcionar na hora.</p><button class="btn btn-pequeno" type="button" data-acao="trocar-link">' + icone('volta') + 'Gerar link novo</button></div></div>' + cardAcessos() + '</div><div>' +
    '<div class="card"><h2>Exportar</h2><p class="sub">Para guardar uma cópia ou abrir numa planilha.</p><div class="acoes"><button class="btn" type="button" data-acao="copiar-csv">' + icone('tabela') + 'Copiar planilha</button><button class="btn" type="button" data-acao="copiar-resumo">' + icone('copiar') + 'Copiar resumo</button><button class="btn" type="button" data-acao="pdf-tudo">' + icone('pdf') + 'Baixar PDF</button></div><p class="hint">A planilha é copiada com as colunas separadas, pronta para colar no Google Planilhas ou no Excel. O PDF traz todos os registros, separados por semana, pronto para imprimir ou mandar.</p></div>' +
    cardInstalar() + '</div></div>';
}
function cardAcessos(){
  const P = { responsavel: 'Responsável', auxiliar: 'Auxiliar' };
  const lista = APP.membros.map(m => {
    const quem = m.nome || m.login || m.email, sub = m.login ? 'usuário: ' + m.login : m.email;
    return '<li>' + avatar(quem) + '<span class="quem-ac"><b>' + esc(quem) + '</b><small>' + esc(sub) + '</small></span>' +
      '<span class="ctl-ac">' + (m.email === APP.email || emailDe(m.login) === APP.email ? '<span class="tag">' + P[m.papel] + ' · você</span>' :
        '<select aria-label="Perfil de ' + esc(quem) + '" data-acesso-papel="' + m.user_id + '"><option value="auxiliar"' + (m.papel === 'auxiliar' ? ' selected' : '') + '>Auxiliar</option><option value="responsavel"' + (m.papel === 'responsavel' ? ' selected' : '') + '>Responsável</option></select>' +
        (m.login ? '<button class="btn btn-pequeno btn-fantasma" type="button" data-acao="senha-acesso" data-id="' + m.user_id + '" title="Criar senha nova" aria-label="Criar senha nova para ' + esc(quem) + '">' + icone('volta') + '</button>' : '') +
        '<button class="btn btn-pequeno btn-fantasma" style="color:var(--error)" type="button" data-acao="remover-acesso" data-id="' + m.user_id + '" aria-label="Tirar o acesso de ' + esc(quem) + '">' + icone('lixo') + '</button>') + '</span></li>';
  }).join('');
  return '<div class="card"><h2>Quem pode registrar</h2><p class="sub"><b>Responsável</b> faz tudo. <b>Auxiliar</b> registra e atualiza, mas não apaga registros nem vê esta página. Ter acesso aqui não dá acesso ao Relatórios.</p>' +
    (lista ? '<ul class="acessos">' + lista + '</ul>' : '') +
    '<p class="hint" style="margin:0 0 14px">Os administradores da congregação no Relatórios já entram aqui como responsáveis, com o e-mail de lá, sem precisar estar nesta lista.</p>' +
    '<h3>Criar acesso</h3><form id="f-acesso" class="form-acesso"><div><label for="a-nome">Nome</label><input type="text" id="a-nome" autocomplete="off" required></div>' +
    '<div><label for="a-login">Nome de usuário</label><input type="text" id="a-login" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="ex.: joao.silva" required></div>' +
    '<div><label for="a-senha">Senha</label><span class="senha-linha"><input type="text" id="a-senha" autocomplete="off" autocapitalize="none" spellcheck="false" minlength="8" required><button class="btn btn-pequeno" type="button" data-acao="gerar-senha">Gerar</button></span></div>' +
    '<div><label for="a-papel">Perfil</label><select id="a-papel"><option value="auxiliar">Auxiliar: registra e atualiza</option><option value="responsavel">Responsável: tudo</option></select></div>' +
    '<label class="check linha-toda"><input type="checkbox" id="a-trocar" checked><span>Pedir para a pessoa trocar a senha no primeiro acesso</span></label>' +
    '<p class="erro linha-toda" id="a-erro" role="alert"></p><div class="linha-toda"><button class="btn btn-primario" type="submit">' + icone('mais') + 'Criar acesso</button></div></form>' +
    '<p class="hint">Ninguém recebe e-mail: depois de criar, o site mostra o usuário e a senha para você copiar ou mandar pelo WhatsApp.</p></div>';
}
// Mostra o usuário e a senha para passar à pessoa.
function mostrarCredenciais(nome, login, senha, trocar){
  const txt = '*Estudos e Revisitas · Congregação ' + CAMP.cong + '*\n' + location.origin + '/\n\nUsuário: ' + login + '\nSenha: ' + senha + (trocar ? '\n\n_No primeiro acesso, o site pede para você criar a sua própria senha._' : '');
  APP.credenciais = txt;
  abrirModal({ eyebrow: 'Acesso de ' + nome, titulo: 'Passe estes dados para ' + esc(primeiroNome(nome) || nome), html:
    '<div class="caixa" style="margin:0 0 14px;font-size:17px;line-height:1.7">Usuário: <b>' + esc(login) + '</b><br>Senha: <b style="font-family:ui-monospace,monospace;letter-spacing:.04em">' + esc(senha) + '</b></div>' +
    '<p class="hint" style="margin:0 0 14px">Esta senha não aparece de novo. Se a pessoa perder, crie uma senha nova pela lista de acessos.</p>' +
    '<div class="rodape-modal"><button class="btn" type="button" data-acao="copiar-credenciais">' + icone('copiar') + 'Copiar</button><a class="btn btn-zap" href="' + linkZap('', txt) + '" target="_blank" rel="noopener">' + icone('zap') + 'Enviar pelo WhatsApp</a></div>' });
}
async function chamarAcessos(corpo){
  const { data } = await sb.auth.getSession();
  const r = await fetch('/api/acessos', { method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + (data.session ? data.session.access_token : ''), 'x-dispositivo': tokenDispositivo() }, body: JSON.stringify(Object.assign({ congregacao_id: CONG }, corpo)) });
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error(j.erro || 'Não consegui agora. Confira a internet e tente de novo.');
  return j;
}
async function recarregarMembros(){ try{ APP.membros = chk(await sb.from('estudos_membros').select('user_id,papel,nome,email,login').eq('congregacao_id', CONG).order('nome')) || []; }catch(e){} redesenhar(); }
function csv(){
  const col = ['Data', 'Semana', 'Nome', 'Tipo', 'Situação', 'Endereço', 'Referência', 'Telefone', 'Publicação', 'Observações', 'Irmão', 'Voltas', 'Era revisita', 'Convidado que iniciou'];
  const linhas = DB.registros.slice().sort((a, b) => a.data.localeCompare(b.data)).map(r => [formatBR(r.data), semanaDe(r.data) || '', r.nome, r.tipo === 'estudo' ? 'Estudo' : 'Revisita', ST[r.status].r, r.endereco, r.referencia, formatarTel(r.telefone), r.publicacao, r.obs, r.companheiro, (r.voltas || []).length, r.virouEstudo ? 'Sim' : '', r.convidado]);
  return [col].concat(linhas).map(l => l.map(v => String(v == null ? '' : v).replace(/[\t\n]+/g, ' ')).join('\t')).join('\n');
}

// ============================================================
// Importar do WhatsApp
// ============================================================
const EXEMPLO_ZAP = `[08/12/2026, 19:42:10] Carlos Mendes: *Revisitas de hoje* 🙌

1) Dona Marlene
📍 Rua das Mangueiras, 214 – casa de muro verde
Ref: em frente à padaria Pão Quente
📞 (81) 98877-1203
Obs: aceitou o convite, pediu para voltar sábado de manhã

2) Sr. Severino
Av. Beira Rio, 230, Bl. D apto 402
Gosta de ler sobre profecias. Deixamos o tratado sobre o Reino.
[09/12/2026, 08:15:33] Lúcia Farias: Estudo iniciado!
Nome: Priscila Andrade
Endereço: Travessa São Jorge, 118
Telefone: 81 99730-5521
Publicação: Seja Feliz para Sempre! (livro), lição 1
Companheira: Irmã Renata Lima
Obs: estuda às quintas 15h, tem 2 filhos
[10/12/2026, 21:03:51] Paulo Henrique: RV - Camila e o marido Rodrigo
Rua do Sol Nascente, 98, perto do mercadinho do Zé
Não deixou telefone. Usamos o vídeo "Por que estudar a Bíblia?"
Companheiro: Ir. Jonas Batista
[16/12, 10:20] Débora Santos: Revisita
👤 Hilda Ferreira
🏠 Rua Nova Esperança, 145 fundos
📱 81988120044
🤝 Débora e Marcos Vieira
📖 Tratado "O que acha da Bíblia?"
Mora com a mãe, prefere de tarde`;

function telaImportar(){
  return '<div class="cab-pagina"><div><p class="eyebrow">Preenchimento automático</p><h1>Importar do WhatsApp</h1><p class="sub">Cole as mensagens com as listas. O site separa cada pessoa e preenche os campos para você conferir antes de salvar.</p></div></div>' +
    '<div class="passos"><span class="passo on" id="p1"><i>1</i>Colar as mensagens</span><span class="passo" id="p2"><i>2</i>Conferir</span><span class="passo" id="p3"><i>3</i>Importar</span></div>' +
    '<div id="imp-etapa1"><div class="duas"><div class="card colar"><label for="imp-texto">Mensagens copiadas do WhatsApp</label><textarea id="imp-texto" placeholder="Cole aqui uma ou várias mensagens...">' + esc(DB.rascunho || '') + '</textarea>' +
    '<div class="acoes"><button class="btn btn-primario" type="button" data-acao="analisar">' + icone('busca') + 'Identificar registros</button><button class="btn" type="button" data-acao="exemplo-zap">Colar um exemplo</button><button class="mini-link" type="button" data-acao="limpar-zap">Limpar</button></div></div>' +
    '<div><div class="dica-zap"><img src="garca-recorte.webp" alt=""><div><b>Como copiar várias mensagens</b><ol><li>No grupo, toque e segure a primeira mensagem.</li><li>Toque nas outras para marcar todas.</li><li>Toque em Copiar e cole aqui.</li></ol></div></div>' +
    '<div class="card"><h3>O que o site reconhece</h3><ul class="sugestoes" style="columns:1;font-size:14.5px"><li>Rótulos como <b>Nome:</b>, <b>End:</b>, <b>Ref:</b>, <b>Tel:</b>, <b>Obs:</b>, <b>Publicação:</b>, <b>Companheiro:</b></li><li>Emojis 📍 🏠 📞 📱 👤 📖 🤝 📝 no começo da linha</li><li>Listas numeradas (1), 2)...) com várias pessoas na mesma mensagem</li><li>Telefones escritos de qualquer jeito</li><li>"Estudo", "EB", "Revisita" ou "RV" para o tipo</li><li>Relatos contados por dia, como "Dia 7 - DANIEL: barbeiro, Rua...": separa cada pessoa, o irmão citado ("irmão ABDELI") e as voltas já feitas</li><li>Sem data escrita, usa a data da mensagem; sem companheiro escrito, usa quem enviou</li></ul></div></div></div></div>' +
    '<div id="imp-etapa2"></div>';
}
function prepararImportar(app){
  const ta = app.querySelector('#imp-texto');
  if(ta) ta.addEventListener('input', () => { DB.rascunho = ta.value; salvar(); });
  if(APP.achados.length) mostrarAchados();
}

// ---------- leitura das mensagens ----------
const RE_A = /^\[?(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?),?\s+(\d{1,2}:\d{2})(?::\d{2})?\]?\s*(?:-\s*)?([^:\[\]]{1,45}?):\s?(.*)$/;
const RE_B = /^\[(\d{1,2}:\d{2})(?::\d{2})?,\s*(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\]\s*([^:\[\]]{1,45}?):\s?(.*)$/;
const SISTEMA = /(<m[ií]dia oculta>|mensagem apagada|esta mensagem foi apagada|criou o grupo|adicionou|saiu$|entrou usando|mudou o nome|as mensagens e as chamadas|imagem anexada|figurinha omitida)/i;
function dataTexto(t){
  const m = String(t).match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/); if(!m) return '';
  const d = +m[1], mes = +m[2]; if(d < 1 || d > 31 || mes < 1 || mes > 12) return '';
  let a = m[3] ? +m[3] : 0; if(a && a < 100) a += 2000;
  if(!a){ const h = dataDe(hoje()); a = h.getFullYear(); const cand = new Date(a, mes - 1, d); if(cand - h > 120 * 864e5) a--; else if(h - cand > 240 * 864e5) a++; }
  return a + '-' + String(mes).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
const EMOJI_ROT = [[/^(📍|🏠|🏡|🏘️?|🗺️?)/u, 'Endereço: '], [/^(📞|☎️?|📱|📲)/u, 'Telefone: '], [/^(👤|🙋‍?♀?♂?️?|👩|👨|🧑)/u, 'Nome: '], [/^(📖|📚|📘|📗|📕|📙)/u, 'Publicação: '], [/^(🤝|👥|👫|👬|👭)/u, 'Companheiro: '], [/^(📝|🗒️?|✍️?|💬)/u, 'Obs: '], [/^(📅|🗓️?|📆)/u, 'Data: '], [/^(🔖|📌)/u, 'Ref: ']];
const ROTULOS = [
  [/^(nome|morador[a]?|pessoa|interessad[oa]|estudante|contato nome|sr\.?|sra\.?)$/, 'nome'],
  [/^(end\.?|ender[eç]o|endere[cç]o|rua|local|localiza[cç][aã]o|localizacao|onde|resid[eê]ncia|casa|av\.?|avenida|mora em|mora na)$/, 'endereco'],
  [/^(bairro)$/, 'bairro'],
  [/^(ref\.?|refer[eê]ncia|ponto de refer[eê]ncia|ponto|pto\.? ref\.?|perto de)$/, 'referencia'],
  [/^(tel\.?|telefone|fone|cel\.?|celular|whats|whatsapp|zap|contato|n[uú]mero|wpp)$/, 'telefone'],
  [/^(obs\.?|observa[cç][aã]o|observa[cç][oõ]es|detalhes?|nota|anota[cç][aã]o|assunto|coment[aá]rio|resumo|relato|conversa|hist[oó]rico)$/, 'obs'],
  [/^(publica[cç][aã]o|pub\.?|publ\.?|material|livro|brochura|usou|usado|usamos|deixamos|deixou)$/, 'publicacao'],
  [/^(companheir[oa]s?|parceir[oa]|acompanhante|irm[aã]o?|quem vai|quem continua|respons[aá]vel|dirigente|publicador[a]?|com quem|continua com|com|irm[aã]o respons[aá]vel)$/, 'companheiro'],
  [/^(data|dia|quando|data da visita|data do contato|data da conversa|visita|visitad[oa] em)$/, 'data'],
  [/^(convidad[oa]|convidad[oa] da campanha|convidad[oa] que iniciou|iniciad[oa] por|quem iniciou)$/, 'convidado'],
  [/^(tipo|categoria)$/, 'tipo']
];
const RE_TIPO = /^(estudos?(?:\s+b[ií]blicos?)?|eb|revisitas?|rv|retorno)\b\s*(?:n[º°o]?\.?\s*)?(?:\d{1,3}\b)?\s*[:\-–—!.)]*\s*/i;
const RE_TEL = /(?:\+?55\s*)?\(?\b\d{2}\)?[\s.]*(?:9\s*)?\d{4,5}[\s.\-]?\d{4}\b|\b9\s?\d{4}[\s.\-]?\d{4}\b/;
const RE_END = /^(rua|r\.|av\.?|avenida|travessa|tv\.?|trav\.?|estrada|est\.|pra[çc]a|p[çc]a\.?|alameda|al\.|beco|vila|conj\.?|conjunto|cond\.?|condom[ií]nio|edf\.?|edif[ií]cio|bloco|bl\.?|apto?\.?|apartamento|quadra|qd\.?|lote|c[oó]rrego|rodovia|largo|ladeira|passagem|loteamento|s[ií]tio)\b/i;
const RE_NUM_END = /\b(n[º°o]\.?\s?\d+|\d{1,5}\s*(,|-|–)?\s*(casa|apto?|bl|fundos|frente|a|b)?\b)/i;
const RE_REF = /\b(perto|pr[oó]xim[oa]|pr[oó]x\b\.?|em frente|na frente|ao lado|vizinh[oa]|ref\.?|esquina|depois d[aoe]|atr[aá]s d[aoe]|defronte|antes d[aoe]|colad[oa])\b/i;
const RE_CAB = /(revisitas|estudos|lista|segue|seguem|bom dia|boa tarde|boa noite|ol[aá]|irm[aã]os|campanha|de hoje|de ontem|da semana|da manh[aã]|da tarde|graças|gl[oó]ria|resultado)/i;
const PUBS = [[/seja feliz/i, 'Seja Feliz para Sempre!'], [/desfrute/i, 'Desfrute a Vida para Sempre!'], [/ame as pessoas/i, 'Ame as Pessoas'], [/tratado|folheto/i, 'Tratado'], [/convite/i, 'Convite da campanha'], [/v[ií]deo/i, 'Vídeo do JW.ORG'], [/sentinela/i, 'A Sentinela'], [/despertai/i, 'Despertai!'], [/brochura/i, 'Brochura'], [/\blivro\b/i, 'Livro']];
function limparLinha(l){
  let t = l.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '').trim();
  if((t.match(/["“”]/g) || []).length % 2 === 1) t = /^["“”]/.test(t) ? t.replace(/^["“”]\s*/, '') : t.replace(/\s*["“”]$/, '');
  for(const [re, rot] of EMOJI_ROT) if(re.test(t)){ t = rot + t.replace(re, '').replace(/^[\s:\-–]+/, ''); break; }
  return t.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/[*_~]/g, '').replace(/\s+/g, ' ').trim();
}
function lerMensagens(txt){
  const msgs = []; let cur = null;
  txt.replace(/\r/g, '').split('\n').forEach(l => {
    const lim = l.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '');
    let m = lim.match(RE_A), data, autor, resto;
    if(m){ data = dataTexto(m[1]); autor = m[3]; resto = m[4]; }
    else if((m = lim.match(RE_B))){ data = dataTexto(m[2]); autor = m[3]; resto = m[4]; }
    if(m){ cur = { data, autor: autor.replace(/^[~\s]+/, '').trim(), linhas: [resto] }; msgs.push(cur); }
    else if(cur) cur.linhas.push(lim);
    else { cur = { data: '', autor: '', linhas: [lim] }; msgs.push(cur); }
  });
  return msgs.filter(m => !(m.linhas.length === 1 && SISTEMA.test(m.linhas[0])));
}
function blocos(linhas){
  const bs = []; let b = [];
  const fecha = () => { if(b.some(x => x)) bs.push(b); b = []; };
  linhas.forEach(l => {
    if(!/[0-9A-Za-zÀ-ÿ]/.test(l)){ fecha(); return; }
    const num = l.match(/^\s*\(?(\d{1,2})\s*[).\-–]\s+(.*)$/);
    if(num && !RE_TEL.test(l.slice(0, 14))){ fecha(); b.push(num[2]); b.num = true; return; }
    if(/^\s*(nome|👤)\s*:/i.test(l) && b.some(x => /^\s*(nome|👤)/i.test(x))) fecha();
    b.push(l);
  });
  fecha();
  return bs;
}
// "'Dona' Jassira" → Dona Jassira; "Jaqueline (filho Bernardo)" → nome Jaqueline + observação; "Dona Socorro (Maria do Socorro)" fica inteiro.
const RE_PARENTE = /^(filh[oa]s?|espos[oa]|marido|mulher|m[aã]e|pai|net[oa]s?|irm[aã]o?s?|sobrinh[oa]s?|tia?o?|av[oóô]|sogr[oa]|genro|nora|namorad[oa]|cunhad[oa]|prim[oa]|vizinh[oa]|amig[oa]|colega|mora com|com )/i;
function lerNome(t){
  let s = t.replace(/[‘’“”"`´]/g, "'").replace(/(^|\s)'([^']+)'(?=\s|$)/g, '$1$2').replace(/'/g, '').replace(/\s+/g, ' ').trim();
  let base = s, extra = '';
  const p = s.match(/^(.+?)\s*\((.+)\)$/);
  if(p){ base = p[1].trim(); extra = p[2].trim(); }
  if(!/^[A-Za-zÀ-ÿ.\s]{2,48}$/.test(base) || base.split(/\s+/).length > 6) return null;
  if(extra && !RE_PARENTE.test(extra)) return { base, nome: base + ' (' + extra + ')', extra: '' };
  return { base, nome: base, extra: extra ? extra[0].toUpperCase() + extra.slice(1) : '' };
}
// Frases: corta nos pontos, mas não em abreviações ("D. Joana", "no. 285", "Exp. Jamil", "De. 6:6").
const ABREV = /(^|[\s(])(D|R|Sr|Sra|Dr|Dra|Av|Exp|Sta|Sto|Pr[oó]x|N|No|Nº|Pg|Obs|Ref|Tel|End|Apto?|Qd|Bl|Ir|Irm|Cong|Prof|Profa|Tv|Trav|Lt|Cap|Sal|Sl|De|Dt|Jo|Mt|Mc|Lc|Is|Gn|G[eê]n|Ex|Rm|Pv|Ec|Hb|Tg|Ap|Ef|Fp|Cl|Col|Jr)\.(?=\s)/gi;
function frases(t){
  const p = t.replace(ABREV, '$1$2\u2024').replace(/([.!?])(\s*\.)+/g, '$1').replace(/([.!?])(?=[A-ZÀ-Ú])/g, '$1 ');
  return p.split(/(?<=[.!?…])\s+/).map(x => x.replace(/\u2024/g, '.').trim()).filter(x => /[0-9A-Za-zÀ-ÿ]/.test(x));
}
// Quem continua ("Passei para Taynara") e quem foi junto ("Saí com Letícia", "Trabalhei com Nazarene").
const NOME_IR = '(?:(?:a|o|irm[aã]o?|irm\\.|ir\\.)\\s+)?([A-ZÀ-Ý][a-zà-ÿ]+(?:\\s+(?:d[aeo]s?\\s+)?[A-ZÀ-Ý][a-zà-ÿ]+)?)';
const RE_PASSEI = new RegExp('\\b[Pp]assei\\s+(?:(?:o|a)\\s+(?:contato|estudo|endere[cç]o|revisita|n[uú]mero)\\s+(?:dela|dele)?\\s*)?(?:para|pra|pro|p\\/)\\s+' + NOME_IR + '\\.?', 'g');
const RE_PASSEI_PRON = /\b[Pp]assei\s+(?:para|pra)\s+(?:ela|ele)\b\.?/g;
const RE_JUNTO = new RegExp('\\b(?:[Ss]a[ií]|[Ff]ui|[Tt]rabalhei|[Ee]stive|[Ee]stava|[Ff]omos|[Ee]st[aá]vamos)\\s+com\\s+' + NOME_IR + '\\.?', 'g');
function lerPassagem(linhas){
  const q = { continua: '', junto: '', paraJunto: false };
  const ler = t => {
    let m; RE_PASSEI.lastIndex = 0; while((m = RE_PASSEI.exec(t))) q.continua = q.continua || m[1];
    RE_JUNTO.lastIndex = 0; while((m = RE_JUNTO.exec(t))) q.junto = q.junto || m[1];
    if(RE_PASSEI_PRON.test(t)) q.paraJunto = true; RE_PASSEI_PRON.lastIndex = 0;
    return t.replace(RE_PASSEI, ' ').replace(RE_JUNTO, ' ').replace(RE_PASSEI_PRON, ' ').replace(/\s+e\s+(?=[\s.,)]|$)/g, ' ');
  };
  const limpas = linhas.map(l => ler(l.replace(/\(([^)]*)\)/g, (m, d) => /\b(com|passei)\b/i.test(d) ? (ler(d), ' ') : m)).replace(/\s{2,}/g, ' ').replace(/\s+([.,;])/g, '$1'));
  return { q, limpas };
}
const RE_BAIRRO = /^(?:[áa]gua fria|fund[aã]o|beberibe|porto da madeira|alto santa terezinha|alto do pascoal|bomba do hemet[eé]rio|arruda|campo grande|cajueiro|linha do tiro|peixinhos|dois unidos|alto jos[eé] bonif[aá]cio|encruzilhada|hip[oó]dromo|rosarinho|torre[aã]o|vasco da gama|paulista|olinda)$/i;
const RE_REF_INI = /^(?:(?:mora|fica|casa|[ée])\s+)?(?:perto|pr[oó]xim[oa]|pr[oó]x\b|em frente|na frente|ao lado|vizinh[oa]|na esquina|esquina|depois d[aoe]|atr[aá]s d[aoe]|defronte|antes d[aoe]|colad[oa]|junto d[aoe])/i;
const RE_REF_CASA = /^(?:casa sem n[uú]mero|(?:primeira|segunda|terceira|quarta|quinta|sexta|[uú]ltima|pen[uú]ltima)\s+casa\b|(?:casa|port[aã]o|muro|pr[eé]dio)\s+(?:de|com|d[ao]|amarel[oa]|azul|verde|branc[oa]|rosa|vermelh[oa]|laranja|cinza)\b)/i;
const NAO_NOME = /^(jovem|ela|ele|eles|elas|mas|e|eu|n[oó]s|hoje|ontem|aqui|ali|l[aá]|depois|tem|tinha|mora|morava|fica|li|lemos|leu|deixei|deixamos|deixou|falei|falamos|mostrei|mostramos|disse|perdeu|usei|agora|sentad[oa]|idos[oa]|jovem|mocinha|mo[cç]a|rapaz|senhora|senhor|casa|rua|obs|tel|evang[eé]lic[oa]|cat[oó]lic[oa]|acredita|considerei|apresentei|apresenta[cç][aã]o|estava|est[aá]|n[aã]o|sim|muito|aceitou|gosta|ama|prefere|frequentava|frequenta|voltar|voltamos|conversei|enfatizei|ficou|teve|trabalha|dona da|dono do|da|do|de|na|no|em|por|para|pra|com|sem|bom|boa|ol[aá])$/i;
// Parece nome de gente? "Renilda", "D. Joana", "Ligia Ferreira". Devolve o nome arrumado.
function nomeParece(t){
  const s0 = String(t || '').replace(/[.!]+$/, '').replace(/^d\.?\s+(?=[A-ZÀ-Ý])/i, 'Dona ').trim();
  const nm = lerNome(s0); if(!nm) return null;
  const ws = nm.base.split(/\s+/);
  if(ws.length > 5 || ws[0].length < 2 || NAO_NOME.test(ws[0]) || (ws.length > 1 && NAO_NOME.test(ws[0] + ' ' + ws[1]))) return null;
  if(!ws.every(w => /^(d[aeo]s?|e|o|a|marido|esposa|esposo|mulher|filh[oa]s?|m[aã]e|pai|net[oa]s?|sogr[oa]|namorad[oa])$/.test(w) || /^[A-ZÀ-Ý]/.test(w)) || !/^[A-ZÀ-Ý]/.test(ws[ws.length - 1])) return null;
  if(RE_CAB.test(nm.base) || RE_BAIRRO.test(nm.base) || RE_END.test(nm.base)) return null;
  return { nome: tituloNome(nm.nome), extra: nm.extra };
}
// Publicação citada em qualquer parte do texto.
function pubDoTexto(t){
  const s = semAcento(t);
  if(/seja feliz/.test(s)) return /\blivro\b/.test(s) && !/brochura|revista/.test(s) ? 'Seja Feliz para Sempre! (livro)' : 'Seja Feliz para Sempre! (brochura)';
  if(/brochura|revista seja/.test(s)) return 'Seja Feliz para Sempre! (brochura)';
  if(/desfrute/.test(s)) return 'Desfrute a Vida para Sempre!';
  if(/ame as pessoas/.test(s)) return 'Ame as Pessoas';
  if(/convite/.test(s)) return 'Convite da campanha';
  if(/tratado|folheto/.test(s)) return 'Tratado';
  if(/sentinela/.test(s)) return 'A Sentinela';
  if(/despertai/.test(s)) return 'Despertai!';
  if(/video/.test(s)) return 'Vídeo do JW.ORG';
  if(/\blivro\b/.test(s)) return 'Seja Feliz para Sempre! (livro)';
  return '';
}
// Aceitou estudar? ("ela aceitou o estudo", "ofereci o estudo e ela aceitou", "fiquei de voltar para começar a revista")
const RE_ACEITOU = /aceit\w*\s+(?:\S+\s+){0,2}?estud|estud\w*[^.!?]{0,40}?\baceit|come[cç]ar\s+(?:a|o)\s+(?:revista|brochura|estudo|livro)|quer\s+estudar|aceitou\s+estudar|iniciou\s+(?:o\s+)?estudo|iniciamos\s+(?:o\s+)?estudo|j[aá]\s+estuda/i;
// Data escrita no meio do texto ("Saída do campo de domingo 19/12"), se não for de uma volta marcada.
function dataNoTexto(t){
  const re = /\b(\d{1,2}\/\d{1,2})(?:\/\d{2,4})?\b/g; let m;
  while((m = re.exec(t))){
    if(/(volt|retorn|marc|pr[oó]xim|agend|combin)[^.]{0,25}$/i.test(t.slice(Math.max(0, m.index - 30), m.index))) continue;
    const d = dataTexto(m[1]);
    if(d && d >= CAMP.ini && d <= hoje()) return d;
  }
  return '';
}
const RE_DESC_LOJA = /\b(?:tem|dono d[aoe]|dona d[aoe]|trabalha n[ao]|na|no)\s+(?:um|uma|a|o)?\s*(mercadinho|mercearia|lojinha|loja|banca|bar|barbearia|sal[aã]o|padaria|oficina|lanchonete|farm[aá]cia|bodega|quitanda)\b(?:\s*\(([^)]+)\))?/i;
const RE_DESC_PESSOA = /\b(?:um|uma)\s+(senhora|senhor|jovem|rapaz|mo[cç]a|mocinha|idos[oa]|motorista|comerciante|vendedora?|barbeiro|professora?|estudante|casal)\b/i;
const RE_SO_ROTULO = /^(resumo|obs\.?|observa[cç](?:[aã]o|[oõ]es)|detalhes|anota[cç][oõ]es|relato)\s*:?\s*$/i;

function extrair(linhas, msg, ctx){
  ctx = ctx || {};
  const r = { nome: '', tipo: '', data: '', endereco: '', referencia: '', telefone: '', publicacao: '', obs: [], companheiro: '', avisos: [], original: linhas.join('\n').trim() };
  let temInfo = false, cabecalho = false, inicio = !!ctx.inicio, primeiro = true, rotuloPub = false, origemData = '';
  const juntarRef = v => { v = v.replace(/^(?:mora|fica)\s+/i, '').replace(/^[\s,;:\-–—.]+|[\s,;:\-–—.]+$/g, ''); if(v) r.referencia = r.referencia ? r.referencia + '; ' + v[0].toUpperCase() + v.slice(1) : v[0].toUpperCase() + v.slice(1); };
  // Endereço: o que vem depois de "perto de", "em frente" ou de um travessão vira ponto de referência.
  const addEnd = t => {
    t = t.replace(/\{/g, '(').replace(/\}/g, ')').replace(/[\s.]+$/, '');
    let rfP = '';
    const ip = t.indexOf('(');
    if(ip > 3 && /\)\s*$/.test(t)){
      rfP = t.slice(ip + 1).replace(/\)\s*$/, '').trim(); t = t.slice(0, ip).replace(/[\s,;\-–]+$/, '');
      const casa = rfP.match(/^(casa|apto?\.?|apartamento|bloco|bl\.?)\s*[\wÀ-ÿ]{1,4}(?=\s*(,|$))/i);
      if(casa){ t += ', ' + casa[0]; rfP = rfP.slice(casa[0].length).replace(/^[\s,;]+/, ''); }
    }
    if(rfP) juntarRef(rfP);
    const ref = t.match(RE_REF);
    let end = t, rf = '';
    if(ref && ref.index > 4){ end = t.slice(0, ref.index).replace(/[\s,;\-–]+$/, ''); rf = t.slice(ref.index); }
    else { const tr = t.split(/\s+[–—-]\s+/); if(tr.length > 1){ end = tr[0]; rf = tr.slice(1).join(' – '); } }
    r.endereco = r.endereco ? r.endereco + ', ' + end : end;
    if(rf) juntarRef(rf);
  };
  // "Rua Rio Guaíba, 301, água fria. Li sal 37:29" → para no primeiro pedaço que parece frase.
  const cortar = t => {
    const ps = t.split(','); let end = ps[0], i = 1;
    for(; i < ps.length; i++){ const q = ps[i].trim(); if(/^(?:n[º°o]?\.?\s*)?\d{1,5}[a-z]?\b/i.test(q) && !/\d{5}/.test(q) && q.split(/\s+/).length <= 8){ end += ', ' + q; continue; } if(!q || q.split(/\s+/).length > 4 || RE_VERBO.test(q) || /\d{5}/.test(q) || RE_REF_INI.test(q)) break; end += ', ' + q; }
    return { end: end.trim(), resto: ps.slice(i).join(',').trim() };
  };
  // Um pedaço de texto sem rótulo. Devolve o que sobrou (vai para as observações).
  const tratar = (seg, inteira) => {
    let t = seg.trim().replace(/^[\s,;:\-–—.]+/, '');
    if(!t) return '';
    const tel = t.match(RE_TEL);
    if(tel && digitos(tel[0]).length >= 8){ if(!r.telefone) r.telefone = digitos(tel[0]); temInfo = true; t = t.replace(tel[0], ' ').replace(/^[\s,;:\-–—.]+|[\s,;:\-–—]+$/g, '').replace(/\s{2,}/g, ' ').trim(); if(!t || /^\.?$/.test(t)) return ''; }
    if(primeiro && !r.nome){
      const m = t.match(/^([^,;:()]+?(?:\([^)]*\))?)(?:\s*[,;:]\s*|\s+[-–—]\s+|$)([\s\S]*)$/);
      const nm = m && nomeParece(m[1]);
      if(nm){ r.nome = nm.nome; if(nm.extra) r.obs.push(nm.extra); temInfo = true; t = m[2].trim(); if(!t) return ''; }
    }
    primeiro = false;
    const cn = t.match(/^casa\s+(?:n[uú]mero|n[º°o]\.?|n\.)?\s*(\d+[a-z]?)\b[.,;]?\s*(.*)$/i);
    if(cn){ r.endereco = r.endereco ? r.endereco + ', casa ' + cn[1] : 'Casa ' + cn[1]; temInfo = true; t = cn[2].trim(); if(!t) return ''; }
    if(RE_END.test(t)){
      const c = cortar(t); addEnd(c.end); temInfo = true;
      if(!c.resto) return '';
      if(RE_REF_INI.test(c.resto) || /^(fundos|frente|t[eé]rreo|primeiro andar|\d+[º°]? andar)\b/i.test(c.resto)){ const c2 = cortar(c.resto); juntarRef(c2.end); return c2.resto; }
      return c.resto;
    }
    if(RE_REF_INI.test(t) || (RE_REF_CASA.test(t) && t.length < 60)){ const c = cortar(t); juntarRef(c.end); temInfo = true; return c.resto; }
    if(r.endereco && RE_BAIRRO.test(t.replace(/[.]+$/, ''))){ r.endereco += ', ' + tituloNome(t.replace(/[.]+$/, '')); return ''; }
    if(!r.endereco && t.length <= 45 && !/[:?!]/.test(t) && !RE_VERBO.test(t) && !/\b(anos?|idade|filh[oa]s?|meses)\b/i.test(t) && !NAO_NOME.test(t.split(/[\s,]/)[0]) && /^[A-ZÀ-Ú][A-Za-zÀ-ÿ .]+,\s*(?:n[º°o]\.?\s*)?\d{1,5}[a-z]?\b/.test(t)){ addEnd(t); temInfo = true; return ''; }
    if(inteira && !r.nome){ const nm = nomeParece(t); if(nm){ r.nome = nm.nome; if(nm.extra) r.obs.push(nm.extra); temInfo = true; return ''; } }
    return t;
  };
  const { q, limpas } = lerPassagem(linhas);
  limpas.map(limparLinha).filter(l => /[0-9A-Za-zÀ-ÿ]/.test(l)).forEach((t, i) => {
    if(RE_SO_ROTULO.test(t)) return;
    const lab = t.match(/^([A-Za-zÀ-ÿ .ºª°]{2,28}?)\s*[:=]\s*(.+)$/);
    const chave = lab ? semAcento(lab[1]).trim() : '';
    const campo = lab ? (ROTULOS.find(([re]) => re.test(chave) || re.test(lab[1].toLowerCase().trim())) || [])[1] : null;
    if(campo){
      const v = lab[2].trim(); temInfo = true; primeiro = false;
      if(campo === 'nome'){ const v2 = v.replace(RE_TIPO, ''); const nm = lerNome(v2.replace(/^d\.?\s+(?=[A-ZÀ-Ý])/i, 'Dona ')); if(!r.nome){ r.nome = nm ? tituloNome(nm.nome) : v2; if(nm && nm.extra) r.obs.push(nm.extra); } }
      else if(campo === 'endereco'){
        if(!RE_END.test(v) && (RE_REF.test(v) || RE_REF_CASA.test(v))){
          let ref = v; const num = v.match(/\(?\s*(?:n[uú]mero|n[º°o]\.?)\s*(\d+[a-z]?)\s*\)?/i);
          if(num){ r.endereco = r.endereco || 'Casa ' + num[1]; ref = v.replace(num[0], ' ').replace(/\s{2,}/g, ' ').trim(); }
          juntarRef(ref);
        } else { const c = cortar(v); addEnd(c.end); if(c.resto) (RE_REF_INI.test(c.resto) ? juntarRef(c.resto) : r.obs.push(c.resto)); }
      }
      else if(campo === 'bairro') r.endereco = r.endereco ? r.endereco + ', ' + v : v;
      else if(campo === 'referencia') juntarRef(v);
      else if(campo === 'telefone'){ const m = v.match(RE_TEL); if(m) r.telefone = digitos(m[0]); else if(/n[aã]o|sem/i.test(v)) r.obs.push('Telefone: ' + v); }
      else if(campo === 'obs') r.obs.push(v);
      else if(campo === 'publicacao'){ r.publicacao = pubDoTexto(v) || v; rotuloPub = true; if(v.length > 40) r.obs.push(v); }
      else if(campo === 'companheiro') r.companheiro = v;
      else if(campo === 'convidado') r.convidado = v;
      else if(campo === 'data') r.data = dataTexto(v) || r.data;
      else if(campo === 'tipo') r.tipo = /estud|eb/i.test(v) ? 'estudo' : 'revisita';
      return;
    }
    // Sem rótulo
    if(i === 0 && !inicio && RE_CAB.test(t) && t.length < 60 && !RE_TEL.test(t) && !RE_TIPO.test(t)){ cabecalho = true; return; }
    const tp = t.match(RE_TIPO);
    if(tp){ r.tipo = /^(e|eb)/i.test(tp[1]) ? 'estudo' : 'revisita'; if(i === 0) inicio = true; t = t.slice(tp[0].length).trim(); if(!t || /^(iniciad[oa]s?|novo|nova|come[cç]ou|de hoje|marcad[oa])\W*$/i.test(t)) return; }
    const fs = frases(t);
    const sobra = fs.map(f => tratar(f, fs.length === 1)).filter(x => x && /[0-9A-Za-zÀ-ÿ]/.test(x)).map(x => x.replace(/^[\s,;:\-–—.]+/, ''));
    if(sobra.length){ const o = sobra.join(' ').replace(/\s{2,}/g, ' ').trim(); r.obs.push(o[0].toUpperCase() + o.slice(1)); }
  });
  const todo = r.original;
  if(!r.publicacao) r.publicacao = pubDoTexto(todo);
  if(!r.tipo && RE_ACEITOU.test(todo)) r.tipo = 'estudo';
  if(!r.data){ const d = dataNoTexto(todo); if(d){ r.data = d; origemData = 'texto'; } }
  // Sem nome: descrever ("Dono(a) do mercadinho João Variedades")
  if(!r.nome && (inicio || r.endereco || r.telefone)){
    const lj = todo.match(RE_DESC_LOJA), ps = todo.match(RE_DESC_PESSOA);
    if(lj){ const fem = /^(mercearia|lojinha|loja|banca|barbearia|padaria|oficina|lanchonete|farm|bodega|quitanda)/i.test(lj[1]); r.nome = 'Dono(a) d' + (fem ? 'a ' : 'o ') + lj[1].toLowerCase() + (lj[2] ? ' ' + tituloNome(lj[2]) : ''); r.avisos.push(['Nome não anotado: confira', 'ruim']); }
    else if(ps){ r.nome = tituloNome(ps[1]) + ' (nome não anotado)'; r.avisos.push(['Nome não anotado', 'ruim']); }
  }
  // Pedaço solto (continuação da mensagem anterior)
  if(!r.nome && !r.endereco && !r.telefone && !inicio){
    if(cabecalho && !r.obs.length) return null;
    return r.obs.length || q.continua || q.junto ? { soObs: r.obs, estudo: RE_ACEITOU.test(todo), pub: pubDoTexto(todo), q } : null;
  }
  if(!r.data){
    if(ctx.data){ r.data = ctx.data; r.avisos.push(['Data do título: ' + diaMes(ctx.data), 'bom']); }
    else if(msg.data){ r.data = msg.data; r.avisos.push(['Data da mensagem', 'bom']); }
    else { r.data = hoje(); r.avisos.push(['Sem data: usei hoje', '']); }
  } else if(origemData === 'texto') r.avisos.push(['Data do texto: ' + diaMes(r.data), 'bom']);
  if(!r.tipo && ctx.tipo) r.tipo = ctx.tipo;
  if(!r.convidado && ctx.convidado) r.convidado = ctx.convidado;
  if(!r.tipo){ r.tipo = 'revisita'; r.avisos.push(['Tipo não escrito: marquei revisita', '']); }
  // Quem continua: "Passei para X" > "saí com X e passei para ela" > rótulo Companheiro > "saí com X" > quem enviou.
  if(q.continua){ r.companheiro = q.continua; r.avisos.push(['Passado para ' + q.continua, 'bom']); }
  else if(q.paraJunto && q.junto){ r.companheiro = q.junto; r.avisos.push(['Passado para ' + q.junto, 'bom']); }
  else if(!r.companheiro && q.junto){ r.companheiro = q.junto; r.avisos.push(['Irmão: quem foi junto', '']); }
  if(r.companheiro){ r.companheiro = r.companheiro.split(/\s+e\s+|,|\//).map(s => s.trim()).filter(Boolean).map(casarIrmao).join(' e '); }
  if(!r.companheiro && msg.autor){ r.companheiro = casarIrmao(msg.autor); r.avisos.push(['Irmão: quem enviou a mensagem', '']); }
  if(/ e /.test(r.companheiro)){ const partes = r.companheiro.split(' e '); const eu = chaveIrmao(casarIrmao(msg.autor)).split(' ')[0]; const outro = partes.find(p => chaveIrmao(p).split(' ')[0] !== eu); r.avisos.push(['Dois irmãos citados: confira quem continua', '']); r.companheiro = casarIrmao(outro || partes[0]); }
  if(!r.companheiro) r.avisos.push(['Irmão que continua não citado', 'ruim']);
  if(!r.nome){ r.nome = r.endereco ? 'Morador(a) de ' + r.endereco.split(',')[0] : 'Sem nome'; r.avisos.push(['Nome não encontrado', 'ruim']); }
  r.endereco = r.endereco.replace(/,\s*n[º°o]?\.?\s*\?/gi, '').replace(/[\s,;.\-–—]*\b(?:tel(?:efone)?|contato|cel(?:ular)?|whats(?:app)?|zap|fone)\b\.?[\s:]*$/i, '').replace(/\s{2,}/g, ' ').trim(); if(r.endereco) r.endereco = r.endereco[0].toUpperCase() + r.endereco.slice(1);
  if(!r.endereco && !r.referencia) r.avisos.push(['Sem endereço', 'ruim']);
  if(!r.telefone) r.avisos.push(['Sem telefone', '']);
  r.obs = r.obs.join('\n');
  return r;
}
// ---------- relatos corridos ("Dia 7 - DANIEL: barbeiro, ...") ----------
// Muitos irmãos mandam um texto contado, sem "Nome:" nem "End.:". Este leitor separa por dia e por pessoa.
const MESES_EXT = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const RE_DIA = /^\s*dia\s+(\d{1,2})(?:\s*\/\s*(\d{1,2})|\s+de\s+([a-zçã]+))?\s*(?:[-–—:,.]+\s*|$)/i;
const MAI = '[A-ZÀ-ÖØ-Þ]', MIN = '[a-zß-öø-ÿ]';
const RE_PRIM = new RegExp('^((?:(?:Dona|D\\.|Sr\\.?|Sra\\.?|Seu|Irm[ãa])\\s+)?' + MAI + '{2,}(?:\\s+(?:D[AEO]S?\\s+|d[aeo]s?\\s+)?' + MAI + '{2,}){0,3}(?:\\s*\\([^)]{1,30}\\))?)\\s*(?::|[-–—]\\s|;|,)');
const RE_PRIM_T = new RegExp('^(' + MAI + MIN + '+(?:\\s+' + MAI + MIN + '+){0,3})\\s*:');
const RE_HONRA = new RegExp('\\b(Sr\\.|Sra\\.|Seu|Dona|D\\.)\\s+(' + MAI + '(?:' + MIN + '+|' + MAI + '+)(?:\\s+' + MAI + '(?:' + MIN + '+|' + MAI + '+))?)', 'g');
const RE_IRMAO = new RegExp('\\birm[aã](?:o|os|s)?\\s+(' + MAI + '[A-Za-zÀ-ÿ]+)', 'g');
const RE_END_INI = /(?:\bcasa\s+\d+[a-z]?\s*,?\s*)?\b(?:rua|r\.|av\.?|avenida|travessa|tv\.|trav\.?|estrada|pra[çc]a|beco|vila|c[oó]rrego|ladeira|alameda|conjunto|conj\.|loteamento|rodovia|largo|passagem|s[ií]tio)\s+(?=\S)/i;
const RE_VERBO = /(^|\s)(estava|estavam|estou|ficamos|ficou|fiquei|mostrei|mostramos|apesar|foi|foram|tem|gosta|disse|aceitou|j[aá]|onde|mas|pois|porque|que|com|irm[aã]o|enviei|falamos|conversamos)(\s|$)/i;
const RE_ESTUDO_SIM = /(iniciad[oa]s?|iniciamos|iniciou|come[cç]ou|come[cç]amos|aceitou|aceitaram)\s+(?:\S+\s+){0,3}?estudo|estudo\s+(?:foi\s+|j[aá]\s+)?(?:iniciad|come[cç]ad)|j[aá]\s+estuda|est[aá]\s+estudando/i;
const RE_COMECOU = /(iniciad[oa]s?|iniciamos|iniciou|come[cç]ou|come[cç]amos)\s+(?:\S+\s+){0,3}?estudo|estudo\s+(?:foi\s+|j[aá]\s+)?(?:iniciad|come[cç]ad)|j[aá]\s+estuda|est[aá]\s+estudando/i;
const RE_VOLTA = /(feit[ao]|realizad[ao]|iniciad[ao]|fizemos|voltamos|retornamos)[^.;(]{0,80}?\bdia\s+(\d{1,2})[^.;,()]*/gi;
const PARADAS = new Set(['NAO', 'SIM', 'EU', 'DIA', 'RUA', 'CASA', 'BIBLIA', 'JW', 'ORG', 'CAMPANHA', 'RECIFE', 'ESPECIAL', 'PREGACAO', 'DEZEMBRO', 'JANEIRO', 'OBS', 'TEL', 'END', 'EB', 'RV', 'OK', 'TJ', 'DE', 'DA', 'DO', 'EM', 'E']);
const PUBS_RELATO = [[/v[ií]deo[^.;]{0,50}estud/i, 'Vídeo sobre o estudo bíblico']].concat(PUBS);
const caixaAlta = w => w.length >= 2 && w === w.toUpperCase() && w !== w.toLowerCase();
const tituloNome = s => s.split(/(\s+|\(|\))/).map((w, i) => /^[A-Za-zÀ-ÿ]/.test(w) ? (i > 0 && /^(da|de|do|das|dos|e|o|a|marido|esposa|esposo|mulher|filh[oa]s?|m[aã]e|pai)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()) : w).join('');
const tituloCaixa = s => s.replace(/(^|[^A-Za-zÀ-ÿ])([A-ZÀ-ÖØ-Þ]{3,})(?=$|[^A-Za-zÀ-ÿ])/g, (m, a, w) => a + w[0] + w.slice(1).toLowerCase());
const chaveNome = s => semAcento(s).replace(/^(dona|sr|sra|seu|d)\.?\s+/, '').split(/[\s(]/)[0];
const ehRelato = linhas => linhas.some(l => RE_DIA.test(limparLinha(l))) && !linhas.some(l => /^\s*(nome|👤)\s*:/i.test(l));
function arrumar(s){
  s = s.replace(/\s+/g, ' ').replace(/\s+([,;.:)])/g, '$1').replace(/\(\s*\)/g, '').replace(/([,;:])(\s*[,;:.])+/g, '$1').replace(/^[\s\-–—\/,;:.]+|[\s\-–—\/,;:]+$/g, '').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : '';
}
function dataDia(d, mes, anterior){
  const ini = dataDe(CAMP.ini), fim = dataDe(CAMP.fim);
  const noMes = m => new Date(m >= ini.getMonth() + 1 ? ini.getFullYear() : fim.getFullYear(), m - 1, d);
  let dt;
  if(mes) dt = noMes(mes);
  else if(anterior){ const a = dataDe(anterior); dt = new Date(a.getFullYear(), a.getMonth() + (d < a.getDate() ? 1 : 0), d); }
  else dt = noMes(d >= ini.getDate() ? ini.getMonth() + 1 : fim.getMonth() + 1);
  return isoDe(dt);
}
const mesDoTexto = t => { const s = semAcento(t); const i = MESES_EXT.findIndex(m => new RegExp('\\b' + m + '\\b').test(s)); if(i >= 0) return i + 1; const n = s.match(/\b\d{1,2}\/(\d{1,2})\b/); return n ? +n[1] : 0; };
function acharEndereco(t){
  const m = t.match(RE_END_INI); if(!m) return null;
  let resto = t.slice(m.index);
  const corte = resto.search(/[;:]|\s[-–—]\s|\s\/\s|\.\s+[A-ZÀ-Ú]|\.$/);
  if(corte > 0) resto = resto.slice(0, corte);
  const partes = resto.split(',');
  let end = partes[0], tam = partes[0].length;
  for(const p of partes.slice(1)){ const q = p.trim(); if(!q || q.split(/\s+/).length > 4 || RE_VERBO.test(q) || /\d{4}/.test(q)) break; end += ', ' + q; tam += p.length + 1; }
  const bruto = t.substr(m.index, tam);
  let ref = '';
  end = end.replace(/\s*\(([^)]+)\)/g, (x, r) => { ref = ref ? ref + '; ' + r : r; return ''; }).replace(/\s+bairro\s+/i, ', ').trim();
  const casa = end.match(/^casa\s+(\d+[a-z]?)\s*,?\s*/i);
  if(casa){ const ps = end.slice(casa[0].length).split(/\s*,\s*/); ps[0] += ', casa ' + casa[1]; end = ps.join(', '); }
  return { bruto, endereco: tituloCaixa(end), referencia: tituloCaixa(ref) };
}
function irmaosDe(t){ const out = []; let m; RE_IRMAO.lastIndex = 0; while((m = RE_IRMAO.exec(t))){ const n = tituloNome(m[1]); if(!PARADAS.has(semAcento(m[1]).toUpperCase()) && !out.includes(n)) out.push(n); } return out; }
// Nomes escritos em CAIXA ALTA ou com Sr./Dona, fora as menções a irmãos e endereços.
function nomesNoTexto(t){
  const achados = [];
  let limpo = t.replace(RE_IRMAO, ' ');
  const end = acharEndereco(limpo); if(end) limpo = limpo.replace(end.bruto, ' ');
  let h; RE_HONRA.lastIndex = 0;
  while((h = RE_HONRA.exec(limpo))){ achados.push({ bruto: h[0], nome: tituloNome(h[1] + ' ' + h[2]) }); }
  limpo = limpo.replace(RE_HONRA, ' ');
  const pedacos = limpo.split(/([^A-Za-zÀ-ÿ']+)/);
  let run = [];
  const fecha = () => {
    const ws = run.filter(w => !PARADAS.has(semAcento(w).toUpperCase()) || run.length > 1);
    if(run.length && run.length <= 2 && ws.length && ws.some(w => w.length >= 3) && !run.every(w => PARADAS.has(semAcento(w).toUpperCase()))) achados.push({ bruto: run.join(' '), nome: tituloNome(run.join(' ')) });
    run = [];
  };
  pedacos.forEach((p, i) => {
    if(i % 2 === 1){ if(!/^ $/.test(p)) fecha(); return; }
    if(caixaAlta(p)) run.push(p); else fecha();
  });
  fecha();
  return achados;
}
function novoRelato(nome, data){ return { nome, tipo: '', data, endereco: '', referencia: '', telefone: '', publicacao: '', obs: '', companheiro: '', avisos: [], original: '', status: 'novo', voltas: [] }; }
function preencherRelato(r, txt, irmaosPar, msg){
  let t = txt;
  const end = acharEndereco(t);
  if(end){ r.endereco = end.endereco; if(end.referencia) r.referencia = end.referencia; t = t.replace(end.bruto, ' '); }
  const tel = t.match(new RegExp(RE_TEL.source));
  if(tel && digitos(tel[0]).length >= 8){ r.telefone = digitos(tel[0]); t = t.replace(tel[0], ' '); }
  t = t.replace(/\b(endere[cç]o|end\.)(\s+e\s+(celular|telefone|fone|tel\.?))?\s*:/gi, ' ').replace(/\b(fone|telefone|tel\.|celular|cel\.)\s*:?\s*(?=$|[\s;,.\/])/gi, ' ').replace(/\s\/\s/g, ' ');
  const irs = irmaosDe(txt); const ir = irs[0] || irmaosPar[0] || '';
  if(ir){ r.companheiro = casarIrmao(ir); if(irs.length > 1) r.avisos.push(['Mais de um irmão citado: confira quem continua', '']); }
  else if(msg.autor){ r.companheiro = casarIrmao(msg.autor); r.avisos.push(['Irmão: quem enviou a mensagem', '']); }
  else r.avisos.push(['Irmão não citado', 'ruim']);
  const pub = PUBS_RELATO.find(([re]) => re.test(txt)); if(pub) r.publicacao = pub[1];
  if(RE_ESTUDO_SIM.test(txt)){ r.tipo = 'estudo'; if(RE_COMECOU.test(txt)) r.status = 'andamento'; }
  else { r.tipo = 'revisita'; if(!/revisit|estud/i.test(txt)) r.avisos.push(['Tipo não escrito: marquei revisita', '']); }
  let v; RE_VOLTA.lastIndex = 0;
  while((v = RE_VOLTA.exec(txt))){
    const dv = dataDia(+v[2], 0, r.data); if(dv <= r.data || r.voltas.some(x => x.data === dv)) continue;
    const f = v[0], irm = irmaosDe(f)[0];
    const nota = (/estud/i.test(f) && /revisit/i.test(f) ? 'Revisita e início do estudo' : /estud/i.test(f) ? 'Estudo iniciado' : 'Revisita feita') + (irm ? ' com o irmão ' + irm : '');
    r.voltas.push({ data: dv, nota }); r.status = 'andamento';
  }
  if(/sen[aã]o me engano|se n[aã]o me engano|n[aã]o lembro o nome|acho que (se chama|o nome)/i.test(txt)) r.avisos.unshift(['Nome incerto: confira', 'ruim']);
  r.obs = arrumar(t);
}
const suavizarIrmaos = s => s.replace(/(irm[aã](?:o|os|s)?\s+)([A-ZÀ-ÖØ-Þ]{2,})(?![A-Za-zÀ-ÿ])/g, (m, a, w) => a + tituloNome(w));
function lerRelato(msg){
  const res = [];
  const linhas = msg.linhas.map(limparLinha);
  // Mês e ano vêm do título ("07 a 13 de dezembro"); o ano sempre é o da campanha.
  const iDia = linhas.findIndex(l => RE_DIA.test(l));
  const mesBase = mesDoTexto(linhas.slice(0, Math.max(iDia, 0)).join(' '));
  let dataAtual = '', diaMarcado = false;
  const pars = []; let cur = null;
  const fecha = () => { if(cur && cur.texto.trim()) pars.push(cur); cur = null; };
  linhas.forEach(l => {
    if(!l){ fecha(); return; }
    const d = l.match(RE_DIA);
    if(d){
      fecha();
      const mes = d[2] ? +d[2] : d[3] ? (MESES_EXT.indexOf(semAcento(d[3])) + 1) : (dataAtual ? 0 : mesBase);
      dataAtual = dataDia(+d[1], mes, dataAtual); diaMarcado = true;
      l = l.slice(d[0].length).trim(); if(!l) return;
    } else if(cur && (RE_PRIM.test(l) || RE_PRIM_T.test(l))) fecha();
    if(!diaMarcado) return; // título da mensagem
    if(!cur) cur = { data: dataAtual, texto: '' };
    cur.texto += (cur.texto ? ' ' : '') + l;
  });
  fecha();
  pars.forEach(p => {
    const t = p.texto, irmaosPar = irmaosDe(t);
    const prim = t.match(RE_PRIM) || t.match(RE_PRIM_T);
    const rotulo = prim && ROTULOS.some(([re]) => re.test(semAcento(prim[1]).trim()));
    if(prim && !rotulo && !/^(eu|nos|hoje|ontem|sai)$/i.test(semAcento(prim[1]))){
      const r = novoRelato(tituloNome(prim[1]), p.data);
      preencherRelato(r, t.slice(prim[0].length), irmaosPar, msg);
      r.original = t; res.push(r); return;
    }
    // Sem nome no começo: procurar nomes no meio do texto.
    const frases = t.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú])/);
    const pessoas = nomesNoTexto(t).map(c => {
      const ja = res.find(r => chaveNome(r.nome) === chaveNome(c.nome)) || null;
      return Object.assign(c, { atualiza: ja, frases: frases.filter(f => f.includes(c.bruto)) });
    });
    const novos = pessoas.filter(x => !x.atualiza);
    if(!pessoas.length){
      if(!/(voltar|revisit|estud|endere[cç]o|fone|\d{4}-?\d{4})/i.test(t)){ const ant = res[res.length - 1]; if(ant){ ant.obs = arrumar(ant.obs + '. ' + t); ant.original += '\n' + t; } return; }
      const desc = t.match(/\b(?:um|uma)\s+(motorista|senhora|senhor|jovem|rapaz|moça|moca|vizinh[oa]|homem|mulher|casal|comerciante|vendedora?|barbeiro|professora?|estudante|idos[oa])\b/i);
      const r = novoRelato(desc ? tituloNome(desc[1]) + ' (nome não anotado)' : 'Sem nome', p.data);
      r.avisos.push(['Nome não anotado', 'ruim']);
      preencherRelato(r, t, irmaosPar, msg); r.original = t; res.push(r); return;
    }
    const soltas = frases.filter(f => !pessoas.some(x => f.includes(x.bruto)));
    pessoas.forEach(x => {
      const txt = x.frases.concat(x.atualiza ? [] : soltas).join(' ') || t;
      if(x.atualiza){
        const r = x.atualiza, est = RE_ESTUDO_SIM.test(txt), ir = irmaosDe(txt)[0] || irmaosPar[0];
        if(est){ r.tipo = 'estudo'; if(RE_COMECOU.test(txt)) r.status = 'andamento'; }
        if(p.data > r.data && !r.voltas.some(v => v.data === p.data)){ r.voltas.push({ data: p.data, nota: (est ? 'Estudo iniciado' : 'Nova visita') + (ir ? ' com o irmão ' + ir : '') }); r.status = 'andamento'; }
        r.avisos.push(['Atualizado pelo relato de ' + diaMes(p.data), 'bom']);
        r.original += '\n' + t; return;
      }
      const r = novoRelato(x.nome, p.data);
      preencherRelato(r, txt, irmaosPar, msg);
      if(novos.length > 1) r.obs = arrumar(t.replace(/\b(endere[cç]o)\s*:/gi, ' '));
      const viz = /vizinh[oa]/i.test(txt) && pessoas.find(o => o !== x && (o.atualiza || {}).endereco);
      if(viz && !r.endereco){ r.referencia = 'Vizinho(a) de ' + viz.atualiza.nome + ' (' + viz.atualiza.endereco + ')'; r.avisos.push(['Endereço: vizinho de ' + viz.atualiza.nome, '']); }
      r.original = t; res.push(r);
    });
  });
  res.forEach(r => {
    r.obs = suavizarIrmaos(r.obs); r.voltas.sort((a, b) => a.data < b.data ? -1 : 1);
    r.avisos.unshift(['Data: ' + diaMes(r.data), 'bom']);
    if(r.status !== 'novo') r.avisos.push(['Situação: ' + ST[r.status].r, 'bom']);
    r.voltas.forEach(v => r.avisos.push(['Volta em ' + diaMes(v.data), 'bom']));
    if(!r.endereco && !r.referencia) r.avisos.push(['Sem endereço', 'ruim']);
    if(!r.telefone) r.avisos.push(['Sem telefone', '']);
  });
  return res;
}
function analisarTexto(txt){
  const res = [];
  // "Quinta 17/12" ou "Dia 18/12" sozinhos numa linha valem para os registros de baixo.
  // "Estudos iniciados por…" no começo diz que todos são estudos.
  const RE_CAB_DATA = /^(?:(?:segunda|ter[cç]a|quarta|quinta|sexta)(?:[\s-]*feira)?|s[aá]bado|domingo)?\s*,?\s*(?:dia\s+)?(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*[:.\-–—]?$/i;
  const RE_CAB_LISTA = /^(estudos|revisitas)\b(?!\s*(?:n[º°o]?\.?\s*)?\d)/i;
  let ctx = { data: '', tipo: '' }, autorAnt = null;
  lerMensagens(txt).forEach(msg => {
    if(msg.autor !== autorAnt){ ctx = { data: '', tipo: '' }; autorAnt = msg.autor; }
    if(ehRelato(msg.linhas)){ lerRelato(msg).forEach(r => { r.msgAutor = msg.autor; res.push(r); }); return; }
    blocos(msg.linhas).forEach(b => {
      const ls = b.slice();
      while(ls.length){ const d = limparLinha(ls[0]).match(RE_CAB_DATA); if(d && dataTexto(d[1])){ ctx.data = dataTexto(d[1]); ls.shift(); } else break; }
      if(!ls.length) return;
      const l0 = limparLinha(ls[0]);
      if(ls.length === 1 && RE_CAB_LISTA.test(l0) && !RE_TEL.test(l0) && l0.length > 8 && !/[:]\s*\S/.test(l0.slice(0, 20))){ ctx.tipo = /^estud/i.test(l0) ? 'estudo' : 'revisita';
        const quem = l0.match(/\b(?:iniciad[oa]s|feit[oa]s|come[cç]ad[oa]s)\s+(?:por|pel[oa])\s+(?:(?:o|a)\s+)?(?:irm[aã]o?\s+)?([^,.;:(\d]+)/i);
        ctx.convidado = quem ? quem[1].replace(/\s+[-–—].*$/, '').trim() : ''; ctx.numerada = false; if(quem) ctx.data = '';
        return;
      }
      // Acabou a lista numerada e começou outra mensagem ("Nome: ..."): o título não vale mais.
      if(b.num) ctx.numerada = true;
      else if(ctx.numerada && /^(nome|data|companheir|boa|bom|ol[aá]|estudo\s*\d|revisita\s*\d)/i.test(l0)) ctx = { data: ctx.data, tipo: '' };
      const r = extrair(ls, msg, { data: ctx.data, tipo: ctx.tipo, convidado: ctx.convidado, inicio: !!b.num });
      if(!r) return;
      if(r.soObs){
        const ant = res[res.length - 1];
        if(ant && ant.msgAutor === msg.autor){
          if(r.soObs.length){ ant.obs = (ant.obs ? ant.obs + '\n' : '') + r.soObs.join('\n'); }
          ant.original += '\n' + b.join('\n');
          if(r.estudo && ant.tipo !== 'estudo'){ ant.tipo = 'estudo'; ant.avisos = ant.avisos.filter(v => !/^Tipo não escrito/.test(v[0])); }
          if(r.pub && !ant.publicacao) ant.publicacao = r.pub;
          const novo = r.q.continua || (r.q.paraJunto && r.q.junto);
          if(novo){ ant.companheiro = casarIrmao(novo); ant.avisos = ant.avisos.filter(v => !/^Irmão/.test(v[0])); ant.avisos.push(['Passado para ' + novo, 'bom']); }
        }
        return;
      }
      r.msgAutor = msg.autor; res.push(r);
    });
  });
  // Possíveis repetidos (já no site ou na própria colagem)
  res.forEach((r, i) => {
    const dup = DB.registros.find(x => mesmoRegistro(x, r)) || res.slice(0, i).find(x => mesmoRegistro(x, r));
    r.incluir = true;
    if(dup){ r.avisos.unshift(['Parece repetido: ' + dup.nome + ' (' + diaMes(dup.data) + ')', 'ruim']); r.incluir = false; }
    r.status = r.status || 'novo';
  });
  return res;
}
function mesmoRegistro(a, b){
  const ta = digitos(a.telefone).slice(-8), tb = digitos(b.telefone).slice(-8);
  if(ta && ta === tb) return true;
  const n = s => semAcento(s).replace(/^(dona|sr|sra|seu)\.?\s+/, '').replace(/[^a-z ]/g, '').trim();
  const e = s => semAcento(s).replace(/[^a-z0-9]/g, '').slice(0, 14);
  return n(a.nome) && n(a.nome).split(' ')[0] === n(b.nome).split(' ')[0] && e(a.endereco) && e(a.endereco) === e(b.endereco);
}
function mostrarAchados(){
  const box = document.getElementById('imp-etapa2'), a = APP.achados;
  if(!box) return;
  document.getElementById('p1').className = 'passo ok'; document.getElementById('p2').className = 'passo on';
  if(!a.length){ box.innerHTML = '<div class="card vazio"><img src="garca-recorte.webp" alt=""><b>Não encontrei registros nesse texto</b>Confira se colou as mensagens com nome, endereço ou telefone.</div>'; return; }
  box.innerHTML = '<div class="cab-pagina" style="margin-top:8px"><div><h2 style="margin:0">' + a.length + ' registro' + (a.length === 1 ? ' encontrado' : 's encontrados') + '</h2><p class="sub" style="margin:4px 0 0">Confira e corrija o que precisar. Os campos já vêm preenchidos.</p></div><button class="mini-link" type="button" data-acao="marcar-todos">Marcar todos</button></div>' +
    dlConvidados() + a.map((r, i) => '<div class="achado surgir' + (r.incluir ? '' : ' fora') + '" style="--i:' + i + '" data-achado="' + i + '"><div class="achado-topo"><label class="check"><input type="checkbox" data-incluir="' + i + '"' + (r.incluir ? ' checked' : '') + '>' + esc(r.nome) + '</label><span class="tag ' + (r.tipo === 'estudo' ? 'tag-estudo' : 'tag-revisita') + '" data-tag-tipo="' + i + '">' + (r.tipo === 'estudo' ? 'Estudo' : 'Revisita') + '</span></div>' +
      '<div class="avisos">' + r.avisos.map(v => '<span class="av ' + v[1] + '">' + esc(v[0]) + '</span>').join('') + '</div>' +
      '<div class="grade"><div><label>Nome</label><input type="text" data-c="nome" data-i="' + i + '" value="' + esc(r.nome) + '"></div><div class="grade" style="gap:0 10px"><div><label>Tipo</label><select data-c="tipo" data-i="' + i + '"><option value="revisita"' + (r.tipo === 'revisita' ? ' selected' : '') + '>Revisita</option><option value="estudo"' + (r.tipo === 'estudo' ? ' selected' : '') + '>Estudo</option></select></div><div><label>Data</label><input type="date" data-c="data" data-i="' + i + '" value="' + r.data + '"></div></div>' +
      '<div><label>Endereço</label><input type="text" data-c="endereco" data-i="' + i + '" value="' + esc(r.endereco) + '"></div><div><label>Ponto de referência</label><input type="text" data-c="referencia" data-i="' + i + '" value="' + esc(r.referencia) + '"></div>' +
      '<div><label>Telefone</label><input type="tel" data-c="telefone" data-i="' + i + '" value="' + esc(r.telefone ? formatarTel(r.telefone) : '') + '"></div><div><label>Irmão que continua</label><input type="text" list="dl-companheiros" data-c="companheiro" data-i="' + i + '" value="' + esc(r.companheiro) + '"><div class="casa-box" data-casa="' + i + '">' + avisoIrmao(r.companheiro) + '</div></div>' +
      '<div class="inteiro"><label>Convidado que iniciou</label><input type="text" list="dl-convidados" data-c="convidado" data-i="' + i + '" value="' + esc(r.convidado || '') + '"></div>' +
      '<div><label>Publicação</label><input type="text" list="dl-publicacoes" data-c="publicacao" data-i="' + i + '" value="' + esc(r.publicacao) + '"></div><div><label>Observações</label><textarea data-c="obs" data-i="' + i + '">' + esc(r.obs) + '</textarea></div></div>' +
      '<details class="orig"><summary>Ver o texto original</summary><pre>' + esc(r.original) + '</pre></details></div>').join('') +
    '<div class="barra-imp"><span class="txt" id="imp-qtd"></span><button class="btn" type="button" data-acao="voltar-colar">Voltar</button><button class="btn btn-sol" type="button" data-acao="importar" id="btn-importar">' + icone('check') + 'Importar</button></div>';
  contarImport();
}
function contarImport(){
  const n = APP.achados.filter(r => r.incluir).length, el = document.getElementById('imp-qtd'), b = document.getElementById('btn-importar');
  if(el) el.textContent = n ? n + ' de ' + APP.achados.length + ' marcado' + (n === 1 ? '' : 's') + ' para importar' : 'Nenhum marcado';
  if(b){ b.disabled = !n; b.innerHTML = icone('check') + 'Importar ' + (n || ''); }
}

// ============================================================
// Ações (cliques)
// ============================================================
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-acao],[data-abrir],[data-f-tipo],[data-f-st],[data-semana],[data-ir-semana],[data-ir-filtro],[data-filtro],[data-vista],[data-mudar-st],[data-tipo],[data-st],[data-por-irmao],[data-papel],[data-incluir],[data-rel-sexo]');
  if(!el) return;
  const a = el.dataset.acao;
  if(el.dataset.papel){ document.querySelectorAll('.papel').forEach(p => p.classList.toggle('on', p === el)); return; }
  if(el.dataset.incluir != null){ const i = +el.dataset.incluir; APP.achados[i].incluir = el.checked; el.closest('.achado').classList.toggle('fora', !el.checked); contarImport(); return; }
  if(el.dataset.filtro){ e.preventDefault(); APP.f = Object.assign({ q: '', tipo: 'todos', st: 'todos', sem: 0, comp: '' }, JSON.parse(el.dataset.filtro)); location.hash = 'registros'; return; }
  if(el.dataset.irFiltro){ APP.f = Object.assign({ q: '', tipo: 'todos', st: 'todos', sem: 0, comp: '' }, JSON.parse(el.dataset.irFiltro)); if(location.hash === '#registros') redesenhar(); else location.hash = 'registros'; fecharModal(); return; }
  if(el.dataset.irSemana){ APP.sem = +el.dataset.irSemana; location.hash = APP.leitor ? 'leitura-semanas' : 'semanas'; return; }
  if(el.dataset.semana){ APP.sem = +el.dataset.semana; redesenhar(); const ab = document.querySelector('.aba.on'); if(ab) ab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: semMov() ? 'auto' : 'smooth' }); animarItens(document.getElementById('app')); return; }
  if(el.dataset.fTipo){ APP.f.tipo = el.dataset.fTipo; redesenhar(); animarItens(document.querySelector('.regs') || document.body); return; }
  if(el.dataset.fSt){ APP.f.st = el.dataset.fSt; redesenhar(); animarItens(document.querySelector('.regs') || document.body); return; }
  if(el.dataset.vista){ APP.vista = el.dataset.vista; try{ localStorage.setItem(LS + 'vista', APP.vista); }catch(x){} redesenhar(); animarItens(document.getElementById('app')); return; }
  if(el.dataset.abrir && !a){ abrirFicha(el.dataset.abrir); return; }
  if(el.dataset.mudarSt){
    const r = porId(el.dataset.id); r.status = el.dataset.mudarSt; salvar();
    el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); el.classList.add('pop');
    aviso('Situação: ' + ST[r.status].r + '.'); redesenhar(); return;
  }
  if(el.dataset.tipo && el.closest('.segmento')){ const f = el.closest('form'); f.dataset.tipo = el.dataset.tipo; el.parentNode.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); return; }
  if(el.dataset.st && el.closest('#r-st')){ const f = el.closest('form'); f.dataset.st = el.dataset.st; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); document.getElementById('r-st-d').textContent = ST[el.dataset.st].d; return; }
  if(el.dataset.relSexo != null){ APP.rel.sexo = el.dataset.relSexo; el.parentNode.querySelectorAll('[data-rel-sexo]').forEach(c => c.classList.toggle('on', c === el)); desenharRel(); return; }
  if(el.dataset.porIrmao){ document.getElementById('r-comp').value = el.dataset.porIrmao; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); return; }
  switch(a){
    case 'tema': alternarTema(); break;
    case 'fechar': fecharModal(); break;
    case 'novo': e.preventDefault(); abrirForm(); break;
    case 'mais-opcoes': e.preventDefault(); abrirMais(); break;
    case 'fechar-ir': fecharModal(); break;
    case 'editar': abrirForm(el.dataset.id); break;
    case 'sair':
      fecharModal();
      if(await confirmar({ titulo: 'Sair do site?', texto: 'Você vai precisar do e-mail e da senha para entrar de novo.', ok: 'Sair' })) sairDaConta();
      break;
    case 'sair-direto': sairDaConta(); break;
    case 'recarregar': location.reload(); break;
    case 'esqueci':
      abrirModal({ eyebrow: 'Entrar', titulo: 'Esqueci a senha', html: '<p style="margin-top:0"><b>Entra com nome de usuário?</b> Peça ao responsável pelos estudos uma senha nova. Ele cria na hora, pelo site.</p>' +
        '<form id="f-esqueci"><p class="hint"><b>Entra com e-mail (do Relatórios)?</b> Escreva o e-mail para receber um link de senha nova.</p><label for="q-email">E-mail</label><input type="email" id="q-email" autocapitalize="none" spellcheck="false" required><div class="rodape-modal"><button class="btn" type="button" data-acao="fechar">Fechar</button><button class="btn btn-primario" type="submit">Mandar o link</button></div></form>' });
      break;
    case 'recuperacao':
      abrirModal({ eyebrow: 'Verificação em duas etapas', titulo: 'Usar um código de recuperação', html: '<form id="f-recuperacao"><p class="hint" style="margin-top:0">São os códigos que você guardou ao ativar o aplicativo no Relatórios (por exemplo A1B2C3-D4E5F6). Cada um só funciona uma vez.</p><label for="k-cod">Código de recuperação</label><input type="text" id="k-cod" autocapitalize="characters" spellcheck="false" autocomplete="off" required><p class="erro" id="k-erro" role="alert"></p><div class="rodape-modal"><button class="btn" type="button" data-acao="fechar">Cancelar</button><button class="btn btn-primario" type="submit">Entrar</button></div></form>' });
      break;
    case 'gerar-senha': { const c = document.getElementById(el.closest('#f-senha-acesso') ? 's-senha' : 'a-senha'); c.value = senhaAleatoria(); break; }
    case 'copiar-credenciais': copiar(APP.credenciais || '', 'Usuário e senha copiados.'); break;
    case 'senha-acesso': {
      const m = APP.membros.find(x => x.user_id === el.dataset.id); if(!m) break;
      abrirModal({ eyebrow: 'Acesso de ' + (m.nome || m.login), titulo: 'Criar senha nova', html: '<form id="f-senha-acesso" data-id="' + m.user_id + '"><p class="hint" style="margin-top:0">Usuário: <b>' + esc(m.login) + '</b>. A senha antiga para de funcionar.</p>' +
        '<label for="s-senha">Senha nova</label><span class="senha-linha"><input type="text" id="s-senha" value="' + senhaAleatoria() + '" autocomplete="off" autocapitalize="none" spellcheck="false" minlength="8" required><button class="btn btn-pequeno" type="button" data-acao="gerar-senha">Gerar</button></span>' +
        '<label class="check"><input type="checkbox" id="s-trocar" checked><span>Pedir para trocar a senha no próximo acesso</span></label><p class="erro" id="s-erro" role="alert"></p>' +
        '<div class="rodape-modal"><button class="btn" type="button" data-acao="fechar">Cancelar</button><button class="btn btn-primario" type="submit">Salvar senha nova</button></div></form>' });
      break;
    }
    case 'remover-acesso': {
      const m = APP.membros.find(x => x.user_id === el.dataset.id); if(!m) break;
      if(await confirmar({ titulo: 'Tirar o acesso de ' + (m.nome || m.login || m.email) + '?', texto: 'A pessoa não vai mais conseguir entrar neste site. Os registros que ela fez continuam.', ok: 'Tirar acesso', perigo: true })){
        try{ chk(await sb.from('estudos_membros').delete().eq('congregacao_id', CONG).eq('user_id', m.user_id)); aviso('Acesso retirado.'); }catch(e){ aviso('Não consegui tirar o acesso agora.'); }
        recarregarMembros();
      }
      break;
    }
    case 'apagar': {
      const r = porId(el.dataset.id);
      if(await confirmar({ titulo: 'Apagar ' + r.nome + '?', texto: 'O registro e o histórico de voltas serão apagados. Isso não pode ser desfeito.', ok: 'Apagar', perigo: true })){ DB.registros = DB.registros.filter(x => x !== r); salvar(); fecharModal(); aviso('Registro apagado.'); redesenhar(); }
      break;
    }
    case 'registrar-volta': {
      const r = porId(el.dataset.id), d = document.getElementById('v-data').value || hoje();
      r.voltas = r.voltas || []; r.voltas.push({ data: d, nota: document.getElementById('v-nota').value.trim() }); r.voltas.sort((x, y) => x.data.localeCompare(y.data));
      r.status = document.getElementById('v-st').value; salvar(); aviso('Volta registrada.'); abrirFicha(r.id); redesenhar();
      break;
    }
    case 'virou-estudo': {
      const r = porId(el.dataset.id); r.tipo = 'estudo'; r.virouEstudo = true; if(r.status === 'novo' || r.status === 'naoenc') r.status = 'andamento';
      r.voltas = r.voltas || []; r.voltas.push({ data: hoje(), nota: 'A revisita virou estudo bíblico.' }); salvar(); aviso('Que bom! Agora é um estudo bíblico.'); abrirFicha(r.id); redesenhar();
      break;
    }
    case 'limpar-filtros': APP.f = { q: '', tipo: 'todos', st: 'todos', sem: 0, comp: '' }; redesenhar(); break;
    case 'copiar-lista': {
      const l = listaDaTela();
      copiar(textoLista(l, !ordemPorData()), 'Lista copiada (' + l.length + ').');
      break;
    }
    case 'pdf-formato': fazerPDF(el, el.dataset.f); break;
    case 'pdf-lista': {
      const l = listaDaTela();
      baixarPDF(el, l, 'Estudos e revisitas da campanha', 'Congregação ' + CAMP.cong + ' · Campanha Recife · ' + descFiltro(APP.f), 'estudos-e-revisitas-' + hoje() + '.pdf', !ordemPorData());
      break;
    }
    case 'pdf-semana': {
      const l = DB.registros.filter(r => semanaDe(r.data) === APP.sem).sort((x, y) => x.data.localeCompare(y.data) || x.criadoEm - y.criadoEm);
      baixarPDF(el, l, 'Estudos e revisitas · Semana ' + APP.sem, 'Congregação ' + CAMP.cong + ' · Campanha Recife · ' + faixaSem(APP.sem), 'estudos-e-revisitas-semana-' + APP.sem + '.pdf');
      break;
    }
    case 'pdf-tudo': {
      const l = DB.registros.slice().sort((x, y) => x.data.localeCompare(y.data) || x.criadoEm - y.criadoEm);
      baixarPDF(el, l, 'Estudos e revisitas da campanha', 'Congregação ' + CAMP.cong + ' · Campanha Recife · todos os registros', 'estudos-e-revisitas-' + hoje() + '.pdf');
      break;
    }
    case 'copiar-semana': copiar(textoSemana(APP.sem), 'Lista da semana copiada.'); break;
    case 'copiar-link': copiar(linkLeitura(), 'Link copiado.'); break;
    case 'copiar-csv': copiar(csv(), 'Planilha copiada. Cole no Google Planilhas.'); break;
    case 'copiar-resumo': copiar(resumoTexto(), 'Resumo copiado.'); break;
    case 'trocar-link':
      if(await confirmar({ titulo: 'Gerar um link novo?', texto: 'Quem tem o link atual deixa de conseguir abrir. Você vai precisar mandar o novo para essas pessoas.', ok: 'Gerar link novo' })){ DB.leitura.token = novoToken(); salvar(); aviso('Link novo gerado. O antigo já não abre mais.'); redesenhar(); }
      break;
    case 'instalar':
      if(APP.instalar){ APP.instalar.prompt(); APP.instalar.userChoice.finally(() => { APP.instalar = null; }); break; }
      abrirModal({ eyebrow: 'Aplicativo', titulo: 'Instalar no celular', html: '<div class="duas" style="gap:14px"><div class="caixa" style="margin:0"><b>Android (Chrome)</b><ol style="margin:6px 0 0;padding-left:20px"><li>Abra o site no Chrome.</li><li>Toque em Instalar quando aparecer o aviso, ou no menu ⋮ → Instalar app.</li></ol></div><div class="caixa" style="margin:0"><b>iPhone (Safari)</b><ol style="margin:6px 0 0;padding-left:20px"><li>Abra o site no Safari.</li><li>Toque em Compartilhar → Adicionar à Tela de Início.</li></ol></div></div>' });
      break;
    case 'cadastrar-irmao': formIrmao('', el.dataset.nome); break;
    case 'trazer-rel': trazerRelatorios(); break;
    case 'rel-todos': document.querySelectorAll('[data-rel]').forEach(c => APP.rel.marc.add(c.dataset.rel)); desenharRel(); break;
    case 'rel-trazer': {
      const n = APP.rel.marc.size;
      RELATORIOS.filter(p => APP.rel.marc.has(p.id)).forEach((p, k) => DB.companheiros.push({ id: 'c' + Date.now().toString(36) + k, nome: p.nome, tel: '', pub: p.id }));
      salvar(); fecharModal(); aviso(n + (n === 1 ? ' irmão trazido' : ' irmãos trazidos') + ' do Relatórios.'); redesenhar(); break;
    }
    case 'editar-irmao': formIrmao(el.dataset.id); break;
    case 'remover-irmao': {
      const c = DB.companheiros.find(x => x.id === el.dataset.id);
      if(await confirmar({ titulo: 'Remover ' + c.nome + '?', texto: 'Os registros dele continuam com o nome, só sai da lista de irmãos cadastrados.', ok: 'Remover', perigo: true })){ DB.companheiros = DB.companheiros.filter(x => x !== c); salvar(); fecharModal(); redesenhar(); }
      break;
    }
    case 'exemplo-zap': { const ta = document.getElementById('imp-texto'); ta.value = EXEMPLO_ZAP; DB.rascunho = EXEMPLO_ZAP; salvar(); ta.focus(); aviso('Exemplo colado. Agora toque em Identificar registros.'); break; }
    case 'limpar-zap': { const ta = document.getElementById('imp-texto'); ta.value = ''; DB.rascunho = ''; salvar(); APP.achados = []; document.getElementById('imp-etapa2').innerHTML = ''; document.getElementById('p1').className = 'passo on'; document.getElementById('p2').className = 'passo'; break; }
    case 'analisar': {
      const txt = document.getElementById('imp-texto').value;
      if(!txt.trim()){ aviso('Cole as mensagens primeiro.'); document.getElementById('imp-texto').focus(); return; }
      APP.achados = analisarTexto(txt); mostrarAchados();
      const box = document.getElementById('imp-etapa2'); if(box) box.scrollIntoView({ behavior: semMov() ? 'auto' : 'smooth', block: 'start' });
      break;
    }
    case 'marcar-todos': APP.achados.forEach(r => r.incluir = true); mostrarAchados(); break;
    case 'voltar-colar': document.getElementById('imp-texto').scrollIntoView({ behavior: 'smooth', block: 'center' }); document.getElementById('imp-texto').focus(); break;
    case 'importar': {
      const sel = APP.achados.filter(r => r.incluir); if(!sel.length) return;
      APP.novos = new Set();
      const veio = { relatorios: [], novo: [] };
      sel.forEach(r => { const nm = casarIrmao(r.companheiro), g = garantirIrmao(r.companheiro); if(g) veio[g].push(nm); });
      sel.forEach((r, k) => { const id = novoId() + k; APP.novos.add(id); DB.registros.push({ id, data: r.data, nome: r.nome, tipo: r.tipo, endereco: r.endereco, referencia: r.referencia, telefone: digitos(r.telefone), publicacao: r.publicacao, obs: r.obs, companheiro: casarIrmao(r.companheiro), convidado: String(r.convidado || '').trim(), status: r.status || 'novo', voltas: r.voltas || [], virouEstudo: false, origem: 'whatsapp', criadoEm: Date.now() + k }); });
      DB.rascunho = ''; APP.achados = []; salvar();
      document.getElementById('p2').className = 'passo ok'; document.getElementById('p3').className = 'passo ok';
      const extra = [veio.relatorios.length ? veio.relatorios.length + ' irmão' + (veio.relatorios.length === 1 ? '' : 's') + ' trazido' + (veio.relatorios.length === 1 ? '' : 's') + ' do Relatórios' : '', veio.novo.length ? veio.novo.length + ' irmão' + (veio.novo.length === 1 ? ' novo cadastrado' : 's novos cadastrados') : ''].filter(Boolean).join(' e ');
      aviso(sel.length + ' registro' + (sel.length === 1 ? ' importado' : 's importados') + (extra ? '. ' + extra + '.' : '!'));
      APP.f = { q: '', tipo: 'todos', st: 'todos', sem: 0, comp: '' };
      setTimeout(() => { location.hash = 'registros'; setTimeout(() => { const n = document.querySelector('.novo-imp'); if(n) n.scrollIntoView({ behavior: semMov() ? 'auto' : 'smooth', block: 'center' }); }, 450); }, 500);
      break;
    }
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id === 'rel-q'){ APP.rel.q = t.value; desenharRel(); return; }
  if(t.id === 'f-q'){ APP.f.q = t.value; const pos = t.selectionStart; redesenhar(); const n = document.getElementById('f-q'); n.focus(); n.setSelectionRange(pos, pos); return; }
  if(t.dataset.c != null && t.dataset.i != null){
    const r = APP.achados[+t.dataset.i]; r[t.dataset.c] = t.value;
    if(t.dataset.c === 'nome') t.closest('.achado').querySelector('.check').lastChild.textContent = t.value;
    if(t.dataset.c === 'companheiro'){ const b = document.querySelector('[data-casa="' + t.dataset.i + '"]'); if(b) b.innerHTML = avisoIrmao(t.value); }
    if(t.dataset.c === 'tipo'){ const tg = t.closest('.achado').querySelector('[data-tag-tipo]'); tg.className = 'tag ' + (t.value === 'estudo' ? 'tag-estudo' : 'tag-revisita'); tg.textContent = t.value === 'estudo' ? 'Estudo' : 'Revisita'; }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if(t.id === 'f-sem'){ APP.f.sem = +t.value; redesenhar(); animarItens(document.getElementById('app')); }
  if(t.id === 'f-ordem'){ APP.ordem = t.value; try{ localStorage.setItem(LS + 'ordem', APP.ordem); }catch(x){} redesenhar(); animarItens(document.querySelector('.regs') || document.body); }
  if(t.id === 'f-comp'){ APP.f.comp = t.value; redesenhar(); animarItens(document.getElementById('app')); }
  if(t.dataset.rel){ t.checked ? APP.rel.marc.add(t.dataset.rel) : APP.rel.marc.delete(t.dataset.rel); botaoRel(); return; }
  if(t.dataset.acessoPapel){
    (async () => { try{ chk(await sb.from('estudos_membros').update({ papel: t.value }).eq('congregacao_id', CONG).eq('user_id', t.dataset.acessoPapel)); aviso('Perfil alterado.'); }catch(x){ aviso('Não consegui mudar o perfil agora.'); } recarregarMembros(); })();
    return;
  }
  if(t.dataset.leitura){ DB.leitura[t.dataset.leitura] = t.checked; salvar(); aviso(t.checked ? 'Vai aparecer no link de leitura.' : 'Fica escondido no link de leitura.'); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if(f.id === 'f-entrar') formEntrar(f);
  if(f.id === 'f-codigo') formCodigo(f);
  if(f.id === 'f-nova-senha') formNovaSenha(f);
  if(f.id === 'f-esqueci') formEsqueci(f);
  if(f.id === 'f-recuperacao') formRecuperacao(f);
  if(f.id === 'f-acesso') formAcesso(f);
  if(f.id === 'f-senha-acesso') formSenhaAcesso(f);
  if(f.id === 'f-reg') salvarForm(f);
  if(f.id === 'f-irmao'){
    const nome = document.getElementById('i-nome').value.trim(), tel = digitos(document.getElementById('i-tel').value);
    if(!nome){ document.getElementById('i-erro').textContent = 'Escreva o nome.'; return; }
    if(f.dataset.id){ const c = DB.companheiros.find(x => x.id === f.dataset.id), antigo = c.nome; Object.assign(c, { nome, tel }); DB.registros.forEach(r => { if(r.companheiro === antigo) r.companheiro = nome; }); }
    else { const g = acharIrmao(nome); DB.companheiros.push({ id: 'c' + Date.now().toString(36), nome: g.como === 'relatorios' ? g.pub.nome : nome, tel, pub: g.como === 'relatorios' ? g.pub.id : null }); }
    salvar(); fecharModal(); aviso('Irmão salvo.'); redesenhar();
  }
});
const ocupado = (f, on, txt) => { const b = f.querySelector('button[type=submit]'); if(!b) return; if(on){ b.dataset.txt = b.innerHTML; b.innerHTML = txt || 'Aguarde…'; } else if(b.dataset.txt) b.innerHTML = b.dataset.txt; b.disabled = on; };
async function formEntrar(f){
  const erro = document.getElementById('e-erro'); erro.textContent = ''; ocupado(f, true, 'Entrando…');
  const { error } = await sb.auth.signInWithPassword({ email: emailDe(document.getElementById('e-email').value), password: document.getElementById('e-senha').value });
  if(error){ ocupado(f, false); erro.textContent = /invalid/i.test(error.message) ? 'Usuário ou senha incorretos.' : /confirm/i.test(error.message) ? 'Confirme o e-mail pelo link que chegou na sua caixa de entrada.' : 'Não consegui entrar agora. Confira a internet e tente de novo.'; return; }
  await concluirEntrada();
}
async function formCodigo(f){
  const erro = document.getElementById('c-erro'), code = document.getElementById('c-cod').value.replace(/\D/g, '');
  erro.textContent = ''; if(code.length !== 6){ erro.textContent = 'O código tem 6 números.'; return; }
  ocupado(f, true, 'Conferindo…');
  const fs = ((await sb.auth.mfa.listFactors()).data || {}).totp || [];
  let ok = false;
  for(const x of fs.filter(x => x.status === 'verified')){ const r = await sb.auth.mfa.challengeAndVerify({ factorId: x.id, code }); if(!r.error){ ok = true; break; } }
  if(!ok){ ocupado(f, false); erro.textContent = 'Código incorreto ou vencido. Espere o próximo código e confira se a hora do celular está certa.'; return; }
  if(document.getElementById('c-confiar').checked){ try{ await sb.rpc('confiar_dispositivo', { token: tokenDispositivo(), nome: nomeAparelho(), dias: 30 }); }catch(e){} }
  APP.estado = null; await concluirEntrada();
}
async function formRecuperacao(f){
  const erro = document.getElementById('k-erro'); erro.textContent = ''; ocupado(f, true, 'Conferindo…');
  const r = await sb.rpc('usar_codigo_recuperacao', { codigo: document.getElementById('k-cod').value, token: tokenDispositivo(), nome: nomeAparelho(), dias: 1 });
  if(r.error || !r.data){ ocupado(f, false); erro.textContent = 'Esse código não vale. Confira e tente outro.'; return; }
  fecharModal(); aviso('Código aceito. Lembre de gerar códigos novos no Relatórios.'); APP.estado = null; await concluirEntrada();
}
async function formNovaSenha(f){
  const a = document.getElementById('n-senha').value, b = document.getElementById('n-senha2').value, erro = document.getElementById('n-erro');
  erro.textContent = '';
  if(a.length < 8){ erro.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return; }
  if(a !== b){ erro.textContent = 'As duas senhas não são iguais.'; return; }
  ocupado(f, true, 'Salvando…');
  const { error } = await sb.auth.updateUser({ password: a, data: { trocar_senha: false } });
  if(error){ ocupado(f, false); erro.textContent = /aal2|mfa/i.test(error.message) ? 'Sua conta usa o aplicativo autenticador: crie a senha nova pelo Relatórios.' : /same|different/i.test(error.message) ? 'Escolha uma senha diferente da anterior.' : 'Não consegui salvar a senha. Tente de novo.'; return; }
  APP.novaSenha = false; APP.provisoria = false; aviso('Senha criada.'); await concluirEntrada();
}
async function formEsqueci(f){
  ocupado(f, true, 'Mandando…');
  await sb.auth.resetPasswordForEmail(document.getElementById('q-email').value.trim(), { redirectTo: location.origin + '/' });
  fecharModal(); aviso('Se esse e-mail tiver acesso, chega uma mensagem com o link. Olhe também o spam.');
}
async function formAcesso(f){
  const erro = document.getElementById('a-erro'); erro.textContent = '';
  const nome = document.getElementById('a-nome').value.trim(), login = document.getElementById('a-login').value.trim().toLowerCase(), senha = document.getElementById('a-senha').value, trocar = document.getElementById('a-trocar').checked;
  if(!/^[a-z0-9._-]{3,30}$/.test(login)){ erro.textContent = 'O nome de usuário precisa ter de 3 a 30 caracteres: letras minúsculas sem acento, números, ponto, hífen ou _.'; return; }
  if(senha.length < 8){ erro.textContent = 'A senha precisa ter pelo menos 8 caracteres. Toque em Gerar para criar uma.'; return; }
  ocupado(f, true, 'Criando…');
  try{
    await chamarAcessos({ acao: 'criar', nome, login, senha, trocar, papel: document.getElementById('a-papel').value });
    await recarregarMembros();
    mostrarCredenciais(nome, login, senha, trocar);
  }catch(e){ ocupado(f, false); erro.textContent = e.message; }
}
async function formSenhaAcesso(f){
  const erro = document.getElementById('s-erro'), senha = document.getElementById('s-senha').value, trocar = document.getElementById('s-trocar').checked;
  erro.textContent = '';
  if(senha.length < 8){ erro.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return; }
  ocupado(f, true, 'Salvando…');
  try{
    await chamarAcessos({ acao: 'senha', user_id: f.dataset.id, senha, trocar });
    const m = APP.membros.find(x => x.user_id === f.dataset.id) || {};
    mostrarCredenciais(m.nome || m.login, m.login, senha, trocar);
  }catch(e){ ocupado(f, false); erro.textContent = e.message; }
}
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id === 'a-nome'){ const l = document.getElementById('a-login'); if(l && !l.dataset.mexeu) l.value = loginSugerido(t.value); }
  if(t.id === 'a-login') t.dataset.mexeu = '1';
});
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  if(document.getElementById('dialogo-fundo').style.display === 'flex') document.getElementById('d-nao').click();
  else if(document.getElementById('modal-fundo').style.display === 'flex') fecharModal();
});
document.getElementById('modal-fundo').addEventListener('click', e => { if(e.target.id === 'modal-fundo') fecharModal(); });

addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.instalar = e; });
if('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
iniciar();
}
