// Network first, so every new deploy shows at once; the saved copy is used offline or on a very slow network.
const CACHE='staffy-v31',FONTS=['fonts.googleapis.com','fonts.gstatic.com'];
const HOME=new URL('./',location.href).pathname;  // the game may live in a subfolder
// the pictures of the far places (real/*.webp that are not in this list) are kept after the first visit
const FILES=['./','./online.js','./firebase.js','./models.js','./people.js','./world.bin','./meshopt_decoder.js','./sound.js','./sounds.m4a','./sounds2.m4a','./lang.js','./lang-bg.js','./lang-it.js','./lang-ro.js','./lang-es.js','./lang-cs.js','./lang-pl.js','./lang-ga.js','./three.module.min.js','./real.js','./magic.js','./arena.js','./home.js','./wear.js','./daily.js','./rules.js','./scenery.js','./real/grass.webp','./real/grass_n.webp','./real/path.webp','./real/path_n.webp','./real/dirt.webp','./real/bark.webp','./real/bark_n.webp','./real/wood.webp','./real/roof.webp','./real/rock.webp','./real/leaf.webp','./real/leaf_a.webp','./real/sky_m.webp','./real/env.webp','./2d/index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/head.webp','./icons/head-blink.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('staffy-')&&n!=CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),own=u.origin==location.origin;
 if(r.method!='GET'||!(own||FONTS.includes(u.hostname))||own&&u.pathname.startsWith('/.netlify/'))return;
 const key=own?u.origin+(u.pathname==HOME+'index.html'?HOME:u.pathname):r.url;
 // own files: always ask the server, so a new page never meets old translations from the phone's memory
 const net=(own?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(async res=>{if(res.ok&&res.status==200){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}return res});
 e.respondWith((async()=>{const hit=await caches.match(key);if(!hit)return net;
  const slow=new Promise(ok=>setTimeout(()=>ok(hit),6000));return Promise.race([net.catch(()=>hit),slow])})());
});
// "somebody is in the park": with the name of the dog that came, or without it when there is none
const PARK={en:'There are people in the park. Come and play!',bg:'В парка има хора. Ела да играете!',it:'C’è gente al parco. Vieni a giocare!',ro:'Sunt oameni în parc. Vino să vă jucați!',es:'Hay gente en el parque. ¡Ven a jugar!',cs:'V parku jsou lidé. Pojď si hrát!',pl:'W parku są ludzie. Chodź się bawić!',ga:'Tá daoine sa pháirc. Tar ag súgradh!'};
const DOG={en:'{0} is in the park. Come and play!',bg:'{0} е в парка. Елате да играете!',it:'{0} è al parco. Vieni a giocare!',ro:'{0} este în parc. Vino să vă jucați!',es:'{0} está en el parque. ¡Ven a jugar!',cs:'{0} je v parku. Pojď si hrát!',pl:'{0} jest w parku. Chodź się bawić!',ga:'Tá {0} sa pháirc. Tar ag súgradh!'};
self.addEventListener('push',e=>e.waitUntil((async()=>{let l='en';try{l=await(await caches.match('./__lang')).text()}catch(x){}let n='';try{n=String(e.data.json().n||'').slice(0,30)}catch(x){}return self.registration.showNotification('Staffy Family',{body:n?(DOG[l]||DOG.en).replace('{0}',()=>n):PARK[l]||PARK.en,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'park'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(new URL('./',location.href).href));return c?c.focus():self.clients.openWindow('./')}))});
