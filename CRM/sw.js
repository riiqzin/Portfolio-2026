/* Recebe os avisos do CRM, mesmo com o site fechado. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{
 let d={};try{d=e.data.json()}catch{}
 e.waitUntil(Promise.all([
  registration.showNotification(d.titulo||'Ricky CRM',{body:d.texto||'',icon:'/CRM/icone-192.png',tag:d.cliente||d.titulo||'crm',renotify:true,data:{cliente:d.cliente||''}}),
  clients.matchAll({type:'window'}).then(l=>l.forEach(c=>c.postMessage('atualiza')))
 ]));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const id=e.notification.data.cliente,url='/CRM/'+(id?'#'+id:'');
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{
  const c=l.find(x=>new URL(x.url).pathname==='/CRM/');
  if(c){await c.focus();c.postMessage(id?{abre:id}:'atualiza')}else await clients.openWindow(url);
 }));
});
