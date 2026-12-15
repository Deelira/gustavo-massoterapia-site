/* ============================================================
   Nicho completo — lembrete/confirmação WhatsApp, lista de
   espera, avaliação pós-atendimento, sinal Pix configurável,
   FAQ e ficha/histórico no painel. Demonstração: dados no
   localStorage deste aparelho; na versão oficial, no servidor.
   Página pública nunca mostra painel nem agenda completa.
   ============================================================ */
(function(){
"use strict";
var CFG={
 "tipo": "gustavo",
 "prefixo": "gustavo",
 "whats": "5583994152453",
 "chaveAgenda": "gustavo_bookings",
 "assinatura": "Aqui é o Gustavo.",
 "alvoPublico": "#como",
 "corBg": "#faf8f4",
 "corCard": "#ffffff",
 "corTexto": "#1e1a16",
 "corSuave": "#7a6f63",
 "corLinha": "#e9e1d5",
 "corDestaque": "#96601f",
 "corSobre": "#ffffff",
 "corCampo": "#fdfcfa",
 "corBgDark": "#171310",
 "corCardDark": "#201913",
 "corTextoDark": "#f3ece2",
 "corSuaveDark": "#b3a48f",
 "corLinhaDark": "#33291f",
 "corCampoDark": "#171310",
 "tituloPublico": "Confirmação, lembrete e lista de espera",
 "subPublico": "Agendou, você recebe a confirmação no WhatsApp e um lembrete no dia. Agenda cheia? Entra na lista de espera que eu te chamo quando abrir vaga.",
 "passo1": "Você escolhe o serviço e um horário livre aqui na página — horário reservado sai da lista na hora.",
 "esperaTitulo": "Agenda cheia? Lista de espera",
 "esperaTexto": "Deixa seu nome e o dia que prefere. Abriu um horário, eu te chamo no WhatsApp.",
 "esperaServicoRotulo": "Qual massagem você quer?",
 "esperaServicoExemplo": "Ex.: relaxante, desportiva...",
 "faq": [
  [
   "Como é a primeira massagem?",
   "Você me conta onde sente mais tensão e a gente ajusta a pressão do seu jeito, do começo ao fim. É só chegar no horário e relaxar."
  ],
  [
   "Vou receber lembrete do horário?",
   "Sim: confirmação ao agendar e um lembrete no dia pelo WhatsApp. Se precisar remarcar, responde por lá."
  ],
  [
   "E se a agenda estiver cheia?",
   "Entra na lista de espera aqui na página. Quando abrir um horário, eu te chamo no WhatsApp."
  ],
  [
   "Tem pacote de sessões?",
   "Tem: você compra o pacote, eu controlo seu saldo de sessões aqui e te aviso quantas restam. Me pede pelo formulário aqui da página ou no WhatsApp."
  ],
  [
   "Posso presentear alguém?",
   "Pode: peço o vale-presente aqui na página, eu gero o código e a pessoa agenda falando o código."
  ],
  [
   "Precisa pagar sinal?",
   "Se algum horário precisar de sinal para ficar reservado, eu te explico antes pelo WhatsApp, com o valor certinho."
  ]
 ]
};
var isAdmin=/admin\.html/.test(location.pathname);
function ler(k,p){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?p:v}catch(e){return p}}
function salvar(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function hoje(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function dataBR(iso){if(!iso)return"";try{return new Date(iso+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"})}catch(e){return iso}}
function foneWA(f){var d=String(f||"").replace(/\D/g,"");if(d.length===10||d.length===11)d="55"+d;return d.length>=12&&!/^55(0+)$/.test(d)&&d.indexOf("00000")<0?d:""}
function waLink(fone,msg){var d=foneWA(fone);return d?"https://wa.me/"+d+"?text="+encodeURIComponent(msg):""}
function config(){return Object.assign({pixAtivo:false,pixChave:"",pixValor:"",pixNome:"",linkOnline:""},ler(CFG.prefixo+"-nicho-config-v1",{}))}
function pixTexto(){var c=config();if(!c.pixAtivo||!c.pixChave)return"";return " Para segurar seu horário, o sinal é "+(c.pixValor||"combinado comigo")+" no Pix "+c.pixChave+(c.pixNome?" ("+c.pixNome+")":"")+". Me manda o comprovante por aqui, por favor."}
function estrelas(n){n=Math.max(0,Math.min(5,Number(n)||0));return "★".repeat(n)+"☆".repeat(5-n)}

var css=[
".np{--np-bg:"+CFG.corBg+";--np-card:"+CFG.corCard+";--np-texto:"+CFG.corTexto+";--np-suave:"+CFG.corSuave+";--np-linha:"+CFG.corLinha+";--np-destaque:"+CFG.corDestaque+";--np-sobre:"+CFG.corSobre+";--np-campo:"+CFG.corCampo+";color:var(--np-texto);font-family:inherit}",
CFG.corBgDark?("@media(prefers-color-scheme:dark){.np{--np-bg:"+CFG.corBgDark+";--np-card:"+CFG.corCardDark+";--np-texto:"+CFG.corTextoDark+";--np-suave:"+CFG.corSuaveDark+";--np-linha:"+CFG.corLinhaDark+";--np-campo:"+CFG.corCampoDark+"}}"):"",
".np-sec{max-width:1060px;margin:0 auto;padding:64px 22px}",
".np-eyebrow{text-align:center;letter-spacing:.28em;text-transform:uppercase;font-size:.72rem;font-weight:700;color:var(--np-destaque);margin:0 0 10px}",
".np h2{text-align:center;font-size:clamp(1.8rem,4.4vw,2.6rem);line-height:1.15;margin:0 0 12px;color:var(--np-texto)}",
".np-sub{text-align:center;color:var(--np-suave);max-width:640px;margin:0 auto 34px;line-height:1.6}",
".np-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:20px;align-items:start}",
".np-card{background:var(--np-card);border:1px solid var(--np-linha);border-radius:24px;padding:26px 24px;box-shadow:0 14px 34px rgba(0,0,0,.07)}",
".np-card h3{margin:0 0 8px;font-size:1.28rem;color:var(--np-texto);text-align:center}",
".np-card p{color:var(--np-suave);line-height:1.6;margin:0 0 14px}",
".np-passos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:18px;margin-bottom:22px}",
".np-passo{background:var(--np-card);border:1px solid var(--np-linha);border-radius:22px;padding:22px;text-align:center}",
".np-passo b{display:block;font-size:1.08rem;margin:6px 0;color:var(--np-texto)}",
".np-passo small{font-weight:800;letter-spacing:.16em;color:var(--np-destaque)}",
".np-passo p{color:var(--np-suave);margin:0;line-height:1.55}",
".np-form{display:grid;gap:12px}",
".np-form label{display:grid;gap:6px;font-weight:650;font-size:.94rem;color:var(--np-texto);text-align:left;margin:0}",
".np-form input,.np-form select,.np-form textarea{width:100%;box-sizing:border-box;padding:13px 15px;border:1.5px solid var(--np-linha);border-radius:14px;font:inherit;background:var(--np-campo);color:var(--np-texto)}",
".np-form input:focus,.np-form select:focus,.np-form textarea:focus{outline:2px solid var(--np-destaque);outline-offset:1px}",
".np-btn{display:inline-flex;align-items:center;justify-content:center;text-align:center;gap:8px;border:0;cursor:pointer;text-decoration:none;font:inherit;font-weight:700;border-radius:999px;padding:14px 26px;background:var(--np-destaque);color:var(--np-sobre);min-height:48px;transition:transform .15s,filter .15s}",
".np-btn:hover{filter:brightness(1.06);transform:translateY(-1px)}",
".np-btn-bloco{width:100%}",
".np-btn-linha{background:transparent;color:var(--np-texto);border:1.5px solid var(--np-linha)}",
".np-acoes{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;margin-top:14px}",
".np-ok{display:none;background:var(--np-bg);border:1px dashed var(--np-destaque);border-radius:16px;padding:14px 16px;text-align:center;color:var(--np-texto);font-weight:600;line-height:1.55}",
".np-nota{font-size:.88rem;text-align:center}",
".np-estrelas{display:flex;gap:6px;justify-content:center}",
".np-estrela{border:1.5px solid var(--np-linha);background:var(--np-campo);color:var(--np-suave);border-radius:999px;width:46px;height:46px;font-size:1.25rem;cursor:pointer;line-height:1}",
".np-estrela.on{background:var(--np-destaque);border-color:var(--np-destaque);color:var(--np-sobre)}",
".np-avaliacao{border:1px solid var(--np-linha);border-radius:18px;padding:16px;margin-top:12px;background:var(--np-bg)}",
".np-avaliacao .np-estrelas-txt{color:var(--np-destaque);letter-spacing:.12em;text-align:center;font-size:1.05rem}",
".np-avaliacao p{margin:8px 0 0;text-align:center}",
".np-exemplo{border-style:dashed}",
".np-selo{display:inline-block;border:1px solid var(--np-destaque);color:var(--np-destaque);border-radius:999px;padding:2px 10px;font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}",
".np-faq{display:grid;gap:12px;max-width:780px;margin:0 auto}",
".np-faq details{background:var(--np-card);border:1px solid var(--np-linha);border-radius:18px;padding:18px 20px}",
".np-faq summary{cursor:pointer;font-weight:700;color:var(--np-texto);line-height:1.45}",
".np-faq details p{color:var(--np-suave);line-height:1.65;margin:10px 0 0}",
".np-pix-chave{font-weight:800;overflow-wrap:anywhere;text-align:center;color:var(--np-texto)}",
/* painel */
".np-admin{max-width:1180px;margin:0 auto;padding:0 22px 8px}",
".np-admin .np-card{margin-bottom:20px;text-align:left}",
".np-admin h2{text-align:left;font-size:clamp(1.5rem,4vw,2.1rem)}",
".np-admin h3{text-align:left}",
".np-admin .np-sub{text-align:left;margin:0 0 22px}",
".np-item{border:1px solid var(--np-linha);border-radius:16px;padding:15px 16px;margin-top:12px;background:var(--np-bg)}",
".np-item-topo{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}",
".np-item p{margin:6px 0 0;overflow-wrap:anywhere}",
".np-item .np-acoes{justify-content:flex-start}",
".np-mini{display:inline-flex;align-items:center;justify-content:center;text-align:center;border:1.5px solid var(--np-linha);background:transparent;color:var(--np-texto);border-radius:999px;padding:9px 16px;font:inherit;font-size:.88rem;font-weight:650;cursor:pointer;text-decoration:none;min-height:40px}",
".np-mini:hover{border-color:var(--np-destaque)}",
".np-mini-forte{background:var(--np-destaque);border-color:var(--np-destaque);color:var(--np-sobre)}",
".np-vazio{color:var(--np-suave);text-align:center;padding:14px 0 4px}",
".np-metricas{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:14px 0}",
".np-metrica{border:1px solid var(--np-linha);border-radius:16px;padding:16px;text-align:center;background:var(--np-bg)}",
".np-metrica b{display:block;font-size:1.8rem;line-height:1.1;color:var(--np-destaque)}",
".np-metrica span{color:var(--np-suave);font-size:.86rem}",
".np-check{display:flex!important;grid-template-columns:none!important;align-items:center;gap:10px}",
".np-check input{width:auto!important}",
"@media(max-width:560px){.np-sec{padding:48px 16px}.np-card{padding:22px 18px}.np-admin{padding:0 16px 8px}.np-btn{width:100%}.np-item .np-mini{flex:1 1 auto}}"
].join("\n");
var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);

/* ---------------- PÚBLICO ---------------- */
function faqHTML(){
 return '<div class="np-faq">'+CFG.faq.map(function(f){
  return "<details><summary>"+esc(f[0])+"</summary><p>"+esc(f[1])+"</p></details>"}).join("")+"</div>";
}
function avaliacoesAprovadas(){
 return ler(CFG.prefixo+"-avaliacoes-v1",[]).filter(function(a){return a.aprovada});
}
function publico(){
 var c=config();
 var aprovadas=avaliacoesAprovadas();
 var pixCard=(c.pixAtivo&&c.pixChave)
  ? '<div class="np-card"><h3>Sinal para segurar seu horário</h3><p style="text-align:center">Quando o sinal for necessário, ele é de <strong>'+esc(c.pixValor||"valor combinado")+'</strong> no Pix:</p><p class="np-pix-chave">'+esc(c.pixChave)+'</p>'+(c.pixNome?'<p class="np-nota">'+esc(c.pixNome)+'</p>':"")+'<div class="np-acoes"><button type="button" class="np-btn" id="np-copiar-pix">Copiar chave Pix</button></div><p class="np-nota" id="np-pix-ok" role="status"></p></div>'
  : '<div class="np-card"><h3>Sinal, sem surpresa</h3><p style="text-align:center">Se algum horário precisar de sinal para ficar reservado, eu te explico antes pelo WhatsApp e combinamos o Pix com calma. Nada é cobrado sem você saber.</p></div>';
 var extra="";
 if(CFG.tipo==="ana"){
  extra='<div class="np-card" id="checkin"><h3>Check-in antes da sessão</h3><p style="text-align:center">Já tem horário marcado? Me conta rapidinho como vocês estão chegando para a sessão. Vai direto para o meu WhatsApp.</p>'+
  '<form class="np-form" id="np-checkin-form"><label>Seu nome (responsável)<input name="nome" required autocomplete="name" placeholder="Como posso te chamar?"></label>'+
  '<label>Como a criança/adolescente está esta semana?<select name="humor"><option>Tranquilo(a)</option><option>Um pouco agitado(a)</option><option>Ansioso(a)</option><option>Triste / mais quieto(a)</option><option>Prefiro conversar na sessão</option></select></label>'+
  '<label>Sono e rotina<select name="sono"><option>Normais</option><option>Sono bagunçado</option><option>Rotina mudou</option><option>Prefiro conversar na sessão</option></select></label>'+
  '<label>Algo importante para eu saber? (opcional)<textarea name="obs" rows="3" placeholder="Escola, família, alguma mudança..."></textarea></label>'+
  '<button class="np-btn np-btn-bloco" type="submit">Enviar check-in pelo WhatsApp</button><div class="np-ok" id="np-checkin-ok" role="status"></div></form></div>';
 }
 if(CFG.tipo==="gustavo"){
  extra='<div class="np-card" id="vale-presente"><h3>Pacote de sessões e vale-presente</h3><p style="text-align:center">Quer cuidar de você por mais tempo ou presentear alguém? Me pede por aqui: eu monto o pacote com saldo de sessões ou o vale-presente e combinamos os valores no WhatsApp.</p>'+
  '<form class="np-form" id="np-vale-form"><label>Seu nome<input name="nome" required autocomplete="name" placeholder="Como posso te chamar?"></label>'+
  '<label>Seu WhatsApp<input name="fone" required inputmode="tel" autocomplete="tel" placeholder="(83) 9 0000-0000"></label>'+
  '<label>O que você quer?<select name="tipo"><option>Pacote de sessões para mim</option><option>Vale-presente para outra pessoa</option></select></label>'+
  '<label>Para quem é / recado (opcional)<textarea name="obs" rows="2" placeholder="Nome de quem vai receber e a mensagem do cartão..."></textarea></label>'+
  '<button class="np-btn np-btn-bloco" type="submit">Pedir pelo WhatsApp</button><div class="np-ok" id="np-vale-ok" role="status"></div></form></div>';
 }
 var sec=document.createElement("section");
 sec.className="np np-sec";sec.id="agenda-completa";
 sec.innerHTML=
 '<p class="np-eyebrow">Agenda organizada para você</p><h2>'+esc(CFG.tituloPublico)+'</h2><p class="np-sub">'+esc(CFG.subPublico)+'</p>'+
 '<div class="np-passos">'+
 '<div class="np-passo"><small>01</small><b>Você agenda</b><p>'+esc(CFG.passo1)+'</p></div>'+
 '<div class="np-passo"><small>02</small><b>Confirmação no WhatsApp</b><p>Você recebe a confirmação do seu horário e, perto do dia, um lembrete para não esquecer. Se precisar remarcar, é só responder por lá.</p></div>'+
 '<div class="np-passo"><small>03</small><b>Depois, sua opinião</b><p>Após o atendimento, você pode avaliar aqui na página. Sua opinião me ajuda a cuidar cada vez melhor.</p></div></div>'+
 '<div class="np-grid">'+
 '<div class="np-card" id="lista-espera"><h3>'+esc(CFG.esperaTitulo)+'</h3><p style="text-align:center">'+esc(CFG.esperaTexto)+'</p>'+
 '<form class="np-form" id="np-espera-form"><label>Seu nome<input name="nome" required autocomplete="name" placeholder="Como posso te chamar?"></label>'+
 '<label>Seu WhatsApp<input name="fone" required inputmode="tel" autocomplete="tel" placeholder="(83) 9 0000-0000"></label>'+
 '<label>'+esc(CFG.esperaServicoRotulo)+'<input name="servico" placeholder="'+esc(CFG.esperaServicoExemplo)+'"></label>'+
 '<label>Dia e horário que prefere<input name="preferencia" placeholder="Ex.: sexta à tarde"></label>'+
 '<button class="np-btn np-btn-bloco" type="submit">Entrar na lista de espera</button><div class="np-ok" id="np-espera-ok" role="status"></div></form></div>'+
 extra+pixCard+
 '<div class="np-card" id="avaliacao"><h3>Como foi seu atendimento?</h3><p style="text-align:center">Se você já foi atendido(a), deixa sua avaliação. Ela passa por mim antes de aparecer aqui na página.</p>'+
 '<form class="np-form" id="np-avaliacao-form"><label>Seu nome (opcional)<input name="nome" autocomplete="name" placeholder="Pode deixar em branco"></label>'+
 '<div><div class="np-estrelas" role="radiogroup" aria-label="Sua nota de 1 a 5 estrelas">'+[1,2,3,4,5].map(function(n){return '<button type="button" class="np-estrela" data-nota="'+n+'" aria-label="'+n+' estrela'+(n>1?"s":"")+'">★</button>'}).join("")+'</div></div>'+
 '<label>Seu comentário<textarea name="texto" rows="3" required placeholder="Conta como foi para você..."></textarea></label>'+
 '<button class="np-btn np-btn-bloco" type="submit">Enviar avaliação</button><div class="np-ok" id="np-avaliacao-ok" role="status"></div></form>'+
 (aprovadas.length?aprovadas.slice(0,6).map(function(a){return '<div class="np-avaliacao"><div class="np-estrelas-txt" aria-label="'+esc(a.nota)+' de 5 estrelas">'+estrelas(a.nota)+'</div><p>'+esc(a.texto)+'</p><p class="np-nota">'+esc(a.nome||"Cliente")+'</p></div>'}).join("")
  :'<div class="np-avaliacao np-exemplo"><p><span class="np-selo">Exemplo</span></p><div class="np-estrelas-txt">★★★★★</div><p>É assim que a sua avaliação aparece aqui depois de aprovada. Este cartão é só um exemplo — ainda não é um depoimento real.</p></div>')+
 '</div></div>'+
 '<div style="margin-top:44px"><p class="np-eyebrow">Primeira vez por aqui?</p><h2>Perguntas frequentes</h2><p class="np-sub">O que você precisa saber antes do primeiro atendimento.</p>'+faqHTML()+'</div>';

 var alvo=document.querySelector(CFG.alvoPublico);
 if(alvo&&alvo.parentNode)alvo.parentNode.insertBefore(sec,alvo);else document.body.appendChild(sec);

 var copiar=document.getElementById("np-copiar-pix");
 if(copiar)copiar.onclick=function(){
  var ok=document.getElementById("np-pix-ok");
  function feito(){ok.textContent="Chave Pix copiada. Depois de pagar, me manda o comprovante no WhatsApp."}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c.pixChave).then(feito,function(){ok.textContent="Chave: "+c.pixChave});
  else ok.textContent="Chave: "+c.pixChave;
 };
 document.getElementById("np-espera-form").onsubmit=function(ev){
  ev.preventDefault();var f=ev.target;
  var item={id:Date.now(),nome:f.nome.value.trim(),fone:f.fone.value.trim(),servico:f.servico.value.trim(),preferencia:f.preferencia.value.trim(),status:"aguardando",criadoEm:new Date().toISOString()};
  var lista=ler(CFG.prefixo+"-espera-v1",[]);lista.unshift(item);salvar(CFG.prefixo+"-espera-v1",lista);
  var ok=document.getElementById("np-espera-ok");ok.style.display="block";
  ok.textContent="Pronto, "+item.nome.split(" ")[0]+"! Você entrou na lista de espera. Assim que abrir um horário, eu te chamo no WhatsApp. Abrindo a conversa para confirmar...";
  var msg="Olá! Sou "+item.nome+". Entrei na lista de espera na sua página"+(item.servico?" para "+item.servico:"")+(item.preferencia?". Prefiro: "+item.preferencia:"")+". Meu WhatsApp é "+item.fone+". Pode me chamar quando abrir um horário?";
  window.open("https://wa.me/"+CFG.whats+"?text="+encodeURIComponent(msg),"_blank");
  f.reset();
 };
 var nota=0;
 sec.querySelectorAll(".np-estrela").forEach(function(b){b.onclick=function(){nota=Number(b.dataset.nota);
  sec.querySelectorAll(".np-estrela").forEach(function(x){x.classList.toggle("on",Number(x.dataset.nota)<=nota)})}});
 document.getElementById("np-avaliacao-form").onsubmit=function(ev){
  ev.preventDefault();var f=ev.target;var ok=document.getElementById("np-avaliacao-ok");ok.style.display="block";
  if(!nota){ok.textContent="Toca nas estrelas para dar sua nota, por favor.";return}
  var lista=ler(CFG.prefixo+"-avaliacoes-v1",[]);
  lista.unshift({id:Date.now(),nome:f.nome.value.trim(),nota:nota,texto:f.texto.value.trim(),aprovada:false,criadoEm:new Date().toISOString()});
  salvar(CFG.prefixo+"-avaliacoes-v1",lista);
  ok.textContent="Obrigado pela avaliação! Ela foi recebida e aparece aqui na página depois que eu aprovar.";
  f.reset();nota=0;sec.querySelectorAll(".np-estrela").forEach(function(x){x.classList.remove("on")});
 };
 var checkin=document.getElementById("np-checkin-form");
 if(checkin)checkin.onsubmit=function(ev){
  ev.preventDefault();var f=ev.target;
  var item={id:Date.now(),nome:f.nome.value.trim(),humor:f.humor.value,sono:f.sono.value,obs:f.obs.value.trim(),criadoEm:new Date().toISOString()};
  var lista=ler(CFG.prefixo+"-checkins-v1",[]);lista.unshift(item);salvar(CFG.prefixo+"-checkins-v1",lista);
  var ok=document.getElementById("np-checkin-ok");ok.style.display="block";
  ok.textContent="Check-in recebido, "+item.nome.split(" ")[0]+"! Abrindo seu WhatsApp para enviar para mim...";
  var msg="Olá, Ana Clara! Sou "+item.nome+". Check-in antes da sessão: esta semana está "+item.humor.toLowerCase()+"; sono e rotina: "+item.sono.toLowerCase()+"."+(item.obs?" "+item.obs:"");
  window.open("https://wa.me/"+CFG.whats+"?text="+encodeURIComponent(msg),"_blank");f.reset();
 };
 var vale=document.getElementById("np-vale-form");
 if(vale)vale.onsubmit=function(ev){
  ev.preventDefault();var f=ev.target;
  var item={id:Date.now(),nome:f.nome.value.trim(),fone:f.fone.value.trim(),tipo:f.tipo.value,obs:f.obs.value.trim(),status:"pedido",criadoEm:new Date().toISOString()};
  var lista=ler(CFG.prefixo+"-vale-pedidos-v1",[]);lista.unshift(item);salvar(CFG.prefixo+"-vale-pedidos-v1",lista);
  var ok=document.getElementById("np-vale-ok");ok.style.display="block";
  ok.textContent="Pedido recebido, "+item.nome.split(" ")[0]+"! Abrindo seu WhatsApp para combinarmos os detalhes...";
  var msg="Oi, Gustavo! Sou "+item.nome+". Quero saber mais sobre: "+item.tipo.toLowerCase()+"."+(item.obs?" "+item.obs:"")+" Meu WhatsApp é "+item.fone+".";
  window.open("https://wa.me/"+CFG.whats+"?text="+encodeURIComponent(msg),"_blank");f.reset();
 };
}

/* ---------------- PAINEL ---------------- */
function agendamentos(){
 var lista=ler(CFG.chaveAgenda,[]);
 if(!Array.isArray(lista))return[];
 return lista.map(function(a){return{id:a.id,nome:a.nome||"",fone:a.whatsapp||a.fone||"",servico:a.servico||"",data:a.data||"",hora:a.hora||"",status:a.status||""}});
}
function msgLembrete(a){
 var nome=(a.nome||"").split(" ")[0];
 var msg="Oi, "+nome+"! "+CFG.assinatura+" Passando para confirmar seu horário"+(a.servico?" de "+a.servico:"")+" em "+dataBR(a.data)+(a.hora?" às "+a.hora:"")+". Está tudo certo para você? Se precisar remarcar, me responde por aqui.";
 var c=config();
 if(CFG.tipo==="ana"&&/on-line|online/i.test(a.servico||"")&&c.linkOnline)msg+=" No dia, entra por este link: "+c.linkOnline;
 if(CFG.tipo==="ana")msg+=" Se quiser, faz o check-in rapidinho antes da sessão: "+location.origin+location.pathname.replace(/admin\.html.*$/,"")+"#checkin";
 return msg+pixTexto();
}
function msgAvaliacao(a){
 var nome=(a.nome||"").split(" ")[0];
 return "Oi, "+nome+"! "+CFG.assinatura+" Obrigado pela confiança no atendimento"+(a.data?" de "+dataBR(a.data):"")+". Se puder, deixa sua avaliação aqui rapidinho: "+location.origin+location.pathname.replace(/admin\.html.*$/,"")+"#avaliacao — me ajuda demais.";
}
function botoesMsg(fone,msg,rotulo){
 var link=waLink(fone,msg);
 return (link?'<a class="np-mini np-mini-forte" target="_blank" rel="noopener" href="'+link+'">'+rotulo+'</a>'
  :'<span class="np-mini" title="Sem WhatsApp válido cadastrado">Sem WhatsApp válido</span>')
  +'<button type="button" class="np-mini" data-copiar="'+esc(msg)+'">Copiar mensagem</button>';
}
function itemHTML(titulo,info,acoes){
 return '<article class="np-item"><div class="np-item-topo"><strong>'+esc(titulo)+'</strong></div>'+(info?'<p>'+info+'</p>':"")+'<div class="np-acoes">'+acoes+'</div></article>';
}

function admin(){
 var raiz=document.createElement("div");raiz.className="np np-admin";raiz.id="np-admin";
 if(CFG.tipo==="casa"||CFG.tipo==="grazi"){
  var wrap=document.querySelector(".g-wrap");
  if(wrap&&wrap.parentNode)wrap.parentNode.insertBefore(raiz,wrap.nextSibling);else document.body.appendChild(raiz);
  raiz.style.display="none";
  function visibilidade(){raiz.style.display=document.documentElement.classList.contains("adm-conectado")?"block":"none"}
  new MutationObserver(visibilidade).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  visibilidade();
 }else{
  var panel=document.getElementById("panel");
  if(panel)panel.appendChild(raiz);else document.body.appendChild(raiz);
 }

 function desenhar(){
  var c=config(),h=hoje();
  var agenda=agendamentos();
  var proximos=agenda.filter(function(a){return a.data>=h&&a.status!=="cancelado"&&a.status!=="concluido"})
   .sort(function(x,y){return (x.data+x.hora).localeCompare(y.data+y.hora)}).slice(0,12);
  var recentes=agenda.filter(function(a){return a.status==="concluido"||(a.data&&a.data<h&&a.status!=="cancelado")})
   .sort(function(x,y){return (y.data+y.hora).localeCompare(x.data+x.hora)}).slice(0,8);
  var espera=ler(CFG.prefixo+"-espera-v1",[]);
  var avaliacoes=ler(CFG.prefixo+"-avaliacoes-v1",[]);
  var media=avaliacoes.length?(avaliacoes.reduce(function(s,a){return s+(Number(a.nota)||0)},0)/avaliacoes.length).toFixed(1).replace(".",","):"—";

  var html='<h2>Lembretes, espera e avaliações</h2><p class="np-sub">Confirme e lembre pelo WhatsApp com a mensagem pronta, chame quem está esperando vaga e aprove as avaliações que chegam pela página. Demonstração: fica salvo neste aparelho.</p>';

  html+='<div class="np-card"><h3>Lembrete e confirmação no WhatsApp</h3><p>Próximos atendimentos da sua agenda. Um toque abre a conversa com a mensagem pronta'+(c.pixAtivo&&c.pixChave?" (já com o sinal Pix)":"")+'.</p>'+
   (proximos.length?proximos.map(function(a){
     return itemHTML(a.nome||"Sem nome",esc([a.servico,dataBR(a.data)+(a.hora?" às "+a.hora:""),a.fone].filter(Boolean).join(" · ")),
      botoesMsg(a.fone,msgLembrete(a),"Lembrar / confirmar"));
   }).join(""):'<p class="np-vazio">Nenhum atendimento próximo na agenda ainda.</p>')+'</div>';

  html+='<div class="np-card"><h3>Pedir avaliação pós-atendimento</h3><p>Para quem já foi atendido: a mensagem leva direto para a avaliação na sua página.</p>'+
   (recentes.length?recentes.map(function(a){
     return itemHTML(a.nome||"Sem nome",esc([a.servico,dataBR(a.data)].filter(Boolean).join(" · ")),
      botoesMsg(a.fone,msgAvaliacao(a),"Pedir avaliação"));
   }).join(""):'<p class="np-vazio">Nenhum atendimento concluído ainda. Quando concluir um na agenda, ele aparece aqui.</p>')+'</div>';

  html+='<div class="np-card"><h3>Lista de espera ('+espera.filter(function(e){return e.status!=="atendido"}).length+' aguardando)</h3><p>Quem entrou pela página quando não tinha vaga. Abriu horário? Chama no WhatsApp.</p>'+
   (espera.length?espera.map(function(e){
     var msg="Oi, "+(e.nome||"").split(" ")[0]+"! "+CFG.assinatura+" Abriu um horário"+(e.servico?" para "+e.servico:"")+(e.preferencia?" (você preferia "+e.preferencia+")":"")+". Quer que eu reserve para você?";
     return itemHTML(e.nome||"Sem nome",esc([e.servico,e.preferencia,e.fone,e.status==="atendido"?"já atendido(a)":"aguardando"].filter(Boolean).join(" · ")),
      botoesMsg(e.fone,msg,"Chamar: abriu vaga")+
      '<button type="button" class="np-mini" data-espera-atendido="'+e.id+'">'+(e.status==="atendido"?"Voltar para espera":"Marcar atendido")+'</button>'+
      '<button type="button" class="np-mini" data-espera-excluir="'+e.id+'">Excluir</button>');
   }).join(""):'<p class="np-vazio">Ninguém na lista de espera ainda. O formulário fica na sua página pública.</p>')+'</div>';

  html+=extraAdminHTML(c);

  html+='<div class="np-card"><h3>Avaliações recebidas</h3><p>'+avaliacoes.length+' avaliação(ões) · média '+media+' ★. Só aparece na página pública a que você aprovar — nenhum depoimento é inventado.</p>'+
   (avaliacoes.length?avaliacoes.map(function(a){
     return itemHTML((a.nome||"Cliente")+" · "+estrelas(a.nota),esc(a.texto)+(a.aprovada?' <span class="np-selo">Na página</span>':' <span class="np-selo">Aguardando aprovação</span>'),
      '<button type="button" class="np-mini '+(a.aprovada?"":"np-mini-forte")+'" data-av-aprovar="'+a.id+'">'+(a.aprovada?"Tirar da página":"Aprovar e mostrar")+'</button>'+
      '<button type="button" class="np-mini" data-av-excluir="'+a.id+'">Excluir</button>');
   }).join(""):'<p class="np-vazio">Nenhuma avaliação ainda. Use “Pedir avaliação” aqui em cima depois de cada atendimento.</p>')+'</div>';

  html+='<div class="np-card"><h3>Sinal Pix para segurar horário</h3><p>Configure só se quiser pedir sinal. A chave é a sua, digitada por você — nada vem preenchido. Com o sinal ativo, ele entra na mensagem de confirmação e aparece na página.</p>'+
   '<form class="np-form" id="np-pix-form">'+
   '<label class="np-check"><input type="checkbox" name="pixAtivo" '+(c.pixAtivo?"checked":"")+'> Pedir sinal Pix na confirmação</label>'+
   '<label>Sua chave Pix<input name="pixChave" value="'+esc(c.pixChave)+'" placeholder="Sua chave Pix (e-mail, telefone, CPF ou aleatória)"></label>'+
   '<label>Valor do sinal<input name="pixValor" value="'+esc(c.pixValor)+'" placeholder="Ex.: R$ 30 ou 30% do serviço"></label>'+
   '<label>Nome do recebedor (opcional)<input name="pixNome" value="'+esc(c.pixNome)+'" placeholder="Como aparece no Pix"></label>'+
   (CFG.tipo==="ana"?'<label>Link da sessão on-line (editável)<input name="linkOnline" value="'+esc(c.linkOnline)+'" placeholder="Cole aqui o link da sua sala on-line"></label><p class="np-nota" style="text-align:left">Esse link entra na mensagem de lembrete dos atendimentos on-line.</p>':"")+
   '<div class="np-acoes" style="justify-content:flex-start"><button class="np-btn" type="submit">Salvar configuração</button></div>'+
   '<div class="np-ok" id="np-pix-ok" role="status"></div></form></div>';

  raiz.innerHTML=html;
  ligar(c);
 }

 function extraAdminHTML(c){
  if(CFG.tipo==="casa"||CFG.tipo==="grazi"){
   var fichas=ler(CFG.prefixo+"-fichas-v1",[]);
   var campos=CFG.fichaCampos;
   var form='<form class="np-form" id="np-ficha-form"><input type="hidden" name="id">'+
    campos.map(function(cp){
     return '<label>'+esc(cp[1])+(cp[2]==="textarea"
      ?'<textarea name="'+cp[0]+'" rows="2" placeholder="'+esc(cp[3]||"")+'"></textarea>'
      :'<input name="'+cp[0]+'" '+(cp[2]==="tel"?'inputmode="tel"':"")+' placeholder="'+esc(cp[3]||"")+'">')+'</label>'}).join("")+
    '<div class="np-acoes" style="justify-content:flex-start"><button class="np-btn" type="submit">'+esc(CFG.fichaBotao)+'</button>'+
    '<button class="np-btn np-btn-linha" type="button" id="np-ficha-cancelar" hidden>Cancelar edição</button></div></form>';
   var lista=fichas.length?fichas.map(function(f){
     var info=campos.slice(1).map(function(cp){return f[cp[0]]?cp[1]+": "+f[cp[0]]:""}).filter(Boolean).join(" · ");
     var hist=(f.historico||[]).map(function(x){return '<p>• '+esc(x.data)+" — "+esc(x.texto)+'</p>'}).join("");
     return itemHTML(f.nome||"Sem nome",esc(info)+hist,
      '<button type="button" class="np-mini" data-ficha-editar="'+f.id+'">Editar ficha</button>'+
      '<button type="button" class="np-mini" data-ficha-historico="'+f.id+'">'+esc(CFG.historicoBotao)+'</button>'+
      '<button type="button" class="np-mini" data-ficha-excluir="'+f.id+'">Excluir</button>');
   }).join(""):'<p class="np-vazio">'+esc(CFG.fichaVazia)+'</p>';
   return '<div class="np-card"><h3>'+esc(CFG.fichaTitulo)+'</h3><p>'+esc(CFG.fichaTexto)+'</p>'+form+lista+'</div>';
  }
  if(CFG.tipo==="ana"){
   var checkins=ler(CFG.prefixo+"-checkins-v1",[]);
   var agenda=agendamentos(),h=hoje(),mes=h.slice(0,7);
   var pront=ler("ana_prontuario",{pacientes:[],registros:[]});
   var registros=Array.isArray(pront.registros)?pront.registros:[];
   function conta(fn){return agenda.filter(fn).length}
   var realizadasMes=conta(function(a){return a.status==="concluido"&&a.data.slice(0,7)===mes})
     +registros.filter(function(r){return r.status==="realizada"&&(r.data||"").slice(0,7)===mes}).length;
   var faltas=conta(function(a){return a.status==="faltou"})+registros.filter(function(r){return r.status==="falta"}).length;
   var concluidos=conta(function(a){return a.status==="concluido"})+registros.filter(function(r){return r.status==="realizada"}).length;
   var taxa=(concluidos+faltas)?Math.round(concluidos/(concluidos+faltas)*100)+"%":"—";
   var prox7=conta(function(a){var lim=new Date();lim.setDate(lim.getDate()+7);return a.data>=h&&a.data<=lim.toISOString().slice(0,10)&&a.status!=="cancelado"});
   var porPaciente={};
   agenda.forEach(function(a){if(a.nome)porPaciente[a.nome]=(porPaciente[a.nome]||0)+1});
   registros.forEach(function(r){var n=r.paciente||r.nome;if(n)porPaciente[n]=(porPaciente[n]||0)+1});
   var top=Object.keys(porPaciente).sort(function(x,y){return porPaciente[y]-porPaciente[x]}).slice(0,6);
   var rel='<div class="np-card"><h3>Relatório de frequência</h3><p>Um olhar rápido sobre presença, faltas e ritmo do consultório — calculado da sua agenda e do prontuário.</p>'+
    '<div class="np-metricas">'+
    '<div class="np-metrica"><b>'+realizadasMes+'</b><span>Sessões realizadas no mês</span></div>'+
    '<div class="np-metrica"><b>'+prox7+'</b><span>Atendimentos nos próximos 7 dias</span></div>'+
    '<div class="np-metrica"><b>'+faltas+'</b><span>Faltas registradas</span></div>'+
    '<div class="np-metrica"><b>'+taxa+'</b><span>Taxa de presença</span></div>'+
    '<div class="np-metrica"><b>'+checkins.length+'</b><span>Check-ins recebidos</span></div></div>'+
    (top.length?'<p><strong>Quem mais vem:</strong> '+top.map(function(n){return esc(n)+" ("+porPaciente[n]+")"}).join(" · ")+'</p>'
     :'<p class="np-vazio">Ainda sem atendimentos para montar o relatório. Ele se preenche sozinho conforme você agenda e registra no prontuário.</p>')+'</div>';
   var chk='<div class="np-card"><h3>Check-ins pré-consulta</h3><p>Respostas do formulário da página, para você chegar na sessão já sabendo como a semana foi.</p>'+
    (checkins.length?checkins.map(function(x){
      return itemHTML(x.nome||"Sem nome",esc(["Semana: "+x.humor,"Sono/rotina: "+x.sono,x.obs].filter(Boolean).join(" · ")),
       '<button type="button" class="np-mini" data-checkin-excluir="'+x.id+'">Excluir</button>');
    }).join(""):'<p class="np-vazio">Nenhum check-in ainda. O link do check-in vai na sua mensagem de lembrete.</p>')+'</div>';
   return rel+chk;
  }
  if(CFG.tipo==="gustavo"){
   var pacotes=ler(CFG.prefixo+"-pacotes-v1",[]);
   var vales=ler(CFG.prefixo+"-vales-v1",[]);
   var pedidos=ler(CFG.prefixo+"-vale-pedidos-v1",[]);
   var pac='<div class="np-card"><h3>Pacotes de sessões (saldo)</h3><p>Cadastre o pacote do cliente e baixe uma sessão a cada atendimento. O saldo fica sempre visível aqui.</p>'+
    '<form class="np-form" id="np-pacote-form"><input type="hidden" name="id">'+
    '<label>Nome do cliente<input name="nome" required placeholder="Nome do cliente"></label>'+
    '<label>WhatsApp<input name="fone" inputmode="tel" placeholder="(83) 9 0000-0000"></label>'+
    '<label>Total de sessões do pacote<input name="total" type="number" min="1" required placeholder="Ex.: 5"></label>'+
    '<label>Validade (opcional)<input name="validade" type="date"></label>'+
    '<div class="np-acoes" style="justify-content:flex-start"><button class="np-btn" type="submit">Salvar pacote</button></div></form>'+
    (pacotes.length?pacotes.map(function(p){
      var saldo=Math.max(0,(Number(p.total)||0)-(Number(p.usadas)||0));
      var msg="Oi, "+(p.nome||"").split(" ")[0]+"! Aqui é o Gustavo. Seu pacote está com "+saldo+" sessão(ões) restante(s)"+(p.validade?", válido até "+dataBR(p.validade):"")+". Quer já deixar a próxima marcada?";
      return itemHTML(p.nome||"Sem nome",esc("Saldo: "+saldo+" de "+p.total+" sessões · usadas: "+(p.usadas||0)+(p.validade?" · validade "+dataBR(p.validade):"")),
       botoesMsg(p.fone,msg,"Avisar saldo no WhatsApp")+
       '<button type="button" class="np-mini np-mini-forte" data-pacote-usar="'+p.id+'" '+(saldo?"":"disabled")+'>Usar 1 sessão</button>'+
       '<button type="button" class="np-mini" data-pacote-excluir="'+p.id+'">Excluir</button>');
    }).join(""):'<p class="np-vazio">Nenhum pacote cadastrado ainda.</p>')+'</div>';
   var val='<div class="np-card"><h3>Vale-presente</h3><p>Gere o código do vale aqui e envie para quem comprou. Quando a pessoa presenteada vier, marque como usado.</p>'+
    '<form class="np-form" id="np-vale-admin-form">'+
    '<label>Quem vai receber<input name="presenteado" required placeholder="Nome de quem ganha a massagem"></label>'+
    '<label>Quem está presenteando<input name="comprador" placeholder="Nome de quem comprou"></label>'+
    '<label>WhatsApp de quem comprou<input name="fone" inputmode="tel" placeholder="(83) 9 0000-0000"></label>'+
    '<label>O que vale<input name="descricao" placeholder="Ex.: 1 massagem relaxante"></label>'+
    '<label>Validade (opcional)<input name="validade" type="date"></label>'+
    '<div class="np-acoes" style="justify-content:flex-start"><button class="np-btn" type="submit">Gerar vale-presente</button></div></form>'+
    (pedidos.length?'<p style="margin-top:16px"><strong>Pedidos que chegaram pela página:</strong></p>'+pedidos.map(function(p){
      return itemHTML(p.nome||"Sem nome",esc([p.tipo,p.obs,p.fone].filter(Boolean).join(" · ")),
       botoesMsg(p.fone,"Oi, "+(p.nome||"").split(" ")[0]+"! Aqui é o Gustavo. Recebi seu pedido de "+String(p.tipo||"").toLowerCase()+" pela página. Vamos combinar os detalhes?","Responder no WhatsApp")+
       '<button type="button" class="np-mini" data-pedido-excluir="'+p.id+'">Excluir pedido</button>');
    }).join(""):"")+
    (vales.length?vales.map(function(v){
      var msg="Oi, "+(v.comprador||"").split(" ")[0]+"! Aqui é o Gustavo. Seu vale-presente para "+v.presenteado+" está pronto: código "+v.codigo+" ("+(v.descricao||"massagem")+")"+(v.validade?", válido até "+dataBR(v.validade):"")+". É só a pessoa me chamar e falar o código para agendar.";
      return itemHTML(v.codigo+" · "+(v.presenteado||""),esc([(v.descricao||""),"de "+(v.comprador||"—"),v.validade?"validade "+dataBR(v.validade):"",v.status==="usado"?"já usado":"disponível"].filter(Boolean).join(" · ")),
       botoesMsg(v.fone,msg,"Enviar vale no WhatsApp")+
       '<button type="button" class="np-mini" data-vale-usar="'+v.id+'">'+(v.status==="usado"?"Reativar vale":"Marcar como usado")+'</button>'+
       '<button type="button" class="np-mini" data-vale-excluir="'+v.id+'">Excluir</button>');
    }).join(""):'<p class="np-vazio">Nenhum vale gerado ainda.</p>')+'</div>';
   return pac+val;
  }
  return "";
 }

 function ligar(c){
  raiz.querySelectorAll("[data-copiar]").forEach(function(b){b.onclick=function(){
   var txt=b.getAttribute("data-copiar");
   function feito(){b.textContent="Mensagem copiada ✓";setTimeout(function(){b.textContent="Copiar mensagem"},2200)}
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(feito,function(){window.prompt("Copie a mensagem:",txt)});
   else window.prompt("Copie a mensagem:",txt);
  }});
  function alternar(chave,attr,fn){raiz.querySelectorAll("["+attr+"]").forEach(function(b){b.onclick=function(){
   var lista=ler(chave,[]);fn(lista,b.getAttribute(attr));salvar(chave,lista);desenhar()}})}
  alternar(CFG.prefixo+"-espera-v1","data-espera-atendido",function(l,id){l.forEach(function(e){if(String(e.id)===id)e.status=e.status==="atendido"?"aguardando":"atendido"})});
  alternar(CFG.prefixo+"-espera-v1","data-espera-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  alternar(CFG.prefixo+"-avaliacoes-v1","data-av-aprovar",function(l,id){l.forEach(function(a){if(String(a.id)===id)a.aprovada=!a.aprovada})});
  alternar(CFG.prefixo+"-avaliacoes-v1","data-av-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  alternar(CFG.prefixo+"-checkins-v1","data-checkin-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  alternar(CFG.prefixo+"-pacotes-v1","data-pacote-usar",function(l,id){l.forEach(function(p){if(String(p.id)===id)p.usadas=Math.min(Number(p.total)||0,(Number(p.usadas)||0)+1)})});
  alternar(CFG.prefixo+"-pacotes-v1","data-pacote-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  alternar(CFG.prefixo+"-vales-v1","data-vale-usar",function(l,id){l.forEach(function(v){if(String(v.id)===id)v.status=v.status==="usado"?"disponivel":"usado"})});
  alternar(CFG.prefixo+"-vales-v1","data-vale-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  alternar(CFG.prefixo+"-vale-pedidos-v1","data-pedido-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});

  var pixForm=document.getElementById("np-pix-form");
  if(pixForm)pixForm.onsubmit=function(ev){ev.preventDefault();var f=ev.target;
   var novo={pixAtivo:f.pixAtivo.checked,pixChave:f.pixChave.value.trim(),pixValor:f.pixValor.value.trim(),pixNome:f.pixNome.value.trim(),
    linkOnline:f.linkOnline?f.linkOnline.value.trim():(config().linkOnline||"")};
   salvar(CFG.prefixo+"-nicho-config-v1",novo);desenhar();
   var ok=document.getElementById("np-pix-ok");if(ok){ok.style.display="block";
    ok.textContent=novo.pixAtivo&&novo.pixChave?"Sinal Pix ativo: ele já entra na mensagem de confirmação e aparece na página.":"Configuração salva. O sinal fica desligado até você ativar com sua chave."}
  };

  var fichaForm=document.getElementById("np-ficha-form");
  if(fichaForm){
   fichaForm.onsubmit=function(ev){ev.preventDefault();var f=ev.target;
    var lista=ler(CFG.prefixo+"-fichas-v1",[]);var id=f.id.value;
    var dados={};CFG.fichaCampos.forEach(function(cp){dados[cp[0]]=f.elements[cp[0]].value.trim()});
    if(id){lista.forEach(function(x){if(String(x.id)===id)Object.assign(x,dados)})}
    else{dados.id=Date.now();dados.historico=[];lista.unshift(dados)}
    salvar(CFG.prefixo+"-fichas-v1",lista);desenhar()};
   var cancelar=document.getElementById("np-ficha-cancelar");
   if(cancelar)cancelar.onclick=function(){desenhar()};
   raiz.querySelectorAll("[data-ficha-editar]").forEach(function(b){b.onclick=function(){
    var f=ler(CFG.prefixo+"-fichas-v1",[]).filter(function(x){return String(x.id)===b.dataset.fichaEditar})[0];if(!f)return;
    fichaForm.id.value=f.id;CFG.fichaCampos.forEach(function(cp){fichaForm.elements[cp[0]].value=f[cp[0]]||""});
    if(cancelar)cancelar.hidden=false;fichaForm.scrollIntoView({behavior:"smooth",block:"center"})}});
   raiz.querySelectorAll("[data-ficha-historico]").forEach(function(b){b.onclick=function(){
    var texto=window.prompt(CFG.historicoPrompt);if(!texto||!texto.trim())return;
    var lista=ler(CFG.prefixo+"-fichas-v1",[]);
    lista.forEach(function(x){if(String(x.id)===b.dataset.fichaHistorico){x.historico=x.historico||[];
     x.historico.unshift({data:new Date().toLocaleDateString("pt-BR"),texto:texto.trim()})}});
    salvar(CFG.prefixo+"-fichas-v1",lista);desenhar()}});
   alternar(CFG.prefixo+"-fichas-v1","data-ficha-excluir",function(l,id){for(var i=l.length-1;i>=0;i--)if(String(l[i].id)===id)l.splice(i,1)});
  }

  var pacoteForm=document.getElementById("np-pacote-form");
  if(pacoteForm)pacoteForm.onsubmit=function(ev){ev.preventDefault();var f=ev.target;
   var lista=ler(CFG.prefixo+"-pacotes-v1",[]);
   lista.unshift({id:Date.now(),nome:f.nome.value.trim(),fone:f.fone.value.trim(),total:Number(f.total.value)||0,usadas:0,validade:f.validade.value});
   salvar(CFG.prefixo+"-pacotes-v1",lista);desenhar()};
  var valeForm=document.getElementById("np-vale-admin-form");
  if(valeForm)valeForm.onsubmit=function(ev){ev.preventDefault();var f=ev.target;
   var codigo="VALE-"+Math.random().toString(36).slice(2,6).toUpperCase()+Math.floor(10+Math.random()*90);
   var lista=ler(CFG.prefixo+"-vales-v1",[]);
   lista.unshift({id:Date.now(),codigo:codigo,presenteado:f.presenteado.value.trim(),comprador:f.comprador.value.trim(),
    fone:f.fone.value.trim(),descricao:f.descricao.value.trim(),validade:f.validade.value,status:"disponivel"});
   salvar(CFG.prefixo+"-vales-v1",lista);desenhar()};
 }
 desenhar();
 window.addEventListener("storage",desenhar);
}

if(isAdmin)admin();else publico();
})();
