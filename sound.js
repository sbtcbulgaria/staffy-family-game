// Animals, water, food and steps are real recordings (sounds.m4a, 80 KB, fetched after the first touch); tunes and buttons are made here.
// Recordings: opengameart.org, all CC0 (free for any use): dog-growl, dog-grunt, meow, 6-short-water-splashes, 7-eating-crunches, fantozzis-footsteps-grasssand-stone; freesound.org, CC0: /s/795812 (bark of Gloria, a pit bull), /s/118965 (sniffing)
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
 NB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;fetchRec()}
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
 splash:[3,()=>rec(any('splash1','splash2'),now(),.75,vary(.9,.1),2600)||noise(now()+.02,.34,.1,'lowpass',800,.5,240,.05)],
 eat:[3,()=>['eat1','eat2','eat3','eat4','eat2'].forEach((k,i)=>rec(k,now()+i*.34,.55,vary(1.05,.12),4200)||noise(now()+i*.32,.09,.22,'bandpass',1300+Math.random()*700,1.6))],
 drink:[3,()=>[0,.24,.48,.72,.96,1.2].forEach((t,i)=>rec(i%2?'drop1':'drop2',now()+t,.4,vary(1.25,.15),3000)||tone(330,now()+t,.09,.12,'sine',720))],
 sleep:[2,()=>[0,1.7,3.4].forEach(t=>rec('huff',now()+t,.35,.62,900)||noise(now()+t,.6,.09,'bandpass',260,2,420))],
 sniff:[2,()=>rec('sniff',now(),1.1,vary(1,.12))||[0,.14,.28].forEach(t=>noise(now()+t,.08,.12,'bandpass',2400,1.5,3400))],
 dig:[2,()=>[0,.17,.34,.51,.68].forEach((t,i)=>rec('step'+(i%4+1),now()+t,.55,vary(.85,.15),2600)||noise(now()+t,.12,.2,'bandpass',800,.8,400))],
 pull:[3,()=>rec('huff',now(),.55,vary(1.05,.15))||voice(now(),120,100,.16,.3,30),8],
 msg:[3,()=>seq([880,1175],.08,.15,.1)],
 horn:[4,()=>{tone(392,now(),.4,.12,'square');tone(494,now(),.4,.12,'square')}]};
export function play(k,o){const s=S[k];if(!s)return;const t=performance.now();if(k!='step'){if(t-curT<90&&s[0]<cur)return;if(t-(last[k]||-1e9)<(k=='splash'?2500:70))return;last[k]=t;cur=s[0];curT=t;log.push(k);if(log.length>200)log.shift()}
 if(vib&&s[2]&&navigator.vibrate)try{navigator.vibrate(s[2])}catch(e){}
 if(!on||!A||A.state!='running')return;try{s[1](o)}catch(e){}}
export const log=[],canVibrate=()=>!!navigator.vibrate&&/Mobi|Android/i.test(navigator.userAgent),state=()=>A?A.state:'none';
export function set(s,v){on=!!s;vib=!!v;if(OUT)OUT.gain.value=on?.55:0;if(on)wake()}
// the game says what happened in English: the sound is chosen from that text
const RULES=[[/^Level \d/,'level'],[/^✓|All five tasks/,'task'],[/Golden bone|All 15 stars/,'gold'],[/^\+1 bone|^\+\d+ .*bones/,'bone'],[/Splash! He hosed|washed you back/,'bad'],[/Splash/,'splash'],[/^GRRR/,'growl'],[/fox runs away/,'bark'],[/Meow|Meeow/,'meow'],[/^Beep/,'horn'],
 [/[Bb]ack to the start|^Missed|^Miss!|^Wrong|^Slipped|Knocked|Too much bait|dropped it|Distracted|^Pinch|Jumped on the tunnel|took a hen|bus left|−3 seconds|Meh-eh|hosed|cried|No internet|^🔒|backs down this time/,'bad'],
 [/^Fetch/,'bark'],[/^Zzz/,'sleep'],[/^Pull!/,'pull'],[/^Get ready/,'count'],[/Good dog|Nice jump|Through the tunnel|^Good|Perfect|Clear|^Got |^Found|Delivered|^Safe|^Caught|^Dug|^Lick|friend now|Good to see|Zoomies|Rested|marked|Bought|^Learned|You found|Speed|backs down|in the pen|Walk done|Smooth|Nice and close|Sent|Sheep/,'good']];
export function forText(t){for(const[r,k]of RULES)if(r.test(t)){play(k);return}}
