/* Página do QR da tampa (Suco Tio João). Mesmo formato do teste da página inicial, em 3 etapas.
   O suco só é liberado para quem envia a mensagem no WhatsApp: o código vai dentro da mensagem,
   a resposta automática do WhatsApp Business confirma, e a pessoa mostra a conversa na banca.
   Cada envio também é contado no Netlify Forms (formulário "suco"). */
(function(){
'use strict';
var WA_NUMBER = '5516981100028';
var GA_ID = 'GTM-PMTLQ6TH';
var KEY = 'jm_suco';
var ENVIAR_NETLIFY = true;   /* false só na prévia */

/* Cartas reais da Ademicon (simulador AVA PRO, loja Alto da Boa Vista, 16/12/2026) */
var OBJ = [
  ['imovel', 'Imóvel', 'Casa, apartamento, terreno ou construção.'],
  ['carro', 'Carro', 'Novo ou seminovo, utilitário ou caminhão.'],
  ['moto', 'Moto', 'Nova ou seminova.'],
  ['servicos', 'Serviços', 'Viagem, festa, estudos ou procedimentos.']
];
var VALORES = {
  imovel: { h: 'As cartas de imóvel vão de R$ 80 mil a R$ 1,3 milhão.', o: ['R$ 80 mil a R$ 150 mil', 'R$ 150 mil a R$ 300 mil', 'R$ 300 mil a R$ 600 mil', 'R$ 600 mil a R$ 1,3 milhão'] },
  carro: { h: 'As cartas de veículo vão até R$ 644 mil.', o: ['Até R$ 100 mil', 'R$ 100 mil a R$ 200 mil', 'R$ 200 mil a R$ 400 mil', 'R$ 400 mil a R$ 644 mil'] },
  moto: { h: 'As cartas de moto começam em R$ 15,6 mil.', o: ['R$ 15,6 mil a R$ 30 mil', 'R$ 30 mil a R$ 60 mil', 'Acima de R$ 60 mil'] },
  servicos: { h: 'As cartas de serviços vão de R$ 15 mil a R$ 33,4 mil.', o: ['R$ 15 mil a R$ 25 mil', 'R$ 25 mil a R$ 33,4 mil'] }
};
var NAO_SEI = 'Ainda não sei';

var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
var form = $('#tq'), body = $('#tq-body'); if (!form || !body) return;

var origem = 'sem-origem', ref = '';
try {
  var qs = new URLSearchParams(location.search);
  origem = (qs.get('origem') || 'sem-origem').replace(/[^\w-]/g, '').slice(0, 30) || 'sem-origem';
  /* indicação: link /suco/?origem=indicacao&ref=SUCO-1234 enviado por quem já pegou o suco */
  ref = (qs.get('ref') || '').toUpperCase(); if (!/^SUCO-\d{4}$/.test(ref)) ref = '';
} catch (e) {}
if (ref) { origem = 'indicacao'; var aviso = document.getElementById('sc-indicado'); if (aviso) aviso.hidden = false; }

/* Google Analytics só para quem já aceitou os cookies no site (LGPD) */
window.dataLayer = window.dataLayer || [];
function gtag(){ window.dataLayer.push(arguments); }
try {
  if (GA_ID && localStorage.getItem('jm_cookies') === 'sim') {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s); gtag('js', new Date());
  }
} catch (e) {}

function novoCodigo(){ var n = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(n); return 'SUCO-' + String(1000 + n[0] % 9000); }
/* contra injeção de fórmula quando a lista for aberta no Excel */
function limpo(v){ v = String(v || '').trim().replace(/\s+/g, ' ').slice(0, 60); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function rotulo(k){ var o = OBJ.filter(function(x){ return x[0] === k; })[0]; return o ? o[1] : ''; }

var S = { step: 0, obj: '', valor: '', nome: '', wa: '', codigo: '' };
try { var salvo = JSON.parse(localStorage.getItem(KEY) || 'null'); if (salvo && salvo.codigo) { S.codigo = salvo.codigo; if (salvo.enviado && VALORES[salvo.obj]) { S.obj = salvo.obj; S.valor = salvo.valor; S.nome = salvo.nome; S.wa = salvo.wa || ''; S.step = 3; } } } catch (e) {}
function guardar(enviado){ try { localStorage.setItem(KEY, JSON.stringify({ codigo: S.codigo, obj: S.obj, valor: S.valor, nome: S.nome, wa: S.wa, enviado: !!enviado })); } catch (e) {} }

function waLink(){
  var msg = 'Oi João! Aqui é ' + S.nome.replace(/^'/, '') + '. Provei o Suco Tio João e quero meu suco de 300 ml!\n\n' +
    'Código do suco: ' + S.codigo + (ref && ref !== S.codigo ? '\nIndicado por: ' + ref : '') + '\nQuero conquistar: ' + rotulo(S.obj) + '\nValor aproximado: ' + S.valor + '\n\nPode me mandar a simulação?';
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
}
function digitos(v){ var d = String(v || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d.slice(0, 11); }
function fmtTel(d){ return d.length > 6 ? '(' + d.slice(0,2) + ') ' + d.slice(2, d.length === 11 ? 7 : 6) + '-' + d.slice(d.length === 11 ? 7 : 6) : d.length > 2 ? '(' + d.slice(0,2) + ') ' + d.slice(2) : d; }
function linkIndicar(){
  var url = location.origin + location.pathname + '?origem=indicacao&ref=' + encodeURIComponent(S.codigo);
  if (!/^https?:/.test(url)) url = 'https://joaomaiaconsorcios.netlify.app/suco/?origem=indicacao&ref=' + encodeURIComponent(S.codigo);
  return 'https://wa.me/?text=' + encodeURIComponent('Peguei um Suco Tio João de graça! É só fazer uma simulação rápida pelo link, mandar no WhatsApp do João e me encontrar na banca hoje pra pegarmos juntos. São só 60 sucos: ' + url);
}
function opcoes(lista, atual){
  return '<div class="tq-opts" role="group">' + lista.map(function(o){
    return '<button type="button" class="tq-opt" data-v="' + esc(o[0]) + '" aria-pressed="' + (atual === o[0]) + '"><span class="sc-op">' + esc(o[1]) + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</span><span aria-hidden="true">→</span></button>';
  }).join('') + '</div>';
}
function render(foco){
  var s = S.step; $('#tq-prog').style.width = (Math.min(s, 3) / 3 * 100) + '%';
  var h = '';
  if (s === 0) {
    h = '<span class="mono tq-n">Pergunta 1 de 3</span><h3 class="tq-q">O que você quer conquistar?</h3>' + opcoes(OBJ, S.obj);
  } else if (s === 1) {
    var v = VALORES[S.obj];
    h = '<span class="mono tq-n">Pergunta 2 de 3</span><h3 class="tq-q">Qual o valor aproximado?</h3><p class="micro">' + esc(v.h) + '</p>' +
      opcoes(v.o.concat([NAO_SEI]).map(function(x){ return [x, x]; }), S.valor) + '<button type="button" class="tq-back" data-back>← Voltar</button>';
  } else if (s === 2) {
    h = '<span class="mono tq-n">Pergunta 3 de 3</span><h3 class="tq-q">Para quem eu mando a simulação?</h3>' +
      '<ul class="tq-sum"><li><span>Objetivo</span>' + esc(rotulo(S.obj)) + '</li><li><span>Valor</span>' + esc(S.valor) + '</li></ul>' +
      '<div class="field"><label for="sc-nome">Seu nome</label><input id="sc-nome" autocomplete="given-name" maxlength="60" placeholder="Como posso te chamar?" value="' + esc(S.nome.replace(/^'/, '')) + '"></div>' +
      '<div class="field"><label for="sc-wa">Seu WhatsApp</label><input id="sc-wa" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="16" placeholder="(16) 99999-9999" value="' + esc(S.wa) + '"></div>' +
      '<label class="tq-ok"><input type="checkbox" id="sc-ok"> <span>Concordo em enviar estas respostas pelo WhatsApp, conforme a <a href="/privacidade/" target="_blank" rel="noopener">política de privacidade</a>.</span></label>' +
      '<p class="tq-ok-err" id="sc-err" role="alert" hidden></p>' +
      '<a class="btn btn-orange" id="sc-enviar" data-cta="suco-enviar" href="#" target="_blank" rel="noopener">Liberar meu suco no WhatsApp</a>' +
      '<p class="micro sc-c">O código do seu suco vai junto na mensagem.</p><button type="button" class="tq-back" data-back>← Voltar</button>';
  } else {
    h = '<span class="mono tq-n">Falta só um passo</span><h3 class="tq-q tq-r">' + esc(S.nome.replace(/^'/, '').split(' ')[0]) + ', envie a mensagem e pegue seu suco.</h3>' +
      '<ol class="sc-lista"><li><span><b>Toque em enviar</b> na mensagem que abriu no WhatsApp. Ela já tem o código do seu suco.</span></li>' +
      '<li><span>Você recebe a <b>minha resposta</b> confirmando o brinde.</span></li>' +
      '<li><span><b>Mostre a conversa na banca</b> do Suco Tio João e retire seu suco de 300 ml.</span></li></ol>' +
      '<a class="btn btn-orange" data-cta="suco-reabrir" href="' + esc(waLink()) + '" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a>' +
      '<div class="sc-ind"><b>Traga um amigo e ganhe mais um suco</b><p>Mande o link para um amigo. Venham <b>juntos à banca, hoje</b>: quando ele mostrar a mensagem dele com o seu código <b>' + esc(S.codigo) + '</b>, você leva mais um suco de 300 ml.</p>' +
      '<a class="btn btn-line" data-cta="suco-indicar" href="' + esc(linkIndicar()) + '" target="_blank" rel="noopener">Indicar um amigo</a><p class="micro">Vale só hoje, 1 suco extra por pessoa, enquanto durar o estoque.</p></div>' +
      '<p class="micro sc-c">Pela mesma conversa eu te mando a sua simulação, sem compromisso.</p><button type="button" class="tq-back" data-back>← Corrigir minhas respostas</button>';
  }
  body.innerHTML = '<div class="tq-anim">' + h + '</div>';
  if (foco) { var t = $('.tq-q', body); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } $('#simulador').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  if (s === 2) ligarEnvio();
}
function erro(msg, campo){ var p = $('#sc-err'); p.textContent = msg; p.hidden = false; if (campo) campo.focus(); }

function ligarEnvio(){
  var nome = $('#sc-nome'), tel = $('#sc-wa'), ok = $('#sc-ok'), b = $('#sc-enviar');
  tel.addEventListener('input', function(){ tel.value = fmtTel(digitos(tel.value)); $('#sc-err').hidden = true; });
  nome.addEventListener('input', function(){ $('#sc-err').hidden = true; });
  ok.addEventListener('change', function(){ $('#sc-err').hidden = true; });
  nome.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); b.click(); } });
  /* o botão é um link para o WhatsApp: valida, monta a mensagem e deixa o celular abrir o app */
  b.addEventListener('click', function(e){
    var n = limpo(nome.value);
    if (n.length < 2) { e.preventDefault(); return erro('Escreva o seu nome.', nome); }
    var d = digitos(tel.value);
    if (d.length < 10) { e.preventDefault(); return erro('Confira o seu WhatsApp, com DDD.', tel); }
    if (!ok.checked) { e.preventDefault(); return erro('Marque a caixa acima para continuar.', ok); }
    S.nome = n; S.wa = fmtTel(d); if (!S.codigo) S.codigo = novoCodigo();   /* mesmo celular, mesmo código: 1 suco por pessoa */
    b.href = waLink(); guardar(true);
    if (ENVIAR_NETLIFY) {
      var corpo = new URLSearchParams({ 'form-name': 'suco', origem: origem, codigo: S.codigo, objetivo: rotulo(S.obj), valor: S.valor, nome: n, whatsapp: S.wa, indicado_por: ref && ref !== S.codigo ? ref : '', consentimento: 'sim', empresa: form.empresa.value }).toString();
      var foi = false;
      try { foi = navigator.sendBeacon && navigator.sendBeacon('/', new Blob([corpo], { type: 'application/x-www-form-urlencoded' })); } catch (x) {}
      if (!foi) { try { fetch('/', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo }); } catch (x) {} }
    }
    gtag('event', 'suco_whatsapp', { origem: origem, objetivo: S.obj, valor: S.valor, pagina: location.pathname });
    setTimeout(function(){ S.step = 3; render(true); }, 300);
  });
}

body.addEventListener('click', function(e){
  var o = e.target.closest('.tq-opt');
  if (o) {
    var v = o.getAttribute('data-v'); o.setAttribute('aria-pressed', 'true');
    if (S.step === 0) { if (S.obj !== v) S.valor = ''; S.obj = v; } else S.valor = v;
    setTimeout(function(){ S.step++; render(true); }, 180); return;
  }
  if (e.target.closest('[data-back]')) { S.step = S.step === 3 ? 2 : Math.max(0, S.step - 1); render(true); }
});
form.addEventListener('submit', function(e){ e.preventDefault(); });
render(false);
})();
