/* Cadastros da página do suco (/suco/), guardados no Netlify Blobs.
   Não depende do Netlify Forms. A página envia para POST /api/suco.
   Lista para o João: GET /api/suco?chave=CHAVE (a chave fica fora do repositório; aqui só o hash dela).
   Planilha: acrescente &formato=csv. */
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const HASH_CHAVE = '329edaf1bd668c4c04907f91a28f02f3447d672fe825500be9b06e2fd8aa7ff0';
const CAMPOS = ['origem', 'codigo', 'objetivo', 'valor', 'nome', 'whatsapp', 'consentimento'];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* contra injeção de fórmula no Excel */
const cel = (s) => { s = String(s ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
const hora = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

export default async (req) => {
  const store = getStore('suco');
  if (req.method === 'POST') {
    try {
      const txt = (await req.text()).slice(0, 4000);
      const p = new URLSearchParams(txt);
      if (p.get('empresa')) return new Response('ok');             /* robô (campo escondido preenchido) */
      const d = { data: new Date().toISOString() };
      for (const k of CAMPOS) d[k] = (p.get(k) || '').slice(0, 80);
      if (!/^SUCO-\d{4}$/.test(d.codigo) || !d.nome) return new Response('dados inválidos', { status: 400 });
      await store.setJSON(Date.now() + '-' + d.codigo + '-' + Math.random().toString(36).slice(2, 6), d);
      return new Response('ok');
    } catch (e) { console.error('suco POST', e); return new Response('erro', { status: 500 }); }
  }
  const url = new URL(req.url);
  const chave = url.searchParams.get('chave') || '';
  if (createHash('sha256').update(chave).digest('hex') !== HASH_CHAVE) return new Response('Não encontrado', { status: 404 });
  const { blobs } = await store.list();
  const itens = (await Promise.all(blobs.map((b) => store.get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => b.data.localeCompare(a.data));
  const head = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  if (url.searchParams.get('formato') === 'csv') {
    const linhas = [['data', ...CAMPOS].map(cel).join(';'), ...itens.map((d) => [hora(d.data), ...CAMPOS.map((k) => d[k])].map(cel).join(';'))];
    return new Response('\ufeff' + linhas.join('\r\n'), { headers: { ...head, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="cadastros-suco.csv"' } });
  }
  const linhas = itens.map((d) => '<tr><td>' + esc(hora(d.data)) + '</td><td><b>' + esc(d.nome) + '</b><br>' + esc(d.whatsapp) + '</td><td>' + esc(d.codigo) + '</td><td>' + esc(d.objetivo) + '<br>' + esc(d.valor) + '</td></tr>').join('');
  const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cadastros do suco</title><style>body{font:15px system-ui,sans-serif;margin:0;padding:16px;background:#111113;color:#f2f2f3}h1{font-size:22px;margin:0 0 4px}p{color:#9a9da3;margin:0 0 14px}table{border-collapse:collapse;width:100%}td{border-top:1px solid #3a3b41;padding:10px 6px;vertical-align:top}a{color:#ff5c63}</style></head><body><h1>Cadastros do suco: ' + itens.length + '</h1><p>Mais recentes primeiro. <a href="?chave=' + encodeURIComponent(chave) + '&formato=csv">Baixar planilha</a></p><table>' + (linhas || '<tr><td>Nenhum cadastro ainda.</td></tr>') + '</table></body></html>';
  return new Response(html, { headers: { ...head, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } });
};

export const config = { path: '/api/suco' };
