const C='editordesk-app-v170';
const FILES=['./','index.html','config.js','manifest.json','icon-192-v2.png','icon-512-v2.png','icon-maskable-192-v2.png','icon-maskable-512-v2.png','apple-touch-icon-v2.png','favicon-32-v2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  }else if(u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com')||u.hostname==='cdn.jsdelivr.net'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
  }
});
/* v152: reminder notifications (Web Push from the server), also when Editor Desk is closed */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch{d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(String(d.title||'Editor Desk reminder').slice(0,120),{body:String(d.body||'').slice(0,200),icon:'icon-192-v2.png',tag:'rem-'+(d.id||Date.now()),renotify:true,data:{url:'./#cal'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.includes('/app/')&&'focus' in c){c.postMessage({t:'cal'});return c.focus()}}return self.clients.openWindow('./#cal')}))});
