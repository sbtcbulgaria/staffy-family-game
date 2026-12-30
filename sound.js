// Animals, water, food and steps are real recordings (sounds.m4a, 80 KB, fetched after the first touch); tunes and buttons are made here.
// Recordings: opengameart.org, all CC0 (free for any use): dog-growl, dog-grunt, meow, 6-short-water-splashes, 7-eating-crunches, fantozzis-footsteps-grasssand-stone; freesound.org, CC0: /s/795812 (bark of Gloria, a pit bull), /s/118965 (sniffing)
// sounds2.m4a (wind, waves, engines, cannons, monsters), opengameart.org, all CC0: beach-ocean-waves, storm-arwen-2022, rain-long-thunder, ambient-bird-sounds, crickets-ambient-noise-loopable, 100-cc0-sfx, 100-cc0-sfx-2, 80-cc0-creature-sfx, racing-car-engine-sound-loops, steamboat-engine-sound, cc0-deep-monster-roar, chunky-explosion, battle-at-sea, swishes-sound-pack, sheep-baa, solo-seagull-sound-effects
let A=null,OUT=null,NB=null,on=true,vib=true,last={},cur=0,curT=0;
const now=()=>A.currentTime;
// name: [start, length] in sounds.m4a. Some browsers add a short silence in front: SH is that shift, measured on the first bark
const REC={"bark1":[0.06,0.27],"bark2":[0.38,0.29],"bark3":[0.72,0.3],"bark4":[1.07,0.3],"growl":[1.42,1.25],"huff":[2.72,0.56],"meow":[3.33,0.5],"splash1":[3.88,0.75],"splash2":[4.68,0.75],"drop1":[5.48,0.2],"drop2":[5.73,0.2],"eat1":[5.98,0.4],"eat2":[6.43,0.36],"eat3":[6.84,0.33],"eat4":[7.22,0.3],"sniff":[7.57,1],"step1":[8.62,0.2],"step2":[8.87,0.2],"step3":[9.12,0.2],"step4":[9.37,0.2]};
let RB=null,SH=0;
async function fetchRec(){try{const b=await(await fetch(globalThis.SOUNDS_URL||'./sounds.m4a')).arrayBuffer();const x=await new Promise((y,n)=>{const p=A.decodeAudioData(b,y,n);if(p&&p.catch)p.catch(n)});const d=x.getChannelData(0),n=x.sampleRate*.3|0;let i=0;while(i<n&&Math.abs(d[i])<.05)i++;SH=i<n?Math.max(0,i/x.sampleRate-0.082):0;RB=x}catch(e){}}
// one recording: when, loudness, speed (higher = smaller dog), muffled below this frequency
function rec(k,t,v=1,rate=1,lp=0){if(!RB)return false;const[s,d]=REC[k],q=A.createBufferSource(),g=A.createGain();q.buffer=RB;q.playbackRate.value=rate;g.gain.value=v;q.connect(g);if(lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;g.connect(f);f.connect(OUT)}else g.connect(OUT);q.start(t,s+SH,d);return true}
const any=(...L)=>L[Math.random()*L.length|0],vary=(r,w=.06)=>r*(1-w/2+Math.random()*w),size=p=>1+((p||1)-1)*.55;
function make(){if(A)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();OUT=A.createGain();OUT.gain.value=.55;const c=A.createDynamicsCompressor();OUT.connect(c);c.connect(A.destination);
 NB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;fetchRec();if(AMBL.length){fetch2();ambGo()}}
// browsers allow sound only after a touch; iPhone can stop it again after a call or when the app was away
function wake(){if(!on)return;make();if(A&&A.state!='running'&&!document.hidden)A.resume().catch(()=>{})}
for(const e of['pointerdown','touchend','click','keydown'])addEventListener(e,wake,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend().catch(()=>{}):wake()});
function env(v,t,a,d){const g=A.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(OUT);return g}
function tone(f,t,d,v=.2,type='sine',f2){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(v,t,.008,d));o.start(t);o.stop(t+d+.05)}
function noise(t,d,v,type,f,q=1,f2,at=.006){const s=A.createBufferSource(),b=A.createBiquadFilter();s.buffer=NB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(b);b.connect(env(v,t,at,d));s.start(t,Math.random()*.8);s.stop(t+d+.05)}
function voice(t,f0,f1,d,v,rough){const o=A.createOscillator(),g=env(v,t,.012,d);o.type='sawtooth';o.frequency.setValueAtTime(f0*.75,t);o.frequency.linearRampToValueAtTime(f0,t+.03);o.frequency.exponentialRampToValueAtTime(f1,t+d);
 if(rough){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=rough;lg.gain.value=f0*.25;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
 for(const[f,q,k]of[[620,3,1],[1150,4,.7],[2300,5,.25]]){const b=A.createBiquadFilter(),m=A.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;m.gain.value=k*2;o.connect(b);b.connect(m);m.connect(g)}o.start(t);o.stop(t+d+.05)}
const bark=(t,p=1)=>{voice(t,330*p,150*p,.15,.5,55);noise(t,.09,.16,'bandpass',900*p,1.2)};
const seq=(L,st,d,v,type)=>L.forEach((f,i)=>f&&tone(f,now()+i*st,d,v,type));
// name: [importance, play, vibration]
const S={
 step:[0,o=>rec(any('step1','step2','step3','step4'),now(),.35*(o||1),vary(1.15,.2),1500)||noise(now(),.045,.05*(o||1),'lowpass',420,.7)],
 beat:[1,()=>{tone(74,now(),.13,.5,'sine',46);tone(60,now()+.16,.12,.34,'sine',40)}],
 note:[2,o=>{const f=[523,587,659,784,880,1047,1175,1319][(o||0)%8];tone(f,now(),.22,.14,'triangle');tone(f*2,now(),.3,.05)}],
 click:[1,()=>tone(620,now(),.05,.07,'triangle',480)],
 open:[1,()=>{tone(420,now(),.08,.07,'triangle',640)}],
 jump:[2,()=>rec('step2',now(),.55,.9,1200)||tone(260,now(),.16,.12,'triangle',620)],
 land:[1,()=>rec(any('step3','step4'),now(),.9,.75,900)||noise(now(),.08,.12,'lowpass',260)],
 bark:[3,o=>{const p=size(o),t=now();if(!RB){bark(t,o||1);return}rec(any('bark1','bark2'),t,1.15,vary(p));const r=Math.random();if(r<.65)rec(any('bark3','bark4'),t+.36,1,vary(p));if(r<.2)rec('bark2',t+.76,1,vary(p))}],
 growl:[3,o=>rec('growl',now(),1.35,vary(size(o)*.92))||voice(now(),95,80,.55,.5,28)],
 meow:[3,()=>rec('meow',now(),1.2,vary(1))||voice(now(),700,420,.3,.2)],
 pop:[2,()=>tone(520,now(),.07,.12,'sine',900)],
 bone:[4,()=>{tone(1319,now(),.12,.14);tone(1976,now()+.07,.3,.14)},12],
 gold:[5,()=>seq([1047,1319,1568,2093],.07,.32,.13),[15,40,15]],
 good:[3,()=>seq([784,1175],.09,.22,.12,'triangle'),10],
 task:[5,()=>seq([659,784,1047,1319],.09,.3,.13,'triangle'),[15,40,25]],
 bad:[4,()=>{tone(260,now(),.16,.16,'square',180);tone(185,now()+.15,.26,.14,'square',120)},40],
 win:[6,()=>{seq([523,659,784,1047,784,1047],.12,.34,.14,'triangle');seq([262,0,392,523],.12,.4,.1)},[25,50,25,50,60]],
 lose:[6,()=>seq([440,392,330,262],.17,.34,.12,'triangle'),60],
 level:[8,()=>{[[523,0],[523,.12],[523,.24],[698,.36],[880,.54],[784,.72],[1047,.86]].forEach(([f,t])=>{tone(f,now()+t,t>.8?.8:.24,.15,'triangle');tone(f/2,now()+t,.24,.07,'square')});[1568,2093,2637].forEach((f,i)=>tone(f,now()+1+i*.08,.5,.06))},[30,50,30,50,120]],
 count:[4,()=>tone(660,now(),.1,.13,'square')],
 go:[5,()=>tone(1320,now(),.35,.14,'square'),25],
 shake:[2,()=>two('shake',.7,vary(1,.08))||noise(now(),.5,.08,'bandpass',900,.8,500,.03)],
 swim:[1,()=>two('swim',.45,vary(1,.08))],
 baa:[4,()=>two('baa',.8,vary(1,.1))||S.bad[1]()],
 hen:[4,()=>two('hen',.8,vary(1,.1))||S.bad[1]()],
 wings:[1,()=>two('wings',.6,vary(1,.1))],
 splash:[3,()=>two('splash',.8,vary(1,.1))||rec(any('splash1','splash2'),now(),.75,vary(.9,.1),2600)||noise(now()+.02,.34,.1,'lowpass',800,.5,240,.05)],
 eat:[3,()=>['eat1','eat2','eat3','eat4','eat2'].forEach((k,i)=>rec(k,now()+i*.34,.55,vary(1.05,.12),4200)||noise(now()+i*.32,.09,.22,'bandpass',1300+Math.random()*700,1.6))],
 drink:[3,()=>[0,.24,.48,.72,.96,1.2].forEach((t,i)=>rec(i%2?'drop1':'drop2',now()+t,.4,vary(1.25,.15),3000)||tone(330,now()+t,.09,.12,'sine',720))],
 sleep:[2,()=>[0,1.7,3.4].forEach(t=>rec('huff',now()+t,.35,.62,900)||noise(now()+t,.6,.09,'bandpass',260,2,420))],
 sniff:[2,()=>rec('sniff',now(),1.1,vary(1,.12))||[0,.14,.28].forEach(t=>noise(now()+t,.08,.12,'bandpass',2400,1.5,3400))],
 dig:[2,()=>[0,.17,.34,.51,.68].forEach((t,i)=>rec('step'+(i%4+1),now()+t,.55,vary(.85,.15),2600)||noise(now()+t,.12,.2,'bandpass',800,.8,400))],
 pull:[3,()=>rec('huff',now(),.55,vary(1.05,.15))||voice(now(),120,100,.16,.3,30),8],
 msg:[3,()=>seq([880,1175],.08,.15,.1)],
 whistle:[4,()=>{for(const f of[740,880,1108])tone(f,now(),.75,.055,'triangle',f*.985);noise(now(),.75,.03,'bandpass',2400,1)}],
 air:[2,()=>noise(now(),.32,.16,'bandpass',500,.8,1500,.07)],
 // the dog hits something: a soft thump, no crying
 thud:[5,o=>{const v=o||1;if(two('bump',.85*v,vary(.92,.1)))return;rec('step3',now(),1.1*v,vary(.5,.1),420);tone(105,now(),.13,.34*v,'sine',52)},25],
 fall:[3,()=>tone(620,now(),.5,.1,'triangle',160)],
 tick:[1,()=>tone(1500,now(),.03,.05,'square')],
 drip:[1,()=>tone(900,now(),.09,.05,'sine',1500)],
 zap:[3,()=>{tone(1400,now(),.16,.07,'sawtooth',220)}],
 horn:[4,()=>{tone(392,now(),.4,.12,'square');tone(494,now(),.4,.12,'square')}]};
export function play(k,o){const s=S[k];if(!s)return;const t=performance.now();if(k!='step'){if(t-curT<90&&s[0]<cur)return;if(t-(last[k]||-1e9)<(k=='splash'?2500:70))return;last[k]=t;cur=s[0];curT=t;log.push(k);if(log.length>200)log.shift()}
 if(vib&&s[2]&&navigator.vibrate)try{navigator.vibrate(s[2])}catch(e){}
 if(!on||!A||A.state!='running')return;try{s[1](o)}catch(e){}}
export const log=[],canVibrate=()=>!!navigator.vibrate&&/Mobi|Android/i.test(navigator.userAgent),state=()=>A?A.state:'none';
export function set(s,v){on=!!s;vib=!!v;if(OUT)OUT.gain.value=on?.55:0;if(on)wake();ambGoLater()}
// the game says what happened in English: the sound is chosen from that text
const RULES=[[/^Meh-eh/,'baa'],[/took a hen/,'hen'],[/^Waaah/,'bad'],[/^Level \d/,'level'],[/^✓|All five tasks/,'task'],[/Golden bone|All 15 stars/,'gold'],[/^\+1 bone|^\+\d+ .*bones/,'bone'],[/Splash! He hosed|washed you back/,'bad'],[/Splash/,'splash'],[/^GRRR/,'growl'],[/fox runs away/,'bark'],[/Meow|Meeow/,'meow'],[/^Beep/,'horn'],
 [/[Bb]ack to the start|^Missed|^Miss!|^Wrong|^Slipped|Too much bait|dropped it|Distracted|^Pinch|Jumped on the tunnel|took a hen|bus left|−3 seconds|Meh-eh|hosed|cried|No internet|^🔒|backs down this time/,'bad'],
 [/^Knocked/,'thud'],[/^Go!/,'go'],[/^\d$/,'count'],[/^\d+\/\d+/,'bone'],[/^Fetch/,'bark'],[/^Zzz/,'sleep'],[/^Pull!/,'pull'],[/^Get ready/,'count'],[/Good dog|Nice jump|Through the tunnel|^Good|Perfect|Clear|^Got |^Found|Delivered|^Safe|^Caught|^Dug|^Lick|friend now|Good to see|Zoomies|Rested|marked|Bought|^Learned|You found|Speed|backs down|in the pen|Walk done|Smooth|Nice and close|Sent|Sheep/,'good']];
export function forText(t){for(const[r,k]of RULES)if(r.test(t)){play(k);return}}

const ambGoLater=()=>{if(!A)return;on?ambGo():ambStop()};
/* ---- the second file: places and big games. It comes only when a place asks for it ---- */
const R2={"waves":[0.06,3.2,1],"wind":[3.46,6,1],"rain":[9.66,5,1],"birds":[14.86,9,1],"crick":[24.06,4,1],"river":[28.26,4,1],"road":[32.46,5,1],"eng":[37.66,0.6025,1],"steam":[38.4625,4,1],"mach":[42.6625,3,1],"thund":[45.8025,3],"roar":[48.8825,2.6],"roar2":[51.5625,0.2627],"roar3":[51.9053,0.9507],"howl":[52.936,0.4929],"boom":[53.5089,1.8],"cannon":[55.3889,1.3883],"hit1":[56.8573,0.1752],"hit2":[57.1125,0.1224],"wood":[57.3149,0.1999],"metal":[57.5948,0.4737],"glass":[58.1485,0.2688],"stone":[58.4973,0.3495],"spring":[58.9268,0.4987],"plop":[59.5055,0.0516],"bell":[59.6371,0.9515],"gong":[60.6686,1.1051],"door":[61.8537,0.293],"box":[62.2267,0.275],"sw1":[62.5817,0.0897],"sw2":[62.7514,0.0806],"sw3":[62.912,0.1073],"splash":[63.0993,0.5259],"ghost":[63.7052,0.2493],"cute":[64.0345,0.5],"baa":[64.6145,0.7866],"gull":[65.4811,2],"wet":[67.5611,0.2251],"wstep":[67.8662,0.185],"mstep":[68.1311,0.3997],"crow":[68.6109,0.4228],"crow2":[69.1136,0.6009],"hen":[69.7945,0.999],"hen2":[70.8736,1.5717],"fox":[72.5252,1.3],"fox2":[73.9052,0.5903],"owl":[74.5755,2.9985],"owl2":[77.654,2.8188],"dolphin":[80.5528,1.8],"dolphin2":[82.4328,1.8],"camel":[84.3128,0.5875],"wings":[84.9803,0.5008],"wings2":[85.5612,1.0539],"scarab":[86.6951,1.3994],"rockfall":[88.1745,2.5822],"rockfall2":[90.8367,2.8],"crash":[93.7167,0.6007],"crash2":[94.3974,2.0775],"fire":[96.5549,0.6391],"fire2":[97.274,1.7999],"net":[99.1539,0.4133],"chute":[99.6472,0.5441],"chute2":[100.2713,2],"rush":[102.3513,1.2651],"sand":[103.6964,2.2],"beat":[105.9764,0.6598],"hey":[106.7162,0.6463],"hey2":[107.4425,0.3384],"bump":[107.8609,0.1567],"bump2":[108.0976,0.3576],"bump3":[108.5352,0.6],"bump4":[109.2152,0.2005],"spl1":[109.4957,1.4133],"spl2":[110.989,1.4985],"spl3":[112.5675,1.5],"shake":[114.1475,1.0965],"shake2":[115.324,1.3],"shake3":[116.704,1.3],"swim":[118.144,3,1],"under":[121.344,4,1]};
// recordings from freesound.org, all CC0; where there are more of one kind they take turns: [names, loudness of each]
const VAR={crow:['crow','crow2'],hen:['hen','hen2'],fox:['fox','fox2'],owl:['owl','owl2'],dolphin:['dolphin','dolphin2'],wings:['wings','wings2',1.5],rockfall:['rockfall','rockfall2',1.2],crash:['crash','crash2'],fire:['fire','fire2'],chute:['chute','chute2'],hey:['hey','hey2'],bump:['bump','bump2','bump3','bump4'],splash:['splash','spl1','spl2','spl3',1.25],shake:['shake','shake2','shake3',1.5]},GAIN={scarab:1.8,sand:1.5};let vi=0;let B2=null,S2=0,ask2=0;
async function fetch2(){if(ask2||!A)return;ask2=1;try{const b=await(await fetch((globalThis.SOUNDS_URL||'./sounds.m4a').replace('sounds.m4a','sounds2.m4a'))).arrayBuffer();const x=await new Promise((y,n)=>{const p=A.decodeAudioData(b,y,n);if(p&&p.catch)p.catch(n)});
 // the shift of this browser, measured on the thunder's neighbour: the first loud sample after the silence before the cannon
 const d=x.getChannelData(0),r=x.sampleRate,a=(R2.cannon[0]-.07)*r|0;let i=a;while(i<a+r*.4&&Math.abs(d[i])<.03)i++;S2=Math.max(0,Math.min(.1,i/r-R2.cannon[0]));B2=x;ambGo()}catch(e){ask2=0}}
// one recording of the second file: loudness, speed, left/right (-1..1), muffled below, later by
// a recording for the park: the second file is asked for at the first need
const two=(k,v,r)=>{if(!B2){fetch2();return false}return fx(k,v,r)};
export function fx(k,v=1,rate=1,pan=0,lp=0,late=0){if(!on||!A||A.state!='running'||!B2||!R2[k])return false;const t=performance.now();if(t-(last['2'+k]||-1e9)<60)return true;last['2'+k]=t;log.push(k);if(log.length>200)log.shift();
 let kk=k;v*=GAIN[k]||1;const V=VAR[k];if(V){const n=V.filter(x=>typeof x=='string');if(n.length<V.length)v*=V[V.length-1];kk=n[vi=(vi+1+Math.floor(Math.random()*(n.length-1)))%n.length]}
 const[s,d,lo]=R2[kk],q=A.createBufferSource(),g=A.createGain();q.buffer=B2;q.playbackRate.value=rate;g.gain.value=v;if(lo){g.gain.setValueAtTime(0,now()+late);g.gain.linearRampToValueAtTime(v,now()+late+.15);g.gain.setTargetAtTime(0,now()+late+d/rate-.7,.18)}let e=q;if(lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;e.connect(f);e=f}e.connect(g);if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(OUT)}else g.connect(OUT);q.start(now()+late,s+S2,d);return true}
// the air of a place: [[name, loudness, speed, muffled below], …]; a new list fades the old one out
let AMB=[],AMBL=[],AMBK='';
function ambStop(){for(const a of AMB)try{a.g.gain.cancelScheduledValues(now());a.g.gain.setTargetAtTime(0,now(),.25);a.q.stop(now()+1.4)}catch(e){}AMB=[]}
function ambGo(){if(!A||!on)return;ambStop();for(const[k,v,r=1,lp]of AMBL){const q=A.createBufferSource(),g=A.createGain();if(k=='crowd'){q.buffer=NB;q.loop=true;const f=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();f.type='bandpass';f.frequency.value=620;f.Q.value=.7;l.frequency.value=.23;lg.gain.value=v*.35;l.connect(lg);lg.connect(g.gain);l.start();q.connect(f);f.connect(g)}else{if(!B2||!R2[k]){q.disconnect();continue}const[s,d]=R2[k];q.buffer=B2;q.loop=true;q.loopStart=s+S2;q.loopEnd=s+S2+d;let e=q;if(lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;q.connect(f);e=f}e.connect(g)}
 q.playbackRate.value=r;g.gain.value=0;g.gain.setTargetAtTime(v,now(),.6);g.connect(OUT);k=='crowd'||!R2[k]?q.start():q.start(0,R2[k][0]+S2);AMB.push({q,g,k,v,r})}}
export function amb(L){const k=JSON.stringify(L||[]);if(k==AMBK)return;AMBK=k;AMBL=L||[];if(AMBL.length)fetch2();ambGo()}
// an engine or the wind follows the speed: loudness and speed of one sound of the air (1 = as given)
export function ambSet(k,vol=1,rate=1){const a=AMB.find(a=>a.k==k);if(a){a.g.gain.setTargetAtTime(a.v*vol,now(),.12);a.q.playbackRate.setTargetAtTime(a.r*rate,now(),.12)}}
// loud people: the win on a stadium
export function cheer(v=.5,d=1.6){if(!on||!A||A.state!='running')return;noise(now(),d,v*.5,'bandpass',760,.6,980,.18);noise(now()+.15,d*.8,v*.3,'bandpass',1500,.8,1250,.25)}
export const yelp=(p=1)=>{if(!on||!A||A.state!='running')return;log.push('yelp');rec('bark2',now(),.5,vary(1.75*size(p)),2600)||voice(now(),900,520,.16,.2)};
export const barkAt=(v=1,pan=0,r=1)=>{if(!on||!A||A.state!='running'||!RB)return;log.push('bark');const[s,d]=REC[any('bark1','bark2','bark3','bark4')],q=A.createBufferSource(),g=A.createGain();q.buffer=RB;q.playbackRate.value=r;g.gain.value=v;q.connect(g);if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(OUT)}else g.connect(OUT);q.start(0,s+SH,d)};
export const ambient=()=>AMB.map(a=>a.k),ready2=()=>!!B2;
