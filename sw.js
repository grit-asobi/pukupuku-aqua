const key='umi-8';
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','aqua.js','tide.wav','icon.png','lagoon.jpg','sea.png','pals.png','yummy.png','app.webmanifest'])).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.delete('umi-7').then(()=>self.clients.claim()));
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
