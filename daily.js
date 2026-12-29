/* the 50 small daily missions: 5 every day, they rotate and nothing comes back before all of them have been played.
   [place, level from 0, surprise, how long (1 = the whole level), picture, title] */
export const TW={turbo:['⚡','Turbo','Everything is 30% faster','#ff8a2a,#ff4d3d'],mirror:['🪞','Mirror','Left and right have changed places','#7a6cff,#4a3fd0'],heart:['💛','One heart','No mistakes: you have only one heart','#ff5d7a,#d02050'],gold:['🏆','Golden','Three times more bones','#ffc93a,#e08a00'],film:['🎬','Old film','Black and white, like long ago','#8a94a0,#3d444d'],disco:['🪩','Disco','The lights are dancing','#ff4fd0,#5a4bff'],giant:['🦖','Giant','Your dog is huge today','#3fc46a,#13804a'],mini:['🐭','Mini','Your dog is tiny today','#35c3e8,#1b7fc0']};
export const MIS=[['home',0,'turbo',.6,'🧸','Toy town rush'],['home',1,'film',.75,'🕵️','The silent burglar'],['home',2,'gold',.6,'🎈','Golden balloons'],['home',0,'mirror',.6,'🪞','The room in the mirror'],
['arena',0,'turbo',.7,'🐇','The fastest rabbit'],['arena',1,'film',.7,'💪','The old strongman'],['arena',2,'giant',.7,'🦖','The giant in the arena'],['arena',0,'mini',.7,'🐭','Small dog, big race'],['arena',2,'mirror',.7,'🪞','Agility in the mirror'],
['bone',0,'disco',.7,'🪩','Bone disco'],['bone',1,'gold',.5,'🏆','Golden rain'],['bone',2,'turbo',.5,'🌪️','Wild wind'],['bone',3,'film',.7,'🐱','The cat from the old film'],
['lake',0,'film',.6,'🏴‍☠️','Pirates of the silent sea'],['lake',1,'mirror',.6,'🛶','The river in the mirror'],['lake',2,'disco',.6,'🎿','Water ski party'],['lake',3,'heart',.5,'🦈','Do not wake the monster'],['lake',5,'gold',.6,'🦕','The golden secret'],
['city',0,'giant',.6,'🦖','Giant on the rooftops'],['city',1,'turbo',.6,'🛹','Rocket skateboard'],['city',2,'disco',.6,'🚇','Disco metro'],['city',3,'film',.7,'🔎','Detective Staffy'],['city',4,'mini',1,'🐭','The tiny escape'],
['bus',0,'turbo',.75,'🚌','The late bus'],['bus',1,'mirror',.6,'🙃','No brakes, wrong way'],['bus',2,'gold',.7,'🎈','Golden flight'],['bus',3,'film',.7,'👻','The ghost film'],
['forest',0,'disco',.6,'✨','Firefly party'],['forest',1,'mini',.6,'🐿️','Small as a squirrel'],['forest',2,'heart',.5,'🦌','One heart in the woods'],
['beach',0,'turbo',.6,'🏄','Rocket wave'],['beach',1,'gold',.6,'💰','The gold of the captain'],['beach',2,'disco',.6,'🐬','Dolphin disco'],
['farm',0,'turbo',.7,'🚜','Turbo tractor'],['farm',1,'film',.75,'🌽','Fear in the corn'],['farm',2,'giant',.6,'🌪️','Giant against the tornado'],
['mount',0,'heart',.5,'🛷','The brave sled'],['mount',1,'mirror',.6,'🦅','The eagle in the mirror'],['mount',2,'gold',.6,'💎','The golden cave'],
['train',0,'mini',.6,'🚂','Mouse on the train'],['train',1,'turbo',.6,'🏔️','Crazy avalanche'],['train',2,'disco',.7,'🎪','Circus of lights'],['train',3,'film',.6,'🌙','First dog on the Moon'],
['air',0,'gold',.6,'✈️','The golden pilot'],['air',1,'giant',.6,'🛩️','Too big for the wing'],['air',2,'disco',.6,'🧳','Suitcase party'],['air',3,'mirror',.6,'🪂','The sky in the mirror'],
['sky',0,'disco',.6,'⭕','Rings of light'],['sky',1,'heart',.6,'🔥','One heart, many tiles'],['sky',2,'turbo',.6,'🌈','Rainbow rocket']];
/* five for a new day. ok(m) = open for this dog; used = what it already had in this round; rnd = the same dice for the whole day */
export function pick(used,last,ok,rnd){const all=MIS.map((_,i)=>i).filter(i=>ok(MIS[i])),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};let U=used.filter(i=>MIS[i]);const out=[],
 take=(P,strict)=>{for(const i of P){if(out.length>4)return;if(out.includes(i)||strict&&out.some(o=>MIS[o][0]==MIS[i][0]||MIS[o][2]==MIS[i][2]))continue;out.push(i)}};
 // different places and different surprises first; when the round ends a new one begins, without the missions of yesterday
 const left=mix(all.filter(i=>!U.includes(i)));if(left.length<=5){take(left);U=out.length<5?[]:U}else{take(left,1);take(left)}
 if(out.length<5){U=[];take(mix(all.filter(i=>!last.includes(i))),1);take(mix(all.filter(i=>!last.includes(i))));take(mix(all))}
 return{L:out,used:[...U,...out]}}
