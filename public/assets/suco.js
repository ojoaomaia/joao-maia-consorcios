/* Página do QR da tampa (Suco Tio João).
   O suco só é liberado para quem envia a mensagem no WhatsApp: o código vai dentro da mensagem,
   a resposta automática do WhatsApp Business confirma, e a pessoa mostra a conversa na banca.
   Cada envio também é contado no Netlify Forms (formulário "suco"). */
(function(){
'use strict';
var WA_NUMBER = '5516981100028';
var GA_ID = 'GTM-PMTLQ6TH';
var KEY = 'jm_suco';
var $ = function(s){ return document.querySelector(s); };
var form = $('#f-suco'); if (!form) return;

var origem = 'sem-origem';
try { origem = (new URLSearchParams(location.search).get('origem') || 'sem-origem').replace(/[^\w-]/g, '').slice(0, 30) || 'sem-origem'; } catch (e) {}
$('#f-origem').value = origem;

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

function novoCodigo(){
  var n = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(n);
  return 'SUCO-' + String(1000 + n[0] % 9000);
}
/* contra injeção de fórmula quando a lista for aberta no Excel */
function limpo(v){ v = String(v || '').trim().replace(/\s+/g, ' '); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function waLink(d){
  var msg = 'Oi João! Aqui é ' + d.nome.replace(/^'/, '') + '. Provei o Suco Tio João e quero meu suco de 300 ml!\n\n' +
    'Código do suco: ' + d.codigo + '\nQuero conquistar: ' + d.objetivo + '\nValor aproximado: ' + d.valor + '\n\nPode me mandar a simulação?';
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
}
function passo2(d){
  $('#passo-1').hidden = true; $('#passo-2').hidden = false;
  $('#ok-nome').textContent = d.nome.replace(/^'/, '').split(' ')[0] || 'Pronto';
  $('#ok-wa').href = waLink(d);
  window.scrollTo(0, 0);
}
var dados = null;
try { dados = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
if (dados && dados.codigo && dados.nome) passo2(dados);

$('#ok-voltar').addEventListener('click', function(){
  $('#passo-2').hidden = true; $('#passo-1').hidden = false;
  if (dados) { $('#f-nome').value = dados.nome.replace(/^'/, ''); $('#f-valor').value = dados.valor;
    var r = form.querySelector('input[name=objetivo][value="' + dados.objetivo + '"]'); if (r) r.checked = true; }
});

function erro(msg, campo){
  var p = $('#f-err'); p.textContent = msg; p.hidden = false;
  if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
}
form.addEventListener('input', function(e){ if (e.target.removeAttribute) e.target.removeAttribute('aria-invalid'); $('#f-err').hidden = true; });
form.addEventListener('change', function(){ $('#f-err').hidden = true; });
form.addEventListener('submit', function(e){ e.preventDefault(); $('#f-enviar').click(); });

/* o botão é um link para o WhatsApp: valida, monta a mensagem e deixa o celular abrir o app */
$('#f-enviar').addEventListener('click', function(e){
  var obj = form.querySelector('input[name=objetivo]:checked'), valor = $('#f-valor').value, nome = limpo($('#f-nome').value);
  var falha = !obj ? ['Escolha o que você quer conquistar.', form.querySelector('input[name=objetivo]')]
    : !valor ? ['Escolha um valor aproximado.', $('#f-valor')]
    : nome.length < 2 ? ['Escreva o seu nome.', $('#f-nome')]
    : !$('#f-ok').checked ? ['Marque a caixa de consentimento para continuar.', $('#f-ok')] : null;
  if (falha) { e.preventDefault(); return erro(falha[0], falha[1]); }

  /* mesmo celular, mesmo código (1 suco por pessoa) */
  var codigo = dados && dados.codigo ? dados.codigo : novoCodigo();
  dados = { nome: nome, codigo: codigo, objetivo: obj.value, valor: valor };
  try { localStorage.setItem(KEY, JSON.stringify(dados)); } catch (x) {}
  this.href = waLink(dados);

  var corpo = new URLSearchParams({ 'form-name': 'suco', origem: origem, codigo: codigo, empresa: form.empresa.value,
    nome: nome, objetivo: obj.value, valor: valor, consentimento: 'sim' }).toString();
  var enviado = false;
  try { enviado = navigator.sendBeacon && navigator.sendBeacon('/', new Blob([corpo], { type: 'application/x-www-form-urlencoded' })); } catch (x) {}
  if (!enviado) { try { fetch('/', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo }); } catch (x) {} }
  gtag('event', 'suco_whatsapp', { origem: origem, objetivo: obj.value, valor: valor, pagina: location.pathname });
  setTimeout(function(){ passo2(dados); }, 300);
});
})();
