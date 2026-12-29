const C='cartera-v18',A=['./','index.html','style.css','app.js','ui.js','rec.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))});
importScripts('rec.js');
const datos=()=>new Promise((ok,no)=>{const r=indexedDB.open('cartera',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{const g=r.result.transaction('s').objectStore('s').get('d');g.onsuccess=()=>ok(g.result)};r.onerror=no});
self.addEventListener('periodicsync',e=>{if(e.tag==='cuotas')e.waitUntil(datos().then(D=>D&&avisar(D,self.registration)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./#prestamos'))});
