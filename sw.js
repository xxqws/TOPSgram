self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{const d=e.data?e.data.json():{};
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{
    if(w.some(c=>c.focused))return;
    return self.registration.showNotification(d.title||'Новое сообщение',{body:d.body||'',icon:'icon.png',tag:d.chat,renotify:!!d.chat,data:{chat:d.chat}})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const id=e.notification.data.chat;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{
    if(w[0]){w[0].postMessage({chat:id});return w[0].focus()}
    return clients.openWindow('./?chat='+id)}))});
