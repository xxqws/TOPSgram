self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}
 e.waitUntil(clients.matchAll({type:'window'}).then(l=>{
  if(l.some(c=>c.visibilityState==='visible'))return;
  return self.registration.showNotification(d.title||'Новое сообщение',{body:d.body||'',tag:d.chat||'msg',renotify:true,data:d})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
