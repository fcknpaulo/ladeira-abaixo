// Ladeira Abaixo: jogo de corrida. Usa three.js r128 e as imagens de arte.js
{
const $=i=>document.getElementById(i),KEY='ladeira-abaixo';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,fmt=n=>Math.round(n).toLocaleString('pt-BR'),rnd=(a,b)=>a+Math.random()*(b-a);
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
if(!window.THREE||!window.ARTE){$('hint').textContent='Não consegui carregar o 3D. Verifique a internet e abra de novo.'}else{
// ---------- progresso: perfil normal (N) e treino (T) ----------
const UPS=[['mot','Motor','mais força'],['gas','Gasolina','dura mais'],['pne','Pneus','mais firmes'],['din','Dinheiro','rende mais']],MAX=5;
const novo=()=>({fase:0,best:0,mot:0,gas:0,pne:0,din:0,ok:0});
let save={moedas:0,snd:true,runs:0,treino:true,N:novo(),T:novo()};
const num=v=>Number.isFinite(v)&&v>=0?Math.floor(v):0;
const load=o=>{if(!o||typeof o!=='object')return;save.moedas=num(o.moedas);save.runs=num(o.runs);for(const k of['snd','treino'])if(typeof o[k]==='boolean')save[k]=o[k];for(const q of['N','T'])for(const k in save[q])save[q][k]=num(o[q]&&o[q][k])};
try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const me=()=>save.treino?save.T:save.N,vis=k=>Math.min(MAX,me()[k]);
const eco=()=>Math.pow(1.3,me().fase),cost=k=>Math.round(25*Math.pow(1.4,me()[k])*eco()/5)*5,goal=()=>Math.min(900+100*me().fase,2000);
const missoes=()=>{const f=me().fase,a=12+2*Math.min(f,14),b=60+15*Math.min(f,10);return[[`Pegue ${a} moedas`,()=>pegas>=a],[`Voe ${b} m no total`,()=>air>=b],[['Largue na mosca',()=>mosca],['Passe raspando 2 vezes',()=>raspao>=2],['Faça um combo x3',()=>maxCombo>=3],['Chegue a 200 km/h',()=>maxV>=55.6]][f%4]]},premio=()=>Math.round(40*eco()/5)*5;
const checaMissoes=()=>missoes().forEach(([n,ok],i)=>{if(!(me().ok>>i&1)&&ok()){me().ok|=1<<i;feitas++;if(!save.treino)save.moedas+=premio();store();say('Missão cumprida!');[659,784,988].forEach((f,j)=>setTimeout(()=>beep(f,.14),j*90))}});
const money=n=>n<1e5?fmt(n):n.toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:1});
// ---------- pistas: céu, horizonte, chão, chão 2, encosta, pista, pista 2, guia ----------
const LANDS=[
 {n:'Vila Ladeira',c:[0,1,'#a89f8c','#978d79','#7d9455','#ffffff','#8d857a','#cfc6b4'],k:1.35},
 {n:'Roça',c:[0,1,'#8d9a46','#7a8a3c','#6f8a44','#ffffff','#8a6a42','#b98d5c'],k:1.05},
 {n:'Mangue',c:[0,1,'#41574a','#374c43','#2f4a3c','#ffffff','#4e3626','#7a553a'],k:1.1},
 {n:'Pedreira',c:[0,1,'#b87650','#a96a45','#a8623e','#f0b93c','#7a4a34','#d9a13c'],k:.95},
 {n:'Arraial',c:[0,1,'#5a4550','#4c3a48','#33284a','#d8c9e0','#7a5a62','#b08a8a'],k:1.7},
 {n:'Dunas',c:[0,1,'#dfc596','#d5b985','#e2cb9e','#ffffff','#f6eee2','#d6457f'],k:1.05}].map((l,i)=>({...l,t:l.k,k:l.c.map((c,j)=>new THREE.Color(j<2?META.cor[i][j]:c))}));
const land=()=>me().fase%6,tone=k=>{const n=Math.floor(me().fase/6),c=LANDS[land()].k[k].clone();return n?c.offsetHSL(n*.08%1,0,0):c};
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const seed=()=>me().fase*1.7;
const cx=d=>smooth((d-60)/200)*(22*Math.sin(d*.0085+seed())+9*Math.sin(d*.021));
const ground=d=>30*(1-smooth((d-14)/170))+smooth((d-150)/120)*(5*Math.sin(d*.022+seed())+2.6*Math.sin(d*.049));
const side=(o,d)=>{const L=land(),a=Math.abs(o);if(L===2)return a>13?-1.6:0;if(a<17)return 0;const k=smooth((a-17)/70),w=.5+.5*Math.sin(d*.019+o*.03)*Math.cos(d*.011+o*.05);return k*w*(L===3?48:L===5?24:34)};
const W=(o,d,h=0)=>V(cx(d)+o,ground(d)+side(o,d)+h,-d);
// ---------- cena ----------
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let ren;try{ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){$('hint').textContent='Este aparelho não abriu o 3D do navegador.';throw e}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(64,1,.5,480);scene.fog=new THREE.Fog('#ffe9c2',90,370);
const TL=new THREE.TextureLoader(),TX={},tex=(k,m)=>{if(!TX[k]){const t=TX[k]=TL.load(ARTE[k]);t.anisotropy=8;if(m)t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping}return TX[k]};
scene.add(new THREE.HemisphereLight('#ffffff','#b9a184',.74));const sl=new THREE.DirectionalLight('#fff1d0',.55);sl.position.set(-3,5,3);scene.add(sl);
let fov0=64,nit=Math.min(devicePixelRatio||1,2);
function resize(){ren.setPixelRatio(nit);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=fov0=cam.aspect<1?64:48;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const flat=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1,side:THREE.DoubleSide});
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),ball=(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b),cone=(r,h,n=6)=>new THREE.ConeGeometry(r,h,n),cyl=(a,b,h,n=6)=>new THREE.CylinderGeometry(a,b,h,n),tor=(r,w,a=5,b=12)=>new THREE.TorusGeometry(r,w,a,b);
function model(parts){const p=[],c=[];for(const[geo,col,pos=[0,0,0],rot=[0,0,0],sc=[1,1,1]]of parts){
  const q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(new THREE.Matrix4().compose(V(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),V(...sc)));
  const k=new THREE.Color(col),a=q.attributes.position.array;for(let i=0;i<a.length;i+=3){p.push(a[i],a[i+1],a[i+2]);c.push(k.r,k.g,k.b)}}return{p,c}}
function geo(m){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));b.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));b.computeVertexNormals();return b}
const mesh=(m,mat=MAT)=>new THREE.Mesh(m.isBufferGeometry?m:geo(m),mat);
function bake(out,m,v,s=1,ry=0){const a=Math.cos(ry)*s,b=Math.sin(ry)*s;for(let i=0;i<m.p.length;i+=3){const X=m.p[i],Z=m.p[i+2];out.p.push(v.x+X*a+Z*b,v.y+m.p[i+1]*s,v.z-X*b+Z*a)}for(const q of m.c)out.c.push(q)}
// ---------- cenário em recortes (atlas) ----------
const ATL=new THREE.MeshBasicMaterial({map:tex('atlas'),vertexColors:true,alphaTest:.45,side:THREE.DoubleSide});
function quad(o,n,v,h,tint=1,ry=0){const[u0,v0,u1,v1,a]=META[n],w=h*a/2,c=Math.cos(ry)*w,s=Math.sin(ry)*w,t=tint.r===undefined?[tint,tint,tint]:[tint.r,tint.g,tint.b];
  const q=[[v.x-c,v.y,v.z+s,u0,v0],[v.x+c,v.y,v.z-s,u1,v0],[v.x+c,v.y+h,v.z-s,u1,v1],[v.x-c,v.y+h,v.z+s,u0,v1]];for(const i of[0,1,2,0,2,3]){o.p.push(q[i][0],q[i][1],q[i][2]);o.u.push(q[i][3],q[i][4]);o.c.push(...t)}}
const novoG=()=>({p:[],c:[],u:[]});
function geoU(m){const b=geo(m);b.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2));return b}
const recorte=(n,h)=>{const o=novoG();quad(o,n,V(0,0,0),h);return geoU(o)};
const PROPS=[[['casa1',11.5],['casa2',11.5],['casa1',10.5],['casa2',12]],[['casinha',6.5],['milho',5],['milho',5.6],['feno',3.2],['arvore',9]],[['mangue',10],['mangue',8.5],['palafita',9.5]],[['torre',20],['torre',12],['pedra',4]],[['barraca',6.6],['barraca',6.6],['fogueira',4]],[['guardasol',5.4],['guardasol',4.6]]];
const LONGE=[['arvore',10],['arvore',9],['mangue',11],['torre',30],['arvore',9],['guardasol',4]];
const FLAGS=model([[cyl(.16,.2,8),'#7a4a2a',[-11,4,0]],[cyl(.16,.2,8),'#7a4a2a',[11,4,0]],...Array.from({length:15},(_,i)=>{const x=-10.5+i*1.5;return[cone(.62,1.1,3),['#ffd166','#d6336c','#4fd0c0','#ffffff'][i%4],[x,7.2-(1-(x/11)**2)*1.3,0],[Math.PI,0,0],[1,1,.12]]})]);
const LAMP=model([[cyl(.12,.16,5.6),'#2f3a45',[0,2.8,0]],[box(1.6,.14,.14),'#2f3a45',[.7,5.6,0]],[ball(.4),'#fff0b0',[1.4,5.3,0]]]);
// ---------- pista em pedaços ----------
const C=60,ROW=5,AHEAD=380,OS=[-130,-90,-60,-40,-27,-18,-13,-10.2,-9,-4.5,-.25,.25,4.5,9,10.2,13,18,27,40,60,90,130],chunks=new Map(),mRoad=LANDS.map((l,i)=>new THREE.MeshBasicMaterial({map:tex('r'+i,1),vertexColors:true,side:THREE.DoubleSide})),mSide=new THREE.MeshLambertMaterial({map:tex('grao',1),vertexColors:true,side:THREE.DoubleSide});
function makeChunk(n){const o=novoG(),e=novoG(),ro=novoG(),d0=n*C,L=land(),t=[2,3,4,5,6,7].map(tone),z=me().fase*777,k=LANDS[L].t,dash=L===3||L===4;
  for(let j=0;j<C/ROW;j++)for(let i=0;i<OS.length-1;i++){const a=OS[i],b=OS[i+1],d=d0+j*ROW,e1=d+ROW,q=[W(a,d),W(b,d),W(b,e1),W(a,e1)],m=(a+b)/2,am=Math.abs(m),r=hash(i*3.7+(n*12+j)*1.9),road=am<9&&!(dash&&am<.3&&(n*12+j)%2),g=road?ro:o;
    const c=am<9?(road?{r:k,g:k,b:k}:t[3]):am<10.2?((n*12+j)%2?t[5]:t[4]):am>27&&L!==2?t[2]:t[r<.5?0:1],f=road?1:.94+r*.1,uv=[[a,d],[b,d],[b,e1],[a,e1]],us=road?9:11;
    for(const x of[0,1,2,0,2,3]){g.p.push(q[x].x,q[x].y,q[x].z);g.c.push(c.r*f,c.g*f,c.b*f);g.u.push(uv[x][0]/us,uv[x][1]/us)}}
  const near=[5,8,6,5,6,6][L],noite=L===4?.55:1;
  for(let i=0;i<near;i++)for(const s of[-1,1]){const h=n*40+i*2+(s>0?1:0)+z,set=PROPS[L],[nm,H]=set[hash(h+.6)*set.length|0],d=d0+(i+.5)*C/near,off=s*(L===0?16.6+hash(h):L===4?14.5+hash(h)*3:L===3?17+hash(h)*16:14.5+hash(h)*10);
    quad(e,nm,W(off,d,L===2?-.5:-.15),H*(.9+hash(h+.8)*.2),nm==='fogueira'||L!==4?1:.85,(L===0||nm==='barraca'||nm==='palafita'||nm==='casinha')?s*.55:0)}
  for(let i=0;i<9;i++)for(const s of[-1,1]){const h=n*70+i*2+(s>0?1:0)+z+.37,off=s*(30+hash(h)*62),d=d0+hash(h+.4)*C,[nm,H]=i%3||L>1?LONGE[L]:['arvore',8];if(L===5&&i%2)continue;quad(e,nm,W(off,d,-.3),H*(.7+hash(h+.7)*.6),noite)}
  if(n===0)quad(e,'oficina',W(17,24,-.1),11,noite,.35);
  const b={p:[],c:[]};if(L===4)for(const q of[10,30,50])if(d0+q>20)bake(b,FLAGS,W(0,d0+q),1.25);
  if(L===0||L===4)for(const s of[-1,1])bake(b,LAMP,W(s*11.4,d0+(s>0?15:45)),1,s>0?Math.PI:0);
  const m=new THREE.Group();m.add(mesh(geoU(ro),mRoad[L]),mesh(geoU(o),mSide),mesh(geoU(e),ATL));if(b.p.length)m.add(mesh(b));scene.add(m);chunks.set(n,m)}
const soltar=m=>{scene.remove(m);for(const x of m.children)x.geometry.dispose()};
function terrain(){const a=Math.floor((p.d-45)/C),b=Math.floor((p.d+AHEAD)/C);for(const[n,m]of chunks)if(n<a||n>b){soltar(m);chunks.delete(n)}for(let n=a;n<=b;n++)if(!chunks.has(n))makeChunk(n)}
// oficina, mola e arco de chegada
const post=mesh(model([[box(5,2.6,1),'#5a3a86',[0,1.3,0]],[box(5.4,.4,1.4),'#ffd166',[0,2.7,0]]]));post.scale.y=.5;scene.add(post);
const spring=mesh(model(Array.from({length:9},(_,i)=>[tor(.8,.12,5,14),i%2?'#c9d3d8':'#8fa0a8',[0,0,-i/8],[.18,0,0],[1,1,.12]])));scene.add(spring);
const arch=mesh(model([...[-1,1].flatMap(s=>Array.from({length:9},(_,i)=>[tor(1.2,.5,6,12),i%2?'#ffffff':'#2b2f33',[s*12,.5+i,0],[Math.PI/2,0,0]])),[box(27,3.2,1),'#d6336c',[0,10.6,0]],[box(27,.5,1.1),'#ffd166',[0,8.9,0]],...[-9,-4.5,0,4.5,9].map(x=>[new THREE.OctahedronGeometry(1.1),'#ffd166',[x,10.7,.2],[0,0,0],[1,1,.7]])]));scene.add(arch);
// ---------- carros: foto de costas, três montagens ----------
const car=new THREE.Group();scene.add(car);const CARS=['Gaiola','Perua','Picape','Jipe','Rabo de peixe','Bólido'];
const carName=()=>{const f=me().fase,n=Math.floor(f/6);return CARS[f%6]+(n?' '+(n+1):'')};
const estagio=()=>{const n=vis('mot')+vis('gas')+vis('pne')+vis('din');return n>=14?3:n>=6?2:1};
const mCar=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.06,side:THREE.DoubleSide}),qCar=new THREE.PlaneGeometry(1,1).translate(0,.5,0),foto=new THREE.Mesh(qCar,mCar);foto.renderOrder=3;car.add(foto);
const brilho=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffff');q.addColorStop(.25,'#9beaff');q.addColorStop(.6,'#2f8dff88');q.addColorStop(1,'#2f8dff00');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const mF=new THREE.MeshBasicMaterial({map:brilho,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),flames=[0,1,2,3,4].map(()=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mF);f.renderOrder=4;f.visible=false;car.add(f);return f});let nF=1,est=1;
for(let i=0;i<6;i++)tex(`c${i}_1`);
function build(){const i=me().fase%6;est=estagio();const k=`c${i}_${est}`,[w,h]=META[k],K=.0083;mCar.map=tex(k);mCar.needsUpdate=true;foto.scale.set(w*K,h*K,1);foto.position.y=.02;nF=[1,2,5][est-1];tex(`c${i}_${Math.min(3,est+1)}`);
  flames.forEach((f,j)=>f.position.set(nF===1?0:(j/(nF-1)-.5)*(nF===2?1.1:1.15),.42,.15))}
const shade=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'#0b1016cc');q.addColorStop(.55,'#0b101699');q.addColorStop(1,'#0b101600');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();shade.renderOrder=1;scene.add(shade);
const FU=[0,1,2,3,4,5].map(i=>{const h=300,g=new THREE.PlaneGeometry(h*META['b'+i]*5,h).translate(0,h/2,0),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,u.getX(j)*5-2);return new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex('b'+i,1),fog:false,depthWrite:false,depthTest:false}))});FU.forEach(f=>{f.renderOrder=-2;f.visible=false;scene.add(f)});
// ---------- objetos da pista ----------
const rec=(n,h)=>{const g=recorte(n,h);return()=>new THREE.Mesh(g,ATL)};
const chao=(()=>{const[u0,v0,u1,v1]=META.lama,g=new THREE.PlaneGeometry(6.4,6).rotateX(-Math.PI/2).translate(0,.13,0),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u0+u.getX(j)*(u1-u0),v0+u.getY(j)*(v1-v0));g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(12).fill(1),3));return()=>new THREE.Mesh(g,ATL)})();
function bonus(cor,des){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle=cor;g.beginPath();g.arc(64,64,54,0,7);g.fill();des(g);const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,alphaTest:.3,side:THREE.DoubleSide}),q=new THREE.PlaneGeometry(2.7,2.7);return()=>new THREE.Mesh(q,m)}
const G={coin:(()=>{const g=recorte('moeda',2).translate(0,-1,0);return()=>new THREE.Mesh(g,ATL)})(),gas:(()=>{const g=recorte('galao',2.5).translate(0,-1.2,0);return()=>new THREE.Mesh(g,ATL)})(),crate:rec('caixote',2.8),rock:rec('pedra',3),mud:chao,feno:(()=>{const g=recorte('feno',3).translate(0,-1.5,0);return()=>new THREE.Mesh(g,ATL)})(),ima:bonus('#d6336c',g=>{g.lineWidth=17;g.strokeStyle='#fff';g.beginPath();g.arc(64,58,24,Math.PI,0);g.stroke();g.fillStyle='#fff';g.fillRect(31.5,57,17,18);g.fillRect(79.5,57,17,18);g.fillStyle='#17323d';g.fillRect(31.5,77,17,14);g.fillRect(79.5,77,17,14)}),escudo:bonus('#2f9fb5',g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(64,26);g.lineTo(96,38);g.quadraticCurveTo(96,84,64,102);g.quadraticCurveTo(32,84,32,38);g.closePath();g.fill();g.fillStyle='#ffd166';g.fillRect(58,44,12,40);g.fillRect(46,56,36,12)})};
const RL=9,RH=3.1;{const g=new THREE.PlaneGeometry(6.4,Math.hypot(RL,RH)).rotateX(-Math.PI/2).translate(0,0,-Math.hypot(RL,RH)/2).rotateX(Math.atan(RH/RL)).translate(0,.03,0),mt=new THREE.MeshBasicMaterial({map:tex('rampa'),side:THREE.DoubleSide});
 const o={p:[],c:[]},t=(a,b,c)=>{for(const q of[a,b,c]){o.p.push(...q);o.c.push(.1,.3,.31)}};for(const x of[-3.2,3.2])t([x,0,0],[x,RH,-RL],[x,0,-RL]);const l=geo(o);G.ramp=()=>{const q=new THREE.Group();q.add(new THREE.Mesh(g,mt),mesh(l));return q}}
let pegas=0,mosca=false,raspao=0,combo=0,comboT=0,maxCombo=1,maxV=0,feitas=0,ima=0,escudo=false,pausa=false,win=false,winT=0,built='',p,items=[],parts=[],state='ready',genD,coins,air,airD=0,fuel,fuelMax,t=0,ct=0,pw=0,joy=null,keys={},turbo=false,toastT=0,shake=0;
function put(k,o,d,h=0){const m=G[k]();m.position.copy(W(o,d,h));m.rotation.set(Math.atan(slope(d)),k==='ramp'||k==='mud'?-Math.atan(cx(d+1)-cx(d)):0,0,'YXZ');if(k!=='ramp'&&k!=='mud')m.rotation.x=0;scene.add(m);items.push({k,m,o,d,h})}
const slope=d=>(ground(d+1)-ground(d-1))/2;
const drop=i=>{i.dead=1;scene.remove(i.m)};
function generate(){while(genD<Math.min(p.d+AHEAD-30,goal()+START-40)){const d=genD,r=Math.random(),o=rnd(-6,6),hard=Math.min(.16,me().fase*.02);
  const line=(o,d,w)=>{for(let i=0;i<6;i++)put('coin',clamp(o+w*Math.sin(i/5*Math.PI),-7.6,7.6),d+i*5,1.3)};
  if(r<.32)line(o,d,rnd(-5,5));
  else if(r<.52){put('ramp',clamp(o,-5,5),d);for(let i=0;i<4;i++)put('coin',clamp(o,-5,5),d+18+i*6,6.5-Math.abs(i-1)*.8)}
  else if(r<.68+hard){const s=o>0?-1:1;put('crate',o,d+8);if(Math.random()<.6)put('crate',clamp(o+s*2.4,-8,8),d+8);line(clamp(o+s*8,-7,7),d,0)}
  else if(r<.8+hard){put('rock',o,d+10);put('coin',o>0?-5:5,d+10,1.3)}
  else if(me().fase&&Math.random()<.6)put('feno',o,d+10,1.45);else put('mud',o,d+8);
  if(Math.floor(d/480)!==Math.floor((d+44)/480))put(Math.floor(d/480)%2?'ima':'escudo',rnd(-6,6),d+24,1.7);
  if(Math.floor(d/330)!==Math.floor((d+44)/330))put('gas',rnd(-6,6),d+34,1.5);
  genD+=44}
  items=items.filter(i=>{if(i.d<p.d-20)drop(i);return!i.dead})}
const START=8,fumo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.45,'#ffffffb0');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),gP=new THREE.PlaneGeometry(1.7,1.7),PM={};
function puff(o,h,d,c,s=1){if(parts.length>70)return;const m=mesh(gP,PM[c]||(PM[c]=new THREE.MeshBasicMaterial({map:fumo,color:c,transparent:true,depthWrite:false})));m.position.set(cx(d)+o,h,-d);m.scale.setScalar(s*1.2);scene.add(m);parts.push({m,vx:rnd(-4,4),vy:rnd(1,6),vz:rnd(-3,3),l:.6,s})}
const say=s=>{$('toast').textContent=s;toastT=1.4};
const tank=()=>8+Math.min(11,me().fase)*1.2+Math.min(40,me().gas)*2.6,force=()=>Math.min(22,6.5+me().mot*1.5);
function nextPhase(n=1){const q=me();q.fase=Math.max(0,q.fase+n);q.best=q.mot=q.gas=q.pne=q.din=q.ok=0}
function reset(){if(win){nextPhase();store()}const id=save.treino+':'+me().fase;if(id!==built){built=id;for(const m of chunks.values())soltar(m);chunks.clear()}
  win=false;for(const i of items)drop(i);items=[];for(const q of parts)scene.remove(q.m);parts=[];state='ready';p={o:0,d:START,y:ground(START),v:0,vy:0,vo:0,g:true,pitch:0};genD=80;coins=air=airD=0;pegas=raspao=combo=comboT=maxV=feitas=ima=0;maxCombo=1;mosca=escudo=pausa=false;joy=null;turbo=false;toastT=0;fuelMax=fuel=tank();build();
  post.position.copy(W(0,START-7.2));const e=goal()+START;arch.position.copy(W(0,e));arch.rotation.y=-Math.atan(cx(e+1)-cx(e));terrain();ui();camera(1)}
function launch(){const ok=pw>.9;state='run';p.v=(14+Math.min(20,me().mot)*1.2)*(.4+.6*pw)*(ok?1.2:1);save.runs++;mosca=ok;say(ok?'Na mosca!':pw>.6?'Boa!':'Fraquinho...');beep(200,.3,'triangle',ok?700:420);for(let i=0;i<8;i++)puff(rnd(-1,1),p.y+.5,p.d-2,'#ffffff');ui()}
function finish(){state='end';joy=null;turbo=false;const d=Math.min(goal(),Math.max(0,p.d-START)),rec=d>me().best,f=me().fase+1,st=Math.round(((d/10+coins*2+air/4)*(1+Math.min(1e6,me().din)*.35)+(win?100:0))*eco());
  if(!save.treino)save.moedas+=st;if(rec)me().best=Math.round(d);
  $('etitle').textContent=win?`Fase ${f} concluída!`:rec?'Novo recorde!':`Fase ${f}: faltaram ${fmt(goal()-d)} m`;$('edist').textContent=fmt(d)+' m';
  $('edesc').textContent=`${fmt(coins)} moedas, ${fmt(air)} m no ar`+(feitas?`, ${feitas} ${feitas>1?'missões':'missão'}`:'')+(save.treino?'. Treino: dinheiro infinito':`. Total: +${money(st)}`);$('eimg').hidden=!win;if(win)$('eimg').src=ARTE['f'+(me().fase+1)%6];$('again').textContent=win?'Montar o próximo carro':'Correr de novo';
  if(win){const q={...me()};nextPhase();store();Object.assign(me(),q)}else store();
  if(win||rec)[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.18),i*110));ui()}
// ---------- física ----------
function road(o,d){let h=ground(d)+side(o,d);for(const i of items)if(i.k==='ramp'&&d>i.d&&d<i.d+RL&&Math.abs(o-i.o)<3.6)h+=(d-i.d)/RL*RH;return h}
function step(dt){t+=dt;shake=Math.max(0,shake-dt*2);
  for(const q of parts){q.l-=dt;q.vy-=9*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;q.m.scale.setScalar(Math.max(.01,q.l*2*q.s));if(q.l<=0)scene.remove(q.m)}parts=parts.filter(q=>q.l>0);
  if(state==='charge'){ct+=dt;pw=.5-.5*Math.cos(ct*3.4);return}
  if(state==='end'){if(win&&winT<3){winT+=dt;p.v*=Math.exp(-1.1*dt);p.d+=p.v*dt;p.y=ground(p.d);p.pitch=Math.atan(slope(p.d));if(Math.random()<.5)puff(p.o+rnd(-6,6),p.y+rnd(3,8),p.d+3,Math.random()<.5?'#ffd166':'#d6336c',1.2)}return}
  if(state!=='run')return;
  const sx=joy?joy.sx:(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),grip=1+Math.min(8,me().pne)*.1,bend=cx(p.d+4)-2*cx(p.d)+cx(p.d-4);
  const want=sx*Math.min(20,5+p.v*.45)*(p.g?1:.55)-bend/16*p.v*p.v*.35/grip;
  p.vo+=(want-p.vo)*(1-Math.exp(-(p.g?6*grip:2)*dt));p.o=clamp(p.o+p.vo*dt,-12.4,12.4);
  const out=Math.abs(p.o)>9.6,sl=slope(p.d),on=(turbo||keys.Space)&&fuel>0;
  if(fuel>0){if(!save.treino)fuel-=dt*(on?2.6:1);if(p.g)p.v+=force()*dt;if(on)p.v+=13*dt}
  if(p.g)p.v-=(9.8*sl*.85+1.6+(out?9/grip:0))*dt;p.v-=.0045*p.v*p.v*dt;p.v=clamp(p.v,0,78);
  const h0=road(p.o,p.d);p.d+=p.v*dt;const h=road(p.o,p.d),climb=p.v>1?(h-h0)/dt:0;
  p.vy-=24*dt;p.y+=p.vy*dt;
  if(p.y<=h||p.g&&p.y-h<.12&&p.vy-climb>-3&&climb>-25){if(!p.g&&airD>12){air+=airD;say(`Voou ${fmt(airD)} m`);shake=.4;beep(130,.15,'triangle',70);for(let i=0;i<6;i++)puff(p.o+rnd(-1,1),h+.3,p.d,'#ffffff')}
    p.y=h;p.vy=clamp(climb,-30,30);p.g=true;airD=0}else{p.g=false;airD+=p.v*dt}
  p.pitch+=((p.g?Math.atan2(p.vy,Math.max(8,p.v)):clamp(p.vy*.022,-.35,.4))-p.pitch)*(1-Math.exp(-9*dt));
  if(out&&p.g&&Math.random()<.3)puff(p.o,p.y+.3,p.d-2,'#d9c49a');
  generate();
  maxV=Math.max(maxV,p.v);ima=Math.max(0,ima-dt);if(comboT>0&&(comboT-=dt)<=0)combo=0;
  for(const i of items){if(i.k==='feno'&&!i.got)i.o=6.8*Math.sin(t*.9+i.d);
    if(i.k==='coin'&&ima>0&&!i.got&&i.d-p.d<22&&i.d>p.d-4){const q=Math.min(1,8*dt);i.o+=(p.o-i.o)*q;i.h+=(p.y-ground(i.d)+1-i.h)*q}
    if((i.k==='crate'||i.k==='rock'||i.k==='feno')&&!i.got&&!i.perto&&p.d>i.d+2.6){i.perto=1;const x=Math.abs(i.o-p.o);if(x<4.1&&p.y-ground(i.d)<2){raspao++;coins+=3;say('Por um triz! +3');beep(900,.1,'sine',1300)}}}
  for(const i of items){const dx=Math.abs(i.o-p.o),dd=Math.abs(i.d-p.d),dy=p.y-(ground(i.d)+i.h);if(dd>5||i.got)continue;
    if(i.k==='coin'&&dx<2.2&&dd<2.6&&Math.abs(dy+1)<2.8){i.got=1;pegas++;combo++;comboT=2.4;const x=Math.min(5,1+Math.floor(combo/8));if(x>maxCombo&&x>1)say(`Combo x${x}`);maxCombo=Math.max(maxCombo,x);coins+=x;drop(i);beep(620+Math.min(combo,24)*28,.07)}
    else if((i.k==='ima'||i.k==='escudo')&&dx<2.6&&dd<2.6&&dy<2.2){i.got=1;drop(i);if(i.k==='ima'){ima=9;say('Ímã!')}else{escudo=true;say('Escudo!')}beep(440,.12);setTimeout(()=>beep(880,.16),90)}
    else if(i.k==='gas'&&dx<2.4&&dd<2.6&&dy<2){i.got=1;drop(i);fuel=Math.min(fuelMax,Math.max(0,fuel)+4);say('Gasolina!');beep(392,.1);setTimeout(()=>beep(587,.14),80)}
    else if((i.k==='crate'||i.k==='rock'||i.k==='feno')&&dx<(i.k==='rock'?2.5:2.1)&&dd<2.6&&dy<1.7){i.got=1;if(escudo){escudo=false;shake=.5;say('Escudo salvou!');beep(300,.2,'triangle',600)}else{p.v*=i.k==='rock'?.5:.72;combo=0;shake=1;beep(100,.25,'sawtooth',50);say({rock:'Pedra!',crate:'Caixote!',feno:'Feno!'}[i.k]);try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}for(let j=0;j<9;j++)puff(i.o+rnd(-1,1),p.y+1,i.d,{rock:'#8a848e',crate:'#c98d52',feno:'#d9b35a'}[i.k],1.2);drop(i)}
    else if(i.k==='mud'&&dx<3&&dd<4&&p.g){p.v*=Math.exp(-1.5*dt/grip);if(Math.random()<.4)puff(p.o,p.y+.4,p.d-2,'#5a3b26')}}
  items=items.filter(i=>!i.dead);
  checaMissoes();
  if(p.d-START>=goal()){win=true;winT=0;finish()}else if(p.v<1.2&&(fuel<=0||p.g&&force()<9.8*sl*.85+1.6+(out?9/grip:0)))finish()}
// ---------- câmera e desenho ----------
const eye=V(0,0,0),look=V(0,0,0),e2=V(0,0,0),l2=V(0,0,0);
function camera(k){const c=cx(p.d)+p.o,wide=cam.aspect>1,S=state;
  if(S==='ready'){e2.set(c,p.y+3,-p.d+(wide?8.5:9));l2.set(c,p.y+(wide?.9:.35),-p.d)}
  else if(S==='end'){e2.set(c+1.5,p.y+4,-p.d+10);l2.set(c,p.y-(wide?0:1),-p.d)}
  else{const b=11.5+p.v*.045,d=p.d-b;e2.set(cx(d)+p.o*.86,Math.max(p.y+(S==='charge'?7.6:5.4),ground(d)+3.2),-d);const f=p.d+15;l2.set(cx(f)+p.o*.75,lerp(p.y,ground(f),.6)+.8,-f)}
  eye.lerp(e2,k);look.lerp(l2,k);if(S==='run'){eye.z=lerp(eye.z,e2.z,Math.min(1,k*2.2));look.z=lerp(look.z,l2.z,Math.min(1,k*2.2))}
  cam.position.copy(eye);if(shake>0){cam.position.x+=Math.sin(t*70)*shake*.3;cam.position.y+=Math.cos(t*83)*shake*.25}cam.lookAt(look)}
const NV=36,vg=new THREE.BufferGeometry(),vp=new Float32Array(NV*6),vs=Array.from({length:NV},()=>{const a=Math.random()*6.28,q=rnd(5,11);return[Math.cos(a)*q,Math.sin(a)*q*1.3+1,Math.random()]});vg.setAttribute('position',new THREE.BufferAttribute(vp,3));
const vento=new THREE.LineSegments(vg,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,fog:false,depthWrite:false}));vento.frustumCulled=false;scene.add(vento);
const bolha=new THREE.Mesh(new THREE.SphereGeometry(2.3,24,16),new THREE.MeshBasicMaterial({color:'#7fe9ff',transparent:true,opacity:.22,depthWrite:false}));bolha.renderOrder=5;scene.add(bolha);
function efeitos(dt){const on=state==='run'&&(turbo||keys.Space)&&fuel>0,f=fov0+(state==='run'?Math.min(12,p.v*.13)+(on?6:0):0);cam.fov+=(f-cam.fov)*(1-Math.exp(-4*dt));cam.updateProjectionMatrix();
  const o=state==='run'?clamp((p.v-32)/45,0,1)*.5+(on?.18:0):0;vento.material.opacity=o;vento.visible=o>.02;if(vento.visible){vs.forEach((v,i)=>{v[2]=(v[2]+dt*p.v/42)%1;const z=-60+v[2]*66,l=1.5+p.v*.06;vp.set([v[0],v[1],z,v[0],v[1],z-l],i*6)});vg.attributes.position.needsUpdate=true;vento.position.copy(cam.position)}
  bolha.visible=escudo&&state==='run';if(bolha.visible)bolha.position.set(car.position.x,car.position.y+1.3,car.position.z)}
let sky='';
function draw(dt){terrain();const c=cx(p.d)+p.o,q=state==='charge'?pw:state==='ready'?.1:0,z=-p.d+q*2.6,dir=Math.atan(cx(p.d+1)-cx(p.d));
  car.position.set(c,p.y+(state==='charge'?Math.sin(t*50)*.03:0),z);const yaw=clamp(p.vo*.02,-.32,.32);car.rotation.set(0,-yaw*.9,-clamp(p.vo*.011,-.14,.14));foto.position.y=.02+(p.g&&p.v>4?Math.abs(Math.sin(t*23))*.045*Math.min(1,p.v/30):0);foto.rotation.x=clamp(p.pitch-(p.g?slope(p.d):0),-.3,.3)*.5;
  const on=state==='run'&&(turbo||keys.Space)&&fuel>0;flames.forEach((f,j)=>{f.visible=!!on&&j<nF;if(on)f.scale.set(.7+Math.random()*.35,.9+Math.random()*.7,1)});
  const h=road(p.o,p.d),g=clamp(1-(p.y-h)/24,.4,1);shade.position.set(c,h+.14,z);shade.scale.set(2.1*g,1,1.5*g);shade.rotation.set(Math.atan(slope(p.d)),-dir,0,'YXZ');
  const a=-START+6.7,b=state==='run'||state==='end'?a-3.6:z+2.4;spring.position.set(cx(START),ground(START)+1,a);spring.scale.z=Math.max(.4,a-b);spring.visible=post.visible=state!=='ready';
  for(const i of items)if(i.k==='coin'){i.m.rotation.y=t*2.6+i.d*.1;if(ima>0)i.m.position.copy(W(i.o,i.d,i.h))}else if(i.k==='feno'){i.m.position.copy(W(i.o,i.d,i.h));i.m.rotation.z=-4.6*Math.sin(t*.9+i.d)}else if(i.k==='ima'||i.k==='escudo')i.m.position.y=ground(i.d)+i.h+Math.sin(t*3+i.d)*.25;else if(i.k==='gas')i.m.position.y=ground(i.d)+i.h+Math.sin(t*4+i.d)*.2;
  camera(1-Math.exp(-(state==='run'?7:5)*dt));const L=land(),dx=cx(p.d+60)-cx(p.d);FU.forEach((f,i)=>f.visible=i===L);FU[L].position.set(cam.position.x-dx*1.6,cam.position.y-34,cam.position.z-420);
  const s0=tone(0),s1=tone(1),s=`linear-gradient(${s0.getStyle()},${s1.getStyle()} 60%)`;if(s!==sky){sky=s;scene.background=s0;scene.fog.color.copy(s1)}
  efeitos(dt);ren.render(scene,cam);toastT-=dt;$('toast').hidden=toastT<=0}
// ---------- interface ----------
function ui(){const r=state==='ready',f=state==='run';$('name').hidden=!r;$('dist').hidden=!f;$('sub').hidden=!r&&!f;$('bar').hidden=$('shop').hidden=!r;$('boost').hidden=$('gas').hidden=$('extra').hidden=$('pausar').hidden=!f;$('purse').hidden=f;$('mis').hidden=!r;$('hint').className=r?'baixo':f?'corrida':'';if(r)$('mis').innerHTML=missoes().map(([n],i)=>{const k=me().ok>>i&1;return`<li class="${k?'ok':''}">${n}${k?', feita':save.treino?'':`: +${money(premio())}`}</li>`}).join('');$('end').hidden=state!=='end';
  $('hint').hidden=!(r||state==='charge'||f&&save.runs<4);$('hint').textContent=r?'Segure o dedo na tela':'Arraste para os lados e segure o turbo';
  $('purse').textContent=(save.treino?'∞':money(save.moedas))+' moedas';$('name').textContent='Fase '+(me().fase+1);$('treino').textContent='Treino infinito: '+(save.treino?'ligado':'desligado');$('treino').setAttribute('aria-pressed',save.treino);$('skip').hidden=!save.treino;$('back').hidden=!save.treino||!me().fase;
  $('snd').textContent=save.snd?'Som':'Mudo';$('snd').setAttribute('aria-pressed',save.snd);
  if(r){$('sub').textContent=`${carName()}, ${LANDS[land()].n}. Meta: ${fmt(goal())} m`;
    $('shop').innerHTML=UPS.map(([k,n,d])=>{const v=me()[k],m=!save.treino&&v>=MAX,ok=!m&&(save.treino||save.moedas>=cost(k));return`<button id="up-${k}" class="${ok?'ok':''}" aria-disabled="${!ok}"><b>${n}</b><span>${d}</span><em aria-label="nível ${v}">${v>MAX?'nível '+v:[1,2,3,4,5].map(i=>`<u class="${i<=v?'on':''}"></u>`).join('')}</em><i>${m?'completo':save.treino?'grátis':money(cost(k))}</i></button>`}).join('')}}
$('treino').onclick=()=>{save.treino=!save.treino;store();reset()};$('skip').onclick=()=>{nextPhase();store();reset()};$('back').onclick=()=>{nextPhase(-1);store();reset()};
$('shop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.id.slice(3);if(!save.treino){if(me()[k]>=MAX||save.moedas<cost(k)){beep(150,.1,'triangle');return}save.moedas-=cost(k)}me()[k]++;store();const antes=est;build();if(est>antes){say(est===3?'Montagem máxima!':'Nova montagem!');[523,659,880].forEach((f,i)=>setTimeout(()=>beep(f,.16),200+i*90))}shake=.25;fuelMax=fuel=tank();for(let i=0;i<8;i++)puff((i%2?1:-1)*rnd(1.7,2.6),p.y+rnd(0,2),p.d+1,'#ffd166',.16);beep(587,.1);setTimeout(()=>beep(880,.12),80);ui();$(b.id).focus({preventScroll:true})});
$('again').onclick=reset;$('snd').onclick=()=>{save.snd=!save.snd;store();ui();beep(520,.08)};
let ac;
function beep(f,d,type='sine',to){if(!save.snd)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{});const o=ac.createOscillator(),v=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);v.gain.setValueAtTime(.08,n);v.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(v).connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
$('capa').src=ARTE.capa;$('jogar').onclick=()=>{$('splash').remove();beep(440,.15,'triangle',880)};
let mot=null;function ronco(){const on=state==='run'&&!pausa&&save.snd;if(!mot){if(!on||!ac)return;try{const a=ac.createOscillator(),b=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();a.type='sawtooth';b.type='square';f.type='lowpass';g.gain.value=0;a.connect(f);b.connect(f);f.connect(g).connect(ac.destination);a.start();b.start();mot={a,b,f,g}}catch(e){return}}
  const n=ac.currentTime,q=(turbo||keys.Space)&&fuel>0,h=38+p.v*1.9+(q?22:0)+(p.g?0:14);mot.a.frequency.setTargetAtTime(h,n,.05);mot.b.frequency.setTargetAtTime(h*.503,n,.05);mot.f.frequency.setTargetAtTime(240+p.v*13+(q?500:0),n,.08);mot.g.gain.setTargetAtTime(on?(fuel>0?.05:.016):0,n,.08)}
const pausar=v=>{pausa=v&&state==='run';joy=null;turbo=false;keys={};$('pausa').hidden=!pausa;ronco()};
$('pausar').onclick=()=>pausar(true);$('segue').onclick=()=>pausar(false);$('sair').onclick=()=>{pausar(false);reset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar(true)});
const charge=()=>{state='charge';ct=pw=0;ui()};
const cv=$('c'),R=58;let pid=null;
cv.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;cv.setPointerCapture(pid);if(state==='ready')charge();else if(state==='run')joy={x:e.clientX,sx:0}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!joy)return;let dx=e.clientX-joy.x;if(Math.abs(dx)>R){joy.x+=dx-Math.sign(dx)*R;dx=Math.sign(dx)*R}joy.sx=dx/R});
const up=e=>{if(e.pointerId!==pid)return;pid=null;joy=null;if(state==='charge'){if(e.type==='pointerup'&&ct>.15)launch();else{state='ready';ui()}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const bo=$('boost');bo.addEventListener('pointerdown',e=>{turbo=true;bo.setPointerCapture(e.pointerId);if(fuel>0)beep(180,.3,'sawtooth',360)});for(const x of['pointerup','pointercancel','lostpointercapture'])bo.addEventListener(x,()=>turbo=false);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(state!=='run'&&e.target.closest&&e.target.closest('button'))return;if(!/^(Arrow|Space)/.test(e.code))return;e.preventDefault();if(e.repeat)return;if(e.code==='Space'&&state==='ready')return charge();if(e.code==='Space'&&state==='end')return reset();keys[e.code]=true});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'&&state==='charge'&&pid===null)launch()});addEventListener('blur',()=>{keys={};turbo=false});
let last=0,lentos=0,quadros=0;
function frame(n){const dt=Math.min(.05,(n-last)/1000||0);const real=n-last;last=n;if(state==='run'&&!pausa&&real<200){quadros++;lentos+=real;if(quadros>=50){if(lentos/quadros>23&&nit>1){nit=Math.max(1,nit-.4);resize()}quadros=lentos=0}}
  if(!pausa)for(let r=dt;r>0;r-=.0125)step(Math.min(r,.0125));draw(pausa?0:dt);ronco();
  if(state==='charge')$('hint').textContent=`Solte no máximo: ${Math.round(pw*100)}%`;
  if(state==='run'){$('dist').textContent=fmt(Math.max(0,p.d-START))+' m';$('sub').textContent=`${fmt(p.v*3.6)} km/h, faltam ${fmt(Math.max(0,goal()-p.d+START))} m`;const g=clamp(fuel/fuelMax,0,1);bo.style.setProperty('--f',g*100+'%');$('gas').style.setProperty('--g',g*100+'%');$('gas').className=g<.25?'baixo':'';const x=Math.min(5,1+Math.floor(combo/8));$('extra').textContent=`${fmt(coins)} moedas`+(x>1?`, combo x${x}`:'')+(ima>0?`, ímã ${Math.ceil(ima)} s`:'')}
  requestAnimationFrame(frame)}
const start=d=>{load(d&&d.save);if(d&&d.save)$('splash')?.remove();reset();requestAnimationFrame(frame)};
window.claude?.hot?.snapshot?.(()=>({save}));
/*TESTE*/
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}}
