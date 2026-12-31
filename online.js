// Accounts, invites and cloud save (Firebase). ?test keeps the game fully offline for the automatic tests.
import * as F from './firebase.js';
export const ON=!/[?&]test/.test(location.search);
const CFG={apiKey:'AIzaSyBBPp9XBFXhnVECK_xHwG_rcd2EibcPits',authDomain:'staffy-family.firebaseapp.com',projectId:'staffy-family',appId:'1:127540899628:web:64be5035e44dea7d888689',databaseURL:'https://staffy-family-default-rtdb.europe-west1.firebasedatabase.app'};
// true: anybody can join. false: only with an invite code (then also remove 'OPEN' from firebase/database.rules.json)
export const OPEN=true;
// true only after the 'reports' part of firebase/database.rules.json is deployed; until then the game offers only Block
export const REPORTS=true;
export const me={uid:null,member:false,admin:false,offline:false};
let auth,db;
const at=p=>F.ref(db,p),val=async p=>(await F.get(at(p))).val();
const slow=(p,ms=12000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'net'}),ms))]);
export const normCode=c=>(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^STF/,'').replace(/^(.+)$/,'STF-$1');
export const newCode=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return'STF-'+[...r].map(x=>A[x%A.length]).join('')};
async function check(u){me.uid=u?u.uid:null;me.member=me.admin=false;if(!u)return;
 me.member=!!(await slow(val(`users/${u.uid}/code`)));if(me.member)me.admin=!!(await slow(val(`admins/${u.uid}`)))}
// resolves once we know who is playing
export const ready=!ON?Promise.resolve():new Promise(ok=>{const app=F.initializeApp(CFG);auth=F.getAuth(app);db=F.getDatabase(app);
 const off=F.onAuthStateChanged(auth,async u=>{off();try{await check(u)}catch(e){me.offline=true}ok()})});
async function openInvite(code){if(!/^STF-[A-Z0-9]{8}$/.test(code))throw{code:'invite'};const v=await slow(val('invites/'+code));if(!v||(v.used&&v.used!=me.uid))throw{code:'invite'};return v}
async function claim(code){if(OPEN){await slow(F.set(at(`users/${me.uid}/code`),'OPEN'));me.member=true;return}const v=await openInvite(code);if(!v.used)await slow(F.set(at(`invites/${code}/used`),me.uid));await slow(F.set(at(`users/${me.uid}/code`),code));me.member=true}
export async function signUp(code,mail,pw){if(!OPEN){code=normCode(code);await openInvite(code)}
 if(!auth.currentUser)await slow(F.createUserWithEmailAndPassword(auth,mail,pw));me.uid=auth.currentUser.uid;await claim(code)}
export async function logIn(mail,pw,code){const r=await slow(F.signInWithEmailAndPassword(auth,mail,pw));await check(r.user);
 if(!me.member){if(!code&&!OPEN)throw{code:'nocode'};await claim(normCode(code))}}
export const reset=(mail,lang)=>{if(lang)auth.languageCode=lang;return slow(F.sendPasswordResetEmail(auth,mail))};
export const logOut=async()=>{if(note.is())await note.stop(1).catch(()=>{});return F.signOut(auth)};
export const errText=e=>({invite:'This invite code does not work, or somebody has already used it. Ask your friend for a new one.',nocode:'This account has no invite yet. Type your invite code above and try again.',net:'No answer from the server. Check your internet and try again.',
 'auth/email-already-in-use':'There is already an account with this email. Tap “I already have a dog”.','auth/invalid-email':'This email does not look right.','auth/missing-email':'Type your email first.','auth/weak-password':'The password must have at least 6 characters.','auth/missing-password':'Type a password.',
 'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/too-many-requests':'Too many tries. Wait a few minutes.','auth/network-request-failed':'No internet. Try again when you are online.'}[e&&e.code]||'Something went wrong. Please try again.');
// the whole game state as one text, without the chat (photos would make it too big)
const pack=st=>{const o=Object.assign({},st);delete o.chat;return JSON.stringify(o)};
let lastSent='';
// when this phone last saved or loaded: a newer save on the server comes from another phone
let mine=0;export const saved=t=>{mine=t||0};
export async function newer(){if(!mine)return false;const t=await slow(val(`users/${me.uid}/t`));return+t>mine+500}
export async function push(st){if(!ON||!me.member||!st.me)return;const s=pack(st),k=s.replace(/"t":\d+/,'');if(k==lastSent)return;
 await slow(F.update(at('users/'+me.uid),{save:s,t:st.t}));lastSent=k;mine=st.t}
export async function pull(){const v=await slow(val(`users/${me.uid}/save`));try{return v?JSON.parse(v):null}catch(e){return null}}
// 3 invites for every player: each one lives in a numbered slot, so nobody can make more
export async function invites(){const have=await slow(val('slots/'+me.uid))||{},out=[];
 for(const i of['0','1','2']){let c=have[i];if(!c){c=newCode();await slow(F.set(at(`slots/${me.uid}/${i}`),c))}
  let v=await slow(val('invites/'+c));if(!v){v={by:me.uid,t:Date.now(),slot:i};await slow(F.set(at('invites/'+c),v))}out.push({c,used:!!v.used})}return out}
export async function extraInvite(){const c=newCode();await slow(F.set(at('invites/'+c),{by:me.uid,t:Date.now()}));return c}
export async function wipe(){if(ON&&me.member){await slow(F.update(at('users/'+me.uid),{save:'',t:Date.now()}));lastSent=''}}
// the whole profile goes: own messages and photos, the dog, the save, the login. The password is asked again.
export async function erase(pw,known=[]){const u=auth.currentUser;if(!u||!u.email)throw{code:'net'};await slow(F.signInWithEmailAndPassword(auth,u.email,pw));const id=me.uid;
 if(note.on())await note.stop().catch(()=>{});
 const room=async b=>{const a=await slow(val(b+'/m'),30000)||{},o={};for(const k in a)if(a[k].u==id){o['m/'+k]=null;if(a[k].p)o['p/'+k]=null}if(Object.keys(o).length)await slow(F.update(at(b),o),30000)};
 await room('chat');const all=[...new Set([...Object.keys(await slow(val('dogs'))||{}),...known])].filter(x=>x!=id);
 for(let i=0;i<all.length;i+=12)await Promise.all(all.slice(i,i+12).map(x=>room('dm/'+[id,x].sort().join('_'))));
 for(const k in await slow(val('ev/'+id))||{})await slow(F.remove(at('ev/'+id+'/'+k)));
 await live.leave();await slow(F.remove(at('dogs/'+id)));await slow(F.update(at('users/'+id),{save:null,t:null}));await slow(F.deleteUser(auth.currentUser));me.uid=null;me.member=false}
/* ---- live park, chat, rankings ---- */
export const live={
 profile:d=>slow(F.set(at('dogs/'+me.uid),d)),
 enter(first,onUp){const r=at('park/'+me.uid);return F.onValue(at('.info/connected'),s=>{if(s.val()!==true){onUp(false);return}F.onDisconnect(r).remove().then(()=>F.set(r,{p:first()})).then(()=>onUp(true)).catch(()=>{})})},
 leave(){return F.remove(at('park/'+me.uid)).catch(()=>{})},
 pos:p=>F.set(at(`park/${me.uid}/p`),p).catch(()=>{}),
 say:s=>F.set(at(`park/${me.uid}/s`),s+'|'+Date.now()).catch(()=>{}),
 dogs(add,change,gone){const r=at('park'),u=[F.onChildAdded(r,s=>s.key!=me.uid&&add(s.key,s.val())),F.onChildChanged(r,s=>s.key!=me.uid&&change(s.key,s.val())),F.onChildRemoved(r,s=>gone(s.key))];return()=>u.forEach(f=>f())},
 dog:(uid,cb)=>F.onValue(at('dogs/'+uid),s=>cb(s.val()),()=>{}),
 allDogs:()=>slow(val('dogs')),
 room:who=>who?'dm/'+[me.uid,who].sort().join('_'):'chat',
 listen(who,cb){return F.onValue(F.query(at(live.room(who)+'/m'),F.limitToLast(60)),s=>{const a=[];s.forEach(c=>{a.push(Object.assign({id:c.key},c.val()))});cb(a)},()=>{})},
 async send(who,n,c,text,photo){const base=live.room(who),r=F.push(at(base+'/m')),o={u:me.uid,n,c,t:F.serverTimestamp(),m:text};if(photo){o.p=true;await slow(F.set(at(`${base}/p/${r.key}`),photo),30000)}
  await slow(F.set(r,o));if(who)await live.event(who,n,'dm')},
 photo:(who,id)=>slow(val(`${live.room(who)}/p/${id}`)),
 del:(who,id,ph)=>slow(F.update(at(live.room(who)),Object.assign({['m/'+id]:null},ph?{['p/'+id]:null}:{}))),
 report:(w,n,m)=>slow(F.set(F.push(at('reports')),{u:me.uid,w,n:String(n).slice(0,30),m:String(m).slice(0,200),t:F.serverTimestamp()})),
 log:o=>F.set(F.push(at('logs')),{...o,t:F.serverTimestamp()}),
 event:(to,n,k)=>slow(F.set(F.push(at('ev/'+to)),{u:me.uid,n,k,t:F.serverTimestamp()})),
 events:cb=>F.onChildAdded(at('ev/'+me.uid),s=>{const v=s.val();F.remove(s.ref).catch(()=>{});cb(v)})};
/* ---- races with real people: a room = i (info), pl (players), live (positions), res (results) ---- */
let off_=0,synced_=false;const rp=(r,p)=>at(`rooms/${r}${p?'/'+p:''}`);
let keep=null,keepId=null;const unkeep=()=>{if(keep)keep();keep=keepId=null};
// how many people fit: a class of the Show Ring has 3, 4 or 5 dogs with people
export const room={WAIT:60000,MAX:5,max:g=>/^ring-/.test(g)?3+ +g[5]:5,now:()=>Date.now()+off_,
 clock:()=>F.onValue(at('.info/serverTimeOffset'),s=>{off_=s.val()||0;synced_=true}),synced:()=>synced_,
 async find(g,than){const all=(await slow(F.get(F.query(at('rooms'),F.orderByChild('i/k'),F.equalTo(g+'|wait'))))).val()||{};let best=null;
  for(const[id,r]of Object.entries(all)){const n=Object.keys(r.pl||{}).length;if(room.now()-r.i.t>36e5){F.remove(rp(id)).catch(()=>{});continue}if(n&&n<room.max(g)&&r.i.t+room.WAIT-room.now()>5000&&(!than||id!=than.id&&(r.i.t<than.t||r.i.t==than.t&&id<than.id))&&(!best||r.i.t<best.t||r.i.t==best.t&&id<best.id))best={id,t:r.i.t}}return best&&best.id},
 async create(g){const r=F.push(at('rooms'));await slow(F.set(F.child(r,'i'),{k:g+'|wait',g,h:me.uid,t:F.serverTimestamp(),s:Math.floor(Math.random()*1e9)}));return r.key},
 async join(id,p){unkeep();const q=rp(id,'pl/'+me.uid);await F.onDisconnect(q).remove();await slow(F.set(q,p));
  // the server takes a player out when the network is cut: after the cut the player goes back in
  let first=true;keepId=id;keep=F.onValue(at('.info/connected'),s=>{const on=s.val();if(first){first=false;if(on)return}if(on&&keepId==id)F.onDisconnect(q).remove().then(()=>keepId==id&&F.set(q,p)).catch(()=>{})})},
 info:id=>slow(val('rooms/'+id)),
 listen:(id,cb)=>F.onValue(rp(id),s=>cb(s.val()),()=>cb(null)),
 // the first player whose clock runs out (or who taps Start) starts the race for everybody
 start:id=>F.runTransaction(rp(id,'i'),i=>{if(!i||!/\|wait$/.test(i.k))return i;i.k=i.g+'|go';i.b=Math.round(room.now()+4000);return i}).catch(()=>{}),
 live:(id,s)=>F.set(rp(id,'live/'+me.uid),s).catch(()=>{}),
 res:(id,v)=>slow(F.set(rp(id,'res/'+me.uid),v)),
 leave(id){if(keepId==id)unkeep();F.onDisconnect(rp(id,'pl/'+me.uid)).cancel().catch(()=>{});return F.remove(rp(id,'pl/'+me.uid)).catch(()=>{})},
 invite:(to,n,id,g)=>slow(F.set(F.push(at('ev/'+to)),{u:me.uid,n,k:'race',r:id,g,t:F.serverTimestamp()}))};

/* ---- notifications "somebody is in the park". Off when they are empty (tools/push-server/README.md) ---- */
export const PUSH={url:'https://staffy-push.staffy-family.workers.dev',key:'BOS9Fma73JHWnpNU6HscAEC6EklXKj5rnG5-inIVodlF4nBKe19VWI1nWc_5qS0misLpiQXT_uUjsvhqZhuDqbU'};
const NK='staffy3d-note',nCall=async(p,o={})=>{const r=await slow(fetch(PUSH.url+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:await auth.currentUser.getIdToken(),...o})}));if(!r.ok)throw{code:'net'}};
const nKey=(s,k)=>{try{return btoa(String.fromCharCode(...new Uint8Array(s.getKey(k)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}catch(e){return''}};
const nLang=async l=>{try{await(await caches.open('sf-lang')).put('./__lang',new Response(l))}catch(e){}};
export const note={on:()=>ON&&!!(PUSH.url&&PUSH.key),is:()=>localStorage.getItem(NK)==me.uid&&'Notification'in window&&Notification.permission=='granted',can:()=>'PushManager'in window&&'Notification'in window&&Notification.permission!='denied',
 async start(lang){if(!('PushManager'in window&&'Notification'in window))throw{code:/iP(hone|ad|od)|Mac/.test(navigator.userAgent)?'ios':'deny'};if(await Notification.requestPermission()!='granted')throw{code:'deny'};
  const reg=await slow(navigator.serviceWorker.ready),k=Uint8Array.from(atob(PUSH.key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),s=await slow(reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k}));await nLang(lang);await nCall('/on',{url:s.endpoint,p:nKey(s,'p256dh'),a:nKey(s,'auth'),z:new Date().getTimezoneOffset()});localStorage.setItem(NK,me.uid);localStorage.setItem(NK+'-yes',me.uid);localStorage.setItem(NK+'-d2',Date.now())},
 // who said yes once stays on: after a new login, and once a day the address of the phone is sent again (it can change)
 async resume(lang){if(!note.on()||!note.can()||Notification.permission!='granted')return;if(note.is())localStorage.setItem(NK+'-yes',me.uid);if(localStorage.getItem(NK+'-yes')!=me.uid||note.is()&&Date.now()-(+localStorage.getItem(NK+'-d2')||0)<864e5)return;await note.start(lang)},
 // the phone stops at once, even when the server does not answer. keep = only a log out, the yes is remembered
 async stop(keep){localStorage.removeItem(NK);if(!keep)localStorage.removeItem(NK+'-yes');try{const s=await(await slow(navigator.serviceWorker.ready)).pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}if(note.on())await nCall('/off').catch(()=>{})},
 // I came to the park: the server calls the others who said yes (it keeps the limits)
 here(lang){if(!note.on())return;const n=Date.now();if(n-(+localStorage.getItem(NK+'-t')||0)<6e5)return;localStorage.setItem(NK+'-t',n);if(note.is())nLang(lang);nCall('/here').catch(()=>{})},
 // the game was closed: from now on this phone can be called again. Plain text, so the browser asks nothing first
 bye(){if(!note.on()||!note.is())return;localStorage.removeItem(NK+'-t');auth.currentUser?.getIdToken().then(token=>fetch(PUSH.url+'/bye',{method:'POST',keepalive:true,headers:{'content-type':'text/plain'},body:JSON.stringify({token})})).catch(()=>{})}};
