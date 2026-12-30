const key='yarn-town-orange-v12'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./app.js','./art.js','./app.webmanifest','./orange-180.png','./orange-192.png','./orange-512.png'])))
self.onfetch=e=>{let r=e.request;if(r.method==='GET'&&r.url.startsWith(self.registration.scope))e.respondWith(fetch(r).catch(()=>caches.open(key).then(c=>c.match(r.mode==='navigate'?'./':r))))}
