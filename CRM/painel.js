/* Ricky CRM: contatos, etapa de cada um e quem abriu o protótipo. Os dados ficam no Supabase (tabelas crm3_*). */
(()=>{
'use strict';
const API='https://crjnawbtlwtruwwzbkzk.supabase.co/rest/v1/rpc/',CHAVE='sb_publishable_jI_JTaDvip_9t9qCTNqzqQ_eGH03OiR';
const SENHA='ricky_crm_dashboard_key',MEU='ricky_meu_aparelho',VISTO='ricky_crm_visto_ate';
const SITE='https://portfolio-ricky-mangini.vercel.app/';
const ETAPAS=[['conversa','Conversando'],['pronto','Pra mandar'],['enviado','Esperando resposta'],['fechado','Fechou'],['nao','Não rolou']];
const CORES=['#f0b7a4','#a9cfe4','#e6cb7b','#b9cfa4','#d6b8d8','#eba98a'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const guarda={ler(k){try{return localStorage.getItem(k)||sessionStorage.getItem(k)||''}catch{return ''}},por(k,v,s){try{(s?sessionStorage:localStorage).setItem(k,v)}catch{}},tirar(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
const OLHO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
let senha=guarda.ler(SENHA),lista=[],tipo='',aberto=null,editando=false,vistoAte=Number(guarda.ler(VISTO))||0;

async function rpc(nome,dados={}){
 let r;
 try{r=await fetch(API+nome,{method:'POST',headers:{apikey:CHAVE,'Content-Type':'application/json'},body:JSON.stringify({p_key:senha,...dados}),signal:AbortSignal.timeout(20000)})}
 catch{throw Error('fora')}
 if(r.ok)return r.json();
 const e=await r.json().catch(()=>({}));
 throw Error(e.message==='unauthorized'?'senha':e.code==='23505'?'repetido':r.status>=500?'fora':'dados');
}
const ERROS={senha:'Senha incorreta. Tente de novo.',fora:'O banco de dados não respondeu. Pode ser a internet, ou o projeto pausado no Supabase (PORTFOLIO 2026 LINKS).',repetido:'Já existe um contato com esse protótipo.',dados:'Não consegui salvar. Confira os campos.'};
const erro=e=>ERROS[e.message]||'Algo deu errado. Atualize a página.';
let relogio;const avisa=t=>{const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(relogio);relogio=setTimeout(()=>a.classList.remove('on'),3500)};

const dia=d=>{d=new Date(d);return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
function quando(v,hora=true){
 const d=new Date(v),n=Math.round((dia(Date.now())-dia(d))/864e5),h=hora?' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
 return (n===0?'hoje':n===1?'ontem':n>1&&n<7?'há '+n+' dias':'em '+d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.',''))+(n<7?h:'');
}
const dataCurta=v=>{const [a,m,d]=v.split('-');return new Date(a,m-1,d).toLocaleDateString('pt-BR',{day:'numeric',month:'long'})};
const tempo=s=>s<60?s+' s':Math.round(s/60)+' min';
const dele=c=>c.visitas.filter(v=>!v.minha);
const nova=c=>dele(c).some(v=>Date.parse(v.criado_em)>vistoAte);
const url=u=>/^https?:\/\//i.test(u)?u:'';
const foto=u=>/^(https:\/\/|\/[a-z])/i.test(u)?u:'';
const cor=c=>CORES[[...c.nome].reduce((a,x)=>a+x.charCodeAt(0),0)%CORES.length];

function sinal(c){
 const v=dele(c);
 if(v.length)return ['viu',OLHO,'Abriu '+(v.length>1?v.length+' vezes, última ':'')+quando(v[0].criado_em)];
 if(c.etapa==='pronto')return ['nao','',c.proximo_em?'Mandar a partir de '+dataCurta(c.proximo_em):'Ainda não mandei'];
 if(c.etapa==='enviado')return ['nao','','Mandei '+quando(c.enviado_em||c.criado_em,false)+(c.prototipo?', ainda não vi abrir':'')];
 if(c.etapa==='conversa')return ['nao','',c.respondeu_em?'Respondeu '+quando(c.respondeu_em,false):'Em conversa'];
 return ['nao','',c.valor||''];
}
function capa(c){
 const f=foto(c.foto);
 return '<div class="capa '+(c.tipo==='thumb'?'canal':'')+'" style="--cor:'+cor(c)+'">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy" referrerpolicy="no-referrer" data-letra="'+esc(c.nome[0])+'">':'<span class="letra">'+esc(c.nome[0])+'</span>')+(nova(c)?'<span class="novo-selo">Abriu o site</span>':'')+'</div>';
}
/* foto que não carrega vira a inicial do nome */
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.dataset.letra){const s=document.createElement('span');s.className='letra';s.textContent=i.dataset.letra;i.replaceWith(s)}},true);

function desenha(){
 const q=$('#busca').value.trim().toLowerCase();
 const itens=lista.filter(c=>(!tipo||c.tipo===tipo)&&(!q||[c.nome,c.descricao,c.cidade,c.contato,c.email].join(' ').toLowerCase().includes(q)));
 const abriram=lista.filter(c=>dele(c).length).sort((a,b)=>Date.parse(dele(b)[0].criado_em)-Date.parse(dele(a)[0].criado_em));
 const novos=abriram.filter(nova),espera=lista.filter(c=>c.etapa==='enviado').length;
 const titulo=novos.length?(novos.length===1?esc(novos[0].nome)+' abriu o seu site':novos.length+' pessoas abriram o seu site'):abriram.length?'Quem já abriu o seu site':'Ninguém abriu ainda';
 $('#novidades').innerHTML='<h1>'+titulo+'</h1>'+(abriram.length?'<div class="abriu-lista">'+abriram.slice(0,6).map(c=>'<button data-abre="'+c.id+'">'+(foto(c.foto)?'<img src="'+esc(foto(c.foto))+'" alt="">':'')+'<span><b>'+esc(c.nome)+'</b><small>'+esc(quando(dele(c)[0].criado_em))+', ficou '+tempo(dele(c)[0].segundos)+'</small></span></button>').join('')+'</div>':'<p>'+(espera===1?'1 contato está':espera+' contatos estão')+' esperando resposta. Quando alguém abrir um protótipo, aparece aqui.</p>');
 $('#grupos').innerHTML=ETAPAS.map(([id,nome])=>{
  const g=itens.filter(c=>c.etapa===id).sort((a,b)=>dele(b).length-dele(a).length||(b.prototipo?1:0)-(a.prototipo?1:0)||Date.parse(b.enviado_em||b.criado_em)-Date.parse(a.enviado_em||a.criado_em));
  if(!g.length)return '';
  return '<section class="grupo"><h2>'+nome+'<span>'+g.length+'</span></h2><div class="grade">'+g.map(c=>{const [k,i,t]=sinal(c);return '<button class="cartao" data-abre="'+c.id+'">'+capa(c)+'<div class="miolo"><h3>'+esc(c.nome)+'</h3><p>'+esc([c.descricao,c.cidade].filter(Boolean).join(' · '))+'</p>'+(t?'<div class="sinal '+k+'">'+i+'<span>'+esc(t)+'</span></div>':'')+'</div></button>'}).join('')+'</div></section>';
 }).join('')||'<p class="vazio">'+(lista.length?'Nada encontrado com esse filtro.':'Nenhum contato ainda. Comece em "Novo contato".')+'</p>';
 document.title=(novos.length?'('+novos.length+') ':'')+'Ricky CRM';
}

function ficha(){
 const c=lista.find(x=>x.id===aberto);if(!c)return;
 const v=dele(c),ig=c.instagram.replace(/^@/,''),wa=c.whatsapp.replace(/\D/g,'');
 const bts=[];
 if(c.prototipo)bts.push('<a class="botao" target="_blank" rel="noopener" href="/'+esc(c.prototipo)+'?eu">Ver protótipo</a><button class="botao" data-copia="'+SITE+esc(c.prototipo)+'">Copiar link</button>');
 if(wa)bts.push('<a class="botao" target="_blank" rel="noopener" href="https://wa.me/'+wa+'">WhatsApp</a>');
 if(ig)bts.push('<a class="botao" target="_blank" rel="noopener" href="https://ig.me/m/'+encodeURIComponent(ig)+'">Instagram</a>');
 if(url(c.email_link))bts.push('<a class="botao" target="_blank" rel="noopener" href="'+esc(url(c.email_link))+'">E-mail que mandei</a>');
 const placar=!c.prototipo?'':'<section class="placar '+(v.length?'viu':'')+'"><strong>'+(v.length?'Abriu '+(v.length===1?'1 vez':v.length+' vezes'):'Ainda não abriu')+'</strong><p>'+(v.length?'Última vez '+esc(quando(v[0].criado_em))+(v.some(x=>x.contato)?'. Clicou pra falar com você!':'.'):c.etapa==='pronto'?'Começa a valer quando você mandar o link.':'Nenhuma visita até agora.')+'</p>'+(c.visitas.length?'<ul class="visitas">'+c.visitas.slice(0,20).map(x=>'<li class="'+(x.minha?'minha':'')+'"><span>'+esc(quando(x.criado_em))+(x.aparelho?', '+x.aparelho:'')+', '+tempo(x.segundos)+(x.minha?' (você)':'')+'</span><button data-visita="'+x.id+'" data-minha="'+!x.minha+'">'+(x.minha?'Não fui eu':'Fui eu')+'</button></li>').join('')+'</ul>':'')+'</section>';
 const linhas=[['Contato',c.contato],['E-mail',c.email],['Telefone',c.telefone],['Instagram',ig&&'@'+ig],['Link',c.link],['Mandei',c.enviado_em&&quando(c.enviado_em)+(c.enviado_por?', por '+c.enviado_por:'')],['Assunto',c.assunto],['Respondeu',c.respondeu_em&&quando(c.respondeu_em)],['Valor',c.valor],['Próximo passo',[c.proximo,c.proximo_em&&dataCurta(c.proximo_em)].filter(Boolean).join(', ')]].filter(l=>l[1]);
 $('#ficha').innerHTML='<button class="fechar" data-fecha aria-label="Fechar">'+X+'</button>'+capa(c)+'<div class="ficha-corpo"><div><h2>'+esc(c.nome)+'</h2><p class="sub">'+esc([c.descricao,c.cidade].filter(Boolean).join(' · '))+'</p></div>'+
 (c.etapa==='pronto'?'<div class="acoes"><button class="botao cheio" data-mandei>Já mandei</button></div>':'')+placar+(bts.length?'<div class="acoes">'+bts.join('')+'</div>':'')+
 '<label><h3>Etapa</h3><select data-etapa>'+ETAPAS.map(([i,n])=>'<option value="'+i+'"'+(i===c.etapa?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 '<dl class="dados">'+linhas.map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>'+
 (c.notas?'<section><h3>Anotações</h3><p class="notas">'+esc(c.notas)+'</p></section>':'')+
 '<div class="acoes"><button class="botao" data-edita>Editar</button><button class="botao" data-arquiva>Arquivar</button></div></div>';
}
function formulario(c){
 editando=true;
 const n=c||{tipo:tipo||'site',etapa:'pronto'},campo=(k,r,x={})=>'<label class="'+(x.todo?'todo':'')+'">'+r+(x.area?'<textarea name="'+k+'" maxlength="6000">'+esc(n[k])+'</textarea>':'<input name="'+k+'" type="'+(x.t||'text')+'" value="'+esc(n[k])+'" maxlength="'+(x.max||500)+'"'+(x.extra||'')+'>')+(x.dica?'<small>'+x.dica+'</small>':'')+'</label>';
 $('#ficha').innerHTML='<button class="fechar" data-fecha aria-label="Fechar">'+X+'</button><form class="ficha-corpo" id="form"><h2>'+(c?'Editar':'Novo contato')+'</h2><div class="form">'+
 campo('nome','Nome',{todo:1,max:120,extra:' required'})+
 '<label>Tipo<select name="tipo"><option value="site">Site</option><option value="thumb"'+(n.tipo==='thumb'?' selected':'')+'>Thumb</option></select></label>'+campo('cidade','Cidade')+
 campo('descricao','O que é',{todo:1})+campo('contato','Pessoa de contato')+campo('email','E-mail',{t:'email'})+campo('telefone','Telefone',{t:'tel'})+campo('whatsapp','WhatsApp',{t:'tel',dica:'Com o código do país'})+campo('instagram','Instagram')+campo('link','Site ou canal')+
 campo('prototipo','Protótipo',{todo:1,extra:' pattern="[a-z0-9\\-]{2,60}"',dica:'Só o final do link. Exemplo: gianfranco'})+
 campo('foto','Imagem',{todo:1,dica:'Link de uma imagem. Pode deixar vazio'})+campo('proximo','Próximo passo')+campo('proximo_em','Quando',{t:'date'})+campo('valor','Valor',{todo:1})+campo('notas','Anotações',{todo:1,area:1})+
 '</div><p class="erro" role="alert"></p><div class="acoes"><button class="botao cheio">Salvar</button><button type="button" class="botao" '+(c?'data-volta':'data-fecha')+'>Cancelar</button></div></form>';
}
const abreFicha=()=>{const d=$('#ficha');if(!d.open)d.showModal();d.scrollTop=0};

async function atualiza(){
 lista=await rpc('crm3_lista');
 guarda.por(MEU,'1');
 $('#estado').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 desenha();if(aberto&&!editando&&$('#ficha').open&&!$('#ficha').contains(document.activeElement?.closest('select')))ficha();
}
async function salva(id,dados,msg){lista=await rpc('crm3_salvar',{p_id:id,p_dados:dados});desenha();if(msg)avisa(msg)}
function mostraEntrada(t=''){$('#app').hidden=true;$('#entrada').hidden=false;$('#erroEntrada').textContent=t}
async function entra(){await atualiza();$('#entrada').hidden=true;$('#app').hidden=false}

$('#entrada').addEventListener('submit',async e=>{
 e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('#erroEntrada').textContent='';senha=$('#senha').value;
 try{await entra();guarda.tirar(SENHA);guarda.por(SENHA,senha,!$('#lembrar').checked);$('#senha').value=''}
 catch(x){senha='';$('#erroEntrada').textContent=erro(x)}finally{b.disabled=false}
});
$('#sair').onclick=()=>{guarda.tirar(SENHA);senha='';lista=[];$('#grupos').replaceChildren();$('#novidades').replaceChildren();mostraEntrada()};
$('#busca').addEventListener('input',desenha);
$('.filtros').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.tipo;for(const x of $('.filtros').children)x.setAttribute('aria-pressed',x===b);desenha()});
$('#novo').onclick=()=>{aberto=null;formulario();abreFicha()};
$('#app').addEventListener('click',e=>{const b=e.target.closest('[data-abre]');if(!b)return;aberto=b.dataset.abre;editando=false;ficha();abreFicha()});
$('#ficha').addEventListener('close',()=>{aberto=null;editando=false;
 /* depois de olhar a ficha, a visita deixa de ser novidade */
 desenha()});
$('#ficha').addEventListener('click',async e=>{
 const d=$('#ficha');if(e.target===d&&!editando)return d.close();
 const b=e.target.closest('button');if(!b)return;const c=lista.find(x=>x.id===aberto);
 try{
  if('fecha' in b.dataset)d.close();
  else if('volta' in b.dataset){editando=false;ficha()}
  else if('edita' in b.dataset){formulario(c);d.scrollTop=0}
  else if(b.dataset.copia){await navigator.clipboard.writeText(b.dataset.copia);avisa('Link copiado')}
  else if('mandei' in b.dataset){b.disabled=true;await salva(c.id,{etapa:'enviado',enviado_em:new Date().toISOString(),proximo:'',proximo_em:null},'Marcado como mandado');ficha()}
  else if(b.dataset.visita){b.disabled=true;lista=await rpc('crm3_visita_minha',{p_visita:b.dataset.visita,p_minha:b.dataset.minha==='true'});desenha();ficha()}
  else if('arquiva' in b.dataset&&confirm('Arquivar '+c.nome+'? O contato sai da tela, mas continua guardado.')){await salva(c.id,{arquivado:true},'Arquivado');d.close()}
 }catch(x){b.disabled=false;avisa(x.name==='NotAllowedError'?'Não consegui copiar o link':erro(x))}
});
$('#ficha').addEventListener('change',async e=>{
 if(!('etapa' in e.target.dataset))return;const c=lista.find(x=>x.id===aberto),et=e.target.value,p={etapa:et},agora=new Date().toISOString();
 if(et==='enviado'&&!c.enviado_em)p.enviado_em=agora;if(et==='conversa'&&!c.respondeu_em)p.respondeu_em=agora;
 try{await salva(c.id,p,'Etapa atualizada');ficha()}catch(x){avisa(erro(x));ficha()}
});
$('#ficha').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,p=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));p.proximo_em=p.proximo_em||null;p.instagram=p.instagram.replace(/^@/,'');
 const b=f.querySelector('.cheio');b.disabled=true;
 try{await salva(aberto,p,'Salvo');editando=false;if(aberto)ficha();else $('#ficha').close()}catch(x){f.querySelector('.erro').textContent=erro(x);b.disabled=false}
});
/* A novidade só some na próxima vez que o CRM for aberto */
addEventListener('pagehide',()=>{if(lista.length)guarda.por(VISTO,String(Date.now()))});
setInterval(()=>{if(senha&&!$('#app').hidden&&document.visibilityState==='visible')atualiza().catch(()=>{$('#estado').textContent='Sem conexão, tentando de novo'})},60000);

if(senha)entra().catch(x=>{if(x.message==='senha'){guarda.tirar(SENHA);senha=''}else setTimeout(()=>{if($('#app').hidden&&!$('#senha').value)location.reload()},60000);mostraEntrada(erro(x))});
else mostraEntrada();
})();
