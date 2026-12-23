/* ---------- 까치 마을 en 3D · version 2 (23 déc.) ----------
   three.js r188 (licence MIT), chargé seulement à l'ouverture du village, avec une import map (three, three/addons/).
   Paysage : vallée et rizières en terrasses, rivière, collines boisées, chaînes de montagnes dans la brume, vrai ciel avec nuages.
   Hanok : toits 기와 avec relief des tuiles, arêtiers, mortier blanc du faîtage, chevrons sous l'avant-toit, portes à croisillons,
   véranda 툇마루, cheminée qui fume. Ombres de contact sous chaque objet. Qualité HD (ordinateur) : halo, effet maquette, vignettage.
   Quartiers des grandes époques autour des remparts (un par tampon du voyage). 까치 vole au-dessus du village. */
(()=>{
let T=null,SKY=null,PP=null,V3=null,V3load=null,V3FAIL=false,V3GL=null;
function webglOK(){if(V3GL!==null)return V3GL;try{const c=document.createElement("canvas");V3GL=!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){V3GL=false}return V3GL}
const v3dOn=()=>webglOK()&&!V3FAIL&&!(S.cfg&&S.cfg.v2d);
const v3HD=()=>S.cfg&&S.cfg.v3q?S.cfg.v3q==="hd":innerWidth>=1000;
const V3POS={hanok:[0,-7,0],seodang:[17,-11,-.35],jangdok:[-11,-2,.25],jeongja:[-19,9,.5],pond:[-7,13,0],pagoda:[-16,-15,.2],market:[15,8,-.55],gate:[0,25,0]};
const ERA3={ganghwa:[-43,-25,.9,"선사 시대","Préhistoire · dolmens et huttes"],gongju:[-21,-46,.4,"백제","Baekje · pagode et tombe royale"],gyeongju:[9,-50,-.2,"신라","Silla · observatoire et tumulus"],
 seoul:[36,-36,-.8,"조선 궁궐","Joseon · le palais royal"],suwon:[51,-3,-1.5,"조선 후기 · 화성","Fin de Joseon · la forteresse de Suwon"],daejeon:[42,24,-2.3,"현대","Corée moderne · la tour Hanbit"],
 busan:[-26,37,.1,"임진왜란","Guerre d'Imjin · le bateau-tortue"],jeju:[-50,6,1.7,"탐라","Tamna · les dol hareubang"]};
const SEA={
 spring:{fog:0xc9dbe6,grass:[0x86ad5c,0x6c9848,0xa7bd62],forest:[0x2f5a2c,0x3f6e35,0x4d7a3a],rock:0x7d776c,sun:[0xfff1da,3.3],hemi:[0xd8ecff,0x5b6e3c,.9],leaf:0x4c8a3a,pine:0x2c5e34,path:0xcdb48c,water:0x5b8fa8,paddy:"sprout",exp:1,ray:1.7,cloud:.42,el:34},
 cherry:{fog:0xe3d8df,grass:[0x8cb563,0x73a04d,0xa3c06e],forest:[0x3a6534,0x4a7a3c,0xe7a9c0],rock:0x857e72,sun:[0xfff0e2,3.2],hemi:[0xffe6f0,0x5b6e3c,.95],leaf:0xf2b3c9,pine:0x2c5e34,path:0xd4c19b,water:0x6a9ab2,paddy:"sprout",exp:1.03,ray:1.6,cloud:.38,el:36},
 autumn:{fog:0xe2d4bc,grass:[0xa69a55,0x8f8642,0xb8a764],forest:[0xa8431f,0xd2762a,0xc9a23a,0x4d6a35],rock:0x8c7a62,sun:[0xffdcae,3.1],hemi:[0xffe9cc,0x6e5a34,.95],leaf:0xd2702c,pine:0x31573a,path:0xd3bf98,water:0x5a8aa0,paddy:"gold",exp:1,ray:1.25,cloud:.3,el:26},
 winter:{fog:0xdfe7ef,grass:[0xf1f5f9,0xe3eaf1,0xf7f9fb],forest:[0x2c4a3c,0x3b5a4a,0xe9eef3],rock:0xb9c0c8,sun:[0xf4f7ff,2.8],hemi:[0xeaf2ff,0x9aa6b2,1.1],leaf:null,pine:0x29503f,path:0xc4bcae,water:0xb7d0de,paddy:"snow",exp:1.05,ray:2.3,cloud:.62,el:22,snow:true},
 night:{fog:0x0e1528,grass:[0x86ad5c,0x6c9848,0x9bb866],forest:[0x2f5a2c,0x3f6e35,0x4d7a3a],rock:0x7d776c,sun:[0xb4c6ff,1.1],hemi:[0x4a5a96,0x18241a,.6],leaf:0x4c8a3a,pine:0x2c5e34,path:0xb5a07c,water:0x24405c,paddy:"water",exp:1.45,night:true}};
const sea=()=>SEA[typeof vScene==="function"?vScene():"spring"]||SEA.spring;

/* ---------- bruit, textures ---------- */
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1};
const fbm=(x,z,o)=>{let a=0,m=1,f=1,n=0;for(let i=0;i<o;i++){a+=m*vn(x*f+i*17.3,z*f-i*9.1);n+=m;m*=.5;f*=2.03}return a/n};
const ridged=(x,z,o)=>{let a=0,m=1,f=1,n=0;for(let i=0;i<o;i++){a+=m*(1-Math.abs(vn(x*f+i*7.7,z*f+i*3.1)));n+=m;m*=.5;f*=2.1}return a/n};
const sstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
let TX=null;
function ctex(w,h,draw,o){o=o||{};const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(!o.linear)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;if(o.rep)t.repeat.set(o.rep[0],o.rep[1]);t.anisotropy=8;return t}
function ntex(w,h,hf,str){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),im=g.createImageData(w,h),H=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)H[y*w+x]=hf(x,y);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=H[y*w+(x+w-1)%w],r=H[y*w+(x+1)%w],u=H[((y+h-1)%h)*w+x],d=H[((y+1)%h)*w+x];const nx=(l-r)*str,ny=(d-u)*str,nz=1,n=Math.hypot(nx,ny,nz),i=(y*w+x)*4;im.data[i]=(nx/n*.5+.5)*255;im.data[i+1]=(ny/n*.5+.5)*255;im.data[i+2]=(nz/n*.5+.5)*255;im.data[i+3]=255}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function tex(){if(TX)return TX;let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const tileH=(x,y)=>.5+.5*Math.cos((x%32)/32*Math.PI*2)+.45*((y%32)/32);
 const blockH=(x,y)=>{const row=Math.floor(y/16),off=row%2?16:0,bx=(x+off)%32,by=y%16;return (bx<2||by<2)?0:.8+.2*Math.sin(x*.7+y*.3)};
 const stones=[];for(let i=0;i<70;i++)stones.push([R()*128,R()*64,5+R()*9,4+R()*6]);
 const stoneH=(x,y)=>{let m=0;for(const [sx,sy,rx,ry] of stones){for(const dx of [-128,0,128])for(const dy of [-64,0,64]){const ex=(x-sx-dx)/rx,ey=(y-sy-dy)/ry,d=ex*ex+ey*ey;if(d<1)m=Math.max(m,Math.sqrt(1-d))}}return m};
 TX={
  tileC:ctex(64,64,(g,w,h)=>{for(let x=0;x<w;x++){const k=.5+.5*Math.cos((x%32)/32*Math.PI*2),v=Math.round(46+k*30);g.fillStyle=`rgb(${v+2},${v+2},${v+4})`;g.fillRect(x,0,1,h)}for(let y=0;y<h;y+=32){g.fillStyle="rgba(0,0,0,.28)";g.fillRect(0,y,w,3)}for(let i=0;i<40;i++){g.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},255,${R()*.05})`;g.fillRect(R()*w,R()*h,4,6)}}),
  tileN:ntex(64,64,tileH,2.2),
  paper:ctex(64,128,(g,w,h)=>{g.fillStyle="#f4ecda";g.fillRect(0,0,w,h);g.strokeStyle="#6b4426";g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.lineWidth=1.8;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}for(let i=1;i<10;i++){g.beginPath();g.moveTo(0,i*h/10);g.lineTo(w,i*h/10);g.stroke()}}),
  plaster:ctex(64,64,(g,w,h)=>{g.fillStyle="#f1ece1";g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.fillStyle=`rgba(90,70,40,${R()*.05})`;g.fillRect(R()*w,R()*h,2+R()*3,2+R()*3)}}),
  wood:ctex(64,256,(g,w,h)=>{g.fillStyle="#8a5a35";g.fillRect(0,0,w,h);for(let i=0;i<34;i++){g.strokeStyle=`rgba(${R()<.5?40:150},${R()<.5?25:95},15,${.15+R()*.2})`;g.lineWidth=.5+R()*2;g.beginPath();const x=R()*w;g.moveTo(x,0);g.bezierCurveTo(x+R()*6-3,h*.3,x+R()*6-3,h*.7,x+R()*4-2,h);g.stroke()}}),
  stoneC:ctex(64,64,(g,w,h)=>{g.fillStyle="#6f6a62";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){const off=(y/16)%2?16:0;for(let x=-32;x<w;x+=32){const v=150+R()*55|0;g.fillStyle=`rgb(${v},${v-3},${v-10})`;g.fillRect(x+off+2,y+2,28,12)}}}),
  stoneN:ntex(64,64,blockH,3),
  wallC:ctex(128,64,(g,w,h)=>{g.fillStyle="#6e665a";g.fillRect(0,0,w,h);for(const [sx,sy,rx,ry] of stones){const v=130+R()*80|0;g.fillStyle=`rgb(${v},${v-6},${v-16})`;for(const dx of [-128,0,128]){g.beginPath();g.ellipse(sx+dx,sy,rx,ry,0,0,7);g.fill()}}}),
  wallN:ntex(128,64,stoneH,2.5),
  grass:ctex(256,256,(g,w,h)=>{g.fillStyle="#d8d8d8";g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const v=205+R()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*w,R()*h,1+R()*2,2+R()*4)}}),
  grassN:ntex(128,128,(x,y)=>fbm(x/9,y/9,3)*.6+fbm(x/2.5,y/2.5,2)*.4,4),
  waterN:ntex(128,128,(x,y)=>Math.sin(x/128*Math.PI*6+fbm(x/16,y/16,3)*3)*.5+fbm(x/6,y/6,3)*.6,6),
  dan:ctex(64,16,(g,w,h)=>{const cs=["#2f7d6b","#c8402e","#e9d38a","#2f7d6b","#1f4e9c","#c8402e"];for(let i=0;i<8;i++){g.fillStyle=cs[i%cs.length];g.fillRect(i*8,0,8,h)}g.fillStyle="rgba(255,255,255,.25)";g.fillRect(0,0,w,3)}),
  blob:ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(0,0,0,.85)");gr.addColorStop(.45,"rgba(0,0,0,.5)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)}),
  soft:ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)}),
  pathA:ctex(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.25,"rgba(255,255,255,.95)");gr.addColorStop(.75,"rgba(255,255,255,.95)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(0,0,0,${R()*.25})`;g.fillRect(R()*w,R()*h,2,2)}}),
  paddy:{}};
 return TX}
function paddyTex(kind){const tx=tex();if(tx.paddy[kind])return tx.paddy[kind];let seed=3;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 return tx.paddy[kind]=ctex(128,128,(g,w,h)=>{
  if(kind==="water"||kind==="sprout"){g.fillStyle=kind==="water"?"#566f62":"#6f8f4c";g.fillRect(0,0,w,h);for(let y=3;y<h;y+=6)for(let x=2;x<w;x+=5){g.fillStyle=kind==="water"?"rgba(120,175,70,.95)":"rgba(80,150,55,1)";g.fillRect(x+R(),y+R(),kind==="water"?2.5:4,kind==="water"?3:5)}}
  else if(kind==="gold"){g.fillStyle="#c9a23c";g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const v=R();g.fillStyle=v<.5?"#e0bb52":v<.8?"#b38a2e":"#8d7a3a";g.fillRect(R()*w,R()*h,1.5,3)}}
  else{g.fillStyle="#f3f6f9";g.fillRect(0,0,w,h);for(let y=6;y<h;y+=10)for(let x=0;x<w;x+=3){g.fillStyle=`rgba(120,100,70,${R()*.5})`;g.fillRect(x,y+R()*2,1.2,2)}}})}

/* ---------- matériaux et outils ---------- */
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
const GC=new Map();const geo=(k,f)=>{if(!GC.has(k)){const g=f();g.userData.keep=1;GC.set(k,g)}return GC.get(k)};
function mesh(g,m,cast=true,recv=true){const x=new T.Mesh(g,m);x.castShadow=cast;x.receiveShadow=recv;return x}
function box(w,h,d,m,x=0,y=0,z=0){const b=mesh(geo(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d)),m);b.position.set(x,y,z);return b}
function cyl(r1,r2,h,m,x=0,y=0,z=0,seg=12){const b=mesh(geo(`c${r1},${r2},${h},${seg}`,()=>new T.CylinderGeometry(r1,r2,h,seg)),m);b.position.set(x,y,z);return b}
const W=()=>mat("wood",()=>M(0x7a4e2c,{map:tex().wood,roughness:.75}));
const WD=()=>mat("wooddk",()=>M(0x5b3a22,{map:tex().wood,roughness:.8}));
const RED=()=>mat("red",()=>M(0x8e2e22,{map:tex().wood,roughness:.6}));
const STONE=(rx,ry)=>mat("stone"+rx+"_"+ry,()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(rx,ry);n.repeat.set(rx,ry);t.needsUpdate=n.needsUpdate=true;return M(0xd8d2c6,{map:t,normalMap:n,roughness:.95})});
const GRANITE=()=>mat("granite",()=>M(0xc9c3b8,{map:tex().stoneC,normalMap:tex().stoneN,normalScale:new T.Vector2(.5,.5),roughness:.95}));
const SNOW=()=>mat("snow",()=>M(0xf8fbff,{roughness:.9}));
const DARK=()=>mat("dark",()=>M(0x2c1d12));
function blob(w,d,op){const m=new T.Mesh(geo("plane1",()=>new T.PlaneGeometry(1,1)),mat("blob"+(op||.6),()=>new T.MeshBasicMaterial({map:tex().blob,transparent:true,depthWrite:false,opacity:op||.6,color:0x000000,polygonOffset:true,polygonOffsetFactor:-2})));m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.y=.05;m.renderOrder=1;return m}

/* ---------- toit de tuiles 기와 ---------- */
function roofGeo(L,D,H,over,up,ridge){const N=80,NV=14,pos=[],uv=[],idx=[],sx=L/2+over,sz=D/2+over,rl=L/2*ridge,ring=[];
 const per=2*(2*sx+2*sz),slope=Math.hypot(sz,H);
 for(let i=0;i<=NV;i++){const v=i/NV,a=sx*(1-v)+rl*v+.05,b=sz*(1-v)+.05*v,y=H*Math.pow(v,1.45),r=[];
  for(let j=0;j<=N;j++){const t=j/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),x=a*Math.sign(c)*Math.pow(Math.abs(c),.22),z=b*Math.sign(s)*Math.pow(Math.abs(s),.22);
   const corner=Math.pow(Math.abs(Math.sin(2*t)),3),ends=Math.pow(Math.abs(x)/sx,2.2),yy=y+up*Math.pow(1-v,2)*(ends*.55+corner*.9);
   pos.push(x,yy,z);uv.push(j/N*per/.75,v*slope/.8);r.push(new T.Vector3(x,yy,z))}ring.push(r)}
 for(let i=0;i<NV;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const ep=[],euv=[],ei=[];for(let j=0;j<=N;j++){const p=ring[0][j];ep.push(p.x,p.y,p.z,p.x*.965,p.y-.34,p.z*.965);euv.push(j/N*26,0,j/N*26,1)}
 for(let j=0;j<N;j++){const a=j*2;ei.push(a,a+1,a+2,a+1,a+3,a+2)}
 const e=new T.BufferGeometry();e.setAttribute("position",new T.Float32BufferAttribute(ep,3));e.setAttribute("uv",new T.Float32BufferAttribute(euv,2));e.setIndex(ei);e.computeVertexNormals();
 const hips=[N/8,3*N/8,5*N/8,7*N/8].map(j=>ring.map(r=>r[Math.round(j)].clone().add(new T.Vector3(0,.1,0))));
 return {g,e,ring,hips,rl,H,N}}
function roof(L,D,H,over,up,o){o=o||{};const s=sea(),tx=tex(),R=roofGeo(L,D,H,over,up,o.ridge==null?.55:o.ridge),G=new T.Group();
 const rm=s.snow?mat("roofS",()=>M(0xf4f7fa,{normalMap:tx.tileN,normalScale:new T.Vector2(.35,.35),roughness:.9,side:T.DoubleSide})):mat("roof",()=>M(0xffffff,{map:tx.tileC,normalMap:tx.tileN,normalScale:new T.Vector2(1.3,1.3),roughness:.78,envMapIntensity:.45,side:T.DoubleSide}));
 G.add(mesh(R.g,rm));
 G.add(mesh(R.e,o.dan?mat("dan",()=>M(0xffffff,{map:tx.dan,side:T.DoubleSide})):mat("eave",()=>M(0x4b3220,{side:T.DoubleSide})),false));
 const inst=new T.InstancedMesh(geo("rafter",()=>new T.CylinderGeometry(.07,.07,1,6)),o.dan?mat("rafD",()=>M(0x2f7d6b,{roughness:.6})):WD(),R.N),d=new T.Object3D(),upv=new T.Vector3(0,1,0);
 for(let j=0;j<R.N;j++){const p0=R.ring[0][j],p1=R.ring[3][j],dir=p0.clone().sub(p1),len=dir.length()*.95+.25;dir.normalize();const mid=p1.clone().lerp(p0,.55).add(dir.clone().multiplyScalar(.1));mid.y-=.2;
  d.position.copy(mid);d.quaternion.setFromUnitVectors(upv,dir);d.scale.set(1,len,1);d.updateMatrix();inst.setMatrixAt(j,d.matrix)}
 inst.castShadow=false;G.add(inst);
 const dark=s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55}));
 if(R.rl>.3){const pts=[];for(let k=0;k<=12;k++){const u=k/12*2-1;pts.push(new T.Vector3(u*(R.rl+.55),R.H+.2+Math.pow(Math.abs(u),5)*.55,0))}
  G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,.22,10,false),dark));
  G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.clone().add(new T.Vector3(0,-.28,0)))),30,.2,10,false),mat("mortar",()=>M(0xf2efe8,{roughness:.8}))))}
 else G.add(cyl(.14,.26,.55,dark,0,R.H+.25,0));
 for(const h of R.hips){const c=new T.CatmullRomCurve3(h.filter((_,i)=>i%2===0||i===h.length-1));G.add(mesh(new T.TubeGeometry(c,24,.11,6,false),dark,true,false))}
 return G}

/* ---------- pièces de construction ---------- */
function gidan(w,d,h){return box(w,h,d,STONE(Math.max(1,Math.round(w/2)),1),0,h/2,0)}
function lantern(x,y,z,G,lights){const s=sea(),body=mat("lanR"+(s.night?"n":""),()=>M(0xc8202e,{emissive:s.night?0xff7a2a:0,emissiveIntensity:s.night?2.4:0,roughness:.6})),blue=mat("lanB",()=>M(0x1f3e8c,{roughness:.6}));
 G.add(cyl(.26,.26,.55,body,x,y,z,14));G.add(cyl(.27,.27,.12,blue,x,y+.33,z,14));G.add(cyl(.27,.27,.1,blue,x,y-.32,z,14));G.add(cyl(.015,.015,.5,WD(),x,y+.64,z,4));
 if(s.night&&lights)lights.push([x,y,z,G])}
function hall(L,D,Hw,bays,o){o=o||{};const s=sea(),tx=tex(),G=new T.Group(),base=o.base||.9,post=o.red?RED():W();
 G.add(gidan(L+1.7,D+1.7,base));const fl=base+.42,top=base+Hw;
 if(!o.noFloor)G.add(box(L+.3,.42,D+.3,WD(),0,base+.21,0));
 for(let i=0;i<=bays;i++)for(const z of [-D/2,D/2])G.add(cyl(.17,.19,Hw,post,-L/2+i*L/bays,base+Hw/2,z,10));
 for(const x of [-L/2,L/2])G.add(cyl(.17,.19,Hw,post,x,base+Hw/2,0,10));
 if(!o.open){const pl=mat("plaster",()=>M(0xffffff,{map:tx.plaster,roughness:.95})),win=mat("paper"+(s.night?"n":""),()=>M(0xffffff,{map:tx.paper,roughness:.9,emissive:s.night?0xffb057:0,emissiveIntensity:s.night?1.6:0,emissiveMap:s.night?tx.paper:null}));
  const wh=top-fl-.25,mid=fl+wh*.42;
  G.add(box(L-.1,wh,D-.25,pl,0,fl+wh/2,0));
  for(let i=0;i<bays;i++){const x=-L/2+(i+.5)*L/bays,bw=L/bays,isDoor=bays>=3?(i>0&&i<bays-1):i===0;if(o.maru&&i===Math.floor(bays/2)){G.add(box(bw*.9,wh*.96,.1,DARK(),x,fl+wh/2,D/2-.1));continue}
   const ph=isDoor?wh*.9:wh*.52,py=isDoor?fl+wh*.47:mid+(wh*.58)/2+.02;
   const p=mesh(geo(`pane${(bw*.78).toFixed(2)},${ph.toFixed(2)}`,()=>new T.PlaneGeometry(bw*.78,ph)),win,false);p.position.set(x,py,D/2-.11);G.add(p);
   if(!isDoor){const p2=p.clone();p2.position.z=-D/2+.11;p2.rotation.y=Math.PI;G.add(p2)}}
  G.add(box(L,.16,.2,WD(),0,mid,D/2-.08));G.add(box(L,.16,.2,WD(),0,mid,-D/2+.08));
  if(o.hwabang)for(const x of [-L/2+.06,L/2-.06])G.add(box(.25,wh*.42,D-.2,STONE(2,1),x,fl+wh*.21,0))}
 G.add(box(L+.5,.32,.32,W(),0,top-.16,D/2));G.add(box(L+.5,.32,.32,W(),0,top-.16,-D/2));
 if(!o.noFloor&&!o.open){G.add(box(L+.3,.16,1,W(),0,fl-.08,D/2+.55));G.add(box(1.6,.3,.7,GRANITE(),0,base,D/2+1.55))}
 const r=roof(L,D,o.rh||2.2,o.over||1.6,o.up||1,{dan:o.dan,ridge:o.ridge});r.position.y=top;G.add(r);
 if(o.chimney){const c=new T.Group();c.add(box(.75,2.2,.75,STONE(1,2),0,1.1,0));c.add(box(1,.18,1,mat("ridgeT",()=>M(0x2a2d33)),0,2.25,0));c.position.set(L/2+1.6,0,-D/2-.9);G.add(c);c.userData.smoke=new T.Vector3(0,2.5,0)}
 return G}
function onggi(sz){const pts=[];for(let i=0;i<=14;i++){const t=i/14,r=(Math.sin(t*Math.PI)*.42+.18)*(t<.15?(.7+t*2):1);pts.push(new T.Vector2(Math.max(.05,r),t*1.05))}pts.push(new T.Vector2(.2,1.1));
 const G=new T.Group(),s=sea();const b=mesh(geo("onggi",()=>new T.LatheGeometry(pts,20)),mat("onggi",()=>M(0x4a2817,{roughness:.22,metalness:.08})));b.scale.setScalar(sz);G.add(b);
 const lid=mesh(geo("onggiL",()=>new T.CylinderGeometry(.27,.31,.08,20)),s.snow?SNOW():mat("onggi",()=>M(0x4a2817,{roughness:.22})));lid.position.y=1.12*sz;lid.scale.setScalar(sz);G.add(lid);
 if(s.snow){const sn=mesh(geo("snowcap",()=>new T.SphereGeometry(.3,12,6,0,Math.PI*2,0,Math.PI/2)),SNOW());sn.scale.set(sz,sz*.4,sz);sn.position.y=1.16*sz;G.add(sn)}return G}

/* ---------- arbres ---------- */
function clumpGeo(k){return geo("clump"+k,()=>{const g=new T.SphereGeometry(1,16,12),p=g.attributes.position,v=new T.Vector3(),col=[];
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.22*fbm(v.x*1.6+k*3.1,v.z*1.6+v.y*1.3,3)+.08*vn(v.x*5+k,v.y*5-k);v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z);const sh=.62+.38*Math.min(1,Math.max(0,v.y*.6+.45))+.08*vn(v.x*7,v.z*7);col.push(sh,sh,sh)}
 g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g})}
const leafM=c=>mat("leaf"+c,()=>M(c,{vertexColors:true,roughness:.92}));
const bark=()=>mat("bark",()=>M(0x6b3f26,{map:tex().wood,roughness:.95}));
const barkR=()=>mat("barkR",()=>M(0x8a4a2a,{map:tex().wood,roughness:.9}));
function branch(G,pts,r,m){G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),16,r,7,false),m))}
function pine(sc){const s=sea(),G=new T.Group(),lm=leafM(s.pine),k=Math.floor(sc*10)%5;
 branch(G,[[0,0,0],[.3,2,.1],[-.2,4,0],[.4,6,.2],[.1,7.4,0]],.32,barkR());branch(G,[[.2,5,.1],[1.4,5.8,.3],[2.4,6.2,.4]],.12,barkR());branch(G,[[-.1,4.4,0],[-1.3,5,-.2],[-2.2,5.3,-.4]],.11,barkR());
 [[0,7.6,0,2.1,.5],[2.5,6.4,.4,1.5,.45],[-2.3,5.5,-.4,1.4,.45],[.6,8.5,.2,1.3,.5]].forEach(([x,y,z,r,f],i)=>{const c=mesh(clumpGeo((k+i)%6),lm);c.scale.set(r,r*f,r);c.position.set(x,y,z);G.add(c);
  if(s.snow){const sn=mesh(clumpGeo((k+i+2)%6),SNOW());sn.scale.set(r*.92,r*f*.45,r*.92);sn.position.set(x,y+r*f*.45,z);G.add(sn)}});
 G.scale.setScalar(sc);return G}
function leafy(sc,kind){const s=sea(),G=new T.Group(),k=Math.floor(sc*10)%5,cherry=kind==="cherry"&&vScene()==="cherry",col=cherry?0xf2b3c9:(s.leaf===0xf2b3c9?0x4c8a3a:s.leaf);
 branch(G,[[0,0,0],[.1,1.8,0],[-.1,3,.1]],.26,bark());branch(G,[[0,2.6,0],[1.2,3.6,.3],[1.8,4.4,.4]],.12,bark());branch(G,[[0,2.8,0],[-1.1,3.8,-.2],[-1.6,4.6,-.3]],.12,bark());branch(G,[[0,3,0],[.2,4.4,-.9]],.1,bark());
 if(col!==null)[[0,4.6,0,2],[1.6,4.3,.5,1.4],[-1.5,4.4,-.4,1.5],[.3,5.6,-.5,1.3],[-.4,4,1.1,1.2]].forEach(([x,y,z,r],i)=>{const c=mesh(clumpGeo((k+i)%6),leafM(col));c.scale.set(r,r*.85,r);c.position.set(x,y,z);G.add(c)});
 if(kind==="kaki"&&(vScene()==="autumn"||s.snow))for(let i=0;i<12;i++){const f=mesh(geo("kaki",()=>new T.SphereGeometry(.17,10,8)),mat("kaki",()=>M(0xf07c1f,{roughness:.45})),false);f.position.set(Math.cos(i*2.4)*1.6,4+Math.sin(i*1.7),Math.sin(i*2.4)*1.3);G.add(f)}
 G.scale.setScalar(sc);return G}
function zelkova(){const s=sea(),G=new T.Group(),col=s.leaf===null?null:(vScene()==="autumn"?0xc8862e:0x4c8a3a);
 branch(G,[[0,0,0],[.2,2,0],[0,4,.2]],.9,bark());[[3,6,1],[-3,6.4,-.8],[.8,6.8,-3],[-.6,6.2,3]].forEach(([x,y,z])=>branch(G,[[0,3.4,0],[x*.5,y*.8,z*.5],[x,y,z]],.32,bark()));
 if(col!==null)[[0,8.2,0,4],[3.4,7,1.2,3],[-3.3,7.3,-1,3.1],[1,7.6,-3.2,2.8],[-.8,7.2,3.2,2.8],[0,9.6,.3,2.6]].forEach(([x,y,z,r],i)=>{const c=mesh(clumpGeo(i%6),leafM(col));c.scale.set(r,r*.75,r);c.position.set(x,y,z);G.add(c)});
 const rope=mesh(geo("rope",()=>new T.TorusGeometry(1.05,.08,6,24)),mat("rope",()=>M(0xd9c79a)));rope.rotation.x=Math.PI/2;rope.position.y=1.6;G.add(rope);
 G.add(box(2.2,.5,1.2,GRANITE(),0,.25,1.8));G.add(blob(14,14,.45));return G}
function bamboo(n){const G=new T.Group(),s=sea(),m=mat("bamboo",()=>M(0x6f8f3a,{roughness:.5})),lm=leafM(s.snow?0x55703f:0x5c8a3a);
 for(let i=0;i<n;i++){const x=(hash(i,3)-.5)*5,z=(hash(i,7)-.5)*3,h=6+hash(i,9)*3;G.add(cyl(.09,.11,h,m,x,h/2,z,6));const c=mesh(clumpGeo(i%6),lm);c.scale.set(.8,1.6,.8);c.position.set(x,h-.6,z);G.add(c)}return G}

/* ---------- étiquettes ---------- */
function label(text,sub,color){const nt=sea().night,c=document.createElement("canvas"),g=c.getContext("2d");c.width=360;c.height=sub?120:80;
 g.shadowColor="rgba(0,0,0,.25)";g.shadowBlur=10;g.fillStyle=nt?"rgba(18,24,42,.82)":"rgba(255,255,255,.93)";g.beginPath();g.roundRect(8,8,344,c.height-16,26);g.fill();g.shadowBlur=0;
 g.fillStyle=color||"#1f4e9c";g.fillRect(28,c.height-14,304,4);g.fillStyle=nt?"#d9dde8":"#1d2330";g.textAlign="center";g.font="bold 40px 'Noto Sans KR','Apple SD Gothic Neo',sans-serif";g.fillText(text,180,sub?54:56);
 if(sub){g.font="26px -apple-system,'Segoe UI',sans-serif";g.fillStyle=nt?"#9aa3b8":"#5b6372";g.fillText(sub,180,94)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,sizeAttenuation:false,toneMapped:false}));const k=innerWidth<700?.1:.07;s.scale.set(k,k*c.height/360,1);s.renderOrder=20;return s}

/* ---------- les 8 bâtiments ---------- */
function model(id,lv,lights){const L=Math.max(1,lv),G=new T.Group(),s=sea();
 switch(id){
 case "hanok":G.add(hall(8.4,4.6,2.7,3,{chimney:true,hwabang:true}));if(L>=2){const w=hall(5.2,3.8,2.4,2,{hwabang:true});w.rotation.y=Math.PI/2;w.position.set(7,0,2.6);G.add(w)}
  if(L>=3){lantern(-2.4,3.25,2.95,G,lights);lantern(2.4,3.25,2.95,G,lights);const b=bamboo(14);b.position.set(-1,0,-6.5);G.add(b);const k=leafy(.85,"kaki");k.position.set(-7,0,-2.5);G.add(k)}break;
 case "seodang":{G.add(hall(6.4,4,2.5,3,{maru:true,chimney:L>=2}));const c=document.createElement("canvas");c.width=256;c.height=96;const g=c.getContext("2d");g.fillStyle="#24221f";g.fillRect(0,0,256,96);g.strokeStyle="#b08a3e";g.lineWidth=7;g.strokeRect(4,4,248,88);g.fillStyle="#e6c36a";g.font="bold 58px serif";g.textAlign="center";g.fillText("書堂",128,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const p=mesh(new T.PlaneGeometry(1.6,.6),new T.MeshStandardMaterial({map:t,roughness:.6}),false);p.position.set(0,3.2,2.2);G.add(p);
  if(L>=2){const p2=pine(.8);p2.position.set(5.6,0,-1.8);G.add(p2)}if(L>=3){const k=leafy(.75,"kaki");k.position.set(-5.4,0,1);G.add(k)}break}
 case "jeongja":{G.add(hall(3.8,3.8,2.5,1,{open:true,red:true,base:1.2,rh:2,over:1.4,up:1,dan:true,ridge:.06}));
  if(L>=2)for(const [x,z,ry] of [[0,1.9,0],[0,-1.9,0],[1.9,0,Math.PI/2],[-1.9,0,Math.PI/2]]){const r=box(3.8,.09,.09,RED(),x,1.95,z);r.rotation.y=ry;G.add(r);for(let i=-1;i<=1;i++)G.add(box(.06,.5,.06,RED(),x+(ry?0:i*1.1),1.7,z+(ry?i*1.1:0)))}
  if(L>=3){lantern(-1.7,3.2,1.7,G,lights);lantern(1.7,3.2,1.7,G,lights)}break}
 case "pagoda":{const gm=GRANITE();G.add(box(5.6,.7,5.6,gm,0,.35,0));G.add(box(4.5,.6,4.5,gm,0,1,0));let y=1.3;const n=1+2*L;
  for(let i=0;i<n;i++){const w=2.7-i*(1.1/n),bh=i===0?1.8:.78;G.add(box(w,bh,w,gm,0,y+bh/2,0));for(const sx of [-1,1])G.add(box(.18,bh,.18,gm,sx*w/2,y+bh/2,w/2));y+=bh;
   G.add(box(w+1.4,.24,w+1.4,gm,0,y+.12,0));G.add(box(w+.6,.2,w+.6,gm,0,y+.34,0));y+=.44;if(s.snow)G.add(box(w+1.3,.09,w+1.3,SNOW(),0,y-.18,0))}
  G.add(cyl(.12,.12,1.7,mat("finial",()=>M(0x8d8a82,{roughness:.6})),0,y+.85,0));[.3,.6,.9,1.2].forEach(h=>G.add(cyl(+(.3-h*.08).toFixed(3),+(.3-h*.08).toFixed(3),.09,mat("finial",()=>M(0x8d8a82)),0,y+h,0)));break}
 case "pond":{const rx=4.4+L*.8,rz=3+L*.5,wm=mat("pondW",()=>M(new T.Color(s.water).multiplyScalar(.55),{roughness:s.snow?.5:.12,metalness:s.snow?0:.2,normalMap:s.snow?null:tex().waterN,normalScale:new T.Vector2(.08,.08)}));
  const w=mesh(geo("disc",()=>new T.CircleGeometry(1,48)),wm,false,true);w.rotation.x=-Math.PI/2;w.scale.set(rx,rz,1);w.position.y=.07;G.add(w);
  const sm=mat("rock",()=>M(0x8f897e,{normalMap:tex().wallN,roughness:.95}));for(let i=0;i<38;i++){const a=i/38*Math.PI*2,r=mesh(geo("rk"+i%5,()=>new T.DodecahedronGeometry(.32+(i%5)*.07,1)),sm);r.position.set(Math.cos(a)*(rx+.25),.14,Math.sin(a)*(rz+.25));r.rotation.set(i,i*2,0);r.scale.y=.7;G.add(r)}
  if(!s.snow)[[0xf2793a],[0xfff4ea],[0xe8502e]].forEach(([c],i)=>{const k=mesh(geo("koi",()=>new T.CapsuleGeometry(.12,.45,4,8)),mat("koi"+c,()=>M(c,{roughness:.35})),false);k.rotation.z=Math.PI/2;k.userData.koi=[rx*.55,rz*.5,i*2.1];k.position.y=.02;G.add(k)});
  if(L>=2&&!s.snow)for(let i=0;i<8;i++){const p=mesh(geo("pad",()=>new T.CircleGeometry(.5,14,.3,Math.PI*1.85)),mat("lotus",()=>M(0x4f7d3a,{side:T.DoubleSide,roughness:.6})),false);p.rotation.x=-Math.PI/2;p.rotation.z=i;p.position.set(Math.cos(i*1.9)*rx*.62,.1,Math.sin(i*1.9)*rz*.58);G.add(p);
   if(i%3===0){const f=mesh(geo("lotusF",()=>new T.ConeGeometry(.2,.32,10)),mat("lotusf",()=>M(0xf3b2c8,{roughness:.5})),false);f.position.set(p.position.x,.28,p.position.z);f.rotation.x=Math.PI;G.add(f)}}
  if(L>=3){G.add(box(1.5,.28,+(rz*2+1.6).toFixed(2),GRANITE(),0,.38,0));[-1,1].forEach(z=>G.add(box(1.5,.42,.5,GRANITE(),0,.21,z*(rz+.5))))}break}
 case "jangdok":{G.add(gidan(7.4,3.8,.55));const n=2+L*2;for(let i=0;i<n;i++){const sz=i%3===0?1.05:.82,j=onggi(sz);j.position.set(-2.8+(i%5)*1.4,.55,(i<5?.75:-.85)+((i*13)%3-1)*.1);G.add(j)}break}
 case "market":{const cols=[0x2f4a7a,0xb5803a,0x7a3b2e,0x4d6b4a];for(let i=0;i<=L;i++){const S2=new T.Group();
   for(const [px,pz] of [[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]])S2.add(cyl(.08,.09,2.5,W(),px,1.25,pz,6));
   const cl=box(3.9,.06,2.9,mat("cloth"+i%4,()=>M(cols[i%4],{roughness:.95})),0,2.5,0);cl.rotation.x=-.12;S2.add(cl);
   S2.add(box(3.2,.12,1.6,W(),0,.92,.2));for(let k=0;k<3;k++){S2.add(cyl(.42,.32,.28,mat("basket",()=>M(0xc8a66a,{map:tex().wood})),-1+k,1.12,.3,14));
    for(let q=0;q<5;q++){const f=mesh(geo("fruit",()=>new T.SphereGeometry(.13,10,8)),mat("fr"+(k%3),()=>M([0xd9542b,0xe7a33a,0x5f8f3e][k%3],{roughness:.45})),false);f.position.set(-1+k+Math.cos(q*1.3)*.18,1.32+(q===4?.12:0),.3+Math.sin(q*1.3)*.18);S2.add(f)}}
   const j=onggi(.7);j.position.set(1.9,0,1.3);S2.add(j);S2.position.x=(i-L/2)*4.3;G.add(S2)}break}
 case "gate":{const sh=new T.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,4.6);sh.lineTo(-6,4.6);sh.lineTo(-6,0);const hole=new T.Path();hole.moveTo(-1.6,0);hole.lineTo(-1.6,2.3);hole.absarc(0,2.3,1.6,Math.PI,0,true);hole.lineTo(1.6,0);hole.lineTo(-1.6,0);sh.holes.push(hole);
  const eg=geo("gateG",()=>{const g=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});g.translate(0,0,-2);return g});G.add(mesh(eg,mat("gateSt",()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(.3,.3);n.repeat.set(.3,.3);t.needsUpdate=n.needsUpdate=true;return M(0xd8d2c6,{map:t,normalMap:n,roughness:.95})})));
  const up=hall(7,2.8,2,3,{open:true,red:true,base:4.6,rh:1.7,over:1.6,up:1,dan:true,noFloor:true});up.children[0].visible=false;G.add(up);
  if(L>=2){const up2=hall(5,2,1.5,2,{open:true,red:true,base:7.9,rh:1.5,over:1.4,up:.9,dan:true,noFloor:true});up2.children[0].visible=false;G.add(up2)}
  if(L>=3)[[-5.4,0xc8102e],[5.4,0x1f4e9c]].forEach(([x,c])=>{G.add(cyl(.06,.06,5,mat("pole",()=>M(0x555555)),x,7.1,1.2,6));const f=mesh(new T.PlaneGeometry(1.4,.9,8,1),mat("flag"+c,()=>M(c,{side:T.DoubleSide,roughness:.9})),false);f.position.set(x+(x<0?-.75:.75),9,1.2);f.userData.flag=1;G.add(f)});break}}
 return G}

/* ---------- quartiers d'époque ---------- */
function eraModel(id){const G=new T.Group(),s=sea(),gm=GRANITE(),rock=mat("dolmen",()=>M(0x8f897e,{normalMap:tex().wallN,roughness:1})),grass=mat("mound",()=>M(s.snow?0xeef3f8:s.grass[1],{map:tex().grass,roughness:1})),thatch=mat("thatch"+(s.snow?"s":""),()=>M(s.snow?0xf1f4f7:0xb89a5e,{map:tex().wood,roughness:1}));
 const hut=(x,z,r)=>{const g=new T.Group();g.add(mesh(geo("hutC"+r,()=>new T.ConeGeometry(r,r*1.5,14)),thatch).translateY(r*.75));g.add(box(.7,1,.1,DARK(),0,.5,+(r*.62).toFixed(2)));g.add(blob(r*2.6,r*2.6,.5));g.position.set(x,0,z);return g};
 const mound=(x,z,r)=>{const m=mesh(geo("mound"+r,()=>new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2)),grass);m.scale.y=.55;m.position.set(x,0,z);return m};
 switch(id){
 case "ganghwa":{G.add(box(.9,2,2.6,rock,-1.3,1,0));G.add(box(.9,2,2.6,rock,1.3,1,0));const cap=box(5.4,.7,4.2,rock,0,2.35,0);cap.rotation.z=.04;G.add(cap);G.add(blob(7,6,.5));G.add(hut(-6,3,2.2));G.add(hut(5.5,4,1.9));G.add(hut(-2,7,1.7));break}
 case "gongju":{G.add(box(6,.5,6,gm,0,.25,0));let y=.5;for(let i=0;i<5;i++){const w=+(3.2-i*.35).toFixed(2),bh=i===0?1.4:.55;G.add(box(w,bh,w,gm,0,y+bh/2,0));y+=bh;G.add(box(+(w+2).toFixed(2),.16,+(w+2).toFixed(2),gm,0,y+.08,0));y+=.16}
  G.add(cyl(.1,.1,1.2,gm,0,y+.6,0,8));G.add(mound(8,-2,4.2));G.add(box(1.4,1.6,.3,DARK(),8,.8,2.1));G.add(blob(8,8,.5));break}
 case "gyeongju":{const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new T.Vector2(2.6-1.3*Math.pow(t,.9)+(t>.9?.15:0),t*9))}pts.push(new T.Vector2(.01,9));
  G.add(mesh(geo("cheom",()=>new T.LatheGeometry(pts,32)),mat("cheomM",()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(6,6);n.repeat.set(6,6);t.needsUpdate=n.needsUpdate=true;return M(0xe3d9c3,{map:t,normalMap:n,roughness:.95})})));
  G.add(box(3.4,.5,3.4,gm,0,.25,0));G.add(box(2.3,.5,2.3,gm,0,9.2,0));G.add(box(.9,.9,.2,DARK(),0,4.6,2.1));G.add(blob(7,7,.55));
  G.add(mound(-9,4,5.5));G.add(mound(-3,10,4));G.add(mound(8,7,4.6));break}
 case "seoul":{G.add(box(16,.8,12,gm,0,.4,0));G.add(box(13,.8,9,gm,0,1.2,0));G.add(box(3,.8,2.5,gm,0,.4,7.2));G.add(box(2.4,.8,2,gm,0,1.2,5.6));
  const h=hall(10,5.2,3.4,5,{base:1.6,red:true,rh:2.6,over:2,up:1.2,dan:true,noFloor:true});h.children[0].visible=false;G.add(h);
  const r2=roof(8,3.6,1.9,1.7,1,{dan:true});r2.position.y=7.7;G.add(r2);G.add(box(7.6,1.3,4.2,RED(),0,7.3,0));
  for(const x of [-6,6]){const hz=new T.Group();hz.add(box(.9,.9,1.4,gm,0,.45,0));const hd=mesh(geo("haetae",()=>new T.SphereGeometry(.55,14,10)),gm);hd.position.set(0,1.2,.4);hz.add(hd);hz.position.set(x,0,8.8);G.add(hz)}G.add(blob(20,16,.45));break}
 case "suwon":{for(let i=-3;i<=3;i++){if(i===0)continue;G.add(box(4,4.2,3,gm,i*4,2.1,0));for(let k=0;k<2;k++)G.add(box(1.1,.9,3,mat("bricks",()=>M(0x5b5550,{normalMap:tex().stoneN})),i*4-1+k*2,4.65,0))}
  const sh=new T.Shape();sh.moveTo(-2.4,0);sh.lineTo(2.4,0);sh.lineTo(2.4,5);sh.lineTo(-2.4,5);sh.lineTo(-2.4,0);const hole=new T.Path();hole.moveTo(-1.2,0);hole.lineTo(-1.2,2.3);hole.absarc(0,2.3,1.2,Math.PI,0,true);hole.lineTo(1.2,0);hole.lineTo(-1.2,0);sh.holes.push(hole);
  G.add(mesh(geo("suwonG",()=>{const g=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});g.translate(0,0,-2);return g}),gm));const up=hall(4,2.6,1.7,2,{open:true,red:true,base:5,rh:1.6,over:1.3,up:.9,dan:true,noFloor:true});up.children[0].visible=false;G.add(up);
  const cr=new T.Group();[[-1.4,-1],[1.4,-1],[-1.4,1],[1.4,1]].forEach(([x,z])=>{const p=cyl(.1,.12,5,W(),+(x*.7).toFixed(2),2.5,+(z*.7).toFixed(2),6);p.rotation.z=-x*.06;p.rotation.x=z*.06;cr.add(p)});cr.add(box(2.6,.2,.2,W(),0,4.9,0));cr.add(cyl(.02,.02,2.4,DARK(),0,3.7,0,4));cr.add(box(1,.7,1,gm,0,2.2,0));cr.position.set(0,0,6);G.add(cr);G.add(blob(26,6,.45));break}
 case "daejeon":{const steel=mat("steel",()=>M(0xc9d0d8,{metalness:.55,roughness:.38,envMapIntensity:.6}));G.add(cyl(3.2,3.6,1,gm,0,.5,0,28));G.add(cyl(.9,1.3,16,steel,0,9,0,24));
  const sp=mesh(geo("hanbit",()=>new T.SphereGeometry(2.4,32,20)),mat("glass"+(s.night?"n":""),()=>M(0x7fa9c8,{metalness:.5,roughness:.2,envMapIntensity:.7,emissive:s.night?0x4a8ac0:0,emissiveIntensity:s.night?1.2:0})));sp.position.y=16.5;G.add(sp);
  const ring=mesh(geo("hring",()=>new T.TorusGeometry(3.2,.18,10,48)),steel);ring.position.y=16.5;ring.rotation.x=Math.PI/2.4;G.add(ring);G.add(cyl(.12,.05,5,steel,0,21.4,0,8));
  const dome=mesh(geo("dome",()=>new T.SphereGeometry(3.2,28,14,0,Math.PI*2,0,Math.PI/2)),mat("domeM",()=>M(0xe6e6e2,{roughness:.55})));dome.position.set(7,0,3);G.add(dome);G.add(blob(9,9,.5));const b2=blob(9,9,.45);b2.position.set(7,.05,3);G.add(b2);break}
 case "busan":{const hull=new T.Group(),wd=W();hull.add(box(9,1.4,3.4,wd,0,.7,0));hull.add(box(2,1.4,3.4,wd,5,.7,0));
  const shell=mesh(geo("shell",()=>new T.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2)),mat("shellM",()=>M(0x5a4a3a,{normalMap:tex().tileN,roughness:.85})));shell.scale.set(5,1.6,1.9);shell.position.y=1.4;hull.add(shell);
  for(let i=0;i<28;i++){const sp=mesh(geo("spike",()=>new T.ConeGeometry(.08,.5,5)),DARK(),false);const a=i/28*Math.PI*2;sp.position.set(Math.cos(a)*3.8,2.2+Math.sin(i)*.2,Math.sin(a)*1.3);hull.add(sp)}
  hull.add(box(1,1,.9,RED(),6.2,1.8,0));for(let i=0;i<8;i++){const o=box(.12,.12,2.6,wd,-3.5+i,.6,i%2?2.6:-2.6);o.rotation.x=(i%2?.5:-.5);hull.add(o)}
  hull.position.y=-.55;hull.userData.bob=1;G.add(hull);break}
 case "jeju":{const ba=mat("basalt",()=>M(0x3a3836,{normalMap:tex().wallN,roughness:1}));
  const har=(x,z)=>{const g=new T.Group();g.add(cyl(.55,.7,2.2,ba,0,1.1,0,12));const hh=mesh(geo("harH",()=>new T.SphereGeometry(.75,14,12)),ba);hh.position.y=2.7;g.add(hh);g.add(cyl(.55,.75,.5,ba,0,3.4,0,14));const nn=mesh(geo("harN",()=>new T.SphereGeometry(.2,8,6)),ba);nn.position.set(0,2.6,.72);g.add(nn);g.add(blob(2.4,2.4,.55));g.position.set(x,0,z);return g};
  G.add(har(-1.8,3));G.add(har(1.8,3));G.add(hut(0,-3,2.6));for(let a=0;a<Math.PI*2;a+=.42){if(Math.sin(a)>.85)continue;const r=box(1.6,1,.6,ba,Math.cos(a)*7,.5,Math.sin(a)*7);r.rotation.y=-a;G.add(r)}break}}
 return G}
function eras(){const G=new T.Group();for(const id of Object.keys(ERA3)){const [x,z,ry,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null,on=typeof hasStamp==="function"&&hasStamp(id),E=new T.Group();E.userData.era=id;E.position.set(x,0,z);E.rotation.y=ry;
  if(on){E.add(eraModel(id));const l=label(ko,fr.split(" · ")[0],"#8b2b20");l.position.set(0,id==="daejeon"?25:id==="gyeongju"?13:id==="seoul"?14:11,0);E.add(l)}
  else{E.add(cyl(.12,.12,2.4,W(),0,1.2,0,6));E.add(box(2.4,1.1,.12,mat("sign",()=>M(0xc8a66a,{map:tex().wood})),0,2.2,0));const l=label("🔒 "+ko,st?`tampon de ${st.ko}`:"","#8a8f99");l.position.set(0,5,0);l.scale.multiplyScalar(.85);E.add(l)}
  G.add(E)}return G}

/* ---------- paysage ---------- */
const riverZ=x=>37+5*Math.sin(x*.018)+2*Math.sin(x*.05+1);
function hgt(x,z){const r=Math.hypot(x,z);let h=.25*fbm(x*.03,z*.03,3);
 const t=sstep(66,130,r);h+=t*(14+26*fbm(x*.011+3,z*.011-2,4))+t*1.4*fbm(x*.3,z*.3,2);
 const m=sstep(170,330,r);h+=m*(55+120*ridged(x*.0055,z*.0055,5));
 const d=Math.abs(z-riverZ(x));if(r<200)h-=1.6*Math.exp(-(d*d)/25)*(1-t);
 return h}
const forestMask=(x,z,y)=>sstep(64,92,Math.hypot(x,z))*(1-sstep(95,150,y));
function mergeTree(kind){return geo("mt"+kind,()=>{const parts=[],m4=new T.Matrix4(),q=new T.Quaternion();
 const add=(g,pos,scale,shade)=>{const gg=g.index?g.toNonIndexed():g.clone();m4.compose(new T.Vector3(...pos),q,new T.Vector3(...scale));gg.applyMatrix4(m4);const n=gg.attributes.position.count,col=new Float32Array(n*3),src=gg.attributes.color;for(let i=0;i<n;i++){const v=src?src.getX(i):1;col[i*3]=col[i*3+1]=col[i*3+2]=v*shade}gg.setAttribute("color",new T.BufferAttribute(col,3));parts.push(gg)};
 const trunk=new T.CylinderGeometry(.18,.32,4,7);
 if(kind==="p"){add(trunk,[0,2,0],[1,1,1],.35);add(clumpGeo(1),[0,4.6,0],[2,.9,2],1);add(clumpGeo(2),[.9,3.6,.4],[1.4,.7,1.4],.95);add(clumpGeo(3),[-.7,5.6,-.2],[1.3,.7,1.3],1.05)}
 else{add(trunk,[0,2,0],[1,1,1],.35);add(clumpGeo(4),[0,4.4,0],[2.2,1.9,2.2],1);add(clumpGeo(5),[1,3.7,.6],[1.5,1.3,1.5],.92);add(clumpGeo(0),[-.9,3.9,-.5],[1.5,1.3,1.5],.96)}
 let n=0;parts.forEach(p=>n+=p.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3);let o=0;
 for(const p of parts){P.set(p.attributes.position.array,o*3);N.set(p.attributes.normal.array,o*3);Cc.set(p.attributes.color.array,o*3);o+=p.attributes.position.count}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setAttribute("color",new T.BufferAttribute(Cc,3));return g})}
function paddies(G){const s=sea(),top=s.paddy==="water"?mat("padW",()=>M(s.night?0x5d6a74:0xd8e4dc,{map:paddyTex("water"),roughness:.35,metalness:.1,envMapIntensity:.6})):mat("pad"+s.paddy,()=>M(0xe6ece0,{map:paddyTex(s.paddy),roughness:.95,envMapIntensity:.5}));
 const dike=mat("dike"+(s.snow?"s":""),()=>M(s.snow?0xe9eef3:new T.Color(s.grass[1]).multiplyScalar(.8),{map:tex().grass,roughness:1})),cells=[];
 for(let x=-64;x<=64;x+=7.2)for(let z=-64;z<=64;z+=5.6){const r=Math.hypot(x,z);if(r<37||r>61)continue;if(Math.abs(x)<10&&z>18)continue;if(Math.abs(z-riverZ(x))<9)continue;let bad=false;for(const k in ERA3){const e=ERA3[k];if(Math.hypot(x-e[0],z-e[1])<13){bad=true;break}}if(!bad)cells.push([x,z])}
 const it=new T.InstancedMesh(geo("padTop",()=>new T.PlaneGeometry(6.6,5)),top,cells.length),idk=new T.InstancedMesh(geo("dike",()=>new T.BoxGeometry(1,.5,1)),dike,cells.length*2),d=new T.Object3D();let n=0;
 cells.forEach(([x,z],i)=>{d.position.set(x,.06,z);d.rotation.set(-Math.PI/2,0,0);d.scale.set(1,1,1);d.updateMatrix();it.setMatrixAt(i,d.matrix);
  d.rotation.set(0,0,0);d.position.set(x,.18,z+2.8);d.scale.set(7.2,1,.5);d.updateMatrix();idk.setMatrixAt(n++,d.matrix);d.position.set(x+3.6,.18,z);d.scale.set(.5,1,5.6);d.updateMatrix();idk.setMatrixAt(n++,d.matrix)});
 it.receiveShadow=idk.receiveShadow=true;G.add(it,idk)}
function landscape(){const s=sea(),G=new T.Group(),tx=tex(),hd=V3.hd;
 const SZ=1300,SEG=hd?300:220,tg=new T.PlaneGeometry(SZ,SZ,SEG,SEG);tg.rotateX(-Math.PI/2);const tp=tg.attributes.position;
 for(let i=0;i<tp.count;i++)tp.setY(i,hgt(tp.getX(i),tp.getZ(i)));tg.computeVertexNormals();const nr=tg.attributes.normal,tc=[];
 const C=a=>new T.Color(a),g0=C(s.grass[0]),g1=C(s.grass[1]),g2=C(s.grass[2]),rk=C(s.rock),fc=s.forest.map(C),snow=C(0xf6f9fc),c=new T.Color(),f=new T.Color();
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),y=tp.getY(i),ny=nr.getY(i),n1=fbm(x*.05,z*.05,3),n2=fbm(x*.21,z*.21,2);
  c.copy(g0).lerp(g1,n1*.5+.5).lerp(g2,Math.max(0,n2)*.5);
  const fm=forestMask(x,z,y);if(fm>0){const k=(fbm(x*.04+9,z*.04,3)*.5+.5)*(fc.length-1),k0=Math.floor(k);f.copy(fc[k0]).lerp(fc[Math.min(fc.length-1,k0+1)],k-k0);f.multiplyScalar(.75+.35*(fbm(x*.6,z*.6,2)*.5+.5));c.lerp(f,fm)}
  const steep=1-sstep(.62,.82,ny),hi=sstep(110,170,y);c.lerp(rk,Math.max(steep*.85,hi*.9));
  if(s.snow)c.lerp(snow,Math.max(1-fm*.55,sstep(60,110,y)));else if(y>150)c.lerp(snow,sstep(150,200,y)*.85);
  tc.push(c.r,c.g,c.b)}
 tg.setAttribute("color",new T.Float32BufferAttribute(tc,3));
 const gm=tx.grass.clone(),gn=tx.grassN.clone();gm.repeat.set(SZ/7,SZ/7);gn.repeat.set(SZ/9,SZ/9);gm.needsUpdate=gn.needsUpdate=true;
 const ter=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,map:gm,normalMap:gn,normalScale:new T.Vector2(.16,.16),roughness:1}));ter.receiveShadow=true;G.add(ter);
 const NP=hd?260:150,NL=hd?220:120,ip=new T.InstancedMesh(mergeTree("p"),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),NP),il=new T.InstancedMesh(mergeTree("l"),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),NL),d=new T.Object3D(),cc=new T.Color();let np=0,nl=0;
 for(let i=0;i<4000&&(np<NP||nl<NL);i++){const a=hash(i,1)*Math.PI*2,r=63+hash(i,2)*40,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z-riverZ(x))<9)continue;let near=false;for(const k in ERA3){const e=ERA3[k];if(Math.hypot(x-e[0],z-e[1])<12){near=true;break}}if(near)continue;
  const sc=.8+hash(i,3)*.7;d.position.set(x,hgt(x,z)-.2,z);d.rotation.set(0,hash(i,4)*6,0);d.scale.setScalar(sc);d.updateMatrix();
  const isP=hash(i,5)<.55;if(isP&&np<NP){cc.set(s.pine).offsetHSL((hash(i,6)-.5)*.04,0,(hash(i,7)-.5)*.1);ip.setColorAt(np,cc);ip.setMatrixAt(np++,d.matrix)}
  else if(!isP&&nl<NL){const pal=s.snow?[0x8a7a66,0x7d705f]:s.forest.slice(0,3);cc.set(pal[Math.floor(hash(i,8)*pal.length)]).offsetHSL(0,0,(hash(i,9)-.5)*.12);il.setColorAt(nl,cc);il.setMatrixAt(nl++,d.matrix)}}
 ip.count=np;il.count=nl;ip.castShadow=il.castShadow=true;G.add(ip);if(!s.snow)G.add(il);
 const wm=mat("riverW",()=>M(new T.Color(s.water).multiplyScalar(s.night?.4:.62),{roughness:s.snow?.4:s.night?.45:.16,metalness:s.snow?0:.2,normalMap:s.snow?null:tx.waterN,normalScale:new T.Vector2(.1,.1),envMapIntensity:.8}));
 const rp=[],ri=[],ru=[],X0=-420,X1=420,NS=140;for(let k=0;k<=NS;k++){const x=X0+(X1-X0)*k/NS,z=riverZ(x),w=4.5+.8*Math.sin(x*.03);rp.push(x,-.65,z-w,x,-.65,z+w);ru.push(k*.6,0,k*.6,1)}
 for(let k=0;k<NS;k++){const a=k*2;ri.push(a,a+1,a+2,a+1,a+3,a+2)}const rgm=new T.BufferGeometry();rgm.setAttribute("position",new T.Float32BufferAttribute(rp,3));rgm.setAttribute("uv",new T.Float32BufferAttribute(ru,2));rgm.setIndex(ri);rgm.computeVertexNormals();
 const river=new T.Mesh(rgm,wm);river.receiveShadow=true;G.add(river);G.userData.water=[wm,mat("pondW",()=>wm)];
 const rki=new T.InstancedMesh(geo("rk3",()=>new T.DodecahedronGeometry(.6,1)),mat("rock",()=>M(0x8f897e,{normalMap:tx.wallN,roughness:.95})),220);
 for(let k=0;k<220;k++){const x=-150+300*hash(k,11),side=hash(k,12)<.5?-1:1,z=riverZ(x)+side*(4.6+hash(k,13)*1.2);d.position.set(x,-.3,z);d.rotation.set(k,k*2,0);d.scale.set(.6+hash(k,14),.45,.6+hash(k,15));d.updateMatrix();rki.setMatrixAt(k,d.matrix)}
 rki.receiveShadow=true;G.add(rki);
 const bz=riverZ(0),br=new T.Group();for(let k=0;k<9;k++){const t=k/8;br.add(box(3.4,.45,1.45,GRANITE(),0,.4+Math.sin(t*Math.PI)*1.1,bz-6+12*t));for(const sx of [-1.75,1.75])br.add(box(.25,.5,1.45,GRANITE(),sx,.85+Math.sin(t*Math.PI)*1.1,bz-6+12*t))}G.add(br);
 const pm=mat("path",()=>M(s.path,{map:tx.pathA,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));
 const path=(pts,w)=>{const cv=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z))),n=Math.max(8,Math.round(cv.getLength()/1.5)),P=[],U=[],I=[];
  for(let k=0;k<=n;k++){const t=k/n,p=cv.getPoint(t),tg=cv.getTangent(t),nx=-tg.z,nz=tg.x,y=Math.max(hgt(p.x,p.z),0)+.06;P.push(p.x+nx*w/2,y,p.z+nz*w/2,p.x-nx*w/2,y,p.z-nz*w/2);U.push(0,k*.3,1,k*.3)}
  for(let k=0;k<n;k++){const a=k*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new T.Mesh(g,pm);m.receiveShadow=true;m.renderOrder=2;G.add(m)};
 path([[0,28],[0,14],[0,4],[0,-2]],3);path([[0,bz+7],[0,bz+20],[-6,70],[-20,110]],3);path([[0,11],[-8,9],[-15,8.5],[-18,6]],2.2);path([[0,7],[8,6.5],[14,6]],2.2);path([[0,-1],[8,-5],[15,-9]],2.2);path([[0,-1],[-8,-7],[-15,-13]],2);
 path([[3,28],[14,30],[30,26],[42,20]],2);path([[-3,28],[-16,31],[-26,31]],2);path([[-14,-20],[-24,-34],[-21,-40]],2);path([[10,-22],[9,-36],[9,-44]],2);path([[18,-20],[30,-30]],2);path([[22,-2],[44,-3]],2);path([[-22,-6],[-38,-20]],2);path([[-24,10],[-44,7]],2);
 paddies(G);
 const wallM=mat("wallM",()=>M(0xd0c6b2,{map:tx.wallC,normalMap:tx.wallN,roughness:1})),capM=s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55}));
 for(let a=0;a<Math.PI*2;a+=.08){const x=Math.sin(a)*31,z=Math.cos(a)*30;if(Math.abs(x)<7&&z>0)continue;const w=new T.Group();w.add(box(2.7,1.45,.85,wallM,0,.72,0));w.add(box(2.9,.24,1.2,capM,0,1.56,0));w.position.set(x,0,z);w.rotation.y=a;G.add(w)}
 [[-28,-6,"p"],[28,-3,"l"],[-24,18,"p"],[26,17,"k"],[-8,-22,"p"],[9,-24,"l"],[-27,-18,"k"],[25,-18,"p"],[-5,21,"c"],[21,15,"p"],[-30,6,"l"],[-13,21,"p"],[12,-19,"c"],[-22,-24,"p"],[22,-25,"l"],[6,-14,"c"]].forEach(([x,z,k],i)=>{const t=k==="p"?pine(.95+hash(i,1)*.25):leafy(.95+hash(i,2)*.2,k==="k"?"kaki":k==="c"?"cherry":"");t.position.set(x,0,z);t.rotation.y=i*1.7;G.add(t);const b=blob(7,7,.42);b.position.set(x,.05,z);G.add(b)});
 const zk=zelkova();zk.position.set(11,0,29);G.add(zk);
 return G}

/* ---------- ciel, lumière ---------- */
function skyAndLight(){const s=sea(),G=new T.Group();
 if(SKY&&!s.night){const sky=new SKY();sky.scale.setScalar(4500);const u=sky.material.uniforms;u.rayleigh.value=s.ray;u.mieCoefficient.value=s.snow?.006:.004;u.mieDirectionalG.value=.82;
  if(u.cloudCoverage){u.cloudCoverage.value=s.cloud;u.cloudDensity.value=s.snow?.55:.45;u.cloudScale.value=.00022}
  const el=T.MathUtils.degToRad(s.el),sunv=new T.Vector3().setFromSphericalCoords(1,Math.PI/2-el,T.MathUtils.degToRad(210));u.sunPosition.value.copy(sunv);G.add(sky);G.userData.sky=sky;G.userData.sunv=sunv}
 else{const sg=new T.SphereGeometry(4000,32,16),cols=[],top=new T.Color(s.night?0x040a1c:0x5f9fd6),hor=new T.Color(s.night?0x1d2b52:0xdcecf6),p=sg.attributes.position;
  for(let i=0;i<p.count;i++){const h=Math.max(0,p.getY(i)/4000),c=hor.clone().lerp(top,Math.pow(h,.5));cols.push(c.r,c.g,c.b)}sg.setAttribute("color",new T.Float32BufferAttribute(cols,3));
  G.add(new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false})));
  if(s.night){const sp=[];for(let i=0;i<1400;i++){const a=hash(i,1)*Math.PI*2,e=.08+hash(i,2)*1.4;sp.push(Math.cos(a)*Math.cos(e)*3800,Math.sin(e)*3800,Math.sin(a)*Math.cos(e)*3800)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(sp,3));
   G.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,fog:false,toneMapped:false})));
   const moon=new T.Mesh(new T.SphereGeometry(60,32,16),new T.MeshBasicMaterial({color:0xfff6dc,fog:false,toneMapped:false}));moon.position.set(-900,1100,-2600);G.add(moon);
   const glow=new T.Sprite(new T.SpriteMaterial({map:tex().soft,color:0x9fb6ff,transparent:true,opacity:.35,fog:false,depthWrite:false,toneMapped:false}));glow.scale.set(700,700,1);glow.position.copy(moon.position);G.add(glow)}}
 return G}
function particles(){const sc=vScene(),s=sea();if(!(s.snow||sc==="cherry"||sc==="autumn"))return null;const n=s.snow?1400:400,p=[],v=[];
 for(let i=0;i<n;i++){p.push((Math.random()-.5)*130,Math.random()*45,(Math.random()-.5)*130);v.push(.6+Math.random())}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));const P=new T.Points(g,new T.PointsMaterial({map:tex().soft,color:s.snow?0xffffff:sc==="cherry"?0xf7b8cf:0xd9642b,size:s.snow?.35:.45,transparent:true,opacity:.95,depthWrite:false}));P.userData.v=v;return P}
function magpie(){const G=new T.Group(),bk=mat("mgB",()=>M(0x14161c,{roughness:.4,metalness:.1})),wh=mat("mgW",()=>M(0xf3f3f3,{roughness:.6})),bl=mat("mgBl",()=>M(0x1d3c7a,{roughness:.3,metalness:.3}));
 const body=mesh(geo("mgBody",()=>new T.SphereGeometry(.5,16,12)),bk);body.scale.set(1.5,.75,.8);G.add(body);const belly=mesh(geo("mgBel",()=>new T.SphereGeometry(.45,14,10)),wh);belly.scale.set(1,.6,.7);belly.position.set(-.1,-.12,0);G.add(belly);
 const head=mesh(geo("mgHead",()=>new T.SphereGeometry(.3,14,10)),bk);head.position.set(.75,.18,0);G.add(head);const beak=mesh(geo("mgBeak",()=>new T.ConeGeometry(.08,.3,6)),bk);beak.rotation.z=-Math.PI/2;beak.position.set(1.08,.15,0);G.add(beak);
 const tail=box(1.4,.06,.3,bl,-1.25,.08,0);tail.rotation.z=.12;G.add(tail);
 const wing=s=>{const w=new T.Group();w.add(box(.9,.05,1.5,bk,0,0,s*.75));w.add(box(.5,.06,.55,wh,.05,0,s*.6));w.add(box(.55,.055,.7,bl,-.2,0,s*1.15));return w};const wl=wing(1),wr=wing(-1);G.add(wl,wr);G.userData.wings=[wl,wr];
 G.traverse(o=>{if(o.isMesh)o.castShadow=true});return G}

/* ---------- moteur ---------- */
function init(){const hd=v3HD(),r=new T.WebGLRenderer({antialias:!(hd&&PP),powerPreference:"high-performance"});r.setPixelRatio(Math.min(devicePixelRatio||1,hd?2:1.6));r.shadowMap.enabled=true;r.shadowMap.type=T.VSMShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.6,9000);
 V3={r,sc,cam,hd,th:.5,ph:.9,rad:innerWidth<700?150:128,tgt:new T.Vector3(0,2,6),vth:0,vph:0,land:null,sky:null,vil:null,era:null,sel:null,selId:null,sig:"",esig:"",ptr:new Map(),moved:0,idle:0,t0:performance.now(),tl:performance.now(),birds:[],smoke:[]};
 const hemi=new T.HemisphereLight(0xffffff,0x444444,1),sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const sm=hd?4096:2048;sun.shadow.mapSize.set(sm,sm);
 Object.assign(sun.shadow.camera,{left:-78,right:78,top:78,bottom:-78,near:20,far:420});sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sun.shadow.radius=4;sun.shadow.blurSamples=12;sc.add(hemi,sun,sun.target);V3.hemi=hemi;V3.sun=sun;
 if(hd&&PP){try{const rt=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:4}),cp=new PP.EffectComposer(r,rt);cp.addPass(new PP.RenderPass(sc,cam));
  const bloom=new PP.UnrealBloomPass(new T.Vector2(256,256),.2,.5,.9);cp.addPass(bloom);const th=new PP.ShaderPass(PP.HorizontalTiltShiftShader),tv=new PP.ShaderPass(PP.VerticalTiltShiftShader);th.uniforms.r.value=tv.uniforms.r.value=.47;cp.addPass(th);cp.addPass(tv);
  const vg=new PP.ShaderPass(PP.VignetteShader);vg.uniforms.offset.value=.92;vg.uniforms.darkness.value=.75;cp.addPass(vg);cp.addPass(new PP.OutputPass());V3.cp=cp;V3.bloom=bloom;V3.tilt=[th,tv]}catch(e){console.warn(e);V3.cp=null}}
 const c=r.domElement;c.className="v3canvas";c.style.touchAction="none";
 c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);V3.ptr.set(e.pointerId,[e.clientX,e.clientY]);V3.moved=0;V3.idle=0;V3.vth=V3.vph=0});
 c.addEventListener("pointermove",e=>{if(!V3.ptr.has(e.pointerId))return;const [px,py]=V3.ptr.get(e.pointerId),dx=e.clientX-px,dy=e.clientY-py;V3.ptr.set(e.pointerId,[e.clientX,e.clientY]);V3.moved+=Math.abs(dx)+Math.abs(dy);V3.idle=0;
  if(V3.ptr.size===1){V3.vth=-dx*.0055;V3.vph=-dy*.0045;V3.th+=V3.vth;V3.ph=Math.min(1.36,Math.max(.38,V3.ph+V3.vph))}
  else if(V3.ptr.size===2){const [a,b]=[...V3.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(V3.pd)V3.rad=Math.min(230,Math.max(20,V3.rad*V3.pd/d));V3.pd=d}});
 const up=e=>{const tap=V3.ptr.size===1&&V3.moved<8;V3.ptr.delete(e.pointerId);if(V3.ptr.size<2)V3.pd=0;if(tap){V3.vth=V3.vph=0;pick(e)}};
 c.addEventListener("pointerup",up);c.addEventListener("pointercancel",e=>{V3.ptr.delete(e.pointerId);V3.pd=0});
 c.addEventListener("wheel",e=>{e.preventDefault();V3.rad=Math.min(230,Math.max(20,V3.rad*(1+Math.sign(e.deltaY)*.08)));V3.idle=0},{passive:false});
 V3.ro=new ResizeObserver(()=>size())}
function size(){const el=V3.r.domElement.parentElement;if(!el)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;V3.r.setSize(w,h,false);V3.cam.aspect=w/h;V3.cam.updateProjectionMatrix();
 if(V3.cp){V3.cp.setPixelRatio(V3.r.getPixelRatio());V3.cp.setSize(w,h);V3.tilt[0].uniforms.h.value=1.6/(w*V3.r.getPixelRatio());V3.tilt[1].uniforms.v.value=1.6/(h*V3.r.getPixelRatio())}}
function pick(e){const c=V3.r.domElement,b=c.getBoundingClientRect(),m=new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),rc=new T.Raycaster();rc.setFromCamera(m,V3.cam);
 const tg=(V3.vil?V3.vil.children:[]).concat(V3.era?V3.era.children:[]),hit=rc.intersectObjects(tg,true).find(h=>{let o=h.object;while(o&&!o.userData.bid&&!o.userData.era)o=o.parent;return o});if(!hit)return;let o=hit.object;while(!o.userData.bid&&!o.userData.era)o=o.parent;
 const s=cur();if(s.v!=="village")return;if(o.userData.era)s.era=o.userData.era;else{s.sel=o.userData.bid;s.era=null}try{sfx("next")}catch(x){}s.keepScroll=true;render();s.keepScroll=false;
 const p=document.querySelector(".vpanel");if(p&&innerWidth<1100)p.scrollIntoView({behavior:"smooth",block:"nearest"})}
function disposeTree(g){g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()})}
function build(sel){const s=sea(),esig=vScene();
 if(V3.esig!==esig){for(const k of ["land","sky","pt"])if(V3[k]){V3.sc.remove(V3[k]);disposeTree(V3[k])}
  for(const k in MC){if(/^(snow|roof|paper|lan|glass|pad|dike|path|riverW|pondW|leaf|mound|thatch|plotP|smoke)/.test(k))delete MC[k]}
  V3.land=landscape();V3.sc.add(V3.land);V3.sky=skyAndLight();V3.sc.add(V3.sky);V3.pt=particles();if(V3.pt)V3.sc.add(V3.pt);V3.esig=esig;V3.erasig=null;V3.sig="";
  V3.sc.fog=new T.Fog(s.fog,140,s.night?900:1500);V3.hemi.color.set(s.hemi[0]);V3.hemi.groundColor.set(s.hemi[1]);V3.sun.color.set(s.sun[0]);V3.sun.intensity=s.sun[1];
  if(s.night)V3.sun.position.set(-70,120,-90);else if(V3.sky.userData.sunv)V3.sun.position.copy(V3.sky.userData.sunv).multiplyScalar(200);else V3.sun.position.set(-60,110,60);
  V3.r.toneMappingExposure=s.exp*(V3.sky.userData.sky?.5:1);if(V3.envRT){V3.envRT.dispose();V3.envRT=null}V3.sc.environment=null;V3.hemi.intensity=s.hemi[2];
  if(V3.sky.userData.sky){const ps=new T.PMREMGenerator(V3.r),tmp=new T.Scene();tmp.add(V3.sky.userData.sky.clone());V3.envRT=ps.fromScene(tmp,0,1,9000);ps.dispose();V3.sc.environment=V3.envRT.texture;V3.sc.environmentIntensity=.6;V3.hemi.intensity=s.hemi[2]*.4}
  if(V3.bloom){V3.bloom.strength=s.night?.5:.1;V3.bloom.threshold=s.night?.8:1.25;V3.bloom.radius=s.night?.6:.3}
  if(!V3.birds.length)for(let i=0;i<2;i++){const b=magpie();b.userData.ph=i*Math.PI;V3.birds.push(b);V3.sc.add(b)}}
 const esig2=esig+Object.keys((S.voy&&S.voy.st)||{}).sort().join("");if(V3.erasig!==esig2){if(V3.era){V3.sc.remove(V3.era);disposeTree(V3.era)}V3.era=eras();V3.sc.add(V3.era);V3.erasig=esig2}
 const now=Date.now(),sig=esig+"|"+Object.keys(BLD).map(id=>{const x=vil().b[id];return id+bLv(id)+(bBusy(id)?"b"+(x&&x.lv):"")+(typeof bldLocked==="function"&&bldLocked(id)?"L":"")+(id==="market"&&bLv(id)&&!bBusy(id)&&mktStock()>0?"c":"")}).join(",");
 if(V3.sig!==sig){if(V3.vil){V3.sc.remove(V3.vil);disposeTree(V3.vil)}const G=new T.Group(),lights=[];
  for(const id of Object.keys(BLD)){const [x,z,ry]=V3POS[id],lv=bLv(id),busy=bBusy(id),xx=vil().b[id],B=new T.Group();B.userData.bid=id;B.position.set(x,0,z);B.rotation.y=ry;
   if(lv||busy){const m=model(id,Math.max(1,busy?xx.lv:lv),lights);B.add(m);const bb=new T.Box3().setFromObject(m),sz=bb.getSize(new T.Vector3());B.add(blob(sz.x*1.2+2,sz.z*1.2+2,.55));
    if(busy){const sp=mat("scaf",()=>M(0xb08850,{map:tex().wood}));for(const sx of [-1,1])for(const sz2 of [-1,1])B.add(box(.12,+(sz.y+1).toFixed(1),.12,sp,sx*(sz.x/2+.4),(sz.y+1)/2,sz2*(sz.z/2+.4)));for(const h of [1.4,3,4.6])if(h<sz.y+1){const lx=+(sz.x+1).toFixed(1);B.add(box(lx,.1,.1,sp,0,h,sz.z/2+.4));B.add(box(lx,.1,.1,sp,0,h,-sz.z/2-.4))}
     const l=label("🔨 "+fmtLeft(xx.until-now),BLD[id][0],"#e0b93f");l.position.set(0,sz.y+3,0);B.add(l)}}
   else{const ring=mesh(geo("plotRing",()=>new T.RingGeometry(3.3,3.65,48)),mat("plotR",()=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:T.DoubleSide})),false,false);ring.rotation.x=-Math.PI/2;ring.position.y=.07;B.add(ring);
    const pad=mesh(geo("disc",()=>new T.CircleGeometry(1,48)),mat("plotP",()=>M(0x8a6a44,{transparent:true,opacity:.35})),false,true);pad.scale.setScalar(3.3);pad.rotation.x=-Math.PI/2;pad.position.y=.06;B.add(pad);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;B.add(box(.12,.8,.12,W(),Math.cos(a)*3,.4,Math.sin(a)*3))}
    const locked=typeof bldLocked==="function"&&bldLocked(id),l=label(locked?"🔒 "+BLD[id][0]:"＋ "+BLD[id][0],BLD[id][1],locked?"#8a8f99":"#2e8b57");l.position.set(0,2.6,0);B.add(l)}
   if(id==="market"&&lv&&!busy&&mktStock()>0){const coin=cyl(.9,.9,.2,mat("gold",()=>M(0xf2c14e,{metalness:.85,roughness:.25,emissive:0x553300})),0,7,0,32);coin.rotation.x=Math.PI/2;coin.userData.spin=1;B.add(coin)}
   G.add(B)}
  lights.slice(0,8).forEach(([x,y,z,o])=>{const L=new T.PointLight(0xffa64d,14,18,2);L.position.set(x,y,z);o.add(L)});
  if(s.night)[[-3.5,22],[3.5,22],[-3.5,10],[3.5,10],[2,-1],[-2,-1]].forEach(([x,z])=>{const g=new T.Group();g.add(cyl(.08,.08,2.6,WD(),0,1.3,0,6));lantern(0,2.9,0,g,null);const L=new T.PointLight(0xffa64d,9,15,2);L.position.set(0,2.9,0);g.add(L);g.position.set(x,0,z);G.add(g)});
  V3.vil=G;V3.sc.add(G);V3.sig=sig;V3.selId=null;G.updateMatrixWorld(true);
  V3.smoke.forEach(p=>V3.sc.remove(p.sp));V3.smoke=[];const smat=new T.SpriteMaterial({map:tex().soft,color:s.night?0x9aa3b5:0xe9ecef,transparent:true,opacity:.5,depthWrite:false});
  G.traverse(o=>{if(o.userData.smoke){const wp=o.localToWorld(o.userData.smoke.clone());for(let k=0;k<7;k++){const sp=new T.Sprite(smat.clone());sp.position.copy(wp);V3.sc.add(sp);V3.smoke.push({sp,o:wp.clone(),t:k/7})}}})}
 if(V3.selId!==sel){if(V3.sel&&V3.sel.parent)V3.sel.parent.remove(V3.sel);const B=V3.vil.children.find(b=>b.userData.bid===sel);
  if(B){const r=mesh(geo("selRing",()=>new T.RingGeometry(4.8,5.3,56)),mat("selM",()=>new T.MeshBasicMaterial({color:0xffd33d,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false,toneMapped:false})),false,false);r.rotation.x=-Math.PI/2;r.position.y=.1;r.userData.pulse=1;B.add(r);V3.sel=r;
   if(V3.selId!==null)V3.goal=new T.Vector3(B.position.x*.6,2,B.position.z*.6+3)}V3.selId=sel}}
function focusEra(id){if(!V3||!ERA3[id])return;const [x,z]=ERA3[id];V3.goal=new T.Vector3(x*.85,2,z*.85);V3.rad=Math.min(V3.rad,75);V3.idle=0;V3.th=Math.atan2(x,z)}
function loop(){if(!V3||!V3.r.domElement.isConnected){if(V3)V3.running=false;return}requestAnimationFrame(loop);
 const now=performance.now(),dt=Math.min(.05,(now-V3.tl)/1000),t=(now-V3.t0)/1000;V3.tl=now;V3.idle+=dt;
 if(!V3.ptr.size&&(Math.abs(V3.vth)>1e-4||Math.abs(V3.vph)>1e-4)){V3.th+=V3.vth;V3.ph=Math.min(1.36,Math.max(.38,V3.ph+V3.vph));V3.vth*=.92;V3.vph*=.92}
 if(V3.goal){V3.tgt.lerp(V3.goal,.045);if(V3.tgt.distanceTo(V3.goal)<.05)V3.goal=null}
 if(V3.idle>7&&!V3.ptr.size)V3.th+=dt*.025;
 const c=V3.cam,sp=Math.sin(V3.ph);c.position.set(V3.tgt.x+V3.rad*sp*Math.sin(V3.th),V3.tgt.y+V3.rad*Math.cos(V3.ph),V3.tgt.z+V3.rad*sp*Math.cos(V3.th));const gy=hgt(c.position.x,c.position.z)+3;if(c.position.y<gy)c.position.y=gy;c.lookAt(V3.tgt);
 if(V3.sky&&V3.sky.userData.sky&&V3.sky.userData.sky.material.uniforms.time)V3.sky.userData.sky.material.uniforms.time.value=t;
 if(V3.land&&V3.land.userData.water)for(const wm of V3.land.userData.water)if(wm&&wm.normalMap)wm.normalMap.offset.set(t*.012,t*.02);
 if(V3.vil)V3.vil.traverse(o=>{const u=o.userData;if(u.koi){const [a,b,p]=u.koi,ang=t*.45+p;o.position.x=Math.cos(ang)*a;o.position.z=Math.sin(ang)*b;o.rotation.y=-ang}
  else if(u.spin){o.rotation.z=t*2;o.position.y=7+Math.sin(t*2)*.3}else if(u.pulse){o.material.opacity=.55+Math.sin(t*4)*.35}else if(u.flag){o.rotation.y=Math.sin(t*3+o.position.x)*.25}});
 if(V3.era)V3.era.traverse(o=>{if(o.userData.bob){o.position.y=-.55+Math.sin(t*1.3)*.12;o.rotation.z=Math.sin(t)*.03}});
 V3.birds.forEach((b,i)=>{const a=t*.22+b.userData.ph,R=34+6*Math.sin(t*.13+i),x=Math.cos(a)*R,z=Math.sin(a)*R;b.position.set(x,15+3*Math.sin(t*.5+i*2),z);b.rotation.set(Math.sin(t*.5+i)*.12,-a-Math.PI/2,0);const f=Math.sin(t*9+i*3)*.7;b.userData.wings[0].rotation.x=f;b.userData.wings[1].rotation.x=-f});
 V3.smoke.forEach(p=>{p.t=(p.t+dt*.12)%1;const k=p.t;p.sp.position.set(p.o.x+Math.sin(k*4+p.o.x)*.6+k*2.2,p.o.y+k*6,p.o.z+k*.8);const sz=.6+k*3.2;p.sp.scale.set(sz,sz,1);p.sp.material.opacity=.42*(1-k)*Math.min(1,k*6)});
 if(V3.pt){const p=V3.pt.geometry.attributes.position,v=V3.pt.userData.v,sn=sea().snow;for(let i=0;i<p.count;i++){let y=p.getY(i)-v[i]*dt*(sn?2.2:1.4);if(y<0)y=45;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t+i)*dt*.6)}p.needsUpdate=true}
 if(V3.cp)V3.cp.render(dt);else V3.r.render(V3.sc,c)}
function v3dMount(el,sel){if(!el)return;
 if(!V3load)V3load=Promise.all([import("./lib/three.module.js"),import("three/addons/objects/Sky.js").catch(()=>null),
   v3HD()?Promise.all(["postprocessing/EffectComposer.js","postprocessing/RenderPass.js","postprocessing/ShaderPass.js","postprocessing/OutputPass.js","postprocessing/UnrealBloomPass.js","shaders/HorizontalTiltShiftShader.js","shaders/VerticalTiltShiftShader.js","shaders/VignetteShader.js"].map(f=>import("three/addons/"+f))).then(ms=>Object.assign({},...ms)).catch(e=>{console.warn(e);return null}):null])
  .then(([m,k,pp])=>{T=m;SKY=k&&k.Sky;PP=pp;init()}).catch(err=>{console.warn(err);V3FAIL=true;try{render()}catch(e){}});
 V3load.then(()=>{if(!V3||!el.isConnected)return;const w=el.querySelector(".v3dload");
  if(!el.querySelector(".v3ui"))el.insertAdjacentHTML("beforeend",`<div class="v3ui"><button data-v3z="-1" aria-label="Zoomer">＋</button><button data-v3z="1" aria-label="Dézoomer">－</button><button data-v3z="0" aria-label="Recentrer">⟲</button><button data-v3q="1" aria-label="Qualité" class="v3q">${V3.hd?"HD":"SD"}</button></div><div class="v3title"><b class="ko">까치 마을</b><span>${typeof villageLv==="function"?"Nv "+villageLv():""}</span></div>`);
  if(V3.r.domElement.parentElement!==el){el.prepend(V3.r.domElement);V3.ro.disconnect();V3.ro.observe(el)}size();
  try{build(sel);const s=cur();if(s.era&&s.era!==V3.focused){focusEra(s.era);V3.focused=s.era}else if(!s.era)V3.focused=null}catch(e){console.error(e);V3FAIL=true;render();return}
  if(w)w.remove();if(!V3.running){V3.running=true;V3.tl=performance.now();loop()}})}
function eraPanel(s){if(!v3dOn())return "";const chips=Object.keys(ERA3).map(id=>{const [,,,ko]=ERA3[id],on=typeof hasStamp==="function"&&hasStamp(id);return `<button class="chip" aria-pressed="${s.era===id}" data-era="${id}">${on?"":"🔒 "}${ko}</button>`}).join("");
 let bx="";if(s.era&&ERA3[s.era]){const id=s.era,[,,,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null,on=hasStamp(id);
  bx=`<section class="vpanel"><div class="vph"><b class="ko">${ko}</b><span>${fr}</span></div>${st?`<p class="count">${st.era}</p>`:""}${on&&st?st.t.slice(0,3).map(([k,f])=>`<p><span class="ko">${k}</span><br><small class="count">${f}</small></p>`).join(""):`<p class="count">🔒 Gagne le tampon de <b class="ko">${st?st.ko:""}</b> dans le voyage pour faire apparaître ce quartier.</p>`}<div class="actions"><button class="btn ghost" data-act="voyage">🧭 여행 · ${on?"Revoir l'étape":"Aller au voyage"}</button><button class="btn ghost" data-era="">✕ Fermer</button></div></section>`}
 return `<section><h2><span class="ko">시대</span> · Les époques autour du village</h2><div class="chips">${chips}</div><p class="count">Chaque tampon du voyage fait apparaître un quartier d'une époque de l'histoire coréenne autour des remparts. Touche-le dans la 3D ou ici.</p></section>${bx}`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3d]");if(!b)return;e.stopPropagation();S.cfg.v2d=b.dataset.v3d==="0";save();const s=cur();s.keepScroll=true;render();s.keepScroll=false},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3z]");if(!b||!V3)return;e.stopPropagation();const z=+b.dataset.v3z;V3.idle=0;
 if(z===0){V3.goal=new T.Vector3(0,2,6);V3.rad=innerWidth<700?150:128;V3.ph=.9;cur().era=null}else V3.rad=Math.min(230,Math.max(20,V3.rad*(z>0?1.25:.8)))},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3q]");if(!b)return;e.stopPropagation();S.cfg.v3q=V3&&V3.hd?"sd":"hd";save();
 if(V3){try{V3.r.dispose();V3.r.domElement.remove()}catch(x){}}V3=null;V3load=null;for(const k in MC)delete MC[k];const s=cur();s.keepScroll=true;render();s.keepScroll=false;try{syToast(S.cfg.v3q==="hd"?"Village en HD : plus beau, plus gourmand.":"Village en qualité standard : plus léger.")}catch(x){}},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-era]");if(!b)return;e.stopPropagation();const s=cur();s.era=b.dataset.era||null;if(!s.era&&V3)V3.goal=new T.Vector3(0,2,6);s.keepScroll=true;render();s.keepScroll=false},true);
window.eraPanel=eraPanel;window.v3dOn=v3dOn;window.v3dMount=v3dMount;window.webglOK=webglOK;window.v3dState=()=>V3;
})();
