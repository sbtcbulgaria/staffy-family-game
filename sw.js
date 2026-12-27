// Network first, so every new deploy shows at once; the saved copy is used offline or on a very slow network.
const CACHE='staffy-v14',FONTS=['fonts.googleapis.com','fonts.gstatic.com'];
const HOME=new URL('./',location.href).pathname;  // the game may live in a subfolder
const FILES=['./','./online.js','./firebase.js','./models.js','./people.js','./world.bin','./meshopt_decoder.js','./sound.js','./sounds.m4a','./lang.js','./lang-bg.js','./three.module.min.js','./2d/index.html','./manifest.webmanifest','./icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('staffy-')&&n!=CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),own=u.origin==location.origin;
 if(r.method!='GET'||!(own||FONTS.includes(u.hostname))||own&&u.pathname.startsWith('/.netlify/'))return;
 const key=own?u.origin+(u.pathname==HOME+'index.html'?HOME:u.pathname):r.url;
 const net=fetch(r).then(async res=>{if(res.ok&&res.status==200){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}return res});
 e.respondWith((async()=>{const hit=await caches.match(key);if(!hit)return net;
  const slow=new Promise(ok=>setTimeout(()=>ok(hit),6000));return Promise.race([net.catch(()=>hit),slow])})());
});
