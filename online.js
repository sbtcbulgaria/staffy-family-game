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
export const reset=mail=>slow(F.sendPasswordResetEmail(auth,mail));
export const logOut=()=>F.signOut(auth);
export const errText=e=>({invite:'This invite code does not work, or somebody has already used it. Ask your friend for a new one.',nocode:'This account has no invite yet. Type your invite code above and try again.',net:'No answer from the server. Check your internet and try again.',
 'auth/email-already-in-use':'There is already an account with this email. Tap “I already have a dog”.','auth/invalid-email':'This email does not look right.','auth/missing-email':'Type your email first.','auth/weak-password':'The password must have at least 6 characters.','auth/missing-password':'Type a password.',
 'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/too-many-requests':'Too many tries. Wait a few minutes.','auth/network-request-failed':'No internet. Try again when you are online.'}[e&&e.code]||'Something went wrong. Please try again.');
// the whole game state as one text, without the chat (photos would make it too big)
const pack=st=>{const o=Object.assign({},st);delete o.chat;return JSON.stringify(o)};
let lastSent='';
export async function push(st){if(!ON||!me.member||!st.me)return;const s=pack(st),k=s.replace(/"t":\d+/,'');if(k==lastSent)return;
 await slow(F.update(at('users/'+me.uid),{save:s,t:st.t}));lastSent=k}
export async function pull(){const v=await slow(val(`users/${me.uid}/save`));try{return v?JSON.parse(v):null}catch(e){return null}}
// 3 invites for every player: each one lives in a numbered slot, so nobody can make more
export async function invites(){const have=await slow(val('slots/'+me.uid))||{},out=[];
 for(const i of['0','1','2']){let c=have[i];if(!c){c=newCode();await slow(F.set(at(`slots/${me.uid}/${i}`),c))}
  let v=await slow(val('invites/'+c));if(!v){v={by:me.uid,t:Date.now(),slot:i};await slow(F.set(at('invites/'+c),v))}out.push({c,used:!!v.used})}return out}
export async function extraInvite(){const c=newCode();await slow(F.set(at('invites/'+c),{by:me.uid,t:Date.now()}));return c}
export async function wipe(){if(ON&&me.member){await slow(F.update(at('users/'+me.uid),{save:'',t:Date.now()}));lastSent=''}}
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
let off_=0;const rp=(r,p)=>at(`rooms/${r}${p?'/'+p:''}`);
export const room={WAIT:60000,MAX:5,now:()=>Date.now()+off_,
 clock:()=>F.onValue(at('.info/serverTimeOffset'),s=>{off_=s.val()||0}),
 async find(g){const all=(await slow(F.get(F.query(at('rooms'),F.orderByChild('i/k'),F.equalTo(g+'|wait'))))).val()||{};let best=null;
  for(const[id,r]of Object.entries(all)){const n=Object.keys(r.pl||{}).length;if(room.now()-r.i.t>36e5){F.remove(rp(id)).catch(()=>{});continue}if(n&&n<room.MAX&&r.i.t+room.WAIT-room.now()>5000&&(!best||r.i.t<best.t))best={id,t:r.i.t}}return best&&best.id},
 async create(g){const r=F.push(at('rooms'));await slow(F.set(F.child(r,'i'),{k:g+'|wait',g,h:me.uid,t:F.serverTimestamp(),s:Math.floor(Math.random()*1e9)}));return r.key},
 async join(id,p){await F.onDisconnect(rp(id,'pl/'+me.uid)).remove();await slow(F.set(rp(id,'pl/'+me.uid),p))},
 info:id=>slow(val('rooms/'+id)),
 listen:(id,cb)=>F.onValue(rp(id),s=>cb(s.val()),()=>cb(null)),
 // the first player whose clock runs out (or who taps Start) starts the race for everybody
 start:id=>F.runTransaction(rp(id,'i'),i=>{if(!i||!/\|wait$/.test(i.k))return i;i.k=i.g+'|go';i.b=Math.round(room.now()+4000);return i}).catch(()=>{}),
 live:(id,s)=>F.set(rp(id,'live/'+me.uid),s).catch(()=>{}),
 res:(id,v)=>slow(F.set(rp(id,'res/'+me.uid),v)),
 leave(id){F.onDisconnect(rp(id,'pl/'+me.uid)).cancel().catch(()=>{});return F.remove(rp(id,'pl/'+me.uid)).catch(()=>{})},
 invite:(to,n,id,g)=>slow(F.set(F.push(at('ev/'+to)),{u:me.uid,n,k:'race',r:id,g,t:F.serverTimestamp()}))};
