/* Ricky CRM: contatos, etapa de cada um e quem abriu o protótipo. Os dados ficam no Supabase (tabelas crm3_*). */
(()=>{
'use strict';
const API='https://crjnawbtlwtruwwzbkzk.supabase.co/rest/v1/rpc/',CHAVE='sb_publishable_jI_JTaDvip_9t9qCTNqzqQ_eGH03OiR';
const SENHA='ricky_crm_dashboard_key',MEU='ricky_meu_aparelho',VISTO='ricky_crm_vistos';
const SITE='https://portfolio-ricky-mangini.vercel.app/';
/* Na tela so existem tres situacoes. As etapas do banco (enviado, conversa) mudam sozinhas e aqui contam como "abordado". */
const FASES=[['pronto','Falta abordar'],['abordado','Abordado'],['fechado','Fechado']];
const faseDe=c=>c.etapa==='pronto'||c.etapa==='fechado'?c.etapa:'abordado';
const CORES=['#ddd0bf','#d3c5b3','#e2d8ca'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const guarda={ler(k){try{return localStorage.getItem(k)||sessionStorage.getItem(k)||''}catch{return ''}},por(k,v,s){try{(s?sessionStorage:localStorage).setItem(k,v)}catch{}},tirar(k){try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}};
/* Um simbolo e uma cor por assunto, iguais na tela toda. Cheio = ja aconteceu; so contorno = ainda vai acontecer. */
const TRACO={
 mandou:'<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4Z"/>',
 viu:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 respondeu:'<path d="M20.5 11.5a8 8 0 0 1-8.5 8 9.5 9.5 0 0 1-3.6-.7L3.5 20.500l1.6-4.300A7.700 7.700 0 0 1 3.500 11.500a8.300 8.300 0 0 1 8.500-8 8.300 8.300 0 0 1 8.500 8Z"/><path d="M8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01"/>',
 followup:'<path d="M20 11.500a8 8 0 1 0-2.300 6"/><path d="M20.500 5.500v6h-6"/>',
 fechado:'<path d="m4.500 12.500 5 5 10-11"/>',
 nao:'<path d="M6 6l12 12M18 6 6 18"/>',
 calma:'<path d="M4 9h13v5a5.500 5.500 0 0 1-5.500 5.500h-2A5.500 5.500 0 0 1 4 14Z"/><path d="M17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M8 3v2.500M12.500 3v2.500"/>',
 site:'<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><path d="M3 9.500h18M6.500 7h.01"/>',
 thumb:'<rect x="2.500" y="5" width="19" height="14" rx="4"/><path d="m10.300 9.300 4.600 2.700-4.600 2.700Z"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TRACO[k]+'</svg>';
const icone=(k,x='')=>'<span class="ic ic-'+k+' '+x+'">'+svg(k)+'</span>';
const DA_TAREFA={voltou:'nao',preparar:'site',followup:'followup',mandar:'mandou',responder:'respondeu'};
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
let senha=guarda.ler(SENHA),lista=[],tipo='',aberto=null,editando=false,vistos=(()=>{try{return JSON.parse(guarda.ler(VISTO))||{}}catch{return {}}})();

async function rpc(nome,dados={}){
 let r;
 try{r=await fetch(API+nome,{method:'POST',headers:{apikey:CHAVE,'Content-Type':'application/json'},body:JSON.stringify({p_key:senha,...dados}),signal:AbortSignal.timeout(20000)})}
 catch{throw Error('fora')}
 if(r.ok)return r.text().then(t=>t?JSON.parse(t):null);
 const e=await r.json().catch(()=>({}));
 throw Error(e.message==='unauthorized'?'senha':e.code==='23505'?'repetido':ERROS[e.message]?e.message:r.status>=500?'fora':'dados');
}
const ERROS={sem_site:'Esse contato não tem um site próprio para eu ler.',mudou:'A lista mudou depois da troca, então não voltei para não apagar o que você escreveu.',foi_email:'Esse saiu por e-mail de verdade, então continua como abordado.',senha:'Senha incorreta. Tente de novo.',fora:'O banco de dados não respondeu. Pode ser a internet, ou o projeto pausado no Supabase (PORTFOLIO 2026 LINKS).',repetido:'Já existe um contato com esse protótipo.',dados:'Não consegui salvar. Confira os campos.',ja_saiu:'Esse texto já saiu ou mudou. Atualize a página.',saindo:'O e-mail está saindo agora. Espera um minuto.',falta_assunto:'Falta o assunto do e-mail.',hora_errada:'Essa hora já passou. Escolhe outra.',gmail_antigo:'Pra isso, atualiza o código do Gmail em "Ligações", no fim da página.',sem_correio:'Falta ligar o Gmail. Clica em "Ligações", no fim da página.',falta_preencher:'Falta preencher o que está entre colchetes.',chave_invalida:'Essa chave não parece do GitHub. Ela começa com github_pat_'};
const erro=e=>ERROS[e.message]||'Algo deu errado. Atualize a página.';
let relogio;const avisa=t=>{const a=$('#aviso');a.textContent=t;try{if(a.matches(':popover-open'))a.hidePopover();a.showPopover()}catch{}a.classList.add('on');clearTimeout(relogio);relogio=setTimeout(()=>a.classList.remove('on'),3500)};

const dia=d=>{d=new Date(d);return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
function quando(v,hora=true){
 const d=new Date(v),n=Math.round((dia(Date.now())-dia(d))/864e5),h=hora?' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
 return (n===0?'hoje':n===1?'ontem':n>1&&n<7?'há '+n+' dias':'em '+d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.',''))+(n<7?h:'');
}
const dataCurta=v=>{const [a,m,d]=v.split('-');return new Date(a,m-1,d).toLocaleDateString('pt-BR',{day:'numeric',month:'long'})};
const tempo=s=>s<60?s+' s':Math.round(s/60)+' min';
const dele=c=>c.visitas.filter(v=>!v.minha);
/* visitas do Ricky ficam no historico, mas nao entram em nenhuma conta */
const PORQUE={navegador:'seu navegador',internet:'sua internet',mao:'você marcou'};
let quem='',quantos=6;
function acessos(){
 const l=lista.flatMap(c=>{const d=dele(c);return c.visitas.map(v=>({c,v,n:v.minha?0:d.length-d.indexOf(v)}))}).filter(x=>!quem||(quem==='eu')===x.v.minha).sort((a,b)=>Date.parse(b.v.criado_em)-Date.parse(a.v.criado_em));
 $('#acessos').innerHTML=l.slice(0,quantos).map(({c,v,n})=>'<li class="'+(v.minha?'minha':'')+'"><button class="quem" data-abre="'+c.id+'">'+icone('viu',v.minha?'falta':'')+'<span><b>'+(v.minha?'Você abriu ':'')+esc(c.nome)+'</b><small>'+esc([quando(v.criado_em),v.aparelho&&'no '+v.aparelho,'ficou '+tempo(v.segundos),v.rolagem?'viu '+v.rolagem+'% da página':''].filter(Boolean).join(', '))+'</small></span></button><span class="selo">'+(v.minha?'Ignorado'+(PORQUE[v.motivo]?': '+PORQUE[v.motivo]:''):n+'ª visita'+(v.contato?', clicou pra falar com você':''))+'</span><span class="mexe"><button data-visita="'+v.id+'" data-minha="'+!v.minha+'">'+(v.minha?'Não fui eu':'Fui eu')+'</button><button data-apaga="'+v.id+'" aria-label="Apagar o acesso de '+esc(quando(v.criado_em))+'">Apagar</button></span></li>').join('')||'<li class="nada">'+(quem==='eu'?'Você ainda não abriu nenhum protótipo.':quem?'Nenhum cliente abriu ainda.':'Ninguém abriu ainda.')+'</li>';
 $('#maisAcessos').hidden=l.length<=quantos;
}
/* Leads que os cacadores do GitHub mandam sozinhos. So viram contato quando ele quer. */
let leads=[],leadsNaTela='',agenda=[];
const novosLeads=()=>leads.filter(l=>l.estado==='novo');
/* Novidade = chegou e ele ainda nao viu. O banco guarda, entao vale para todos os aparelhos.
   Depois de visto, o selo so sai quando ele volta ao CRM, para nao sumir na frente dele. */
let recentes=new Set();const vendo=new Map(),vistosAgora=new Set();
const ineditos=()=>novosLeads().filter(l=>!l.visto_em&&!vistosAgora.has(l.id));
const ehNovo=l=>recentes.has(l.id);
const olho=new IntersectionObserver(es=>{for(const e of es){const id=e.target.dataset.cartao;clearTimeout(vendo.get(id));vendo.delete(id);
 if(e.isIntersecting&&document.visibilityState==='visible')vendo.set(id,setTimeout(()=>viu(id),2000))}},{threshold:.5});
async function viu(id){
 if(vistosAgora.has(id)||!leads.some(l=>l.id===id&&!l.visto_em))return;
 vistosAgora.add(id);resumoLeads();
 try{await rpc('crm3_leads_vistos',{p_ids:[id]})}catch{vistosAgora.delete(id)}
}
/* O GitHub atrasa horas, entao a previsao usa o atraso da ultima vez de cada busca */
function proximaBusca(){
 const DIA=864e5,agora=Date.now(),d0=Math.floor(agora/DIA)*DIA;
 return agenda.map(a=>{
  const u=a.ultima?Date.parse(a.ultima):0,rodou=Math.max(u,a.pulada?Date.parse(a.pulada):0),base=a.minuto_utc*6e4,atraso=u?((u-base)%DIA+DIA)%DIA:6*36e5;
  let c=d0+base;if(c>agora)c-=DIA; /* ultimo horario marcado que ja passou */
  if(rodou>=c)c+=DIA; /* essa ja rodou, ou foi pulada na pausa */
  else if(agora-c>12*36e5)c+=DIA; /* o GitHub pulou essa */
  return {nome:a.nome,t:c+atraso};
 }).sort((a,b)=>a.t-b.t)[0];
}
/* Pausa das buscas: os cacadores perguntam ao banco antes de comecar */
const pausadaEm=()=>agenda[0]?.pausada_em;
function proximaTexto(){
 if(pausadaEm())return '<b>Buscas pausadas</b> '+desde(pausadaEm())+'. Não chega lead novo até você voltar.';
 const p=agenda.length&&proximaBusca();if(!p)return '';
 const m=Math.round((p.t-Date.now())/6e4),h=Math.round(m/60);
 return 'Próxima busca: <b>'+esc(p.nome)+'</b>, '+(m<=5?'a qualquer momento':m<60?'em uns '+Math.max(10,Math.round(m/10)*10)+' min':'em cerca de '+h+'&nbsp;h');
}
function desde(d){const n=Math.round((dia(new Date())-dia(d))/864e5);return n<1?'desde hoje':n===1?'desde ontem':'há '+n+' dias'}
function relogioBusca(){
 const t=proximaTexto(),p=!!pausadaEm(),b=$('#pausa'),h=t&&svg(p?'pausa':'relogio')+'<span>'+t+'</span>';
 if($('#proxima').dataset.t!==t){$('#proxima').dataset.t=t;$('#proxima').innerHTML=h}
 $('#buscas').classList.toggle('parada',p);b.hidden=!agenda.length;b.classList.toggle('cheio',p);
 const r=p?'Voltar a buscar':'Pausar<span class="extra">&nbsp;buscas</span>';if(b.dataset.r!==r){b.dataset.r=r;b.innerHTML=svg(p?'play':'pausa')+'<span>'+r+'</span>'}b.setAttribute('aria-label',p?'Voltar a buscar leads':'Pausar buscas de leads');
}
$('#pausa').onclick=async e=>{
 const b=e.currentTarget,p=!pausadaEm();b.disabled=true;
 try{agenda=await rpc('crm3_buscas_pausar',{p_pausar:p});relogioBusca();desenhaCartas();avisa(p?'Buscas pausadas. Os leads que já chegaram continuam aqui':'Buscas ligadas de novo')}
 catch(x){avisa(erro(x))}finally{b.disabled=false}
};
function resumoLeads(){
 const n=ineditos().length;$('#novidades')?.remove();
 if(n)$('#resumo').insertAdjacentHTML('beforeend','<button class="novidades" id="novidades" data-rolaleads>'+svg('ideia')+plural(n,'lead novo pra você ver','leads novos pra você ver')+'</button>');
 contador();selosAbas();
}
/* cada problema tem um desenho e duas ou tres palavras */
const PROBLEMA={
 sem_titulo:['Sem título','titulo'],texto_pequeno:['Texto pequeno','titulo'],texto_demais:['Texto demais','lista'],sem_rosto:['Sem rosto','pessoa'],capas_iguais:['Capas parecidas','copias'],pouco_contraste:['Pouco contraste','contraste'],frame_solto:['Print do vídeo','imagem'],poluida:['Muita coisa junta','grade'],
 sem_site:['Não tem site','globo'],site_fora:['Site fora do ar','globo'],site_vazio:['Site vazio','globo'],sem_https:['Aviso "não seguro"','cadeado'],sem_celular:['Não adaptado pro celular','celular'],vaza_tela:['Sai da tela no celular','celular'],codigo_visivel:['Texto de erro no site','lista'],links_quebrados:['Páginas que dão erro','elo'],imagens_quebradas:['Imagens quebradas','imagem'],sem_agendamento:['Sem agendamento online','agenda'],agendamento_fraco:['Agendamento fraco','agenda'],telefone_sem_toque:['Telefone não é botão','fone'],lento:['Site lento','relogio'],antigo:['Site parado no tempo','relogio'],sem_contato:['Sem contato no site','carta'],
 falta_precos:['Sem preços','preco'],falta_trabalhos:['Sem fotos dos trabalhos','imagem'],falta_equipe:['Não mostra a equipe','pessoa'],falta_servicos:['Sem lista de serviços','lista'],falta_primeiro_passo:['Não explica como começa','lista'],falta_online:['Não diz se atende online','globo'],falta_horarios:['Sem horários','relogio'],falta_teste:['Sem aula de teste','agenda'],falta_orcamento:['Sem pedido de orçamento','preco'],falta_cardapio:['Sem cardápio','lista'],falta_urgencia:['Sem aviso de urgência','relogio'],
 pequeno:['Pequeno demais no celular','celular'],tabela:['Difícil de ler','relogio'],contato:['Contato difícil de tocar','carta'],posicao:['No lugar errado','viu'],entrada:['Primeira tela','imagem'],bonus:['Bônus','ideia'],bonus_extra:['Bônus','ideia'],bonus_nada:['Sem bônus forte','ideia'],observacao:['Observação','lista'],
 testar:['Testar antes','celular']};
/* o que cada problema causa a quem visita: possibilidade, nunca certeza */
const EFEITO={
 sem_site:'Quem procura no Google não acha uma página deles, só redes sociais ou diretórios.',site_fora:'Quem clica no endereço dá de cara com um erro.',site_vazio:'Quem entra não acha nenhuma informação.',
 sem_https:'O aviso pode assustar quem entra, ainda mais se tiver que deixar nome e telefone.',sem_celular:'Quem abre pelo telefone precisa ampliar com os dedos para ler.',vaza_tela:'No telefone, a pessoa precisa arrastar a página para os lados.',
 codigo_visivel:'Passa a impressão de site abandonado.',links_quebrados:'A pessoa clica e cai numa página de erro.',imagens_quebradas:'A página parece quebrada para quem visita.',
 sem_agendamento:'Para marcar, a pessoa tem que ligar ou escrever e esperar resposta. Fora do horário, pode desistir.',agendamento_fraco:'A pessoa manda o pedido e fica sem saber se o horário existe.',lento:'Quem está no telefone pode sair antes de abrir.',antigo:'Quem visita pode achar que o lugar fechou ou que as informações são velhas.',sem_contato:'Quem quer escrever não sabe por onde.',telefone_sem_toque:'A pessoa precisa decorar ou copiar o número para ligar.',
 falta_precos:'Quem compara opções não tem ideia de quanto custa.',falta_trabalhos:'Quem não conhece não consegue ver a qualidade do trabalho.',falta_equipe:'A pessoa não sabe quem vai atender.',falta_servicos:'A pessoa não sabe se eles fazem o que ela precisa.',falta_primeiro_passo:'Quem nunca foi não sabe o que esperar.',falta_online:'Quem mora longe não sabe se pode ser atendido.',falta_horarios:'A pessoa pode chegar e encontrar fechado.',falta_teste:'Quem quer experimentar não sabe como.',falta_orcamento:'Quem tem uma ideia não tem por onde contar e pedir o preço.',falta_cardapio:'Quem quer escolher onde comer não vê os pratos.',falta_urgencia:'Numa urgência, a pessoa não sabe o que fazer.'};
const problemasDe=x=>(x.problemas||[]).map(p=>({t:p.t||PROBLEMA[p.k]?.[0]||'Problema',i:PROBLEMA[p.k]?.[1]||'imagem',d:p.d||'',k:p.k,e:/^(HOJE|O QUE É):/.test(p.d||'')?'':EFEITO[p.k]||''}));
/* "HOJE: ... POR QUE PODE PERDER CLIENTES: ..." vira um paragrafo por parte, com o nome em cima */
const emPartes=d=>{const l=[];for(const m of String(d).matchAll(/(HOJE|O QUE É|O QUE MELHORA|POR QUE PODE PERDER [\p{Lu}]+|ONDE VI|COMO TESTAR|JÁ RESOLVIDO [\p{Lu} ]+|RESOLVIDO [\p{Lu} ]+):\s*([\s\S]*?)(?=\s*(?:O QUE MELHORA|POR QUE PODE PERDER [\p{Lu}]+|ONDE VI|COMO TESTAR|JÁ RESOLVIDO [\p{Lu} ]+|RESOLVIDO [\p{Lu} ]+):|$)/gu))l.push([m[1],m[2]]);return /^(HOJE|O QUE É):/.test(d)&&l.length?l.map(([r,t])=>'<p'+(r==='ONDE VI'?' class="sub"':'')+'><b class="parte">'+esc(r[0]+r.slice(1).toLowerCase())+'</b>'+esc(t)+'</p>').join(''):'<p>'+esc(d)+'</p>'};
const umaLista=(ps,tudo)=>'<ul class="lista-prob">'+ps.map(p=>'<li><details'+(tudo||p.k==='bonus'?' open':'')+'><summary>'+svg(p.i)+'<b>'+(/^bonus(_extra)?$/.test(p.k)?'<small>'+(p.k==='bonus'?'Principal':'Extra')+'</small>':'')+esc(p.t)+'</b></summary>'+emPartes(p.d)+(p.e?'<p class="sub">'+esc(p.e)+'</p>':'')+'</details></li>').join('')+'</ul>';
/* o que nao e problema de design fica separado da lista */
const APARTE={bonus:['Bônus','Funções que o site de hoje não tem.'],bonus_extra:0,bonus_nada:0,observacao:['Observação','Não é design, mas vale avisar.'],testar:['Testar antes de falar','Isso eu não consegui confirmar.']};
const listasDe=(x,tudo)=>{const ps=problemasDe(x),r=ps.filter(p=>!(p.k in APARTE));return (r.length?umaLista(r,tudo):'')+Object.entries(APARTE).filter(x=>x[1]).map(([k,[h,sub]])=>{const t=ps.filter(p=>p.k===k||k==='bonus'&&/^bonus_/.test(p.k)),nada=t.some(p=>p.k==='bonus_nada');return t.length?'<div class="testar'+(k==='bonus'?' bonus':'')+'"><h4>'+(nada?'Sem bônus forte':h)+'</h4><p class="sub">'+(nada?esc(t[0].d):sub)+'</p>'+(nada?'':umaLista(t,tudo))+'</div>':''}).join('')};
const avisoAnalise=x=>x.analise?.aviso&&(x.analise.do_lead||x.inscritos!==undefined&&!('etapa' in x))?'<p class="recado">'+esc(x.analise.aviso)+'</p>':'';
const listaProblemas=x=>avisoAnalise(x)+listasDe(x)+'<button class="botao" data-copiaprob="'+x.id+'">Copiar os problemas</button>';
const semSite=x=>(x.problemas||[]).some(p=>/^(sem_site|site_)/.test(p.k));
const certos=c=>(c.problemas||[]).filter(p=>!(p.k in APARTE)).length;
function problemas(c){
 const lista=c.problemas?.length?'<h3>'+(semSite(c)?'O que falta para eles':'Problemas do site')+'<small>'+certos(c)+'</small></h3>'+listaProblemas(c):'',a=analiseDe(c);
 return lista||a?'<section class="prob">'+lista+a+'</section>':'';
}
/* Analise a fundo do site, pedida na ficha. O resultado espera aqui: a lista de antes so muda se ele quiser, e da pra voltar */
const temSiteProprio=c=>c.tipo==='site'&&/^https?:/i.test(c.link||'')&&!/(facebook|fb|instagram|youtube)\.com/i.test(c.link);
let analiseSim='';
function analiseDe(c){
 if(!temSiteProprio(c))return '';const a=c.analise,e=a&&!a.do_lead?a.estado:'',b=(x,n,k='')=>'<button class="botao '+k+'" data-analise="'+x+'">'+n+'</button>';
 if(e==='pedida'||e==='lendo')return '<div class="analise"><h4>'+(e==='lendo'?'Lendo o site todo':'Análise na fila')+'</h4><p>Leva uns 5 minutos. Pode fechar, aparece aqui quando ficar pronta.</p></div>';
 if(e==='pronta'||e==='vazia'){const n=certos(a),t=a.problemas.length;return '<div class="analise"><h4>'+(n?'A análise achou '+plural(n,'problema','problemas'):'Não achei um problema forte')+'</h4><p>Li '+plural(a.paginas,'página','páginas')+' no celular.'+(a.aviso?' '+esc(a.aviso):'')+(c.problemas?.length?' A sua lista de cima continua igual até você escolher.':'')+'</p>'+listasDe(a)+'<div class="acoes">'+(t?b('trocar',c.problemas?.length?'Trocar pela nova':'Usar esta lista','cheio')+(c.problemas?.length?b('juntar','Juntar as duas'):''):'')+b('dispensar',t?'Não usar':'Ok')+'</div></div>'}
 if(analiseSim===c.id)return '<div class="analise"><h4>Analisar de novo?</h4><p>Esta lista já está detalhada. Nada é apagado: a nova aparece embaixo e você escolhe.</p><div class="acoes">'+b('pedir','Analisar de novo','cheio')+b('nao','Deixar como está')+'</div></div>';
 return (e==='falhou'?'<p class="recado">'+esc(a.aviso)+'</p>':'')+'<div class="acoes">'+b('quero','Analisar site')+(a?.pode_voltar&&(e==='usada'||e==='juntada')?b('voltar','Voltar a lista de antes'):'')+'</div>';
}
const detalhada=c=>(c.problemas||[]).some(p=>/^HOJE:/.test(p.d||''));
async function mexeAnalise(c,x,b){
 if(x==='quero'&&detalhada(c)){analiseSim=c.id;return ficha()}
 if(x==='nao'){analiseSim='';return ficha()}
 b.disabled=true;
 try{lista=x==='quero'||x==='pedir'?await rpc('crm3_analise_pedir',{p_cliente:c.id}):await rpc('crm3_analise_decidir',{p_id:c.analise.id,p_acao:x})}catch(e){b.disabled=false;throw e}
 analiseSim='';desenha();ficha();avisa({trocar:'Lista trocada. A de antes ficou guardada',juntar:'As duas listas estão juntas',dispensar:'Tudo bem, nada mudou',voltar:'A lista de antes voltou'}[x]||'Pedido feito. Leva uns 5 minutos');
}
/* Texto para ele colar em qualquer IA e escrever a mensagem do jeito dele */
function textoProblemas(x){
 return 'Negócio: '+[x.nome,x.descricao,x.cidade].filter(Boolean).join(', ')+'\n'+(x.link&&!ehFace(x.link)?'Site atual: '+x.link+'\n':'')+'\n'+(semSite(x)?'O que falta para eles hoje:':'Problemas do site atual:')+'\n'+problemasDe(x).filter(p=>!(p.k in APARTE)).map((p,i)=>(i+1)+'. '+p.t+'. '+p.d+(p.e?' Na prática: '+p.e:'')).join('\n')+[['bonus','Bônus, algo a mais que o site novo pode ter'],['observacao','Observação, não é problema de design'],['testar','Ainda não confirmado (não usar na mensagem)']].map(([k,h])=>{const t=problemasDe(x).filter(p=>p.k===k||k==='bonus'&&p.k==='bonus_extra');return t.length?'\n\n'+h+':\n'+t.map(p=>'- '+(k==='bonus'?(p.k===k?'Principal: ':'Extra: '):'')+p.t+'. '+p.d).join('\n'):''}).join('')+'\n\nUse só estes problemas e não invente outros. Onde diz "não achei", pode existir em outro lugar: fale com cuidado.';
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-copiaprob]');if(!b)return;const x=lista.find(c=>c.id===b.dataset.copiaprob)||leads.find(l=>l.id===b.dataset.copiaprob);if(x)copia(textoProblemas(x),'Problemas copiados')});
Object.assign(TRACO,{
 volta:'<path d="M9 7 4 12l5 5M4 12h10a5.500 5.500 0 0 1 5.500 5.500V19"/>',frente:'<path d="m9 5 7 7-7 7"/>',
 titulo:'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',lista:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',pessoa:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',copias:'<rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 5.500v-.500a2 2 0 0 0-2-2H5.500a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2H6"/>',contraste:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17Z" fill="currentColor"/>',imagem:'<rect x="3" y="4.500" width="18" height="15" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4.500"/>',grade:'<path d="M4 4h6.500v6.500H4ZM13.500 4H20v6.500h-6.500ZM4 13.500h6.500V20H4ZM13.500 13.500H20V20h-6.500Z"/>',
 globo:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',pausa:'<path d="M8.5 5.5v13M15.5 5.5v13"/>',play:'<path d="M8 5.5v13l10.5-6.5z"/>',cadeado:'<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V7.500a4 4 0 0 1 7.500-2"/>',celular:'<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M11 18.500h2"/>',agenda:'<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',relogio:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',carta:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>',preco:'<path d="M17.500 6.500a7 7 0 1 0 0 11M4 10.500h9M4 13.500h9"/>',
 fone:'<path d="M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15 15 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4Z"/>',insta:'<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.800 7.200h.01"/>',face:'<path d="M14 21v-8h3l.500-3.500H14V7.500c0-1.200.500-2 2-2h1.500v-3H15c-3 0-4.500 1.700-4.500 4.500v2.500h-3V13h3v8"/>',elo:'<path d="M10 14a4 4 0 0 0 5.700 0l3.300-3.300a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0L5 13.300A4 4 0 0 0 10.700 19l1.300-1.300"/>',ideia:'<path d="M9 17.500h6M10 21h4M12 3a6.500 6.500 0 0 0-3.500 12v2.500h7V15A6.500 6.500 0 0 0 12 3Z"/>'});
const nivel=l=>{const n=parseInt(l.nota);return isNaN(n)?({alto:3,'médio':2,baixo:1}[l.nota]||0):n>=80?3:n>=60?2:1};
const gente=n=>new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(n);
function vitrine(l,abre){
 const im=(l.imagens||[]).filter(foto),n=nivel(l),lk=url(l.link),
  selo=n?'<span class="potencial p'+n+'"><i aria-hidden="true"><b></b><b></b><b></b></i>'+['','Potencial baixo','Potencial médio','Potencial alto'][n]+'</span>':'',
  img=u=>'<img src="'+esc(u)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">',
  dentro=!im.length?'<span class="sem-imagem">'+svg(l.tipo==='thumb'?'thumb':(l.sinais||[]).some(x=>/^(sem_site|site_)/.test(x))?'globo':'site')+'</span>':l.tipo==='thumb'?'<span class="mosaico m'+im.length+'">'+im.map(u=>'<span>'+img(u)+'</span>').join('')+'</span>':'<span class="aparelho">'+img(im[0])+'</span>';
 if(abre)return '<button class="vitrine '+l.tipo+'" data-verlead="'+l.id+'" aria-label="Ver tudo de '+esc(l.nome)+'">'+dentro+selo+(ehNovo(l)?'<span class="e-novo">Novo</span>':'')+'</button>';
 return (lk?'<a class="vitrine '+l.tipo+'" href="'+esc(lk)+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir '+(l.tipo==='thumb'?'o canal ':'o site ')+esc(l.nome)+'">':'<div class="vitrine '+l.tipo+'">')+dentro+selo+(ehNovo(l)?'<span class="e-novo">Novo</span>':'')+(lk?'</a>':'</div>');
}
/* WhatsApp: numero achado no site = certo. Celular italiano (comeca com 3) ou portugues (+351 9) = provavel; so abrindo a conversa da pra saber. Fixo e EUA: nao da pra supor. */
function zapDe(x){
 const w=(x.whatsapp||'').replace(/\D/g,'');if(w)return {n:w,certo:true};
 const t=(x.telefone||'').replace(/[^\d+]/g,'').replace(/^00/,'+'),m=t.match(/^(?:\+39)?(3\d{8,9})$/),pt=t.match(/^\+351(9[1236]\d{7})$/);
 return m?{n:'39'+m[1],certo:false}:pt?{n:'351'+pt[1],certo:false}:null;
}
function numeroZap(v){
 let n=(v.match(/(?:wa\.me\/|phone=)(?:\+|%2B)?(\d+)/i)?.[1]||v).replace(/\D/g,'').replace(/^00/,'');
 if(/^3\d{8,9}$/.test(n))n='39'+n;else if(/^9[1236]\d{7}$/.test(n))n='351'+n;return n.length>=10&&n.length<=15?n:'';
}
/* O que ele colou: numero ou link do WhatsApp, ou link/@ do Instagram */
function achado(v){
 v=v.trim();try{v=decodeURIComponent(v)}catch{}
 if(/wa\.me|whatsapp\.com|phone=/i.test(v)||/^[\d\s+().-]{8,}$/.test(v)){const n=numeroZap(v);return n?['whatsapp',n]:null}
 const m=v.match(/instagram\.com\/(?:_u\/|stories\/)?([A-Za-z0-9._]{1,30})(?![A-Za-z0-9._])/i)||v.match(/^@?([A-Za-z0-9._]{1,30})$/);
 return m&&!/^(p|reel|reels|tv|explore|accounts|direct|stories|share|popular|www\..*|.*\.(com|it|pt|net|org))$/i.test(m[1])?['instagram',m[1]]:null;
}
/* Campo unico de colar, no contato e no lead. Colou, guardou. */
const campoColar=(id,lead,dica)=>'<div class="refaz"><input class="achado" '+(lead?'data-dolead="'+id+'"':'id="novoZap" data-doct="'+id+'"')+' maxlength="400" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="'+dica+'" placeholder="Cola aqui"><button class="botao" data-guardaachado>Guardar</button></div>';
async function guardaAchado(i){
 if(i.disabled)return;const a=achado(i.value),l=i.dataset.dolead,nome=a&&(a[0]==='instagram'?'Instagram @'+a[1]:'WhatsApp +'+a[1])+' guardado';
 if(!a)return avisa(/instagram\.com/i.test(i.value)?'Esse link é de um post. Abre o perfil e copia de lá':'Não reconheci. Cola o link do perfil ou o número');
 i.disabled=true;
 try{if(l){leads=await rpc('crm3_lead_contato',{p_lead:l,p_campo:a[0],p_valor:a[1]});desenha();avisa(nome)}else{await salva(i.dataset.doct,{[a[0]]:a[1]},nome);if(aberto===i.dataset.doct)ficha()}}
 catch(x){i.disabled=false;avisa(erro(x))}
}
document.addEventListener('paste',e=>{const i=e.target.closest?.('.achado');if(i)setTimeout(()=>guardaAchado(i))});
document.addEventListener('keydown',e=>{const i=e.target.closest?.('.achado');if(i&&e.key==='Enter'){e.preventDefault();guardaAchado(i)}});
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-guardaachado]');if(b)return guardaAchado(b.previousElementSibling);
 /* foi procurar: deixa o campo aberto e pronto pra quando voltar */
 const q=e.target.closest?.('a[href^="https://www.google.com/search"]');if(!q)return;const d=q.closest('#ficha,#fichaLead,.lead-corpo')?.querySelector('details.colar');if(d){d.open=true;d.querySelector('.achado')?.focus({preventScroll:true})}
});
const buscaInsta=x=>'https://www.google.com/search?q='+encodeURIComponent(x.nome+' '+x.cidade.replace(', EUA','')+' instagram');
/* WhatsApp primeiro (e por onde ele prefere falar), depois Instagram: e onde o Ricky ve se o lugar esta ativo. Sem perfil achado, abre uma busca pronta. */
function contatos(l){
 const o=l.outros.split(/\s+/).filter(url),b=[],ig=l.instagram,z=zapDe(l);
 if(z)b.push('<a class="toque insta" href="https://wa.me/'+z.n+'" target="_blank" rel="noopener noreferrer">'+svg('respondeu')+(z.certo?'WhatsApp':'Deve ter WhatsApp')+'</a>');
 b.push(ig?'<a class="toque insta" href="https://www.instagram.com/'+encodeURIComponent(ig)+'/" target="_blank" rel="noopener noreferrer">'+svg('insta')+'@'+esc(ig)+'</a>':'<a class="toque sem" href="'+buscaInsta(l)+'" target="_blank" rel="noopener noreferrer">'+svg('insta')+'Procurar Instagram</a>');
 if(l.email)b.push('<button class="toque" data-copialead="'+esc(l.email)+'" title="Copiar">'+svg('carta')+esc(l.email)+'</button>');
 if(l.telefone)b.push('<a class="toque" href="tel:'+esc(l.telefone.replace(/[^+\d]/g,''))+'">'+svg('fone')+esc(l.telefone)+'</a>');
 for(const u of o){if(/(facebook|fb)\.com/i.test(u))continue;const k=/instagram\.com/i.test(u)?['insta','Instagram']:['elo',u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0].slice(0,22)];b.push('<a class="toque" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+svg(k[0])+esc(k[1])+'</a>')}
 if(!l.email&&!z)b.splice(1,0,'<span class="toque sem">'+svg('carta')+'Sem e-mail</span>');
 return '<div class="toques">'+b.join('')+'</div>'+(ig?'':'<details class="colar"><summary>Achou? Cola aqui e eu guardo</summary><div>'+campoColar(l.id,true,'Link do Instagram ou WhatsApp')+'</div></details>');
}
/* ---- Um por um: uma carta de cada vez, para escolher rapido ---- */
let modo=guarda.ler('ricky_crm_modo')==='lista'?'lista':'cartas',fila=[],cartaNaTela='',ultima=null,seguida=Promise.resolve();const saiu=new Set();
const porOrdem=(a,b)=>ehNovo(b)-ehNovo(a)||nivel(b)-nivel(a)||Date.parse(b.criado_em)-Date.parse(a.criado_em);
/* o rosto do lead, igual no cartao e na ficha */
const tipoLead=l=>[l.inscritos?gente(l.inscritos)+' inscritos':l.descricao,l.cidade].filter(Boolean).join(', ');
const fotoLead=l=>foto(l.foto)?'<img src="'+esc(foto(l.foto))+'" alt="" loading="lazy" referrerpolicy="no-referrer" data-letra="'+esc(l.nome[0])+'">':'';
const curtos=l=>l.problemas?.length?problemasDe(l).filter(x=>!(x.k in APARTE)).map(x=>[x.t,x.i]):(l.sinais||[]).map(k=>PROBLEMA[k]).filter(Boolean);
/* Na lista: so o que ajuda a escolher qual abrir. O resto fica na ficha */
function resumoLead(l){
 const pr=curtos(l),mais=pr.length-3;
 return '<div class="quem-e">'+fotoLead(l)+'<div><h3>'+esc(l.nome)+'</h3><p class="tipo">'+svg(l.tipo)+esc(tipoLead(l))+'</p></div></div>'+
  (pr.length?'<ul class="resumo-prob" aria-label="Problemas">'+pr.slice(0,3).map(x=>'<li>'+svg(x[1])+'<span>'+esc(x[0])+'</span></li>').join('')+'</ul>':l.problema?'<p class="corta">'+esc(l.problema)+'</p>':'')+
  '<button class="ver-tudo" data-verlead="'+l.id+'">Ver tudo'+(mais>0?', com mais '+plural(mais,'problema','problemas'):'')+svg('frente')+'</button>';
}
/* ---- Ficha do lead: abre por cima da lista, com tudo aberto para ler ---- */
let leadAberto=null,leadNaFicha='';
const dlgLead=document.createElement('dialog');dlgLead.id='fichaLead';dlgLead.setAttribute('aria-labelledby','nomeLead');$('#app').append(dlgLead);
const ordemLeads=()=>{const g=novosLeads().sort((a,b)=>nivel(b)-nivel(a)||Date.parse(b.criado_em)-Date.parse(a.criado_em));return [...g.filter(ehNovo),...g.filter(l=>!ehNovo(l))]};
function fichaLead(){
 if(!leadAberto)return;const l=leads.find(x=>x.id===leadAberto);
 if(!l||l.estado!=='novo')return dlgLead.close();
 const g=ordemLeads(),i=g.findIndex(x=>x.id===l.id),chave=JSON.stringify({...l,visto_em:0})+i+'/'+g.length;
 if(chave===leadNaFicha||dlgLead.querySelector('.achado')?.value)return;
 const mesma=dlgLead.dataset.id===l.id,alto=mesma?dlgLead.querySelector('.fl-rola')?.scrollTop||0:0;leadNaFicha=chave;dlgLead.dataset.id=l.id;
 const im=(l.imagens||[]).filter(foto),lk=url(l.link),n=nivel(l),hs=l.tipo==='site'&&horario(l.abre),q=certos(l),pr=curtos(l),
  img=u=>'<img src="'+esc(u)+'" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()">',
  onde=l.tipo==='thumb'?'Abrir o canal':/instagram\.com/i.test(lk||'')?'Abrir o Instagram':/(facebook|fb)\.com/i.test(lk||'')?'Abrir o Facebook':'Abrir o site',
  p=(r,t)=>t?'<div><dt>'+r+'</dt><dd>'+esc(t)+'</dd></div>':'',nada=!l.problemas?.length;
 dlgLead.innerHTML='<header class="fl-topo"><div class="quem-e">'+fotoLead(l)+'<div><h2 id="nomeLead" tabindex="-1">'+esc(l.nome)+'</h2><p class="tipo">'+svg(l.tipo)+esc(tipoLead(l))+'</p></div></div>'+
  '<div class="fl-anda"><button data-vizinho="-1" aria-label="Lead anterior"'+(i<1?' disabled':'')+'>'+svg('frente')+'</button><span>'+(i+1)+' de '+g.length+'</span><button data-vizinho="1" aria-label="Próximo lead"'+(i>g.length-2?' disabled':'')+'>'+svg('frente')+'</button></div><button class="fechar" data-fechalead aria-label="Fechar">'+X+'</button></header>'+
  '<div class="fl-rola"><aside class="fl-lado">'+
   (im.length?l.tipo==='thumb'?'<div class="fl-capas">'+im.map(u=>'<span>'+img(u)+'</span>').join('')+'</div>':'<div class="fl-foto"><span class="aparelho">'+img(im[0])+'</span></div>':'')+
   (lk?'<a class="botao fl-abre" href="'+esc(lk)+'" target="_blank" rel="noopener noreferrer">'+svg(l.tipo==='thumb'?'thumb':'globo')+onde+'</a>':'')+
   '<section><h3>Contato</h3>'+contatos(l)+'</section>'+
   (hs?'<section><h3>Horário</h3><dl class="fl-horas">'+emDias(hs).map(([d,h])=>'<div><dt>'+esc(d)+'</dt><dd>'+esc(h)+'</dd></div>').join('')+'</dl>'+(l.abre_fonte?'<p class="sub">'+esc(l.abre_fonte)+'</p>':'')+'</section>':'')+
   '<p class="sub">Chegou '+esc(quando(l.criado_em))+'</p></aside>'+
  '<div class="fl-corpo">'+(n?'<span class="potencial p'+n+'"><i aria-hidden="true"><b></b><b></b><b></b></i>'+['','Potencial baixo','Potencial médio','Potencial alto'][n]+'</span>':'')+
   '<section class="prob"><h3>'+(l.tipo==='thumb'?'Problemas das capas':semSite(l)?'O que falta para eles':'Problemas do site')+(q||pr.length?'<small>'+(q||pr.length)+'</small>':'')+'</h3>'+
    (nada?(pr.length?'<ul class="problemas">'+pr.map(x=>'<li>'+svg(x[1])+esc(x[0])+'</li>').join('')+'</ul>':'')+(l.problema?'<p>'+esc(l.problema)+'</p>':''):avisoAnalise(l)+listasDe(l,true)+'<button class="botao" data-copiaprob="'+l.id+'">Copiar os problemas</button>')+'</section>'+
   (l.motivo||l.ideia?'<section><h3>O que o caçador achou</h3><dl class="fl-notas">'+p('Por que é bom',l.motivo)+p('A ideia',l.ideia)+'</dl></section>':'')+
   (l.mensagem?'<details class="bloco"><summary>Rascunho de mensagem</summary><div>'+(l.assunto?'<p class="sub">Assunto: '+esc(l.assunto)+'</p>':'')+'<p class="notas">'+esc(l.mensagem)+'</p></div></details>':'')+'</div></div>'+
  '<footer class="fl-pe"><button class="botao" data-lead="'+l.id+'" data-estado="nao">'+svg('nao')+'Não quero</button><button class="botao cheio" data-lead="'+l.id+'" data-estado="quero">'+svg('fechado')+'Quero esse</button></footer>';
 dlgLead.querySelector('.fl-rola').scrollTop=alto;
}
function verLead(id){
 if(!leads.some(l=>l.id===id&&l.estado==='novo'))return;
 leadAberto=id;leadNaFicha='';fichaLead();if(!dlgLead.open)dlgLead.showModal();dlgLead.querySelector('#nomeLead').focus({preventScroll:true});viu(id);
}
function vizinho(d){const g=ordemLeads(),l=g[g.findIndex(x=>x.id===leadAberto)+d];if(l)verLead(l.id)}
dlgLead.addEventListener('close',()=>{if(dlgLead.open)return;const id=leadAberto;leadAberto=null;leadNaFicha='';dlgLead.replaceChildren();document.querySelector('.lead [data-verlead="'+id+'"]')?.focus({preventScroll:true})});
dlgLead.addEventListener('click',e=>{if(e.target===dlgLead)return dlgLead.close();const b=e.target.closest('button');if(!b)return;if('fechalead' in b.dataset)dlgLead.close();else if(b.dataset.vizinho)vizinho(+b.dataset.vizinho)});
dlgLead.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();vizinho(e.key==='ArrowRight'?1:-1)}});
/* o cartao inteiro abre a ficha, menos os botoes dele e quando ele esta selecionando texto */
$('#leads').addEventListener('click',e=>{const c=e.target.closest('.lead');if(!c||e.target.closest('button[data-lead],a,input')||String(getSelection()))return;verLead(c.dataset.cartao)});
function corpoLead(l){
 const tem=!!l.problemas?.length,pr=curtos(l),hs=l.tipo==='site'&&horario(l.abre),p=(r,t)=>t?'<p><b>'+r+'</b> '+esc(t)+'</p>':'';
 return '<div class="quem-e">'+fotoLead(l)+'<div><h3>'+esc(l.nome)+'</h3><p class="tipo">'+svg(l.tipo)+esc(tipoLead(l))+'</p></div></div>'+
  (pr.length?'<ul class="problemas" aria-label="Problemas">'+pr.map(x=>'<li>'+svg(x[1])+esc(x[0])+'</li>').join('')+'</ul>':p('O problema:',l.problema))+(hs?'<p class="horas">'+svg('relogio')+esc(emDias(hs).map(([d,h])=>d+' '+h).join(', '))+'</p>':'')+contatos(l)+
  '<details><summary>'+svg('ideia')+'Ver os detalhes</summary><div>'+(tem?listaProblemas(l):'')+p('A ideia:',l.ideia)+(pr.length&&!tem?p('O problema:',l.problema):'')+p('Por que é bom:',l.motivo)+p('Assunto:',l.assunto)+(l.mensagem?'<p class="notas rascunho">'+esc(l.mensagem)+'</p>':'')+'<p class="sub">Chegou '+esc(quando(l.criado_em))+'</p></div></details>';
}
function desenhaCartas(){
 const vivos=novosLeads().filter(l=>!saiu.has(l.id)),ids=new Set(vivos.map(l=>l.id));
 fila=fila.filter(id=>ids.has(id));for(const l of vivos.sort(porOrdem))if(!fila.includes(l.id))fila.push(l.id);
 const l=leads.find(x=>x.id===fila[0]),chave=modo+fila.length+(ultima?'u'+ultima.id:'')+JSON.stringify(l?{...l,visto_em:0}:proximaTexto())+(l&&ehNovo(l));
 if(chave===cartaNaTela||modo!=='cartas')return;cartaNaTela=chave;
 const volta='<button class="botao" data-desfaz '+(ultima?'':'disabled')+'>'+svg('volta')+'Desfazer</button>';
 $('#cartas').innerHTML=l?'<p class="quantos">'+(fila.length===1?'Último da fila':'Faltam '+fila.length)+'</p><article class="carta" data-carta="'+l.id+'">'+vitrine(l)+'<div class="lead-corpo">'+corpoLead(l)+'</div><span class="carimbo sim">Quero</span><span class="carimbo naoq">Não</span></article><div class="decide">'+volta+'<button class="redondo nao" data-decide="nao" aria-label="Não quero '+esc(l.nome)+'">'+svg('nao')+'</button><button class="redondo sim" data-decide="quero" aria-label="Quero '+esc(l.nome)+'">'+svg('fechado')+'</button><button class="botao" data-depois '+(fila.length<2?'disabled':'')+'>Depois'+svg('frente')+'</button></div><p class="atalho">No teclado: seta esquerda é não, seta direita é quero. No celular, arraste a carta.</p>'
  :'<div class="acabou">'+icone('calma','grande')+'<h3>Você viu todos</h3><p>'+(pausadaEm()?'Quando quiser mais, é só voltar a buscar.':proximaTexto())+'</p>'+(ultima?volta:'')+'</div>';
 for(const x of document.querySelectorAll('.carta a,.carta img'))x.draggable=false;
 olhaCarta();
}
let relogioCarta;
function olhaCarta(){clearTimeout(relogioCarta);const id=fila[0];if(id&&modo==='cartas'&&aba==='leads'&&document.visibilityState==='visible')relogioCarta=setTimeout(()=>viu(id),1500)}
function decideCarta(estado){
 const id=fila[0],c=$('.carta');if(!id||!c||c.classList.contains('indo'))return;
 const l=leads.find(x=>x.id===id);c.classList.add('indo',estado);viu(id);
 setTimeout(()=>{saiu.add(id);ultima={id,estado};fila.shift();desenhaCartas();$('#cartas').querySelector('[data-decide='+estado+']')?.focus({preventScroll:true})},matchMedia('(prefers-reduced-motion:reduce)').matches?0:260);
 seguida=seguida.then(async()=>{
  try{recebeLeads(await rpc('crm3_lead_decidir',{p_lead:id,p_estado:estado}));avisa(estado==='quero'?l.nome+' está em Escolhidos':l.nome+' saiu da lista')}
  catch(x){saiu.delete(id);if(ultima?.id===id)ultima=null;fila.unshift(id);desenhaCartas();avisa(erro(x))}
 });
}
function desfaz(){
 const u=ultima;if(!u)return;ultima=null;
 seguida=seguida.then(async()=>{
  try{const r=await rpc('crm3_lead_decidir',{p_lead:u.id,p_estado:'novo'});saiu.delete(u.id);fila=[u.id,...fila.filter(x=>x!==u.id)];recebeLeads(r)}
  catch(x){avisa('Não consegui desfazer. Se já mexeu no contato, muda a etapa na ficha dele');desenhaCartas()}
 });
}
function recebeLeads(r){leads=r.leads;lista=r.lista;desenha()}
/* arrastar: segue o dedo e decide passando de um quarto da carta */
let puxa=null;
$('#cartas').addEventListener('pointerdown',e=>{const c=e.target.closest('.carta');if(!c||e.button||e.target.closest('summary,.rascunho,button,input'))return;puxa={c,x:e.clientX,y:e.clientY,d:0,id:e.pointerId}});
addEventListener('pointermove',e=>{
 if(!puxa||e.pointerId!==puxa.id)return;const dx=e.clientX-puxa.x,dy=e.clientY-puxa.y;
 if(!puxa.on){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy))return;puxa.on=true;puxa.c.classList.add('puxando');getSelection()?.removeAllRanges()}
 puxa.d=dx;puxa.c.style.transform='translateX('+dx+'px) rotate('+dx/40+'deg)';puxa.c.style.setProperty('--sim',Math.min(1,Math.max(0,dx/110)));puxa.c.style.setProperty('--nao',Math.min(1,Math.max(0,-dx/110)));
});
const solta=e=>{
 if(!puxa||e.pointerId!==puxa.id)return;const {c,d,on}=puxa;puxa=null;if(!on)return;c.classList.remove('puxando');
 addEventListener('click',x=>{x.preventDefault();x.stopPropagation()},{capture:true,once:true,signal:AbortSignal.timeout(80)});
 if(e.type==='pointerup'&&Math.abs(d)>Math.min(140,c.offsetWidth/4)){decideCarta(d>0?'quero':'nao')}else{c.style.transform='';c.style.setProperty('--sim',0);c.style.setProperty('--nao',0)}
};
addEventListener('pointerup',solta);addEventListener('pointercancel',solta);
addEventListener('keydown',e=>{
 if(aba!=='leads'||modo!=='cartas'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select')||$('#app').hidden)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();decideCarta(e.key==='ArrowRight'?'quero':'nao')}
});
function trocaModo(m){
 modo=m;guarda.por('ricky_crm_modo',m);cartaNaTela='';leadsNaTela='';
 for(const b of $('#modo').children)b.setAttribute('aria-pressed',b.dataset.modo===m);
 $('#cartas').hidden=m!=='cartas';$('#leads').hidden=m!=='lista';desenhaLeads();
}
/* ---- Abas ---- */
let aba='inicio';const VISTO_ACESSO='ricky_crm_acessos_vistos';
function abreAba(a){
 aba=['leads','abordados','acessos'].includes(a)?a:'inicio';
 for(const s of document.querySelectorAll('.aba'))s.hidden=s.id!=='aba-'+aba;
 for(const x of document.querySelectorAll('.abas a'))x.dataset.aba===aba?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');
 if(aba==='acessos')guarda.por(VISTO_ACESSO,Date.now());
 olhaCarta();selosAbas();scrollTo(0,0);
}
function selosAbas(){
 const poe=(id,n,novo)=>{const e=$(id);e.hidden=!n;e.textContent=n;e.className=novo?'novo':''},i=ineditos().length;
 poe('#conta-leads',i||novosLeads().filter(l=>!saiu.has(l.id)).length,i>0);
 const v=+guarda.ler(VISTO_ACESSO)||0,n=lista.flatMap(dele).filter(x=>Date.parse(x.criado_em)>Math.max(v,Date.now()-7*864e5)).length;
 poe('#conta-acessos',aba==='acessos'?0:n,true);
}
addEventListener('hashchange',()=>{if(!$('#app').hidden)abreAba(location.hash.slice(1))});
function desenhaLeads(){
 for(const l of ineditos())recentes.add(l.id);
 desenhaCartas();fichaLead();
 const chave=modo+JSON.stringify(leads.map(l=>({...l,visto_em:0})))+[...recentes]+iso(new Date());if(chave===leadsNaTela)return;leadsNaTela=chave;
 const nao=leads.filter(l=>l.estado==='nao');
 const cartao=l=>{
  return '<article class="lead'+(ehNovo(l)?' inedito':'')+'" data-cartao="'+l.id+'">'+vitrine(l,true)+'<div class="lead-corpo">'+resumoLead(l)+
  '<div class="acoes escolha"><button class="botao cheio" data-lead="'+l.id+'" data-estado="quero">'+svg('fechado')+'Quero esse</button><button class="botao" data-lead="'+l.id+'" data-estado="nao">'+svg('nao')+'Não quero</button></div></div></article>'};
 const ord=ordemLeads(),nv=ord.filter(ehNovo),ja=ord.filter(l=>!ehNovo(l));
 const bloco=(t,g,x)=>g.length?'<h3 class="faixa '+x+'">'+t+'<span>'+g.length+'</span></h3><div class="grade-leads">'+g.map(cartao).join('')+'</div>':'';
 $('#leads').innerHTML=bloco('Chegaram agora',nv,'nova')+bloco('Você já viu',ja,'');
 olho.disconnect();if(modo==='lista')for(const e of document.querySelectorAll('.lead.inedito'))olho.observe(e);
 if(!novosLeads().length)$('#leads').innerHTML='<p class="sub">Nenhum lead esperando você. Quando os caçadores acharem algum, ele aparece aqui sozinho.</p>';
 $('#recusados').hidden=!nao.length;
 $('#listaRecusados').innerHTML=nao.map(l=>'<li><span>'+esc(l.nome)+'</span><button data-lead="'+l.id+'" data-estado="novo">Trazer de volta</button></li>').join('');
}
async function decideLead(b){
 const {lead,estado}=b.dataset;b.disabled=true;
 const r=await rpc('crm3_lead_decidir',{p_lead:lead,p_estado:estado});if(estado==='novo')saiu.delete(lead);if(ultima?.id===lead)ultima=null;recebeLeads(r);
 avisa(estado==='quero'?'Boa! Agora está em Escolhidos':estado==='nao'?'Tudo bem, saiu da lista':'Voltou para os leads');
 if(estado==='quero'&&r.cliente)abre(r.cliente);
}
/* site escolhido que ainda nao tem prototipo */
/* so escolhido: ainda sem prototipo e sem texto */
const semIdeia=c=>!c.texto&&c.etapa==='pronto'&&!c.prototipo&&!c.enviado_em;
/* continua como novidade ate ele abrir a ficha, por no maximo 7 dias */
const nova=c=>dele(c).some(v=>Date.parse(v.criado_em)>Math.max(vistos[c.id]||0,Date.now()-7*864e5));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hoje=()=>iso(new Date());
const plural=(n,um,varios)=>n+' '+(n===1?um:varios);
const nomes=l=>l.length<=2?l.map(c=>c.nome).join(' e '):l[0].nome+' e mais '+(l.length-1);
const diaSemana=v=>{const [a,m,d]=v.split('-');return new Date(a,m-1,d).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})};
const url=u=>/^https?:\/\//i.test(u)?u:'';
const foto=u=>/^(https:\/\/|\/[a-z])/i.test(u)?u:'';
const cor=c=>CORES[[...c.nome].reduce((a,x)=>a+x.charCodeAt(0),0)%CORES.length];

/* [IMAGEM] marca onde entra o print, que o Ricky manda a mao. A mensagem sai em duas partes. */
const MARCA=/\s*\[(?:imagem|inviare l['’]immagine|enviar (?:a )?imagem)\]\s*/i,semMarca=t=>t.replace(MARCA,'\n\n').trim();
const faltaImagem=c=>c.tipo==='site'&&!c.prototipo&&MARCA.test(c.texto?.texto_final||'');
function sinal(c){
 const v=dele(c),fu=c.followup;
 if(c.etapa==='conversa')return 'Respondeu '+(c.respondeu_em?quando(c.respondeu_em,false):'');
 if(marcado(c.texto))return 'Programado: '+diaHora(c.texto.enviar_em);
 if(c.etapa==='pronto')return c.proximo_em&&c.proximo_em>hoje()?'Mandar em '+dataCurta(c.proximo_em):['pedido','escrevendo'].includes(c.texto?.estado)?'Escrevendo a mensagem':semIdeia(c)?'Decidir como chamar':c.texto?(faltaImagem(c)?'Mensagem pronta, falta a imagem':'Mensagem pronta'):'Protótipo pronto, falta a mensagem';
 if(c.etapa!=='enviado')return c.valor||'';
 if(v.length)return 'Abriu '+(v.length>1?v.length+' vezes, última ':'')+quando(v[0].criado_em);
 return fu?(fu<=hoje()?'Já dá pra mandar follow-up':'Follow-up em '+dataCurta(fu)):c.followups>=2?'Já mandou 2 follow-ups. Melhor deixar quieto':'';
}
function selo(c){
 const f=faseDe(c);
 return '<p class="fase '+f+'">'+(f==='pronto'?'Falta abordar':f==='fechado'?svg('fechado')+'Fechado'+(c.fechado_em?' '+esc(quando(c.fechado_em,false)):''):svg('mandou')+'Abordado'+(c.enviado_em?' '+esc(quando(c.enviado_em,false)):''))+'</p>';
}
/* Texto pronto pra colar na conversa com o Claude */
function pedido(tipoP,cs){
 const linha=c=>'- '+c.nome+(c.contato?' ('+c.contato+')':'')+(c.email?', '+c.email:'')+(zapDe(c)?', WhatsApp '+(zapDe(c).certo?'':'provável ')+'+'+zapDe(c).n:'')+(c.instagram?', Instagram @'+c.instagram:'')+(c.enviado_em?'. Mandei em '+new Date(c.enviado_em).toLocaleDateString('pt-BR')+(c.assunto?', assunto "'+c.assunto+'"':''):'')+(c.followups?', já teve '+plural(c.followups,'follow-up','follow-ups'):'')+(c.prototipo?'. Protótipo: '+SITE+c.prototipo+(c.etapa==='pronto'?'':', '+(dele(c).length?'abriram '+plural(dele(c).length,'vez','vezes'):'ainda não abriram')):'')+'.';
 const oque={followup:'Quero mandar um follow-up pra '+(cs.length===1?'este contato':'estes contatos')+' do meu CRM:',preparar:'Escolhi '+(cs.length===1?'este lead':'estes leads')+' no meu CRM e quero preparar a ideia:',mandar:'Quero mandar a primeira mensagem pra '+(cs.length===1?'este contato':'estes contatos')+' do meu CRM:',responder:'Me ajuda a responder '+(cs.length===1?'este contato':'estes contatos')+' do meu CRM:'}[tipoP];
 const faz={followup:['Confere no Gmail se ninguém respondeu nem deu erro de entrega.','Escreve um follow-up curto pra cada um, na língua da conversa, simples e simpático, diferente um do outro. Sem cara de IA nem de vendedor, e sem dizer que eu sei quem abriu o site.','Me mostra os textos e espera o meu ok. Não manda nada antes.','Com o meu ok, responde na mesma conversa do Gmail e confere se foi.','Atualiza o CRM: soma 1 em followups e grava followup_em.'],
  preparar:['Lê as anotações do contato no CRM: lá estão o problema e a ideia. O rascunho é antigo, não usa.','Abre o site atual e confere se o problema existe mesmo.','Faz o protótipo e me mostra antes de publicar.','Com o meu ok, publica com rastreamento e coloca o protótipo no CRM. A mensagem eu peço por lá.'],
  mandar:['Vê qual é o melhor caminho, nesta ordem: WhatsApp, Instagram, telefone, e-mail.','Escreve a mensagem, curta e simpática, sem cara de IA nem de vendedor e sem link: conta que fiz uma ideia e pergunta se posso mandar.','Me mostra o texto e espera o meu ok. Não manda nada antes.','Com o meu ok, se for WhatsApp ou Instagram, me passa o texto pra eu colar. Se for e-mail, põe no CRM pra eu programar.','Atualiza o CRM: etapa enviado, com data e assunto.'],
  responder:['Lê a conversa inteira no Gmail e me conta em português o que disseram.','Escreve uma resposta simples e simpática, na língua deles.','Me mostra o texto e espera o meu ok. Não manda nada antes.','Depois atualiza o CRM.']}[tipoP];
 return oque+'\n'+cs.map(linha).join('\n')+'\n\nAntes de escrever, lê o núcleo de copy (nucleo-copy/LEIA.md, no repositório cacador-negocios-italia) e segue o processo de lá.\n\nFaz assim:\n'+faz.map((f,i)=>(i+1)+'. '+f).join('\n')+'\n\n(CRM: tabela crm3_clientes no Supabase, projeto PORTFOLIO 2026 LINKS. Instruções no CLAUDE.md do repositório portfolio-2026.)';
}
/* Quem da pra mandar primeiro: tem imagem, abre hoje, vai por WhatsApp */
const abreHoje=c=>{const h=horario(c.abre);return !h||!!h[new Date().getDay()]},pontos=c=>(c.prototipo?4:0)+(abreHoje(c)?2:0)+(c.texto?.canal==='whatsapp'?1:0),maisPronto=(a,b)=>pontos(b)-pontos(a);
/* Abriu a conversa por aqui e ainda nao marcou: o CRM pergunta */
const ABRIU='ricky_crm_abriu';let abriu=(()=>{try{return JSON.parse(guarda.ler(ABRIU))||{}}catch{return {}}})();
function anotaAbriu(id,v){if(v)abriu[id]=Date.now();else delete abriu[id];guarda.por(ABRIU,JSON.stringify(abriu))}
/* Conversa encerrada: ele disse que nao precisa responder, ou a pessoa so se despediu depois da resposta dele.
   Na duvida a tarefa aparece: TODAS as palavras precisam ser de despedida, sem pergunta. */
const TCHAU=new Set(('grazie mille tante ancora anche a te voi lei tutti tutto tutta per di un una e o in bocca al lupo crepi il abbraccio abbracci saluto saluti cordiali cari caro cara ciao buona buon buone giornata serata lavoro feste anno natale fortuna auguri altrettanto ragazzi ricky mangini '+
 'obrigado obrigada muito você voce vocês voces também tambem pra para um uma abraço abraco abraços abracos bom boa dia tarde noite trabalho sorte tudo igualmente valeu tchau '+
 'thanks thank you so much too and the best of luck good day cheers bye').split(' '));
const despediu=c=>{const ms=(c.mensagens||[]).filter(m=>m.lado!=='erro'&&!m.auto),u=ms[0],i=ms.findIndex(m=>m.lado==='meu');
 if(u?.lado!=='dele'||i<1||!ms.slice(i).some(m=>m.lado==='dele')||ms.slice(0,i).some(m=>m.texto.length>160||m.texto.includes('?')))return false;
 const p=ms.slice(0,i).flatMap(m=>m.texto.toLowerCase().match(/[\p{L}\d]+/gu)||[]);return p.length>0&&p.every(x=>TCHAU.has(x))};
const encerrada=c=>!!c.sem_resposta_em&&Date.parse(c.sem_resposta_em)>=Date.parse(c.respondeu_em||0)||despediu(c);
const ondeFoi=c=>c.texto?.canal==='instagram'?'Instagram':'WhatsApp';
function tarefas(){
 const h=hoje(),l=lista.filter(c=>abriu[c.id]&&c.etapa==='pronto').map(c=>({t:'mandar',cs:[c],sim:1,h:'Mandou pra '+c.nome+'?',p:'Você abriu a conversa no '+ondeFoi(c)+'. Se mandou, eu coloco nos abordados.'})),pronto=c=>c.texto&&['pronto','erro'].includes(c.texto.estado);
 const ult=c=>(c.mensagens||[]).find(m=>m.lado==='dele'&&!m.auto),falta=c=>{const m=(c.mensagens||[]).find(m=>m.lado!=='erro'&&!m.auto);return c.etapa==='conversa'&&!encerrada(c)&&(m?m.lado==='dele':c.respondeu_em&&Date.now()-Date.parse(c.respondeu_em)<5*864e5)&&!['aprovado','saindo'].includes(c.texto?.estado)};
 for(const c of lista.filter(falta).sort((a,b)=>Date.parse(b.respondeu_em)-Date.parse(a.respondeu_em))){const m=ult(c);l.push({t:'responder',cs:[c],h:c.nome+' respondeu',fala:m?.texto,p:pronto(c)?'Já tem uma sugestão de resposta pra você ler.':c.texto?'Estou escrevendo uma sugestão.':'Quanto antes você responder, melhor.',b:pronto(c)?'Ver a resposta':'Abrir a conversa',fim:1})}
 for(const c of lista.filter(c=>c.texto?.tipo==='resposta'&&c.texto.estado==='erro'&&!falta(c)))l.push({t:'responder',cs:[c],h:'A resposta pra '+c.nome+' não saiu',p:c.texto.erro,b:'Ver'});
 for(const c of lista.filter(c=>vence(c)||c.texto?.tipo==='followup'&&pronto(c))){if(['aprovado','saindo'].includes(c.texto?.estado))continue;const v=dele(c).length;l.push({t:'followup',cs:[c],h:'Follow-up: '+c.nome,p:(pronto(c)?'O texto está pronto. Lê e clica em enviar.':c.texto?'Estou escrevendo o texto.':'Não respondeu ainda.')+(v?' Abriram o protótipo '+plural(v,'vez','vezes')+'.':''),b:pronto(c)?'Ler e enviar':'Abrir'})}
 for(const c of lista.filter(c=>c.etapa==='enviado'&&(c.mensagens||[]).some(m=>m.lado==='erro')&&!(vistos[c.id]>Math.max(...c.mensagens.filter(m=>m.lado==='erro').map(m=>Date.parse(m.quando))))))l.push({t:'voltou',cs:[c],h:'O e-mail pra '+c.nome+' voltou',p:'O endereço pode estar errado ou a caixa cheia.',b:'Ver'});
 for(const c of lista.filter(c=>c.texto?.tipo==='primeira'&&c.texto.estado==='erro'))l.push({t:'mandar',cs:[c],h:'A mensagem pra '+c.nome+' não saiu',p:c.texto.erro,b:'Ver'});
 const pr=lista.filter(c=>c.etapa==='pronto'&&!['pedido','escrevendo','aprovado','saindo','erro'].includes(c.texto?.estado)&&(!c.proximo_em||c.proximo_em<=h)),m=pr.filter(c=>!semIdeia(c)&&!abriu[c.id]).sort(maisPronto),si=pr.filter(semIdeia);
 if(m.length)l.push({t:'mandar',cs:m,h:'Pronto pra mandar: '+nomes(m),p:'A primeira mensagem ainda não foi.',b:'Ver '+esc(m[0].nome)});
 if(si.length)l.push({t:'preparar',cs:si,h:'Escolhidos: '+nomes(si),p:'Decide se manda só uma mensagem ou se faz um protótipo antes.',b:'Ver '+esc(si[0].nome)});
 return l;
}
function proximos(){
 const h=hoje(),m={};
 const poe=(d,k,c)=>{if(d>h)((m[d]??={})[k]??=[]).push(c)};
 for(const c of lista){if(marcado(c.texto)){const d=iso(new Date(c.texto.enviar_em));(m[d>h?d:h]??={}).sai=[...(m[d>h?d:h]?.sai||[]),c];continue}if(c.followup)poe(c.followup,c.tipo==='thumb'?'thumb':'site',c);if(c.etapa==='pronto'&&c.proximo_em)poe(c.proximo_em,'mandar',c)}
 return Object.keys(m).sort().flatMap(d=>Object.entries(m[d]).map(([k,cs])=>({d,k:k==='followup'||k==='site'||k==='thumb'?'followup':'mandou',txt:k==='sai'?'Sai sozinho: '+cs.map(c=>c.nome+' às '+hm(c.texto.enviar_em)).join(', '):k==='mandar'?'Mandar pra '+nomes(cs):'Follow-up: '+nomes(cs)+(cs.length>2?(k==='thumb'?' canais':' negócios'):'')})));
}
function acontecimentos(){
 const g={};
 const poe=(k,v,c,q)=>{const x=g[k]??={v,cs:[],q,n:0};x.n++;if(!x.cs.includes(c))x.cs.push(c);if(Date.parse(q)>Date.parse(x.q))x.q=q};
 for(const c of lista){
  for(const v of dele(c))poe('v'+c.id+iso(new Date(v.criado_em)),'viu',c,v.criado_em);
  if(c.enviado_em)poe('e'+c.tipo+iso(new Date(c.enviado_em)),'mandou',c,c.enviado_em);
  if(c.followup_em)poe('f'+c.tipo+iso(new Date(c.followup_em)),'followup',c,c.followup_em);
  if(c.respondeu_em)poe('r'+c.id,'respondeu',c,c.respondeu_em);
 }
 return Object.values(g).sort((a,b)=>Date.parse(b.q)-Date.parse(a.q)).slice(0,4).map(x=>({...x,txt:x.v==='viu'?'Abriram o site: '+x.cs[0].nome+(x.n>1?', '+x.n+' vezes':''):x.v==='respondeu'?x.cs[0].nome+' respondeu':(x.v==='mandou'?'Você mandou pra ':'Follow-up pra ')+nomes(x.cs)}));
}
function capa(c){
 const f=foto(c.foto);
 return '<div class="capa '+(c.tipo==='thumb'?'canal':'')+'" style="--cor:'+cor(c)+'">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy" referrerpolicy="no-referrer" data-letra="'+esc(c.nome[0])+'">':'<span class="letra">'+esc(c.nome[0])+'</span>')+(nova(c)?'<span class="novo-selo">'+svg('viu')+'Abriu o site</span>':'')+'</div>';
}
/* foto que não carrega vira a inicial do nome */
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.dataset.letra){const s=document.createElement('span');s.className='letra';s.textContent=i.dataset.letra;i.replaceWith(s)}},true);

/* ---- Abordados: quantos por dia, de que tipo e quem fechou. Conta sozinho pela data em que foi marcado. ---- */
let guardados=[],quais='';
const abordados=()=>[...lista.filter(c=>c.enviado_em&&c.etapa!=='pronto'),...guardados];
async function poeFase(id,fase){
 lista=await rpc('crm3_fase',{p_cliente:id,p_fase:fase});anotaAbriu(id);desenha();
 avisa({pronto:'Voltou para "Falta abordar"',abordado:'Anotado nos abordados',fechado:'Boa! Mais um fechado'}[fase]);
}
const porTipo=l=>{const s=l.filter(c=>c.tipo==='site').length,t=l.length-s;return [s&&plural(s,'negócio local','negócios locais'),t&&plural(t,'thumbnail','thumbnails')].filter(Boolean).join(', ')};
function desenhaAbordados(){
 const todos=abordados().filter(c=>!quais||c.tipo===quais).sort((a,b)=>Date.parse(b.enviado_em)-Date.parse(a.enviado_em)),h=hoje(),doDia={};
 for(const c of todos)(doDia[iso(new Date(c.enviado_em))]??=[]).push(c);
 const dh=doDia[h]||[],seg=new Date();seg.setDate(seg.getDate()-(seg.getDay()+6)%7);
 const semana=todos.filter(c=>iso(new Date(c.enviado_em))>=iso(seg)),fechou=todos.filter(c=>c.etapa==='fechado');
 $('#placar').innerHTML='<div class="placar-dia"><div class="hoje"><strong>'+dh.length+'</strong><p><b>'+(dh.length===1?'abordado hoje':'abordados hoje')+'</b>'+(dh.length?'<small>'+porTipo(dh)+'</small>':'<small>Marca "Abordado" na ficha e ele entra aqui.</small>')+'</p></div><dl><div><dt>Nesta semana</dt><dd>'+semana.length+'</dd></div><div><dt>No total</dt><dd>'+todos.length+'</dd></div><div class="verde"><dt>Fechados</dt><dd>'+fechou.length+'</dd></div></dl></div>'+(Object.keys(doDia).length>1?colunas(doDia):'');
 $('#dias').innerHTML=Object.keys(doDia).sort().reverse().map(d=>'<section class="um-dia" id="dia-'+d+'"><h3>'+esc((d===h?'Hoje, ':'')+(d===h?diaSemana(d):diaSemana(d).replace(/^./,x=>x.toUpperCase())))+'<span>'+porTipo(doDia[d])+'</span></h3><ul>'+doDia[d].map(linhaAbordado).join('')+'</ul></section>').join('')||'<p class="vazio">'+(quais?'Nenhum desse tipo ainda.':'Ninguém abordado ainda. O primeiro aparece aqui.')+'</p>';
}
function linhaAbordado(c){
 const ok=c.etapa==='fechado',viu=c.visitas?dele(c).length:0,info=[new Date(c.enviado_em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),c.enviado_por,viu&&'abriu o protótipo',c.respondeu_em&&'respondeu',c.arquivado&&'arquivado'].filter(Boolean).join(' · ');
 const nome='<span class="tp">'+svg(c.tipo)+'</span><span><b>'+esc(c.nome)+'</b><small>'+esc(info)+'</small></span>';
 return '<li class="'+(ok?'fechado':'abordado')+'">'+(c.arquivado?'<div class="quem">'+nome+'</div>':'<button class="quem" data-abre="'+c.id+'">'+nome+'</button>')+
  (ok?'<span class="feito">'+svg('fechado')+'Fechado</span>'+(c.arquivado?'':'<button class="desfaz" data-reabre="'+c.id+'" aria-label="Desfazer fechado de '+esc(c.nome)+'">Desfazer</button>'):c.arquivado?'':'<button class="botao" data-fechei="'+c.id+'" aria-label="Fechei com '+esc(c.nome)+'">Fechei</button>')+'</li>';
}
/* ultimos 14 dias, empilhado por tipo; tocar num dia leva ate ele na lista */
function colunas(doDia){
 const ds=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return iso(d)}),n=(d,t)=>(doDia[d]||[]).filter(c=>c.tipo===t).length,max=Math.max(1,...ds.map(d=>(doDia[d]||[]).length)),maior=ds.findLast(d=>(doDia[d]||[]).length===max);
 return '<figure class="colunas"><figcaption>Últimos 14 dias'+(quais?'':'<span class="legenda"><i class="s"></i>Negócios locais<i class="t"></i>Thumbnails</span>')+'</figcaption><div>'+ds.map(d=>{const l=(doDia[d]||[]).length,s=n(d,'site'),t=n(d,'thumb'),nome=diaSemana(d)+': '+(l?porTipo(doDia[d]):'nenhum'),v=+d.slice(8);
  return '<button '+(l?'data-dia="'+d+'"':'disabled')+' title="'+esc(nome)+'" aria-label="'+esc(nome)+'"><span class="barra"><em>'+(l&&(d===maior||d===hoje())?l:'')+'</em>'+(t?'<i class="t" style="height:'+t/max*100+'px"></i>':'')+(s?'<i class="s" style="height:'+s/max*100+'px"></i>':'')+'</span><small'+(d===hoje()?' class="hj"':'')+'>'+v+'</small></button>'}).join('')+'</div></figure>';
}

let feitas=[];
const GRUPOS=[['pronto','Prontos pra mandar',c=>!semIdeia(c)],['pronto','Escolhidos',semIdeia],['abordado','Abordados'],['fechado','Fechados']];
function desenha(){
 acessos();desenhaLeads();desenhaAbordados();
 feitas=tarefas();const prox=proximos(),novos=lista.filter(nova).sort((a,b)=>Date.parse(dele(b)[0].criado_em)-Date.parse(dele(a)[0].criado_em));
 const conta=e=>lista.filter(c=>c.etapa===e).length,n=novos[0];
 const foram=abordados().filter(c=>iso(new Date(c.enviado_em))===hoje()).length;
 const geral=[foram&&plural(foram,'abordado hoje','abordados hoje'),lista.some(c=>c.etapa==='pronto'&&!semIdeia(c))&&lista.filter(c=>c.etapa==='pronto'&&!semIdeia(c)).length+' pra mandar',lista.some(semIdeia)&&plural(lista.filter(semIdeia).length,'escolhido','escolhidos'),novosLeads().length&&plural(novosLeads().length,'lead pra escolher','leads pra escolher'),conta('fechado')&&plural(conta('fechado'),'fechado','fechados')].filter(Boolean).join(', ');
 if(n){const v=dele(n)[0];
  $('#resumo').innerHTML='<button class="abriu" data-abre="'+n.id+'"><span>'+icone('viu','grande')+'<small>Abriram o site</small><strong>'+esc(n.nome.replace(/-/g,'\u2011'))+'</strong><small>'+esc(quando(v.criado_em))+(v.aparelho?', no '+v.aparelho:'')+'. Ficou '+tempo(v.segundos)+' olhando'+(dele(n).some(x=>x.contato)?' e clicou pra falar com você':'')+'.</small>'+(novos.length>1?'<small>Também abriram: '+esc(novos.slice(1).map(c=>c.nome).join(', '))+'.</small>':'')+'<em>Ver detalhes</em></span>'+(foto(n.foto)?'<img src="'+esc(foto(n.foto))+'" alt="">':'')+'</button><div class="foi-eu"><span>Foi você que abriu?</span><button class="botao" data-visita="'+v.id+'" data-minha="true">Fui eu, não contar</button><button class="botao" data-apaga="'+v.id+'">Apagar visita</button></div><p>'+esc(geral)+'.</p>';
 }else $('#resumo').innerHTML='<h1>'+esc(feitas.length?feitas[0].h:ineditos().length?'Chegou lead novo':'Nada de novo por enquanto')+'</h1><p>'+esc(geral?geral[0].toUpperCase()+geral.slice(1)+'.':'')+(feitas.length||ineditos().length?'':' Você não precisa fazer nada hoje.')+'</p>';
 $('#semGmail').hidden=!!ligacoes.correio_em;
 $('#agora').innerHTML=feitas.length?feitas.map((t,i)=>'<article class="tarefa">'+icone(DA_TAREFA[t.t],'grande')+'<h3>'+esc(t.h)+'</h3>'+(t.fala?'<p class="fala">'+esc(t.fala.length>220?t.fala.slice(0,220)+'…':t.fala)+'</p>':'')+'<p>'+esc(t.p)+'</p><div class="acoes">'+(t.sim?'<button class="botao cheio" data-simfoi="'+t.cs[0].id+'">Sim, mandei</button><button class="botao" data-naofoi="'+t.cs[0].id+'">Ainda não</button>':t.b?'<button class="botao cheio" data-abre="'+t.cs[0].id+'">'+t.b+'</button>':'<button class="botao cheio" data-pedido="'+i+'">Copiar pedido pro Claude</button>')+(t.fim?'<button class="botao" data-semresposta="'+t.cs[0].id+'">Não precisa responder</button>':'')+(t.sim||t.t==='responder'||t.t==='voltou'||t.cs[0].texto&&t.t==='followup'?'':'<button class="botao" data-adia="'+i+'">Agora não</button>')+'</div></article>').join(''):'<div class="calma">'+icone('calma','grande')+'<h3>Nada por hoje</h3><p>'+(prox.length?'O próximo passo é '+esc(diaSemana(prox[0].d))+'. Aparece aqui no dia.':'Quando tiver algo pra fazer, aparece aqui.')+'</p></div>';
 $('#feed').innerHTML=acontecimentos().map(x=>'<li class="'+(x.v==='viu'||x.v==='respondeu'?'viu':'')+'"><button '+(x.cs.length===1?'data-abre="'+x.cs[0].id+'"':'data-rola')+'>'+icone(x.v)+'<span>'+(x.v==='viu'&&nova(x.cs[0])&&Date.parse(x.q)>(vistos[x.cs[0].id]||0)?'<span class="marca-nova">Novo</span>':'')+'<b>'+esc(x.txt)+'</b><small>'+esc(quando(x.q,x.cs.length===1))+'</small></span></button></li>').join('')||'<li><small>Ainda não aconteceu nada.</small></li>';
 $('#depois').innerHTML=prox.slice(0,4).map(x=>'<li>'+icone(x.k,'falta')+'<span><b>'+esc(x.txt)+'</b><small>'+esc(diaSemana(x.d))+'</small></span></li>').join('')||'<li><small>Nada marcado.</small></li>';
 const q=$('#busca').value.trim().toLowerCase(),itens=lista.filter(c=>(!tipo||c.tipo===tipo)&&(!q||[c.nome,c.descricao,c.cidade,c.contato,c.email].join(' ').toLowerCase().includes(q)));
 $('#grupos').innerHTML=GRUPOS.map(([id,nome,quais])=>{
  const g=itens.filter(c=>faseDe(c)===id&&(!quais||quais(c))).sort((a,b)=>dele(b).length-dele(a).length||maisPronto(a,b)||Date.parse(b.enviado_em||b.criado_em)-Date.parse(a.enviado_em||a.criado_em));
  if(!g.length)return '';
  return '<section class="grupo"><h2>'+icone(id==='fechado'?'fechado':'mandou',id==='pronto'?'falta':'fase-'+id)+nome+'<span>'+g.length+'</span></h2><div class="grade">'+g.map(c=>'<button class="cartao" data-abre="'+c.id+'">'+capa(c)+'<div class="miolo"><h3>'+esc(c.nome)+'</h3><p class="tipo">'+svg(c.tipo)+esc([c.descricao,c.cidade].filter(Boolean).join(' · '))+'</p>'+selo(c)+'<div class="sinal '+(dele(c).length&&c.etapa==='enviado'?'viu':'nao')+'">'+esc(sinal(c))+'</div></div></button>').join('')+'</div></section>';
 }).join('')||'<p class="vazio">'+(lista.length?'Nada encontrado com esse filtro.':'Nenhum contato ainda.')+'</p>';
 pendentes=novos.length+feitas.length;resumoLeads();relogioBusca();
}
let pendentes=0;
function contador(){
 const total=pendentes+ineditos().length;document.title=(total?'('+total+') ':'')+'Ricky CRM';
 try{total?navigator.setAppBadge?.(total):navigator.clearAppBadge?.()}catch{}
}

/* ---- Textos (follow-up e resposta) e conversa. O escritor deixa pronto; so sai com o clique do Ricky ---- */
let ligacoes={correio:false,correio_em:null,github:false};const mexidos=new Map();
const gmailVivo=()=>!!ligacoes.correio_em&&Date.now()-Date.parse(ligacoes.correio_em)<36e5;
const vence=c=>!!c.followup&&c.followup<=hoje();
const dizEstado=t=>({pedido:'Escrevendo',escrevendo:'Escrevendo',pronto:'Texto pronto pra você ler',aprovado:'Saindo em até 5 minutos',saindo:'Saindo agora',erro:'Não saiu'}[t.estado]);
/* Melhor horario pra mandar. So usa o que se sabe: tipo de contato, lugar, abertura (campo "abre"), dia da semana, feriados e epoca do ano. */
const DIAS=['dom','seg','ter','qua','qui','sex','sab'],FUSO_US={AZ:'America/Phoenix',ID:'America/Boise',CA:'America/Los_Angeles',OR:'America/Los_Angeles',WA:'America/Los_Angeles',NV:'America/Los_Angeles',CO:'America/Denver',UT:'America/Denver',NM:'America/Denver',MT:'America/Denver',WY:'America/Denver',AK:'America/Anchorage',HI:'Pacific/Honolulu'};
for(const e of 'TX TN MN MO WI IL LA OK KS IA AL MS AR NE ND SD'.split(' '))FUSO_US[e]='America/Chicago';
function lugar(c){
 const e=c.cidade.match(/,\s*([A-Z]{2})(?:,\s*EUA)?$/)?.[1];
 return e?{pais:'us',fuso:FUSO_US[e]||'America/New_York'}:/s[aã]o paulo|brasil/i.test(c.cidade)?{pais:'br',fuso:'America/Sao_Paulo'}:/portugal/i.test(c.cidade)?{pais:'pt',fuso:'Europe/Lisbon'}:{pais:'it',fuso:'Europe/Rome'};
}
/* "ter-sex 9:00-19:00, sab 8:00-16:00" => {2:540,...} minutos da abertura; null = nao sei */
/* "seg-sex 9:00-13:00, seg-sex 15:00-19:00" (ou "ter a sex 9 às 19") => {1:[[540,780],[900,1140]],...}; null = nao sei */
function horario(t){
 const m={},s=(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 for(const [,a,b,h,n,g,o] of s.matchAll(/(dom|seg|ter|qua|qui|sex|sab)[a-z]*(?:\s*(?:-|–|a)\s*(dom|seg|ter|qua|qui|sex|sab)[a-z]*)?\s*:?\s*(?:das?\s+)?(\d{1,2})(?:[:h.](\d{2})?)?\s*(?:-|–|ate|as|a)\s*(\d{1,2})(?:[:h.](\d{2})?)?/g)){
  const x=h*60+ +(n||0),y=g*60+ +(o||0);if(x>=y||y>1440)continue;
  let i=DIAS.indexOf(a);const f=b?DIAS.indexOf(b):i;for(let k=0;k<7;k++){(m[i]??=[]).push([x,y]);if(i===f)break;i=(i+1)%7}
 }
 for(const k in m)m[k].sort((a,b)=>a[0]-b[0]);
 return Object.keys(m).length?m:null;
}
const horaMin=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),SEMANA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
/* dias seguidos com o mesmo horario viram uma linha */
function emDias(h){
 const g=[];for(const d of [1,2,3,4,5,6,0]){if(!h[d])continue;const t=h[d].map(([a,b])=>horaMin(a)+' às '+horaMin(b)).join(' e '),u=g.at(-1);if(u&&u.t===t&&(u.b+1)%7===d)u.b=d;else g.push({a:d,b:d,t})}
 return g.map(x=>{const n=x.a===x.b?SEMANA[x.a]:SEMANA[x.a]+((x.a+1)%7===x.b?' e ':' a ')+SEMANA[x.b];return [n[0].toUpperCase()+n.slice(1),x.t]});
}
/* A hora boa para chamar: dias abertos e fechados, se esta aberto agora e uma sugestao */
function quandoChamar(c){
 if(c.tipo!=='site')return '';
 const l=lugar(c),h=horario(c.abre),agora=Date.now(),hj=diaLa(agora,l.fuso),dia=new Date(hj+'T00:00:00Z').getUTCDay(),min=Math.floor((agora-instante(hj,0,l.fuso))/6e4),fer=FERIADOS[l.pais].split(' ').includes(hj.slice(5).replace('-',''));
 const campo='<div class="refaz"><input class="hora-nova" maxlength="200" autocomplete="off" aria-label="Horário de abertura" placeholder="Ex.: ter a sex 9 às 19, sáb 9 às 13" value="'+esc(c.abre)+'"><button class="botao" data-guardahora>Guardar</button></div>',google='<a class="botao" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q='+encodeURIComponent(c.nome+' '+c.cidade.replace(', EUA','')+(l.pais==='us'?' hours':l.pais==='pt'||l.pais==='br'?' horário':' orari'))+'">Ver no Google</a>';
 const m=c.etapa==='pronto'?melhorHora(c,{tipo:'primeira',canal:'whatsapp'}):null,melhor=m?'<div class="melhor"><b>Melhor hora: '+esc(comLa(m.q,m.fuso))+'</b><p>'+esc(m.porque)+'</p></div>':'';
 if(!h)return '<section class="quando"><h3>Quando chamar</h3><p>Ainda não achei o horário deles.</p>'+google+'<p class="sub">Achou? Escreve aqui e eu calculo a melhor hora.</p>'+campo+melhor+'</section>';
 const ag=(h[dia]||[]).find(([a,b])=>min>=a&&min<b),dep=(h[dia]||[]).find(([a])=>a>min),fecha=[1,2,3,4,5,6,0].filter(d=>!h[d]).map(d=>SEMANA[d]);
 return '<section class="quando"><h3>Quando chamar<span class="'+(ag&&!fer?'aberto':'')+'">'+(fer?'Hoje é feriado ou véspera lá':ag?'Aberto agora, até '+horaMin(ag[1]):dep?'Fechado agora, abre às '+horaMin(dep[0]):'Fechado agora')+'</span></h3><dl>'+emDias(h).map(([d,t])=>'<div><dt>'+d+'</dt><dd>'+t+'</dd></div>').join('')+(fecha.length?'<div class="fecha"><dt>'+esc((fecha.length>1?fecha.slice(0,-1).join(', ')+' e '+fecha.at(-1):fecha[0]).replace(/^./,x=>x.toUpperCase()))+'</dt><dd>Fechado</dd></div>':'')+'</dl>'+melhor+
  (c.abre_fonte?'<p class="sub">'+esc(c.abre_fonte)+'</p>':'')+'<details class="colar"><summary>Conferir ou mudar o horário</summary><div>'+google+campo+'</div></details></section>';
}
function aberturas(t){
 const h=horario(t);if(h)return Object.fromEntries(Object.entries(h).map(([d,x])=>[d,x[0][0]]));
 const m={},s=(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 for(const [,a,b,h,n] of s.matchAll(/(dom|seg|ter|qua|qui|sex|sab)[a-z]*(?:\s*(?:-|–|a)\s*(dom|seg|ter|qua|qui|sex|sab)[a-z]*)?\s*:?\s*(\d{1,2})(?:[:h.](\d{2}))?/g)){
  if(+h>23||+(n||0)>59)continue;
  let i=DIAS.indexOf(a);const f=b?DIAS.indexOf(b):i;for(let k=0;k<7;k++){m[i]=Math.min(m[i]??1440,h*60+ +(n||0));if(i===f)break;i=(i+1)%7}
 }
 return Object.keys(m).length?m:null;
}
/* hora de parede num fuso => instante */
function instante(d,min,fuso){
 const alvo=Date.parse(d+'T00:00:00Z')+min*6e4,la=t=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:fuso,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(t).map(x=>[x.type,x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)};
 let t=alvo;for(let i=0;i<2;i++)t+=alvo-la(t);return new Date(t);
}
const diaLa=(t,fuso)=>new Intl.DateTimeFormat('en-CA',{timeZone:fuso}).format(t),soma=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const FERIADOS={it:'0101 0106 0425 0501 0602 0815 1004 1101 1208 1224 1225 1226 1231',pt:'0101 0425 0501 0610 0815 1005 1101 1201 1208 1224 1225 1231',us:'0101 0619 0704 1224 1225 1231',br:'0101 0421 0501 0907 1012 1102 1115 1120 1224 1225 1231'};
function diaEnvio(d,c,l,ab,zap){
 const w=new Date(d+'T00:00:00Z').getUTCDay(),md=d.slice(5).replace('-',''),n=+d.slice(8);
 if(!w||w===6||FERIADOS[l.pais].split(' ').includes(md)||l.pais==='us'&&md.startsWith('11')&&(w===4&&n>21&&n<29||w===5&&n>22&&n<30))return null;
 const loja=c.tipo==='site';if(loja&&ab&&ab[w]==null)return null;if(loja&&!ab&&w===1&&(l.pais==='it'||l.pais==='pt'))return null;
 const epoca=loja&&(l.pais==='it'||l.pais==='pt'?md>='1210'||md<='0106'||md>='0808'&&md<='0823':md>='1218'||md<='0102');
 return {bom:w>1&&w<5&&!epoca,epoca:epoca&&((l.pais==='it'||l.pais==='pt')&&md>='0808'&&md<='0823'?'férias de agosto':'festas de fim de ano'),min:!loja?600:zap?(ab?Math.max(540,ab[w]+30):600):ab?Math.max(450,Math.min(600,ab[w]-30)):520};
}
function melhorHora(c,t,agora=Date.now()){
 const l=lugar(c),ab=aberturas(c.abre),d0=diaLa(agora,l.fuso),zap=c.tipo==='site'&&t.canal==='whatsapp'&&t.tipo==='primeira';
 if(t.tipo==='resposta'){
  const h=(agora-instante(d0,0,l.fuso))/36e5;
  if(h>=8&&h<20)return {agora:true,fuso:l.fuso,porque:'Ele está esperando: responder logo vale mais que esperar um horário perfeito.'};
  return {q:instante(h<8?d0:soma(d0,1),510,l.fuso),fuso:l.fuso,porque:'Lá é tarde agora. Assim ele lê logo de manhã.'};
 }
 let cedo,bom;
 for(let i=0;i<60&&!bom;i++){const d=soma(d0,i),x=diaEnvio(d,c,l,ab,zap);if(!x)continue;const q=instante(d,x.min,l.fuso);if(q<agora+6e5)continue;cedo??={q,epoca:x.epoca};if(x.bom)bom={q}}
 const o=bom||cedo;if(!o)return null;
 return {q:o.q,fuso:l.fuso,cedo:bom&&cedo.q<bom.q?cedo:null,
  porque:zap?(ab?'Meia hora depois de abrir, no meio da semana, quando costuma ser mais calmo':'No meio da manhã e no meio da semana')+(bom&&cedo.epoca?', e depois das '+cedo.epoca:'')+'. Serve para WhatsApp e ligação. É um palpite, não uma regra.':(c.tipo==='site'?(ab?'Chega antes de abrir, quando ainda não tem cliente na frente':'Chega no começo da manhã'):'Meio da manhã, num dia de semana')+(bom&&cedo.epoca?', e depois das '+cedo.epoca:'')+'.'+(c.tipo==='site'&&!ab?' Não sei o horário de abertura: se você colocar em "Editar", eu ajusto.':'')};
}
const hm=(q,fuso)=>new Date(q).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',...(fuso&&{timeZone:fuso})}),diaHora=q=>new Date(q).toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')+', '+hm(q);
const comLa=(q,fuso)=>diaHora(q)+(fuso&&hm(q)!==hm(q,fuso)?' ('+hm(q,fuso)+' lá)':'');
const paraCampo=q=>{q=new Date(q);return new Date(q-q.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
function botoesEnvio(c,t){
 const m=melhorHora(c,t),agora='<button class="botao '+(m?.agora||!m?'cheio':'')+'" data-texto="aprovar">'+svg('mandou')+(m?.agora||!m?'Enviar':'Enviar agora')+'</button>',b=(q,cls,txt)=>'<button class="botao '+cls+'" data-texto="aprovar" data-quando="'+new Date(q).toISOString()+'">'+txt+'</button>';
 return '<div class="hora">'+(m?'<h4>'+(m.agora?'Melhor horário: agora':'Melhor horário: '+esc(comLa(m.q,m.fuso)))+'</h4><p>'+esc(m.porque)+'</p>'+(m.cedo?'<p>Não quer esperar? '+esc(comLa(m.cedo.q,m.fuso))+' é o primeiro dia razoável'+(m.cedo.epoca?', mas é época das '+m.cedo.epoca+' e pode passar batido':'')+'.</p>':''):'')+'</div>'+
 '<div class="acoes">'+(m&&!m.agora?b(m.q,'cheio','Programar pra '+esc(diaHora(m.q)))+(m.cedo?b(m.cedo.q,'','Pra '+esc(diaHora(m.cedo.q))):''):'')+agora+'</div>'+
 '<details><summary>Escolher outro horário</summary><div class="refaz"><input type="datetime-local" id="quando" aria-label="Dia e hora, no seu horário" min="'+paraCampo(Date.now())+'"><button class="botao" data-texto="aprovar" data-quando="campo">Programar</button></div></details>';
}
/* [palavras](https://endereco) = link nas palavras. A mesma regra esta em correio.txt */
const LINK=/\[([^\[\]\n]{1,200})\]\((https?:\/\/[^\s()<>"]+)\)|https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]/g;
const semLink=t=>t.replace(LINK,(tudo,nome,u)=>u?nome+': '+u:tudo);
function comLinks(t){let s='',fim=0;for(const m of t.matchAll(LINK)){s+=esc(t.slice(fim,m.index))+'<a href="'+esc(m[2]||m[0])+'" target="_blank" rel="noopener noreferrer">'+esc(m[1]||m[0])+'</a>';fim=m.index+m[0].length}return s+esc(t.slice(fim))}
function previa(){const t=$('#texto'),p=$('#previa');if(!t||!p)return;p.innerHTML=comLinks(t.value);p.closest('div').hidden=!/\]\(https?:/.test(t.value)}
function poeLink(qual){
 const t=$('#texto'),c=lista.find(x=>x.id===aberto),a=t.selectionStart,b=t.selectionEnd,sel=t.value.slice(a,b),nome=sel.trim();
 if(!nome||/[\[\]\n]/.test(nome)){avisa('Primeiro seleciona, no texto, as palavras que vão virar link');return t.focus()}
 let u=qual==='prototipo'?SITE+c.prototipo:qual==='portfolio'?SITE:(prompt('Cola o endereço do link:')||'').trim();if(!u)return;
 if(!/^https?:\/\//i.test(u))u='https://'+u;
 try{u=new URL(u).href.replace(/\(/g,'%28').replace(/\)/g,'%29')}catch{return avisa('Esse endereço não parece certo')}
 t.setRangeText(sel.replace(nome,()=>'['+nome+']('+u+')'),a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();
}
const passo=new Map(),partes=()=>{const [a,...b]=$('#texto').value.split(MARCA);return [a.trim(),b.join('\n\n').trim()]};
async function copiaTexto(t){
 t=semMarca(t);
 try{await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([semLink(t)],{type:'text/plain'}),'text/html':new Blob([comLinks(t).replace(/ target="_blank" rel="noopener noreferrer"/g,'').replace(/\n/g,'<br>')],{type:'text/html'})})]);avisa('Texto copiado, com os links')}
 catch{copia(semLink(t),'Texto copiado')}
}
const marcado=t=>t?.estado==='aprovado'&&t.enviar_em&&Date.parse(t.enviar_em)>Date.now();
/* Print da primeira tela do prototipo, feito por scripts/previas.cjs. E um <img> de verdade: botao direito > copiar imagem funciona. */
const TELA='ricky_crm_tela',telaAgora=()=>guarda.ler(TELA)==='cel'?'cel':'pc',srcPrevia=(p,t)=>'/'+encodeURIComponent(p)+'/previa-'+t+'.jpg';
function printDe(c){
 const t=telaAgora();
 return '<div class="print" data-print="'+esc(c.prototipo)+'"><div class="seg" role="group" aria-label="Versão da imagem"><button data-tela="pc" aria-pressed="'+(t==='pc')+'">Computador</button><button data-tela="cel" aria-pressed="'+(t==='cel')+'">Celular</button></div><img class="'+t+'" src="'+srcPrevia(c.prototipo,t)+'" alt="Primeira tela do protótipo de '+esc(c.nome)+'"><button class="botao cheio" data-copiaprint>Copiar imagem</button></div>';
}
async function copiaPrint(b){
 const img=b.closest('.print').querySelector('img');
 const png=(async()=>{const m=await createImageBitmap(await (await fetch(img.src)).blob()),k=document.createElement('canvas');k.width=m.width;k.height=m.height;k.getContext('2d').drawImage(m,0,0);return new Promise((ok,nao)=>k.toBlob(x=>x?ok(x):nao(Error('png')),'image/png'))})();
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);avisa('Imagem copiada. É só colar na conversa')}
 catch{png.catch(()=>{});avisa(matchMedia('(pointer:coarse)').matches?'Não deu. Segura o dedo na imagem e copia':'Não deu. Clica com o botão direito na imagem e copia')}
}
function emPassos(c,t,zap){
 const p=passo.get(t.id)||0;
 return '<ol class="em-passos"><li class="'+(p>0?'ok':'')+'"><span>Envia o começo.</span><button class="botao '+(p?'':'cheio')+'" data-zap="'+zap+'">Abrir no WhatsApp</button></li><li class="'+(p>1?'ok':'')+'"><span>'+(c.prototipo?'Cola a imagem.':'Manda a imagem. <b>Esse ainda não tem protótipo: faz antes de mandar.</b>')+'</span>'+(c.prototipo?printDe(c):'')+'</li><li class="'+(p>1?'ok':'')+'"><span>Cola o final.</span><button class="botao '+(p===1?'cheio':'')+'" data-copiafim>Copiar o final</button></li></ol>';
}
function cartaoTexto(c){
 const t=c.texto,zap=zapDe(c)?.n||'',insta=c.instagram.replace(/^@/,''),tit=t&&{followup:'Follow-up',primeira:'Primeira mensagem'}[t.tipo]||'Sua resposta',onde=t?.tipo==='primeira'?'':', na mesma conversa';
 if(!t){
  const k=c.etapa==='conversa'?'resposta':vence(c)?'followup':'';if(!k)return '';
  return '<section class="tarefa"><h3>'+(k==='resposta'?'Quer ajuda pra responder?':'Já dá pra mandar follow-up')+'</h3><p>Eu preparo um texto e você decide.</p><div class="acoes"><button class="botao cheio" data-pedetexto="'+k+'">'+(k==='resposta'?'Sugerir resposta':'Escrever follow-up')+'</button></div></section>';
 }
 if(t.estado==='pedido'||t.estado==='escrevendo')return '<section class="tarefa"><h3>'+tit+': escrevendo</h3><p>'+(ligacoes.github?'Fica pronto em uns 4 minutos. Pode fechar, eu guardo aqui.':'Fica pronto nas próximas horas. Pra sair na hora, termina o passo 2 em "Ligações", no fim da página.')+'</p></section>';
 if(t.estado==='aprovado')return '<section class="tarefa"><h3>'+(marcado(t)?'Programado: '+esc(comLa(t.enviar_em,lugar(c).fuso)):'Sai em até 5 minutos')+'</h3><p>Vai para '+esc(t.para)+onde+'.'+(marcado(t)?' Sai sozinho, mesmo com o computador desligado. Se ele escrever antes, eu cancelo.':'')+(gmailVivo()?'':' O Gmail não dá sinal há um tempo. Confere em "Ligações".')+'</p><p class="notas fala">'+comLinks(t.texto_final)+'</p><div class="acoes"><button class="botao" data-texto="cancelar">Cancelar o envio</button></div></section>';
 if(t.estado==='saindo')return '<section class="tarefa"><h3>Saindo agora</h3><p>'+(Date.now()-Date.parse(t.atualizado_em)>9e5?'Está demorando. Olha nos Enviados do Gmail se já foi.':'O Gmail está enviando.')+'</p>'+(Date.now()-Date.parse(t.atualizado_em)>9e5?'<div class="acoes"><button class="botao cheio" data-texto="mandei">Já foi</button></div>':'')+'</section>';
 if(t.estado==='erro'&&!t.texto_final)return '<section class="como"><h3>'+(t.tipo==='primeira'?'Preciso de uma ajuda sua':tit+': não saiu')+'</h3><p class="sub">'+esc(t.erro)+'</p><input id="refaz" maxlength="500" aria-label="O que você viu" placeholder="Ex.: postaram um corte infantil ontem"><button class="botao cheio" data-pedetexto="'+t.tipo+'">Escrever com isso</button><button class="botao" data-texto="descartar">Deixar pra depois</button></section>';
 const email=t.canal==='email',duas=t.canal==='whatsapp'&&zap&&MARCA.test(mexidos.get(t.id)??t.texto_final);
 const dobra=t.tipo==='primeira'&&!abertas.has(t.id)&&!t.erro;
 return '<section class="texto-pronto"><details class="dobra" data-dobra="'+t.id+'"'+(dobra?'':' open')+'><summary><span><b>'+tit+'</b><small>'+CANAL[t.canal]+(t.assunto&&email?' · '+esc(t.assunto):'')+'</small></span><em>'+esc(semMarca(semLink(mexidos.get(t.id)??t.texto_final)).replace(/\s+/g,' ').slice(0,150))+'…</em><i>Ler e mandar</i></summary><div class="dentro">'+(t.erro?'<p class="erro">'+esc(t.erro)+'</p>':'')+(t.nota?'<p class="recado">'+esc(t.nota)+'</p>':'')+
  (email&&t.tipo==='primeira'&&lugar(c).pais==='us'?'<p class="recado">Nos EUA, e-mail de venda precisa ter um endereço postal seu no fim. Confere antes de mandar.</p>':'')+
  (email&&t.tipo==='primeira'?'<label class="assunto">Assunto<input id="assunto" maxlength="200" value="'+esc(mexidos.get(t.id+'a')??t.assunto)+'"></label>':'')+
  '<textarea id="texto" aria-label="'+tit+'" maxlength="6000">'+esc(mexidos.get(t.id)??t.texto_final)+'</textarea>'+(duas?'<p class="sub">[IMAGEM] é só a marca de onde entra o print. Não vai na mensagem.</p>':'')+
  (email?'<div class="por-link"><span>Virar link:</span>'+(c.prototipo?'<button class="botao" data-link="prototipo">Protótipo</button>':'')+'<button class="botao" data-link="portfolio">Portfólio</button><button class="botao" data-link="outro">Outro</button></div><div class="previa" hidden><b>Como vai chegar</b><p id="previa" class="notas"></p></div>':'')+
  '<p class="sub">'+(email?'Vai para '+esc(t.para)+onde+'.'+(ligacoes.correio_conta?' Sai do '+esc(ligacoes.correio_conta)+'.':''):'É pra mandar no '+CANAL[t.canal]+'.')+' Pode mudar à vontade: eu aprendo com o que você muda.</p>'+
  (email?botoesEnvio(c,t):'')+(duas?emPassos(c,t,zap):'')+'<div class="acoes">'+(duas?'<button class="botao '+(passo.get(t.id)===2?'cheio':'')+'" data-texto="mandei">Já mandei tudo</button>':email?'':(t.canal==='instagram'&&insta?'<button class="botao cheio" data-insta="'+esc(insta)+'">Copiar e abrir Instagram</button>':t.canal==='whatsapp'&&zap?'<button class="botao cheio" data-zap="'+zap+'">Abrir no WhatsApp</button>':'')+'<button class="botao" data-texto="mandei">Já mandei</button>')+'<button class="botao" data-copiatexto>'+(duas?'Copiar tudo':'Copiar')+'</button><button class="botao" data-texto="descartar">'+(t.tipo==='followup'?'Agora não':'Descartar')+'</button></div>'+
  (t.traducao?'<details><summary>Ver em português</summary><p class="notas">'+esc(t.traducao)+'</p></details>':'')+
  (t.parecer?'<details><summary>O que o leitor no papel do dono achou do primeiro rascunho</summary><p>'+esc(t.parecer)+'</p><p class="sub">O texto acima já foi corrigido depois disso.</p></details>':'')+
  (t.tipo==='primeira'&&canaisDe(c).some(k=>k!==t.canal)?'<details><summary>Mandar por outro canal</summary><p class="sub">Eu escrevo de novo, no jeito desse canal. Este texto sai daqui.</p><div class="acoes">'+canaisDe(c).filter(k=>k!==t.canal).map(k=>'<button class="botao" data-pedetexto="primeira" data-canalvai="'+k+'">Escrever pro '+CANAL[k]+'</button>').join('')+'</div></details>':'')+
  ('<details><summary>Pedir outra versão</summary><div class="refaz"><input id="refaz" maxlength="500" aria-label="O que mudar" placeholder="Ex.: mais curto, falar do agendamento"><button class="botao" data-pedetexto="'+t.tipo+'">Refazer</button></div></details>')+'</div></details></section>';
}
function conversa(c){
 const ms=c.mensagens||[];
 return (ms.length?'<section><h3>Conversa</h3><ol class="conversa">'+[...ms].reverse().map((m,i)=>{const longo=m.texto.length>420&&i<ms.length-1;return '<li class="'+m.lado+(m.auto?' auto':'')+'"><small>'+(m.lado==='meu'?'Você':m.lado==='erro'?'O e-mail voltou':m.auto?'Resposta automática':esc(c.nome))+', '+esc(quando(m.quando))+(m.canal==='whatsapp'?', no WhatsApp':m.canal==='instagram'?', no Instagram':'')+'</small>'+(longo?'<details><summary>'+esc(m.texto.slice(0,160))+'…</summary><p>'+(m.lado==='meu'?comLinks(m.texto):esc(m.texto))+'</p></details>':'<p>'+(m.lado==='meu'?comLinks(m.texto):esc(m.texto))+'</p>')+'</li>'}).join('')+'</ol></section>':'')+
  (c.etapa==='pronto'&&!c.enviado_em&&!c.de_novo_em?'':'<details class="zap"><summary>Respondeu no WhatsApp ou Instagram?</summary><div><textarea id="zap" maxlength="8000" aria-label="Mensagem que chegou" placeholder="Cola aqui o que a pessoa escreveu"></textarea><button class="botao" data-colazap>Marcar que respondeu</button><p class="sub">Com a mensagem colada, eu já preparo uma sugestão. Sem ela, só marco.</p></div></details>');
}
let depressa;
function apressa(){clearTimeout(depressa);if(lista.some(c=>c.texto&&['pedido','escrevendo','aprovado','saindo'].includes(c.texto.estado)||!c.analise?.do_lead&&['pedida','lendo'].includes(c.analise?.estado)))depressa=setTimeout(()=>{if(senha&&document.visibilityState==='visible')atualiza().catch(()=>{})},20000)}

/* Passo a passo para ligar o Gmail e o GitHub */
async function painelLigacoes(){
 try{ligacoes=await rpc('crm3_ligacoes')||ligacoes}catch(x){return avisa(erro(x))}
 const d=$('#ajuda'),g=ligacoes,vivo=gmailVivo();
 d.innerHTML='<h2>Ligações</h2><section class="liga"><h3>1. Gmail '+(vivo&&g.correio_versao<4?'<span class="falta">Atualizar o código</span>':vivo?'<span class="ok">Ligado</span>':g.correio_em?'<span class="falta">Sem sinal desde '+esc(quando(g.correio_em))+'</span>':'<span class="falta">Falta ligar</span>')+'</h3><p>Marca sozinho o que você mandou, mostra as respostas e envia quando você clica.</p>'+(vivo&&g.correio_conta?'<p>Conta ligada: <b>'+esc(g.correio_conta)+'</b>. Os e-mails saem como Ricky Mangini.</p>':'')+
  '<details'+(vivo?'':' open')+'><summary>'+(vivo?'Atualizar ou ligar de novo':'Como ligar, uma vez só')+'</summary><ol><li>'+(vivo?'Isto desliga o código atual. ':'')+'<button class="botao" data-liga="script">Copiar o código</button></li><li>Abre <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com</a> com a conta do Gmail que manda os e-mails</li><li>Apaga o que estiver lá, cola o código e salva (Ctrl+S)</li><li>Na esquerda, em <b>Serviços</b>, clica no <b>+</b>, escolhe <b>Gmail API</b> e <b>Adicionar</b></li><li>Em cima, escolhe <b>ligar</b> na lista de funções e clica em <b>Executar</b></li><li>Autoriza com a sua conta. O Google avisa que o app não foi verificado, porque é um código seu: <b>Avançado</b> e depois <b>Acessar</b></li></ol><p class="sub">Não mostre o código a ninguém: ele tem uma chave só sua.</p></details></section>'+
  '<section class="liga"><h3>2. Textos na hora '+(g.github?'<span class="ok">Ligado</span>':g.github_testando?'<span class="falta">Testando</span>':'<span class="falta">Opcional</span>')+'</h3><p>Sem isto, os textos ficam prontos algumas vezes por dia. Com isto, em uns 3 minutos.</p>'+
  '<details><summary>'+(g.github?'Trocar a chave':'Como ligar')+'</summary><ol><li>Abre a <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">página de chaves do GitHub</a></li><li>Nome: <b>CRM</b>. Validade: 1 ano</li><li>Em <b>Repository access</b>, só o <b>cacador-negocios-italia</b></li><li>Em <b>Permissions</b>, adiciona <b>Actions</b> com <b>Read and write</b></li><li>Gera, copia e cola aqui:</li></ol><form id="formChave"><input id="chaveGit" type="text" class="segredo" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" aria-label="Chave do GitHub" placeholder="github_pat_..."><button class="botao">Salvar</button></form><p class="erro" role="alert">'+(g.github_resposta&&!g.github?'O GitHub recusou a chave. Confere o repositório e a permissão Actions.':'')+'</p></details></section><button class="botao cheio" data-liga="fecha">Fechar</button>';
 if(!d.open)d.showModal();
}
$('#ajuda').addEventListener('click',async e=>{
 const b=e.target.closest('[data-liga]');if(!b)return;
 if(b.dataset.liga==='fecha')return $('#ajuda').close();
 if(ligacoes.correio_em&&gmailVivo()&&!confirm('O Gmail já está ligado. Copiar de novo desliga o código atual. Continuar?'))return;
 b.disabled=true;
 try{const t=await fetch('/CRM/correio.txt',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('fora');return r.text()}),k=await rpc('crm3_correio_chave');ligacoes.correio_em=null;await copia(t.replace('COLE_A_CHAVE',k),'Código copiado');b.textContent='Copiado! Agora o passo 2'}
 catch(x){avisa(erro(x))}finally{b.disabled=false}
});
$('#ajuda').addEventListener('submit',async e=>{
 e.preventDefault();const b=e.target.querySelector('button'),er=$('#ajuda .erro');b.disabled=true;er.textContent='';
 try{await rpc('crm3_github',{p_token:$('#chaveGit').value.trim()});$('#chaveGit').value='';er.textContent='Testando a chave...';await new Promise(f=>setTimeout(f,5000));await painelLigacoes()}
 catch(x){er.textContent=erro(x)}finally{b.disabled=false}
});
$('#ligacoes').onclick=$('#semGmail').onclick=painelLigacoes;

/* ---- Janela do contato: quem e, por onde falar, o que fazer agora. O resto fica dobrado. ---- */
const abertas=new Set(),canalDe=new Map(),CANAL={whatsapp:'WhatsApp',instagram:'Instagram',email:'E-mail'};
const canaisDe=c=>[zapDe(c)&&'whatsapp',c.instagram&&'instagram',c.email&&'email'].filter(Boolean);
const ehFace=u=>/(facebook|fb)\.com/i.test(u||'');
function atalhos(c){
 const z=zapDe(c),ig=c.instagram.replace(/^@/,''),lk=url(c.link),l=[];
 const p=(ic,nome,sub,at,cls='')=>l.push((at.startsWith('data-')?'<button ':'<a target="_blank" rel="noopener noreferrer" ')+at+' class="atalho-ct '+cls+'">'+svg(ic)+'<b>'+nome+'</b><small>'+esc(sub)+'</small>'+(at.startsWith('data-')?'</button>':'</a>'));
 if(z)p('respondeu','WhatsApp',z.certo?'+'+z.n:'Deve ter',`href="https://wa.me/${z.n}"`,z.certo?'tem':'');else if(c.tipo==='site')p('respondeu','WhatsApp','Colar número','data-colar','falta');
 if(ig)p('insta','Instagram','@'+ig,`href="https://www.instagram.com/${encodeURIComponent(ig)}/"`,'tem');else p('insta','Instagram','Procurar',`href="${buscaInsta(c)}"`,'falta');
 if(c.telefone)p('fone','Ligar',c.telefone,`href="tel:${esc(c.telefone.replace(/[^+\d]/g,''))}"`);
 if(c.email)p('carta','E-mail',c.email,`data-copia="${esc(c.email)}" data-oque="E-mail copiado"`);
 if(lk&&!ehFace(lk))p(c.tipo==='thumb'?'thumb':'site',c.tipo==='thumb'?'Canal':'Site atual',lk.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,''),`href="${esc(lk)}"`);
 if(c.prototipo)p('viu','Protótipo','Ver o seu',`href="/${esc(c.prototipo)}?eu"`,'tem');
 const semZ=!c.whatsapp&&c.tipo==='site',certo=z&&semZ,colar=!semZ&&ig?'':'<details class="colar" id="colar"'+(abertas.has('z'+c.id)?' open':'')+'><summary>'+(!ig?'Achou? Cola aqui e eu guardo':certo?'Abriu e era o negócio certo?':'Achou o WhatsApp deles?')+'</summary><div>'+(certo?'<button class="botao" data-guardazap="'+z.n+'">'+(ig?'Sim, guardar ':'WhatsApp certo, guardar ')+esc('+'+z.n)+'</button>':'')+campoColar(c.id,false,!ig&&semZ?'Link do Instagram ou WhatsApp':!ig?'Link ou @ do Instagram':'Número ou link do WhatsApp')+'</div></details>';
 return '<nav class="atalhos" aria-label="Falar com '+esc(c.nome)+'">'+l.join('')+'</nav>'+colar;
}
/* Escolhido e ainda sem texto: ele decide o canal e se faz prototipo ou nao */
/* Recomecou do zero: lembra o que ja foi, para nao parecer contato novo */
function deNovo(c){
 const m=c.de_novo_em&&!c.enviado_em&&(c.mensagens||[]).find(x=>x.lado==='meu'&&x.quando<=c.de_novo_em);
 return m?'<p class="recado"><b>Mandar de novo.</b> O e-mail de '+esc(dataCurta(iso(new Date(m.quando))))+' ficou sem resposta e pode ter caído no spam.'+(canaisDe(c).some(k=>k!=='email')?' Melhor ir por outro canal agora.':' Procura o WhatsApp ou o Instagram aqui em cima.')+'</p>':'';
}
function decideComo(c){
 const cs=canaisDe(c),k=cs.includes(canalDe.get(c.id))?canalDe.get(c.id):cs[0];
 return '<section class="como"><h3>'+(c.prototipo?'Protótipo pronto. Falta a mensagem':'Como você quer chamar?')+'</h3>'+(k?
  '<div class="seg" role="group" aria-label="Por onde">'+cs.map(x=>'<button data-canal="'+x+'" aria-pressed="'+(x===k)+'">'+CANAL[x]+'</button>').join('')+'</div>'+
  '<button class="botao cheio" data-pedetexto="primeira" data-canalvai="'+k+'">Escrever a mensagem</button><p class="sub">Curta e sem link, '+(c.prototipo?'perguntando se pode mandar a ideia.':c.tipo==='site'?'dizendo que você já fez uma versão. Se responderem, faz o protótipo logo.':'perguntando se querem ver uma ideia.')+' Você lê antes.</p>'
  :'<p class="sub">Falta um contato. Acha o WhatsApp ou o Instagram aqui em cima.</p>')+
  (c.prototipo||c.tipo!=='site'?'':'<button class="botao" data-pedir="preparar">Prefiro fazer um protótipo antes</button><p class="sub">Copia um pedido pra você colar na conversa com o Claude.</p>')+'</section>';
}
/* As anotacoes do cacador vem em blocos: mostra o que importa e dobra o resto */
function sobre(c){
 const n=c.notas.trim();if(!n)return '';
 if(!n.startsWith('Lead do caçador'))return '<details class="bloco"'+(c.etapa==='pronto'?' open':'')+'><summary>Anotações</summary><p class="notas">'+esc(n)+'</p></details>';
 const m={},i=n.indexOf('Rascunho:\n');if(i>=0)m.r=n.slice(i+10).trim();
 const livres=[];for(const b of (i>=0?n.slice(0,i):n).split(/\n\n+/).slice(1)){const x=b.match(/^(Problema|Ideia|Outros contatos|Assunto sugerido): ([\s\S]*)/);if(x)m[x[1]]=x[2].trim();else if(b.trim())livres.push(b.trim())}
 return '<section class="sobre"><h3>Por que chamar</h3><dl>'+[['O problema',!c.problemas?.length&&m.Problema],['O que oferecer',m.Ideia]].filter(x=>x[1]).map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>'+(livres.length?'<details class="bloco"><summary>O que o caçador achou</summary><p class="notas">'+esc(livres.join('\n\n'))+'</p></details>':'')+(m.r?'<details class="bloco"><summary>Rascunho antigo do caçador</summary><p class="notas">'+esc(m.r)+'</p></details>':'')+'</section>';
}
function visitasDe(c){
 const v=dele(c);if(!c.prototipo||!c.visitas.length&&c.etapa==='pronto')return '';
 return '<details class="bloco visto'+(v.length?' viu':'')+'"'+(v.length?' open':'')+'><summary>'+(v.length?'Abriu o protótipo '+plural(v.length,'vez','vezes')+', última '+esc(quando(v[0].criado_em))+(v.some(x=>x.contato)?'. Clicou pra falar com você!':''):'Ainda não abriu o protótipo')+'</summary>'+
 (c.visitas.length?'<ul class="visitas">'+c.visitas.slice(0,20).map(x=>'<li class="'+(x.minha?'minha':'')+'"><span>'+esc(quando(x.criado_em))+(x.aparelho?', '+x.aparelho:'')+', '+tempo(x.segundos)+(x.minha?' (você, ignorado)':'')+'</span><button data-visita="'+x.id+'" data-minha="'+!x.minha+'">'+(x.minha?'Não fui eu':'Fui eu')+'</button><button data-apaga="'+x.id+'" aria-label="Apagar a visita de '+esc(quando(x.criado_em))+'">Apagar</button></li>').join('')+'</ul><p class="sub">O site não mostra quem abriu. Compare o horário e o aparelho com os seus.</p>':'<p class="sub">Nenhuma visita até agora.</p>')+'</details>';
}
function ficha(){
 const c=lista.find(x=>x.id===aberto);if(!c)return;
 const wa=c.whatsapp.replace(/\D/g,''),ig=c.instagram.replace(/^@/,'');
 const linhas=[['Contato',c.contato],['E-mail',c.email],['Telefone',c.telefone],['WhatsApp',wa&&'+'+wa],['Instagram',ig&&'@'+ig],['Link',c.link],['Abre',c.abre],['Mandei',c.enviado_em&&quando(c.enviado_em)+(c.enviado_por?', por '+c.enviado_por:'')],['Assunto',c.assunto],['Último follow-up',c.followup_em&&quando(c.followup_em)],['Respondeu',c.respondeu_em&&quando(c.respondeu_em)],['Valor',c.valor],['Próximo passo',[c.proximo,c.proximo_em&&dataCurta(c.proximo_em)].filter(Boolean).join(', ')]].filter(l=>l[1]);
 $('#ficha').innerHTML='<button class="fechar" data-fecha aria-label="Fechar">'+X+'</button><div class="ficha-corpo"><header class="quem-ct"><div class="mini">'+capa(c)+'</div><div><h2>'+esc(c.nome)+'</h2><p class="tipo">'+esc([c.descricao,c.cidade].filter(Boolean).join(' · '))+'</p>'+(sinal(c)?'<p class="estado">'+esc(sinal(c))+'</p>':'')+'</div></header>'+
 '<div class="fases" role="group" aria-label="Situação">'+FASES.map(([k,n])=>'<button data-fase="'+k+'" class="'+k+'" aria-pressed="'+(faseDe(c)===k)+'">'+n+'</button>').join('')+'</div>'+atalhos(c)+deNovo(c)+(c.etapa==='pronto'?problemas(c)+quandoChamar(c):'')+(c.etapa==='pronto'&&!c.texto?decideComo(c):cartaoTexto(c))+conversa(c)+(c.etapa==='pronto'?'':quandoChamar(c)+problemas(c))+(c.prototipo&&!(c.etapa==='pronto'&&c.texto?.tipo==='primeira'&&c.texto.estado==='pronto'&&c.texto.canal==='whatsapp'&&zapDe(c)&&MARCA.test(mexidos.get(c.texto.id)??c.texto.texto_final))?'<details class="bloco"><summary>Imagem do protótipo</summary>'+printDe(c)+'</details>':'')+visitasDe(c)+sobre(c)+
 '<details class="bloco"><summary>Dados e ajustes</summary><div class="ajustes"><dl class="dados">'+linhas.map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>'+
 '<div class="acoes">'+(c.etapa==='enviado'&&c.enviado_por==='E-mail'?'<button class="botao" data-followei>Já mandei o follow-up</button>':'')+(c.prototipo?'<button class="botao" data-copia="'+SITE+esc(c.prototipo)+'">Copiar link do protótipo</button>':'')+(url(c.email_link)?'<a class="botao" target="_blank" rel="noopener" href="'+esc(url(c.email_link))+'">E-mail que mandei</a>':'')+'<button class="botao" data-edita>Editar</button><button class="botao" data-arquiva>Arquivar</button></div></div></details></div>';previa();
}
function formulario(c){
 editando=true;
 const n=c||{tipo:tipo||'site',etapa:'pronto'},campo=(k,r,x={})=>'<label class="'+(x.todo?'todo':'')+'">'+r+(x.area?'<textarea name="'+k+'" maxlength="6000">'+esc(n[k])+'</textarea>':'<input name="'+k+'" type="'+(x.t||'text')+'" value="'+esc(n[k])+'" maxlength="'+(x.max||500)+'"'+(x.extra||'')+'>')+(x.dica?'<small>'+x.dica+'</small>':'')+'</label>';
 $('#ficha').innerHTML='<button class="fechar" data-fecha aria-label="Fechar">'+X+'</button><form class="ficha-corpo" id="form"><h2>'+(c?'Editar':'Novo contato')+'</h2><div class="form">'+
 campo('nome','Nome',{todo:1,max:120,extra:' required'})+
 '<label>Tipo<select name="tipo"><option value="site">Site</option><option value="thumb"'+(n.tipo==='thumb'?' selected':'')+'>Thumb</option></select></label>'+campo('cidade','Cidade')+
 campo('descricao','O que é',{todo:1})+campo('contato','Pessoa de contato')+campo('email','E-mail',{t:'email'})+campo('telefone','Telefone',{t:'tel'})+campo('whatsapp','WhatsApp',{t:'tel',dica:'Com o código do país'})+campo('instagram','Instagram')+campo('link','Site ou canal')+
 campo('prototipo','Protótipo',{todo:1,extra:' pattern="[a-z0-9\\-]{2,60}"',dica:'Só o final do link. Exemplo: gianfranco'})+
 campo('foto','Imagem',{todo:1,dica:'Link de uma imagem. Pode deixar vazio'})+campo('abre','Horário de abertura',{todo:1,max:200,dica:'Exemplo: ter-sex 9:00-19:00, sab 9:00-13:00'})+campo('proximo','Próximo passo')+campo('proximo_em','Quando',{t:'date'})+campo('valor','Valor',{todo:1})+campo('notas','Anotações',{todo:1,area:1})+
 '</div><p class="erro" role="alert"></p><div class="acoes"><button class="botao cheio">Salvar</button><button type="button" class="botao" '+(c?'data-volta':'data-fecha')+'>Cancelar</button></div></form>';
}
/* "Fui eu" tira da conta e deixa na lista; "Apagar" some de tudo */
async function mexeVisita(b){
 const apaga=b.dataset.apaga;if(apaga&&!confirm('Apagar esta visita? Vai ficar como se ninguém tivesse aberto.'))return;
 b.disabled=true;
 lista=apaga?await rpc('crm3_visita_apagar',{p_visita:apaga}):await rpc('crm3_visita_minha',{p_visita:b.dataset.visita,p_minha:b.dataset.minha==='true'});
 desenha();if(aberto)ficha();avisa(apaga?'Visita apagada':b.dataset.minha==='true'?'Certo, essa não conta':'Voltou a contar');
}
const abreFicha=()=>{const d=$('#ficha');if(!d.open)d.showModal();d.scrollTop=0};
function abre(id){if(!lista.some(c=>c.id===id))return;aberto=id;editando=false;ficha();abreFicha()}
async function copia(t,msg){try{await navigator.clipboard.writeText(t);avisa(msg)}catch{prompt('Copie o texto:',t)}}

/* Avisos no aparelho, mesmo com o CRM fechado */
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const podeAviso='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function ajuda(t,h){const d=$('#ajuda');d.innerHTML='<h2>'+t+'</h2>'+h+'<button class="botao cheio">Entendi</button>';d.querySelector('button').onclick=()=>d.close();d.showModal()}
async function vejaAvisos(){
 let ligado=false;
 if(podeAviso)try{const r=await navigator.serviceWorker.register('/CRM/sw.js',{scope:'/CRM/'});ligado=Notification.permission==='granted'&&!!(await r.pushManager.getSubscription())}catch{}
 $('#ligar').hidden=ligado;
}
$('#ligar').onclick=async e=>{
 if(ios&&!app)return ajuda('No iPhone, mais um passo','<ol><li>Toca em <b>Compartilhar</b> no Safari</li><li>Escolhe <b>Adicionar à Tela de Início</b></li><li>Abre o Ricky CRM pelo ícone novo, entra com a senha e toca em <b>Ligar avisos</b></li></ol>');
 if(!podeAviso)return ajuda('Este navegador não recebe avisos','<p style="margin-bottom:20px">Abre o CRM no Chrome, no Edge ou no Safari.</p>');
 const b=e.currentTarget;b.disabled=true;
 try{
  if(await Notification.requestPermission()!=='granted')return ajuda('Os avisos estão bloqueados','<p style="margin-bottom:20px">Toca no ícone ao lado do endereço do site, libera as notificações e tenta de novo.</p>');
  const r=await navigator.serviceWorker.ready,k=await rpc('crm3_avisos');
  const chave=Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
  const sub=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:chave});
  await rpc('crm3_aparelho',{p_assinatura:sub.toJSON()});avisa('Pronto! Você vai receber um aviso de teste');b.hidden=true;
 }catch(x){console.error(x);avisa('Não consegui ligar os avisos. Tenta de novo')}finally{b.disabled=false}
};
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(!senha)return;atualiza().then(()=>{if(e.data&&e.data.abre)abre(e.data.abre)}).catch(()=>{})});

async function atualiza(){
 const [a,b,g,k]=await Promise.all([rpc('crm3_lista'),rpc('crm3_leads_lista').catch(()=>leads),rpc('crm3_agenda_lista').catch(()=>agenda),rpc('crm3_ligacoes').catch(()=>ligacoes),rpc('crm3_abordados_arquivados').then(x=>{guardados=x||[]}).catch(()=>{})]);lista=a;leads=b;agenda=g;ligacoes=k||ligacoes;
 guarda.por(MEU,'1');
 $('#estado').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 desenha();if(aberto&&!editando&&$('#ficha').open&&!$('#ficha').contains(document.activeElement?.closest('select,textarea,input'))&&!$('#zap')?.value&&!$('#novoZap')?.value&&!$('#refaz')?.value)ficha();apressa();
}
async function salva(id,dados,msg){lista=await rpc('crm3_salvar',{p_id:id,p_dados:dados});desenha();if(msg)avisa(msg)}
function mostraEntrada(t=''){$('#app').hidden=true;$('#entrada').hidden=false;$('#erroEntrada').textContent=t}
async function entra(){for(const b of $('#modo').children)b.setAttribute('aria-pressed',b.dataset.modo===modo);$('#cartas').hidden=modo!=='cartas';$('#leads').hidden=modo!=='lista';await atualiza();$('#entrada').hidden=true;$('#app').hidden=false;vejaAvisos();const h=location.hash.slice(1);if(h.length>30)history.replaceState(null,'','/CRM/');abreAba(h);if(h.length>30)abre(h)}

$('#entrada').addEventListener('submit',async e=>{
 e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('#erroEntrada').textContent='';senha=$('#senha').value;
 try{await entra();guarda.tirar(SENHA);guarda.por(SENHA,senha,!$('#lembrar').checked);$('#senha').value=''}
 catch(x){senha='';$('#erroEntrada').textContent=erro(x)}finally{b.disabled=false}
});
$('#sair').onclick=()=>{if(dlgLead.open)dlgLead.close();guarda.tirar(SENHA);senha='';lista=[];guardados=[];leads=[];agenda=[];leadsNaTela='';recentes.clear();vistosAgora.clear();saiu.clear();fila=[];ultima=null;cartaNaTela='';$('#proxima').textContent='';$('#proxima').dataset.t='';$('#pausa').hidden=true;$('#recusados').hidden=true;$('#grupos').replaceChildren();for(const i of ['resumo','agora','feed','depois','acessos','leads','cartas','listaRecusados','placar','dias'])$('#'+i).replaceChildren();mostraEntrada()};
$('#busca').addEventListener('input',desenha);
$('#quais').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;quais=b.dataset.quais;for(const x of $('#quais').children)x.setAttribute('aria-pressed',x===b);desenhaAbordados()});
$('#quem').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;quem=b.dataset.quem;quantos=6;for(const x of $('#quem').children)x.setAttribute('aria-pressed',x===b);acessos()});
$('#maisAcessos').onclick=()=>{quantos+=20;acessos()};
$('.contatos .filtros').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tipo=b.dataset.tipo;for(const x of $('.contatos .filtros').children)x.setAttribute('aria-pressed',x===b);desenha()});
$('#novo').onclick=()=>{aberto=null;formulario();abreFicha()};
$('#app').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.abre)abre(d.abre);
 else if(d.visita||d.apaga){try{await mexeVisita(b)}catch(x){b.disabled=false;avisa(erro(x))}}
 else if(d.copialead)copia(d.copialead,'E-mail copiado');
 else if(d.lead){try{await decideLead(b)}catch(x){b.disabled=false;avisa(erro(x))}}
 else if('rolaleads' in d)location.hash='leads';
 else if(d.modo)trocaModo(d.modo);
 else if(d.decide)decideCarta(d.decide);
 else if('desfaz' in d)desfaz();
 else if('depois' in d){fila.push(fila.shift());desenhaCartas()}
 else if(d.simfoi||d.fechei||d.reabre){b.disabled=true;try{await poeFase(d.simfoi||d.fechei||d.reabre,d.fechei?'fechado':'abordado')}catch(x){b.disabled=false;avisa(erro(x))}}
 else if(d.semresposta){b.disabled=true;try{lista=await rpc('crm3_sem_resposta',{p_cliente:d.semresposta});desenha();avisa('Tudo bem. Se escreverem de novo, aparece aqui')}catch(x){b.disabled=false;avisa(erro(x))}}
 else if(d.naofoi){anotaAbriu(d.naofoi);desenha();abre(d.naofoi)}
 else if(d.dia)$('#dia-'+d.dia)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 else if('rola' in d)$('.contatos').scrollIntoView({behavior:'smooth'});
 else if(d.pedido){const t=feitas[d.pedido];copia(pedido(t.t,t.cs),'Copiado! Agora cola na conversa com o Claude')}
 else if(d.adia){const t=feitas[d.adia],x=new Date();x.setDate(x.getDate()+3);b.disabled=true;
  try{for(const c of t.cs)lista=await rpc('crm3_salvar',{p_id:c.id,p_dados:t.t==='mandar'||t.t==='preparar'?{proximo_em:iso(x)}:{followup_adiado:iso(x)}});desenha();avisa('Tudo bem, lembro de novo em uns 3 dias')}catch(y){desenha();avisa(erro(y))}}
});
$('#ficha').addEventListener('close',()=>{if(aberto){vistos[aberto]=Date.now();guarda.por(VISTO,JSON.stringify(vistos))}aberto=null;editando=false;desenha()});
$('#ficha').addEventListener('click',async e=>{
 const d=$('#ficha');if(e.target===d&&!editando)return d.close();
 const b=e.target.closest('button');if(!b)return;const c=lista.find(x=>x.id===aberto);
 try{
  if('fecha' in b.dataset)d.close();
  else if('volta' in b.dataset){editando=false;ficha()}
  else if('edita' in b.dataset){formulario(c);d.scrollTop=0}
  else if(b.dataset.copia)copia(b.dataset.copia,b.dataset.oque||'Link copiado');
  else if(b.dataset.pedetexto){b.disabled=true;const i=$('#refaz')?.value.trim()||'',t=c.texto;lista=await rpc('crm3_texto_pedir',{p_cliente:c.id,p_tipo:b.dataset.pedetexto,p_canal:b.dataset.canalvai||t?.canal||(c.mensagens?.[0]?.canal||'email'),p_instrucao:i});if(t)mexidos.delete(t.id);desenha();ficha();avisa('Pedido feito')}
  else if(b.dataset.texto){const a=b.dataset.texto,t=c.texto,v=$('#texto')?.value??t.texto_final;
   if((a==='aprovar'||a==='mandei')&&/\[PREENCHER/i.test(v)){avisa(ERROS.falta_preencher);$('#texto')?.focus();return}
   let q=b.dataset.quando||null;const as=$('#assunto')?.value.trim()??null;
   if(q==='campo'){q=$('#quando').value;if(!q||new Date(q)<Date.now())return avisa('Escolhe um dia e uma hora que ainda vão chegar');q=new Date(q).toISOString()}
   if(a==='aprovar'&&as==='')return avisa(ERROS.falta_assunto);
   b.disabled=true;lista=await rpc('crm3_texto_decidir',{p_id:t.id,p_acao:a,p_texto:v,p_quando:q,p_assunto:as});mexidos.delete(t.id);mexidos.delete(t.id+'a');if(a==='mandei'||a==='descartar')anotaAbriu(c.id);if(a==='cancelar')mexidos.set(t.id,t.texto_final);desenha();ficha();if(a==='mandei')$('#ficha').scrollTop=0;avisa({aprovar:q?'Programado pra '+diaHora(q):'Sai em até 5 minutos. Dá pra cancelar',cancelar:'Envio cancelado',descartar:'Texto descartado',mandei:'Anotado. Está nos abordados de hoje'}[a])}
  else if(b.dataset.canal){canalDe.set(c.id,b.dataset.canal);ficha();$('#ficha .seg [aria-pressed=true]')?.focus()}
  else if('colar' in b.dataset){const x=$('#colar');x.open=true;$('#novoZap').focus()}
  else if(b.dataset.insta){await copiaTexto($('#texto').value);anotaAbriu(c.id,1);open('https://ig.me/m/'+encodeURIComponent(b.dataset.insta),'_blank','noopener');desenha()}
  else if('guardahora' in b.dataset){const v=b.previousElementSibling.value.trim();if(!horario(v))return avisa('Escreve os dias e as horas. Ex.: ter a sex 9 às 19');b.disabled=true;await salva(c.id,{abre:v,abre_fonte:'Você colocou, em '+new Date().toLocaleDateString('pt-BR')+'.'},'Horário guardado');ficha()}
  else if(b.dataset.guardazap){const n=b.dataset.guardazap;if(!n)return avisa('Esse número não parece completo');b.disabled=true;await salva(c.id,{whatsapp:n},'WhatsApp guardado');ficha()}
  else if(b.dataset.link)poeLink(b.dataset.link);
  else if('copiatexto' in b.dataset)copiaTexto($('#texto').value);
  else if(b.dataset.zap){const t=c.texto,pt=partes();if(t.tipo==='primeira')anotaAbriu(c.id,1);if(pt[1])passo.set(t.id,1);open('https://wa.me/'+b.dataset.zap+'?text='+encodeURIComponent(semLink(pt[0])),'_blank','noopener');desenha();ficha()}
  else if('colazap' in b.dataset){b.disabled=true;const v=$('#zap').value.trim();lista=await rpc('crm3_zap',{p_cliente:c.id,p_texto:v,p_canal:c.enviado_por==='Instagram'||c.mensagens?.some(m=>m.canal==='instagram')||!c.whatsapp&&!zapDe(c)&&c.instagram?'instagram':'whatsapp'});desenha();ficha();avisa(v?'Marcado. Já estou preparando a resposta':'Marcado como respondeu')}
  else if(b.dataset.pedir)copia(pedido(b.dataset.pedir,[c]),'Copiado! Agora cola na conversa com o Claude');
  else if('followei' in b.dataset){b.disabled=true;await salva(c.id,{followups:Math.min(c.followups+1,5),followup_em:new Date().toISOString(),followup_adiado:null},'Follow-up marcado');ficha()}
  else if(b.dataset.fase){
   const f=b.dataset.fase;if(f===faseDe(c))return;
   if(f==='pronto'&&!confirm('Voltar '+c.nome+' para "Falta abordar"? Sai da conta do dia.'))return;
   for(const x of $('#ficha .fases').children)x.disabled=true;
   try{await poeFase(c.id,f)}finally{ficha();$('#ficha .fases [aria-pressed=true]')?.focus()}
  }
  else if('copiaprint' in b.dataset)await copiaPrint(b);
  else if(b.dataset.analise)await mexeAnalise(c,b.dataset.analise,b);
  else if(b.dataset.tela){
   guarda.por(TELA,b.dataset.tela);const p=b.closest('.print'),i=p.querySelector('img');i.className=b.dataset.tela;i.src=srcPrevia(p.dataset.print,b.dataset.tela);
   for(const x of b.parentElement.children)x.setAttribute('aria-pressed',x===b);
  }
  else if('copiafim' in b.dataset){copia(partes()[1],'Final copiado. Cola depois da imagem');passo.set(c.texto.id,2);ficha()}
  else if(b.dataset.visita||b.dataset.apaga)await mexeVisita(b);
  else if('arquiva' in b.dataset&&confirm('Arquivar '+c.nome+'? O contato sai da tela, mas continua guardado.')){await salva(c.id,{arquivado:true},'Arquivado');d.close()}
 }catch(x){b.disabled=false;avisa(erro(x))}
});
$('#ficha').addEventListener('input',e=>{if(e.target.id==='texto'){const t=lista.find(x=>x.id===aberto)?.texto;if(t)mexidos.set(t.id,e.target.value);previa()}else if(e.target.id==='assunto'){const t=lista.find(x=>x.id===aberto)?.texto;if(t)mexidos.set(t.id+'a',e.target.value)}});
$('#ficha').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,p=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));p.proximo_em=p.proximo_em||null;p.instagram=p.instagram.replace(/^@/,'');
 const b=f.querySelector('.cheio');b.disabled=true;
 try{await salva(aberto,p,'Salvo');editando=false;if(aberto)ficha();else $('#ficha').close()}catch(x){f.querySelector('.erro').textContent=erro(x);b.disabled=false}
});
addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'){for(const t of vendo.values())clearTimeout(t);vendo.clear();clearTimeout(relogioCarta);for(const id of vistosAgora)recentes.delete(id);return}
 olhaCarta();
 if(senha&&!$('#app').hidden&&document.visibilityState==='visible')atualiza().catch(()=>{})});
setInterval(()=>{if(senha&&!$('#app').hidden&&document.visibilityState==='visible')atualiza().catch(()=>{$('#estado').textContent='Sem conexão, tentando de novo'})},60000);

if(senha)entra().catch(x=>{if(x.message==='senha'){guarda.tirar(SENHA);senha=''}else setTimeout(()=>{if($('#app').hidden&&!$('#senha').value)location.reload()},60000);mostraEntrada(erro(x))});
else mostraEntrada();
$('#ficha').addEventListener('error',e=>{const p=e.target.closest?.('.print');if(p)p.innerHTML='<p class="sub">Ainda não tem imagem desse protótipo. Me pede no chat que eu gero.</p>'},true);
$('#ficha').addEventListener('toggle',e=>{const d=e.target.dataset?.dobra||(e.target.id==='colar'&&aberto&&'z'+aberto);if(d)abertas[e.target.open?'add':'delete'](d)},true);
})();
