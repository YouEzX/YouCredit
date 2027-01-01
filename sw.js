const C='cartera-v23',A=['./','index.html','style.css','app.js','ui.js','rec.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C&&n!=='avisos').map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 e.respondWith(fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,k)))}return r}).catch(()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(r=>r||Response.error())))});
importScripts('rec.js');
const datos=()=>new Promise((ok,no)=>{const r=indexedDB.open('cartera',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{const g=r.result.transaction('s').objectStore('s').get('d');g.onsuccess=()=>ok(g.result)};r.onerror=no});
self.addEventListener('periodicsync',e=>{if(e.tag==='cuotas')e.waitUntil(datos().then(D=>D&&avisar(D,self.registration)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./#prestamos'))});
