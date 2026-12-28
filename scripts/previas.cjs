/* Tira o print da primeira tela dos prototipos, para o Ricky copiar no CRM.
   Uso: node scripts/previas.cjs pasta [outra-pasta ...]
   Grava pasta/previa-pc.jpg e pasta/previa-cel.jpg. O cartao de creditos nao aparece e a visita nao conta. */
let pw;try{pw=require('playwright')}catch{pw=require('/opt/node22/lib/node_modules/playwright')}
const http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp4:'video/mp4',json:'application/json'};
const TELAS=[['pc',{viewport:{width:1600,height:800},deviceScaleFactor:1.5}],['cel',{viewport:{width:390,height:780},deviceScaleFactor:2.5,isMobile:true,hasTouch:true}]];
const s=http.createServer((q,r)=>{
 let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';else if(!path.extname(p))p+='/index.html';
 const f=path.join(R,p);
 try{if(!f.startsWith(R))throw 0;const b=fs.readFileSync(f);r.setHeader('content-type',T[path.extname(f).slice(1)]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end()}
}).listen(0,async()=>{
 const b=await pw.chromium.launch();let falhou=0;
 await Promise.all(process.argv.slice(2).flatMap(pasta=>TELAS.map(async([nome,tela])=>{
  const c=await b.newContext({...tela,serviceWorkers:'block'}),p=await c.newPage();
  try{
   await p.route('**/analytics/**',r=>r.abort());
   await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const e=document.createElement('style');e.textContent=':root{--firma:0px!important}.firma{display:none!important}::-webkit-scrollbar{display:none}';document.head.append(e)}));
   await p.goto('http://localhost:'+s.address().port+'/'+pasta+'/',{waitUntil:'load',timeout:30000});
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(4500);
   await p.screenshot({path:path.join(R,pasta,'previa-'+nome+'.jpg'),type:'jpeg',quality:90});
   console.log('ok',pasta,nome);
  }catch(e){falhou=1;console.log('FALHOU',pasta,nome,e.message.split('\n')[0])}
  await c.close();
 })));
 await b.close();s.close();process.exitCode=falhou;
});
