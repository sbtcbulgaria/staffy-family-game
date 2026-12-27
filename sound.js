// All sounds are made on the phone with Web Audio: no files to download.
let A=null,OUT=null,NB=null,on=true,vib=true,last={},cur=0,curT=0;
const now=()=>A.currentTime;
function make(){if(A)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();OUT=A.createGain();OUT.gain.value=.55;const c=A.createDynamicsCompressor();OUT.connect(c);c.connect(A.destination);
 NB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
// browsers allow sound only after a touch; iPhone can stop it again after a call or when the app was away
function wake(){if(!on)return;make();if(A&&A.state!='running'&&!document.hidden)A.resume().catch(()=>{})}
for(const e of['pointerdown','touchend','click','keydown'])addEventListener(e,wake,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend().catch(()=>{}):wake()});
function env(v,t,a,d){const g=A.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(OUT);return g}
function tone(f,t,d,v=.2,type='sine',f2){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(v,t,.008,d));o.start(t);o.stop(t+d+.05)}
function noise(t,d,v,type,f,q=1,f2){const s=A.createBufferSource(),b=A.createBiquadFilter();s.buffer=NB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(b);b.connect(env(v,t,.006,d));s.start(t,Math.random()*.8);s.stop(t+d+.05)}
function voice(t,f0,f1,d,v,rough){const o=A.createOscillator(),g=env(v,t,.012,d);o.type='sawtooth';o.frequency.setValueAtTime(f0*.75,t);o.frequency.linearRampToValueAtTime(f0,t+.03);o.frequency.exponentialRampToValueAtTime(f1,t+d);
 if(rough){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=rough;lg.gain.value=f0*.25;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
 for(const[f,q,k]of[[620,3,1],[1150,4,.7],[2300,5,.25]]){const b=A.createBiquadFilter(),m=A.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;m.gain.value=k*2;o.connect(b);b.connect(m);m.connect(g)}o.start(t);o.stop(t+d+.05)}
const bark=(t,p=1)=>{voice(t,330*p,150*p,.15,.5,55);noise(t,.09,.16,'bandpass',900*p,1.2)};
const seq=(L,st,d,v,type)=>L.forEach((f,i)=>f&&tone(f,now()+i*st,d,v,type));
// name: [importance, play, vibration]
const S={
 step:[0,o=>noise(now(),.045,.05*(o||1),'lowpass',420,.7)],
 click:[1,()=>tone(620,now(),.05,.07,'triangle',480)],
 open:[1,()=>{tone(420,now(),.08,.07,'triangle',640)}],
 jump:[2,()=>tone(260,now(),.16,.12,'triangle',620)],
 land:[1,()=>noise(now(),.08,.12,'lowpass',260)],
 bark:[3,o=>{const p=o||1;bark(now(),p);if(Math.random()<.5)bark(now()+.24,p*1.04)}],
 growl:[3,()=>voice(now(),95,80,.55,.5,28)],
 yelp:[3,()=>voice(now(),700,420,.14,.25)],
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
 splash:[3,()=>{noise(now(),.5,.26,'bandpass',1500,.7,380);noise(now()+.08,.4,.12,'highpass',2600)}],
 eat:[3,()=>[0,.32,.64,.96,1.28].forEach(t=>noise(now()+t,.09,.22,'bandpass',1300+Math.random()*700,1.6))],
 drink:[3,()=>[0,.22,.44,.66,.88,1.1].forEach(t=>tone(330,now()+t,.09,.12,'sine',720))],
 sleep:[2,()=>[0,1.3,2.6].forEach(t=>{noise(now()+t,.6,.09,'bandpass',260,2,420);noise(now()+t+.7,.45,.05,'bandpass',500,2,300)})],
 sniff:[2,()=>[0,.14,.28].forEach(t=>noise(now()+t,.08,.12,'bandpass',2400,1.5,3400))],
 dig:[2,()=>[0,.18,.36,.54].forEach(t=>noise(now()+t,.12,.2,'bandpass',800,.8,400))],
 pull:[3,()=>{voice(now(),120,100,.16,.3,30)},8],
 msg:[3,()=>seq([880,1175],.08,.15,.1)],
 horn:[4,()=>{tone(392,now(),.4,.12,'square');tone(494,now(),.4,.12,'square')}]};
export function play(k,o){const s=S[k];if(!s)return;const t=performance.now();if(k!='step'){if(t-curT<90&&s[0]<cur)return;if(t-(last[k]||-1e9)<70)return;last[k]=t;cur=s[0];curT=t;log.push(k);if(log.length>200)log.shift()}
 if(vib&&s[2]&&navigator.vibrate)try{navigator.vibrate(s[2])}catch(e){}
 if(!on||!A||A.state!='running')return;try{s[1](o)}catch(e){}}
export const log=[],canVibrate=()=>!!navigator.vibrate&&/Mobi|Android/i.test(navigator.userAgent),state=()=>A?A.state:'none';
export function set(s,v){on=!!s;vib=!!v;if(OUT)OUT.gain.value=on?.55:0;if(on)wake()}
// the game says what happened in English: the sound is chosen from that text
const RULES=[[/^Level \d/,'level'],[/^✓|All five tasks/,'task'],[/Golden bone|All 15 stars/,'gold'],[/^\+1 bone|^\+\d+ .*bones/,'bone'],[/Splash! He hosed|washed you back/,'bad'],[/Splash/,'splash'],[/^GRRR/,'growl'],[/fox runs away/,'bark'],[/Meow|Meeow/,'yelp'],[/^Beep/,'horn'],
 [/[Bb]ack to the start|^Missed|^Miss!|^Wrong|^Slipped|Knocked|Too much bait|dropped it|Distracted|^Pinch|Jumped on the tunnel|took a hen|bus left|−3 seconds|Meh-eh|hosed|cried|No internet|^🔒|backs down this time/,'bad'],
 [/^Fetch/,'bark'],[/^Zzz/,'sleep'],[/^Pull!/,'pull'],[/^Get ready/,'count'],[/Good dog|Nice jump|Through the tunnel|^Good|Perfect|Clear|^Got |^Found|Delivered|^Safe|^Caught|^Dug|^Lick|friend now|Good to see|Zoomies|Rested|marked|Bought|^Learned|You found|Speed|backs down|in the pen|Walk done|Smooth|Nice and close|Sent|Sheep/,'good']];
export function forText(t){for(const[r,k]of RULES)if(r.test(t)){play(k);return}}
