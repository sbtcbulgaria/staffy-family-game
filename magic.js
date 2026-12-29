// The magic layer over the realistic look: golden light and a real sky for every place, glow, rays of light, floating
// sparks, street lamps. Used only by real.js. Skies and stone: polyhaven.com (CC0). ?nomagic shows the game without it.
let T;export const ON=!/[?&]nomagic/.test(location.search);
// sky = picture (real/sky_*.webp), u = where the sun is in it, h = height of the light, i/c = sun, a/ac/gc = light from sky and ground, e = reflections, ex = brightness
export const MOOD={
 park:{sky:'gold',u:.605,h:9,i:3.9,c:'#ffcf94',a:2,ac:'#c3cfe2',gc:'#7c7650',e:.85,ex:1.3,fog:'#c9b9a0',y:-8,ray:.17,rc:'#ffdca0',dust:'#ffe2a0'},
 lure:{sky:'gold',u:.605,h:9,i:4.5,c:'#ffcf94',a:2.1,ac:'#c3cfe2',gc:'#7c7650',e:.85,ex:1.3,fog:'#c9b9a0',y:-8,ray:0,rc:'#ffdca0',dust:'#ffe2a0'},
 agi:{sky:'gold',u:.605,h:10,i:4.5,c:'#ffcf94',a:2.1,ac:'#c3cfe2',gc:'#7c7650',e:.85,ex:1.3,fog:'#c9b9a0',y:-8,ray:0,rc:'#ffdca0',dust:'#ffe2a0'},
 farm:{sky:'barn',u:.6,h:7.5,i:4.7,c:'#ffc080',a:2.1,ac:'#9db6da',gc:'#5e5230',e:.85,ex:1.3,fog:'#c0a88e',y:-8,ray:0,rc:'#ffcf90',dust:'#ffd890'},
 beach:{sky:'sea',u:.6,h:7.5,i:4.6,c:'#ffc48c',a:2,ac:'#a4bce2',gc:'#7a6748',e:.75,ex:1.3,fog:'#d8c3a4',y:-1,ray:0,rc:'#ffd9a0',dust:'#ffe6b8'},
 city:{sky:'dusk',u:.64,h:7.5,i:3.6,c:'#ffba94',a:2,ac:'#a9a4d2',gc:'#4c4450',e:.7,ex:1.3,fog:'#a797b0',y:-10,ray:0,rc:'#ffc9a0',dust:'#ffd2a8',lamp:1.7},
 mount:{sky:'alps',u:.6,h:12,i:3.5,c:'#fff0d8',a:1.5,ac:'#a8c4f4',gc:'#8fa0b8',e:.75,ex:.86,fog:'#c4d2e6',y:-8,ray:0,rc:'#ffffff',dust:'#ffffff'}};
export const rot=m=>m.u*6.28319-Math.atan2(15,8);
/* ---- glow: the picture is drawn once beside the screen, its bright parts are blurred and laid over it ---- */
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';let P=null;
function post(R){const t=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o}),mk=(f,un,o={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,...o});
 const phone=matchMedia('(pointer:coarse)').matches,A=t({depthBuffer:true,samples:phone?2:4}),B=[0,1,2,3].map(()=>[t(),t()]),q=new T.Mesh(new T.PlaneGeometry(2,2)),S=new T.Scene(),C=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;S.add(q);
 const br=mk('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,u+d*p).rgb,vec3(6.));c+=s/(1.+max(s.r,max(s.g,s.b)));}c*=.25;c=c/max(1.-max(c.r,max(c.g,c.b)),.12);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.9,l),1.);}',{t:{value:null},p:{value:new T.Vector2()}});
 const bl=mk('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2270;c+=(texture2D(t,u+d*1.3846).rgb+texture2D(t,u-d*1.3846).rgb)*.3162;c+=(texture2D(t,u+d*3.2308).rgb+texture2D(t,u-d*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
 const out=mk('varying vec2 u;uniform sampler2D t,a,b,c,e;uniform float k,v;void main(){vec3 s=texture2D(t,u).rgb;s+=k*(texture2D(a,u).rgb*.5+texture2D(b,u).rgb*.45+texture2D(c,u).rgb*.4+texture2D(e,u).rgb*.4);float l=dot(s,vec3(.3,.59,.11));s=max(vec3(0.),mix(vec3(l),s,1.09));s=mix(s,s*s*(3.-2.*min(s,vec3(1.))),.1*step(l,1.));vec2 q=u-.5;s*=1.-v*dot(q,q);gl_FragColor=vec4(s,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',{t:{value:A.texture},a:{value:B[0][0].texture},b:{value:B[1][0].texture},c:{value:B[2][0].texture},e:{value:B[3][0].texture},k:{value:.55},v:{value:.32}},{toneMapped:true});
 let W=0,H=0;const sz=new T.Vector2(),go=(m,to)=>{q.material=m;R.setRenderTarget(to);R.render(S,C)};
 return{A,draw(scene,cam,k){R.getDrawingBufferSize(sz);if(sz.x!=W||sz.y!=H){W=sz.x;H=sz.y;A.setSize(W,H);B.forEach((b,i)=>b.forEach(r=>r.setSize(Math.max(2,W>>i+2),Math.max(2,H>>i+2))))}
  R.setRenderTarget(A);R.render(scene,cam);const sh=R.shadowMap.needsUpdate,ar=R.info.autoReset;R.shadowMap.needsUpdate=false;R.info.autoReset=false;br.uniforms.t.value=A.texture;br.uniforms.p.value.set(1/W,1/H);go(br,B[0][0]);
  for(let i=0;i<4;i++){const w=B[i][0].width,h=B[i][0].height;bl.uniforms.t.value=(i?B[i-1][0]:B[0][0]).texture;bl.uniforms.d.value.set(i?1/B[i-1][0].width:1/w,0);go(bl,B[i][1]);bl.uniforms.t.value=B[i][1].texture;bl.uniforms.d.value.set(0,1/h);go(bl,B[i][0])}
  out.uniforms.k.value=k;go(out,null);R.shadowMap.needsUpdate=sh;R.info.autoReset=ar}}}
/* ---- things in the air ---- */
let G=null;const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const LAMPS=[[-2.7,-7.5],[2.7,-2],[-2.7,2],[2.7,11.2],[-2.7,14],[2.7,19],[9,2.6],[-9.5,7.3]];
export function init(THREE,w,h){T=THREE;if(!ON)return;const s=w.scene,add={transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false};
 const gt=cvs(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.18,'#ffffff99');r.addColorStop(.45,'#ffffff26');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)}),rt=cvs(32,128,g=>{for(let y=0;y<128;y++)for(let x=0;x<32;x++){g.fillStyle='rgba(255,255,255,'+Math.sin(x/31*Math.PI)**2*Math.sin(Math.min(1,y/45)*1.5708)*Math.pow(1-y/127,1.2)+')';g.fillRect(x,y,1,1)}});
 // sparks and pollen around the dog
 const N=70,p=new Float32Array(N*3).map((_,i)=>i%3==1?Math.random()*5:(Math.random()-.5)*18),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(p,3));const dust=new T.Points(dg,new T.PointsMaterial({map:gt,size:.12,opacity:.85,...add}));dust.frustumCulled=false;
 // rays between the trees of the park
 const rg=new T.PlaneGeometry(1,1);rg.translate(0,-.5,0);const rays=[[-11,-5,3],[-14.5,1,2.4],[-13,9.5,3],[10.5,-7,3.2],[13.5,9,2.6],[-4.5,14,2],[4.5,21,2.2],[-21,3,3],[-25,10,3.4]].map(([x,z,k])=>{const m=new T.Mesh(rg,new T.MeshBasicMaterial({map:rt,side:2,...add}));m.position.set(x+2.6,8.2,z+4.8);m.k=k;m.matrixAutoUpdate=false;return m});
 // lamps along the paths
 const L=h.lamps(LAMPS),bulb=new T.InstancedMesh(new T.SphereGeometry(.12,10,8),new T.MeshBasicMaterial({color:new T.Color('#ffd59a').multiplyScalar(2.2)}),LAMPS.length),M=new T.Matrix4();LAMPS.forEach(([x,z],i)=>bulb.setMatrixAt(i,M.makeTranslation(x,3.34,z)));const halo=LAMPS.map(([x,z])=>{const q=new T.Sprite(new T.SpriteMaterial({map:gt,color:'#ffb45e',opacity:.6,...add}));q.position.set(x,3.34,z);q.scale.setScalar(1.7);return q}),pool=LAMPS.map(([x,z])=>{const q=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({map:gt,color:'#ffae5a',opacity:.3,...add}));q.rotation.x=-Math.PI/2;q.position.set(x,.045,z);return q});
 const pg=new T.Group();pg.add(...rays,L,bulb,...halo,...pool);s.add(dust,pg);w.live.push(dust,pg);G={dust,p,N,rays,pg,halo,pool,X:new T.Vector3(),Y:new T.Vector3(),Z:new T.Vector3(),pp:new T.Vector3()};P=post(w.R)}
export function step(o,w,mood,dark){if(!G)return;const p=o.p,t=o.t,dt=Math.min(.05,o.dt||.016),D=G.dust;D.visible=!!mood||dark;if(D.visible){D.material.color.set(mood?mood.dust:'#a8ff9a');for(let i=0;i<G.N;i++){const j=i*3,w1=(v,c)=>c+((v-c+9)%18+18)%18-9;G.p[j]=w1(G.p[j]+Math.sin(t*.5+i)*dt*.3+dt*.12,p.x);G.p[j+2]=w1(G.p[j+2]+Math.cos(t*.4+i*2)*dt*.25,p.z);G.p[j+1]=(G.p[j+1]+dt*(.05+i%4*.05))%5}D.geometry.attributes.position.needsUpdate=true}
 const on=o.k=='park';G.pg.visible=on;if(on){const c=w.cam.position,S=G.Y.set(8,mood?mood.h*1.35:14,15).normalize();G.rays.forEach((m,i)=>{m.visible=!!mood;if(!mood)return;const v=G.Z.copy(c).sub(m.position);v.addScaledVector(S,-v.dot(S)).normalize();G.X.crossVectors(S,v);m.matrix.makeBasis(G.X,S,v).scale(G.pp.set(m.k,13,1)).setPosition(m.position);m.matrixWorldNeedsUpdate=true;m.material.color.set(mood.rc);m.material.opacity=mood.ray*(.75+.25*Math.sin(t*.35+i*1.7))});const k=dark?1.5:1;for(const q of G.halo)q.material.opacity=.42*k;for(const q of G.pool)q.material.opacity=.2*k*k}}
// returns false when the picture must be drawn the plain way (slow phones)
export function draw(R,scene,cam,qi){if(!P||qi>2)return false;P.draw(scene,cam,.5);return true}
