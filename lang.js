// Translation: the game is written in English; this file swaps every text on the page for the chosen language.
// A language = one file lang-xx.js with lines "English<TAB>translation". {0}, {1}… stand for names and numbers.
let D=null,TP=[],NAME='';const C=new Map(),MISS=new Set();
const DEC='(?:[\\s·•]|(?![\\d#*])\\p{Extended_Pictographic}|\\p{So}|[\\uFE0F\\u200d←→✓♥≡“”]|\\p{Regional_Indicator})+',LEAD=new RegExp('^'+DEC,'u'),TRAIL=new RegExp(DEC+'$','u');
const strip=s=>{const a=(LEAD.exec(s)||[''])[0];let r=s.slice(a.length);const b=(TRAIL.exec(r)||[''])[0];return[a,r.slice(0,r.length-b.length),b]};
const rx=s=>s.replace(/[.*+?^$()|[\]\\\/]/g,'\\$&');
export function load(text){D=new Map();TP=[];for(const l of text.split('\n')){const i=l.indexOf('\t');if(i<1)continue;const k=strip(l.slice(0,i))[1],v=strip(l.slice(i+1))[1];if(!/\{\d+\}/.test(k)){D.set(k,v);continue}
  const ids=[],re=new RegExp('^'+k.split(/(\{\d+\})/).map(p=>{const m=/^\{(\d+)\}$/.exec(p);if(m){ids.push(m[1]);return'([\\s\\S]*?)'}return rx(p)}).join('')+'$'),lit=k.split(/\{\d+\}/).sort((a,b)=>b.length-a.length);TP.push({re,ids,v,lit:lit[0],n:lit.join('').replace(/[^\p{L}]/gu,'').length})}
 TP.sort((a,b)=>b.n-a.n)}
const even=s=>(s.match(/<b>/g)||[]).length==(s.match(/<\/b>/g)||[]).length;
// strict: a name or a number may not swallow a whole other sentence
const BIG=/ · | → |[.!?…:] \S/;
function find(k,loose){if(D.has(k))return D.get(k);for(const t of TP)if(k.includes(t.lit)){const m=t.re.exec(k);if(m&&m.slice(1).every(even)&&(loose||!m.slice(1).some(x=>BIG.test(x)))&&!(t.n<14&&m.slice(1).some(x=>x.length>60)))return t.v.replace(/\{(\d+)\}/g,(a,i)=>{const x=m[t.ids.indexOf(i)+1];return x==null?'':tr(x,1)})}if(!loose&&/[^.][.,]$/.test(k)){const r=find(k.slice(0,-1));if(r!=null)return r+k.slice(-1)}return null}
const SPL=[/( · )/,/( → )/,/((?<=[.!?…])\s+)/,/(: )/,/(, )/];
// a longer text = known pieces one after another: take the longest known piece each time
function join(p){const o=[];let hit=false;for(let i=0;i<p.length;){let j=p.length-1,r=null;for(;j>i;j-=2){const s=p.slice(i,j+1).join('');if(even(s)&&(r=find(s))!=null)break}if(r==null){j=i;r=tr(p[i],1)}hit=hit||r!==p.slice(i,j+1).join('');o.push(r);if(j+1<p.length)o.push(p[j+1]);i=j+2}return hit?o.join(''):null}
function cut(s,r){const p=s.split(r),o=[];let c='';for(let i=0;i<p.length;i+=2){c+=p[i];if(even(c)||i+2>p.length){o.push(c);if(i+1<p.length)o.push(p[i+1]);c=''}else c+=p[i+1]||''}return o}
export function tr(s,cap){if(!D||typeof s!='string'||!/[A-Za-z]/.test(s)||s===NAME)return s;let r=C.get(s);if(r!==undefined)return r;const n=s.replace(/\s+/g,' '),[a,k,b]=strip(n);r=null;if(k&&k!==NAME){r=find(k);
  if(r==null)for(const x of SPL){const p=cut(k,x);if(p.length<3)continue;r=join(p);if(r!=null)break}
  if(r==null)r=find(k,1);
  if(r==null&&/^<b>[^<]*<\/b>$/.test(k)){const q=tr(k.slice(3,-4),1);if(q!==k.slice(3,-4))r='<b>'+q+'</b>'}}
 if(r==null&&!cap&&/[A-Za-z]{3}/.test(k)&&!/[\u0400-\u04ff]/.test(k))MISS.add(k);
 r=r==null?s:a+r+b;if(C.size>4000)C.clear();C.set(s,r);return r}
const SKIP='script,style,canvas,textarea,[data-nt],.lab',inl=n=>n.nodeType==3||n.nodeName=='B'&&!n.id&&!n.children.length&&!n.dataset.nt;
function run(L){const t=L.filter(n=>n.nodeType==3||n.nodeName=='B');if(!t.some(n=>/[A-Za-z]/.test(n.textContent)))return;
 if(t.length==1&&t[0].nodeType==3){const q=tr(t[0].data);if(q!==t[0].data)t[0].data=q;return}
 const s=t.map(n=>n.nodeType==3?n.data:'<b>'+n.textContent+'</b>').join(''),q=tr(s,t.length>1),B=t.filter(n=>n.nodeName=='B'),P=q===s?null:q.split(/<b>(.*?)<\/b>/);
 if(P&&(P.length-1)/2==B.length){const f=t[0].ownerDocument.createDocumentFragment(),mark=t[0].ownerDocument.createComment('');t[0].before(mark);P.forEach((x,i)=>{if(i%2){const b=B[(i-1)/2];if(b.textContent!==x)b.textContent=x;f.append(b)}else if(x)f.append(x)});t.forEach(n=>{if(n.nodeType==3)n.remove()});mark.replaceWith(f);return}
 for(const n of t)if(n.nodeType==3){const y=tr(n.data);if(y!==n.data)n.data=y}else{const y=tr(n.textContent);if(y!==n.textContent)n.textContent=y}}
function walk(e){if(e.nodeType!=1&&e.nodeType!=9||e.nodeType==1&&e.matches(SKIP))return;if(e.nodeType==1)for(const a of['placeholder','title'])if(e.hasAttribute(a)){const v=e.getAttribute(a),q=tr(v);if(q!==v)e.setAttribute(a,q)}
 let L=[];for(const n of[...e.childNodes])if(inl(n))L.push(n);else{if(L.length)run(L);L=[];if(n.nodeType==1)walk(n)}if(L.length)run(L)}
export function watch(doc){if(!D)return;const O=new MutationObserver(R=>{const S=new Set();for(const r of R){let e=r.target.nodeType==3?r.target.parentNode:r.target;if(e&&e.nodeName=='B'&&!e.id)e=e.parentNode;if(e)S.add(e)}for(const e of S){if(!e.isConnected||e.closest&&e.closest(SKIP))continue;let p=e.parentNode,in_=false;while(p&&!in_){in_=S.has(p);p=p.parentNode}if(!in_)walk(e)}O.takeRecords()});
 walk(doc.body);O.observe(doc.body,{childList:true,characterData:true,subtree:true})}
export const name=n=>{if(n!==NAME){NAME=n;C.clear()}},missing=()=>[...MISS];
