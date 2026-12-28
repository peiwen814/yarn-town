const key='yarn-town-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./app.js','./art.js','./app.webmanifest','./192.png','./512.png'])))
self.onfetch=e=>{let r=e.request;if(r.method==='GET'&&r.url.startsWith(self.registration.scope))e.respondWith(fetch(r).catch(()=>caches.open(key).then(c=>c.match(r.mode==='navigate'?'./':r))))}
