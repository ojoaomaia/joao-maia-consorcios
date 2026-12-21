/* Página do QR da tampa (Suco Tio João). Envia o cadastro para o Netlify Forms (formulário "suco")
   e mostra o cupom para retirar o suco na banca. */
(function(){
'use strict';
var WA_NUMBER = '5516981100028';
var GA_ID = 'GTM-PMTLQ6TH';
var KEY = 'jm_suco';

var $ = function(s){ return document.querySelector(s); };
var form = $('#f-suco'); if (!form) return;

/* origem do QR: /suco/?origem=tampa (só letras, números e hífen) */
var origem = 'sem-origem';
try { origem = (new URLSearchParams(location.search).get('origem') || 'sem-origem').replace(/[^\w-]/g, '').slice(0, 30) || 'sem-origem'; } catch (e) {}
$('#f-origem').value = origem;

/* Google Analytics só para quem já aceitou os cookies no site (LGPD). Sem aviso de cookies aqui, para a página ficar leve. */
window.dataLayer = window.dataLayer || [];
function gtag(){ window.dataLayer.push(arguments); }
try {
  if (GA_ID && localStorage.getItem('jm_cookies') === 'sim') {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s); gtag('js', new Date());
  }
} catch (e) {}

/* código do cupom com gerador criptográfico */
function novoCupom(){
  var n = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(n);
  return 'SUCO-' + String(1000 + n[0] % 9000);
}
/* contra injeção de fórmula quando a lista for aberta no Excel */
function limpo(v){ v = String(v || '').trim().replace(/\s+/g, ' '); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function digitos(v){ var d = String(v || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d; }
function fmtTel(d){ return d.length === 11 ? '(' + d.slice(0,2) + ') ' + d.slice(2,7) + '-' + d.slice(7) : d.length === 10 ? '(' + d.slice(0,2) + ') ' + d.slice(2,6) + '-' + d.slice(6) : d; }

/* máscara do WhatsApp enquanto digita */
var tel = $('#f-wa');
tel.addEventListener('input', function(){
  var d = digitos(tel.value).slice(0, 11), o = d;
  if (d.length > 2) o = '(' + d.slice(0,2) + ') ' + d.slice(2);
  if (d.length > 7) o = '(' + d.slice(0,2) + ') ' + d.slice(2, d.length === 11 ? 7 : 6) + '-' + d.slice(d.length === 11 ? 7 : 6);
  tel.value = o;
});

function waLink(d){
  var msg = 'Oi João! Aqui é ' + d.nome + '. Peguei o Suco Tio João (cupom ' + d.cupom + ').' +
    (d.objetivo ? '\nQuero a simulação para: ' + d.objetivo + (d.valor ? ', ' + d.valor : '') + '.' : '\nQuero a minha simulação.');
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
}
function mostrarCupom(d, falhou){
  $('#passo-form').hidden = true; $('#passo-ok').hidden = false;
  $('#ok-nome').textContent = d.nome.replace(/^'/, '').split(' ')[0] || 'tudo certo';
  $('#ok-cupom').textContent = d.cupom;
  $('#ok-wa').href = waLink(d);
  $('#ok-falha').hidden = !falhou;
  if (falhou) $('#ok-wa').textContent = 'Enviar pelo WhatsApp';
  window.scrollTo(0, 0);
}

/* quem já se cadastrou neste celular vê o mesmo cupom (1 suco por pessoa) */
try { var salvo = JSON.parse(localStorage.getItem(KEY) || 'null'); if (salvo && salvo.cupom && salvo.nome) mostrarCupom(salvo, !salvo.ok); } catch (e) {}

function erro(msg, campo){
  var p = $('#f-err'); p.textContent = msg; p.hidden = false;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
}
form.addEventListener('input', function(e){ if (e.target.removeAttribute) e.target.removeAttribute('aria-invalid'); $('#f-err').hidden = true; });

var enviando = false;
form.addEventListener('submit', function(e){
  e.preventDefault(); if (enviando) return;
  var nome = limpo($('#f-nome').value), d = digitos(tel.value);
  var obj = form.querySelector('input[name=objetivo]:checked'), valor = $('#f-valor').value;
  if (nome.length < 2) return erro('Escreva o seu nome.', $('#f-nome'));
  if (d.length < 10 || d.length > 11) return erro('Confira o WhatsApp, com DDD.', tel);
  if (!obj) return erro('Escolha o que você quer conquistar.', form.querySelector('input[name=objetivo]'));
  if (!valor) return erro('Escolha um valor aproximado.', $('#f-valor'));
  if (!$('#f-ok').checked) return erro('Marque a caixa de consentimento para continuar.', $('#f-ok'));

  var dados = { nome: nome, cupom: novoCupom(), objetivo: obj.value, valor: valor, ok: false };
  $('#f-cupom').value = dados.cupom;
  var corpo = new URLSearchParams({
    'form-name': 'suco', origem: origem, cupom: dados.cupom, empresa: form.empresa.value,
    nome: nome, whatsapp: fmtTel(d), objetivo: obj.value, valor: valor, consentimento: 'sim'
  }).toString();

  enviando = true; var b = $('#f-enviar'); b.disabled = true; b.textContent = 'Enviando...';
  function fim(ok){
    dados.ok = ok; try { localStorage.setItem(KEY, JSON.stringify(dados)); } catch (x) {}
    gtag('event', ok ? 'suco_cadastro' : 'suco_cadastro_falhou', { origem: origem, objetivo: obj.value, valor: valor, pagina: location.pathname });
    mostrarCupom(dados, !ok);
  }
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo })
    .then(function(r){ fim(r.ok); }, function(){ fim(false); });
});
})();
