/* Avisa o CRM quando alguém abre um protótipo. Sem cookies e sem identificar a pessoa.
   Aparelhos do Ricky (que já entraram no CRM, ou abriram com ?eu) entram no histórico como dele e não contam. */
(()=>{
'use strict';
const el=document.currentScript,proto=el&&el.dataset.p;
if(!proto||navigator.webdriver||location.hostname!=='portfolio-ricky-mangini.vercel.app')return;
let minha=false;
try{
 if(new URLSearchParams(location.search).has('eu'))localStorage.setItem('ricky_meu_aparelho','1');
 minha=!!localStorage.getItem('ricky_meu_aparelho');
}catch{}
if(!crypto.randomUUID)return;
const id=crypto.randomUUID(),toque=matchMedia('(pointer:coarse)').matches;
/* Só o tipo do aparelho, para o Ricky saber se foi ele mesmo que abriu. */
const ua=navigator.userAgent,grande=Math.min(screen.width,screen.height)>=700;
const aparelho=/iPhone|iPod/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?(grande?'tablet Android':'celular Android'):
 /Windows/.test(ua)?'computador Windows':/Macintosh/.test(ua)?'computador Mac':/Linux|CrOS/.test(ua)?'computador Linux':toque?(grande?'tablet':'celular'):'computador';
let seg=0,rolagem=0,contato=false,gesto=false,enviado=false,falhas=0;
const manda=()=>{
 enviado=true;
 fetch('https://crjnawbtlwtruwwzbkzk.supabase.co/rest/v1/rpc/crm3_visita',{method:'POST',keepalive:true,
  headers:{apikey:'sb_publishable_jI_JTaDvip_9t9qCTNqzqQ_eGH03OiR','Content-Type':'application/json'},
  body:JSON.stringify({p_proto:proto,p_visita:id,p_aparelho:aparelho,p_segundos:seg,p_rolagem:rolagem,p_contato:contato,...(minha?{p_minha:true}:{})})})
  .then(r=>{if(!r.ok&&r.status>=500)throw 0}).catch(()=>{if(++falhas<=6)setTimeout(manda,3000*falhas)});
};
/* Robôs de e-mail abrem e fecham na hora: só conta com a página visível por uns segundos. */
setInterval(()=>{
 if(document.visibilityState!=='visible')return;
 seg++;
 if(!enviado){if(minha||(gesto&&seg>=3)||seg>=10)manda()}
 else if(seg===30||seg===60||(seg%120===0&&seg<=1800))manda();
},1000);
for(const e of ['pointerdown','touchstart','wheel','keydown','pointermove'])addEventListener(e,()=>{gesto=true},{passive:true,once:true});
addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;if(h>0)rolagem=Math.max(rolagem,Math.min(100,Math.round(scrollY/h*100)))},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&/wa\.me\/5511940871632|mailto:rickymanginidev/.test(a.href)){contato=true;manda()}},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&enviado)manda()});
})();
