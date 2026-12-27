/* ---------- 까치 마을 en 3D · version 3 (23 déc.) ----------
   three.js r188 (MIT) + modules (Sky, Water, EffectComposer, GTAO de r187, bloom, vignette), chargés par import map
   seulement à l'ouverture du village. Objectif : rendu le plus réaliste possible dans un navigateur.
   - Végétation en cartes de feuilles (milliers de feuilles découpées, ombres découpées, léger vent), herbe qui ondule, fleurs de saison
   - Village dense façon Hahoe : maisons au toit de chaume (초가) et maisons à tuiles (기와) dans leurs cours, palissades, murets, props
   - Rivière qui reflète le ciel et les maisons (HD), ombrage d'ambiance GTAO (HD), ciel physique, tonalité « film »
   - Les objets fixes sont fusionnés par matériau (peu d'appels de dessin) pour rester fluide. */
(()=>{
let T=null,SKY=null,PP=null,V3=null,V3load=null,V3FAIL=false,V3GL=null;
function webglOK(){if(V3GL!==null)return V3GL;try{const c=document.createElement("canvas");V3GL=!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){V3GL=false}return V3GL}
const v3dOn=()=>webglOK()&&!V3FAIL&&!(S.cfg&&S.cfg.v2d);
const v3HD=()=>S.cfg&&S.cfg.v3q?S.cfg.v3q==="hd":innerWidth>=1000;
const V3POS={hanok:[0,-7,0],seodang:[17,-11,-.35],jangdok:[-11,-2,.25],jeongja:[-19,9,.5],pond:[-7,13,0],pagoda:[-16,-15,.2],market:[15,8,-.55],gate:[0,25,0],
 library:[-1,-23,0],well:[-24,-1,-.3],hall:[16,55,0],inn:[-17,52,0],mill:[-45,24.4,0],farm:[-53,-11,-.3],cottage:[-8,-58,0],manor:[27,-51,-.3],forge:[56,14,-.3]};
const BRAD={hanok:10,seodang:7,jangdok:5.5,jeongja:5.5,pond:7.5,pagoda:5.5,market:8.5,gate:7.5,library:6.5,well:3.5,hall:6.5,inn:7,mill:6,farm:8.5,cottage:7.5,manor:8,forge:6};
const ERA3={ganghwa:[-43,-25,.9,"청동기 시대","Âge du bronze · dolmens et huttes"],gongju:[-21,-46,.4,"백제","Baekje · pagode et tombe royale"],gyeongju:[9,-50,-.2,"신라","Silla · observatoire et tumulus"],
 seoul:[36,-36,-.8,"조선 궁궐","Joseon · le palais royal"],suwon:[51,-3,-1.5,"조선 후기 · 화성","Fin de Joseon · la forteresse de Suwon"],daejeon:[42,24,-2.3,"현대","Corée moderne · la tour Hanbit"],
 busan:[-26,37,.1,"임진왜란","Guerre d'Imjin · le bateau-tortue"],jeju:[-50,6,1.7,"탐라","Tamna · les dol hareubang"]};
const SEA={
 spring:{fog:0xc9d8e2,grass:[0x7da452,0x648f40,0x97b25c],gpal:[0x6f9a45,0x5d8a3a,0x86ad52,0x7a9c48],forest:[0x2f5a2c,0x3f6e35,0x4d7a3a],rock:0x7d776c,sun:[0xfff0d8,3.6],hemi:[0xd8ecff,0x5b6e3c,.8],path:0xc9b089,water:0x4f8190,paddy:"sprout",exp:1,ray:1.6,cloud:.4,el:30,flowers:"spring"},
 cherry:{fog:0xe0d6dd,grass:[0x86ad5c,0x6c9848,0xa3c06e],gpal:[0x79a34c,0x6a9440,0x90b45a],forest:[0x3a6534,0x4a7a3c,0xe7a9c0],rock:0x857e72,sun:[0xfff0e2,3.5],hemi:[0xffe6f0,0x5b6e3c,.85],path:0xd4c19b,water:0x5a8ea0,paddy:"water",exp:1.03,ray:1.5,cloud:.36,el:32,flowers:"spring"},
 autumn:{fog:0xe0d2bb,grass:[0xa39553,0x8c8040,0xb6a461],gpal:[0xa89a52,0x9a8a44,0xb7a35c,0x8f8a4a],forest:[0xa8431f,0xd2762a,0xc9a23a,0x4d6a35],rock:0x8c7a62,sun:[0xffd9a8,3.4],hemi:[0xffe9cc,0x6e5a34,.85],path:0xd3bf98,water:0x4f7f8e,paddy:"gold",exp:1,ray:1.2,cloud:.28,el:24,flowers:"cosmos"},
 winter:{fog:0xdde5ed,grass:[0xf1f5f9,0xe3eaf1,0xf7f9fb],gpal:[],forest:[0x2c4a3c,0x3b5a4a,0xe9eef3],rock:0xb9c0c8,sun:[0xf4f7ff,3],hemi:[0xeaf2ff,0x9aa6b2,1],path:0xc4bcae,water:0xa9c3d1,paddy:"snow",exp:1.02,ray:2.2,cloud:.6,el:20,snow:true},
 night:{fog:0x0e1528,grass:[0x7da452,0x648f40,0x97b25c],gpal:[0x6f9a45,0x5d8a3a,0x86ad52],forest:[0x2f5a2c,0x3f6e35,0x4d7a3a],rock:0x7d776c,sun:[0xb4c6ff,1.1],hemi:[0x4a5a96,0x18241a,.6],path:0xb5a07c,water:0x1f3a52,paddy:"water",exp:1.45,night:true,flowers:"spring"}};
const sea=()=>SEA[typeof vScene==="function"?vScene():"spring"]||SEA.spring;
const scn=()=>typeof vScene==="function"?vScene():"spring";

/* ---------- bruit ---------- */
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1};
const fbm=(x,z,o)=>{let a=0,m=1,f=1,n=0;for(let i=0;i<o;i++){a+=m*vn(x*f+i*17.3,z*f-i*9.1);n+=m;m*=.5;f*=2.03}return a/n};
const ridged=(x,z,o)=>{let a=0,m=1,f=1,n=0;for(let i=0;i<o;i++){a+=m*(1-Math.abs(vn(x*f+i*7.7,z*f+i*3.1)));n+=m;m*=.5;f*=2.1}return a/n};
const sstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- textures dessinées ---------- */
// bruit de valeur périodique (raccord parfait quand la texture se répète) tiré d'une table : bien plus rapide que le hachage au sinus
const NZ=(()=>{const a=new Float32Array(65536);let s=1234567;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;a[i]=s/2147483647}return a})();
const vtP=(x,y,qx,qy)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),i0=((i%qx)+qx)%qx,j0=((j%qy)+qy)%qy,i1=(i0+1)%qx,j1=(j0+1)%qy,r0=(j0&255)<<8,r1=(j1&255)<<8,a=NZ[r0|(i0&255)],b=NZ[r0|(i1&255)],c=NZ[r1|(i0&255)],d=NZ[r1|(i1&255)];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const ftP=(x,y,W,H,c,o,sd=0)=>{let a=0,m=1,n=0,qx=c,qy=Math.max(1,Math.round(c*H/W));for(let k=0;k<o;k++){a+=m*vtP(x/W*qx+k*31+sd*7,y/H*qy+k*17+sd*3,qx,qy);n+=m;m*=.5;qx*=2;qy*=2}return a/n};
const ht=(x,y)=>NZ[((y|0)&255)<<8|((x|0)&255)];
let TX=null;
function cv(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);return c}
function ctex(c,o){o=o||{};const t=new T.CanvasTexture(c);if(!o.linear)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=o.clamp?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=8;return t}
function nmap(w,h,H,str){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),im=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=H[y*w+(x+w-1)%w],r=H[y*w+(x+1)%w],u=H[((y+h-1)%h)*w+x],d=H[((y+1)%h)*w+x],nx=(l-r)*str,ny=(d-u)*str,n=Math.hypot(nx,ny,1),i=(y*w+x)*4;im.data[i]=(nx/n*.5+.5)*255;im.data[i+1]=(ny/n*.5+.5)*255;im.data[i+2]=(1/n*.5+.5)*255;im.data[i+3]=255}
 g.putImageData(im,0,0);return ctex(c,{linear:true})}
const nmapF=(w,h,hf,str)=>{const H=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)H[y*w+x]=hf(x,y);return nmap(w,h,H,str)};
const nmapC=(c,str)=>{const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,H=new Float32Array(c.width*c.height);for(let i=0;i<H.length;i++)H[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255*(d[i*4+3]/255);return nmap(c.width,c.height,H,str)};
const leafRes=()=>(V3?V3.hd:v3HD())?2:1;
function leafCanvas(kind,seed){const R=rng(seed),k2=leafRes();return cv(256*k2,256*k2,(g)=>{g.scale(k2,k2);const disk=()=>{const a=R()*Math.PI*2,r=Math.sqrt(R())*112;return [128+Math.cos(a)*r,128+Math.sin(a)*r]};g.lineCap="round";
 if(kind!=="needle"&&kind!=="bamboo")for(let i=0;i<10;i++){const a=R()*Math.PI*2;let x=128+Math.cos(a)*16,y=128+Math.sin(a)*16;g.strokeStyle="hsl(0,0%,30%)";g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){const b=a+(R()-.5)*.9;x+=Math.cos(b)*23;y+=Math.sin(b)*23;g.lineTo(x,y)}g.stroke()}
 const n={broad:320,maple:200,needle:115,blossom:420,bamboo:220}[kind];
 for(let i=0;i<n;i++){const [x,y]=disk(),a=R()*Math.PI*2,l=Math.round(58+R()*40);g.save();g.translate(x,y);g.rotate(a);
  if(kind==="needle"){for(let k=0;k<18;k++){const b=(k/18-.5)*2.1,L=18+R()*12;g.strokeStyle=`hsl(0,0%,${l-8+R()*14}%)`;g.lineWidth=1.2+R()*.7;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.sin(b)*L*.5+1,-Math.cos(b)*L*.5,Math.sin(b)*L,-Math.cos(b)*L);g.stroke()}g.strokeStyle="hsl(0,0%,38%)";g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,8);g.stroke()}
  else if(kind==="blossom"){const k5=1.2;for(let k=0;k<5;k++){const b=k/5*Math.PI*2;g.fillStyle=`hsl(0,0%,${Math.min(100,l+6)}%)`;g.beginPath();g.ellipse(Math.cos(b)*3.4*k5,Math.sin(b)*3.4*k5,3.3*k5,2.5*k5,b,0,7);g.fill()}g.fillStyle="hsl(0,0%,50%)";g.beginPath();g.arc(0,0,1.7,0,7);g.fill()}
  else if(kind==="maple"){const L=11+R()*6;g.fillStyle=`hsl(0,0%,${l}%)`;g.beginPath();for(let k=0;k<5;k++){const b=-Math.PI/2+(k-2)*.62;g.moveTo(0,0);g.ellipse(Math.cos(b)*L*.45,Math.sin(b)*L*.45,L*.5,L*.2,b,0,7)}g.fill();g.strokeStyle=`hsl(0,0%,${l-25}%)`;g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,L*.6);g.stroke()}
  else{const L=kind==="bamboo"?30+R()*16:16+R()*12,Wd=kind==="bamboo"?3+R()*1.4:8+R()*5;g.fillStyle=`hsl(0,0%,${l}%)`;g.beginPath();g.moveTo(0,-L/2);g.quadraticCurveTo(Wd,0,0,L/2);g.quadraticCurveTo(-Wd,0,0,-L/2);g.fill();g.strokeStyle=`hsl(0,0%,${l-22}%)`;g.lineWidth=.8;g.stroke();g.beginPath();g.moveTo(0,-L/2);g.lineTo(0,L/2+2);g.stroke()}
  g.restore()}})}
function tex(){if(TX)return TX;let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const thatch=cv(256,256,(g,w,h)=>{g.fillStyle="#a68d5b";g.fillRect(0,0,w,h);const cs=["#c9ad72","#b39459","#8f7748","#d8c08a","#9c8d70","#7d6a48"];g.lineCap="round";
  for(let i=0;i<5200;i++){const x=R()*w,y=R()*h,L=6+R()*12,a=(R()-.5)*.35;g.strokeStyle=cs[Math.floor(R()*cs.length)];g.globalAlpha=.75;g.lineWidth=1+R()*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(a)*L,y+Math.cos(a)*L);g.stroke()}
  g.globalAlpha=1;for(const [col,lw,off] of [["#4f3d24",3.2,0],["#7c6640",1.2,-1.2]]){g.strokeStyle=col;g.lineWidth=lw;for(let k=-256;k<512;k+=42){g.beginPath();g.moveTo(k+off,0);g.lineTo(k+256+off,256);g.stroke();g.beginPath();g.moveTo(k+off,256);g.lineTo(k+256+off,0);g.stroke()}}});
 const bark=cv(128,256,(g,w,h)=>{g.fillStyle="#6a5241";g.fillRect(0,0,w,h);for(let i=0;i<26;i++){let x=R()*w;g.strokeStyle=`rgba(${30+R()*20|0},${22+R()*12|0},16,.85)`;g.lineWidth=2+R()*3;g.beginPath();g.moveTo(x,0);for(let y=0;y<=h;y+=16){x+=(R()-.5)*7;g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<500;i++){const v=110+R()*80|0;g.fillStyle=`rgba(${v},${v-15},${v-30},.35)`;g.fillRect(R()*w,R()*h,2+R()*5,3+R()*9)}});
 const earth=cv(256,256,(g,w,h)=>{g.fillStyle="#c7b18a";g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){const v=R();g.fillStyle=v<.5?`rgba(120,100,70,${R()*.25})`:`rgba(240,230,210,${R()*.25})`;g.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}for(let i=0;i<120;i++){g.fillStyle=`rgba(${120+R()*60|0},${115+R()*50|0},${105+R()*40|0},.8)`;g.beginPath();g.arc(R()*w,R()*h,1+R()*2.2,0,7);g.fill()}
  const m=cv(256,256,(q)=>{for(let k=0;k<26;k++){q.fillStyle="rgba(0,0,0,.08)";const s=k*3.6;q.beginPath();q.roundRect(s,s,256-2*s,256-2*s,Math.max(4,60-k*1.5));q.fill()}});g.globalCompositeOperation="destination-in";g.drawImage(m,0,0)});
 const fence=cv(256,128,(g,w,h)=>{for(let i=0;i<170;i++){const x=R()*w,v=70+R()*60|0;g.strokeStyle=`rgb(${v+30},${v+10},${v-15})`;g.lineWidth=1.2+R()*1.6;g.beginPath();g.moveTo(x,h);g.lineTo(x+(R()-.5)*6,8+R()*18);g.stroke()}g.fillStyle="#4a3826";g.fillRect(0,46,w,4);g.fillRect(0,92,w,4)});
 const blade=cv(128,256,(g,w,h)=>{for(let i=0;i<54;i++){const x=6+R()*116,hh=110+R()*140,bend=(R()-.5)*46,bw=1.6+R()*2.4,l=76+R()*24;const gr=g.createLinearGradient(0,h,0,h-hh);gr.addColorStop(0,`hsl(0,0%,${l*.78}%)`);gr.addColorStop(1,`hsl(0,0%,${Math.min(100,l+6)}%)`);g.fillStyle=gr;g.beginPath();g.moveTo(x-bw,h);g.quadraticCurveTo(x+bend*.4,h-hh*.55,x+bend,h-hh);g.quadraticCurveTo(x+bend*.4+bw*.4,h-hh*.5,x+bw,h);g.fill()}});
 const flowers=(pal,cosmos)=>cv(128,128,(g,w,h)=>{for(let i=0;i<(cosmos?9:15);i++){const x=10+R()*108,y=8+R()*70;g.strokeStyle="#4f7a34";g.lineWidth=1.4;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+(R()-.5)*10,y+(h-y)*.5,x,y);g.stroke();
   const c=pal[Math.floor(R()*pal.length)],r=cosmos?6+R()*2:2.6+R()*1.6,np=cosmos?8:5;g.fillStyle=c;for(let k=0;k<np;k++){const b=k/np*Math.PI*2;g.beginPath();g.ellipse(x+Math.cos(b)*r*.7,y+Math.sin(b)*r*.7,r*.62,r*.32,b,0,7);g.fill()}g.fillStyle="#f2c64a";g.beginPath();g.arc(x,y,r*.32,0,7);g.fill()}});
 const mk=c=>ctex(c);
 // pierres de taille irrégulières (rangées de hauteurs variées, blocs de longueurs variées), raccord sans couture
 const ASH=(()=>{const rows=[];let y=0;while(y<256){let hh=40+Math.floor(R()*24);if(256-y-hh<36)hh=256-y;const bs=[];const x0=Math.floor(R()*80);let x=x0;while(x<x0+256){let ww=70+Math.floor(R()*62);if(x0+256-x-ww<46)ww=x0+256-x;bs.push([x,ww,R(),R()]);x+=ww}rows.push([y,hh,bs]);y+=hh}return rows})();
 const ashAt=(x,y)=>{x=((x%256)+256)%256;y=((y%256)+256)%256;for(const [ry,rh,bs] of ASH){if(y<ry||y>=ry+rh)continue;for(const b of bs){const lx=((x-b[0])%256+256)%256;if(lx<b[1])return [Math.min(lx,b[1]-lx,y-ry,ry+rh-y),b]}}return [0,null]};
 const AE=new Float32Array(65536),AB=new Int16Array(65536),ABL=[];{const idx=new Map();for(let y=0;y<256;y++)for(let x=0;x<256;x++){const [e,b]=ashAt(x,y),k=y*256+x;AE[k]=e;if(b){if(!idx.has(b)){idx.set(b,ABL.length);ABL.push(b)}AB[k]=idx.get(b)}else AB[k]=-1}}
 const ashA=(x,y)=>{const k=(((y|0)&255)<<8)|((x|0)&255),bi=AB[k];return [AE[k],bi<0?null:ABL[bi]]};
 const ashH=(x,y)=>{const [e,b]=ashA(x,y);return e<2.2?0:Math.min(1,(e-1.8)*.2)*(.82+.18*vtP(x*.125,y*.125,32,32))-(b?b[3]*.05:0)};
 const stoneCv=cv(256,256,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [e,b]=ashA(x,y),i=(y*w+x)*4;if(!b||e<2.2){const m=52+vtP(x*.5,y*.5,128,128)*18;D[i]=m+2;D[i+1]=m;D[i+2]=m-5;D[i+3]=255;continue}
   const t=b[2],base=152+t*46,gr=(ht(x,y)-.5)*24+(vtP(x*.5,y*.5,128,128)-.5)*14+(ftP(x,y,256,256,8,3,(t*9)|0)-.5)*28,edge=e<5?(5-e)*6:0,lich=ftP(x,y,256,256,16,2,(b[3]*20)|0)>.7?1:0;
   let r=base+gr-edge,gg=base+gr-edge-3,bb=base+gr-edge-10-t*8;if(lich){r=r*.82+28;gg=gg*.82+36;bb=bb*.82+18}D[i]=r;D[i+1]=gg;D[i+2]=bb;D[i+3]=255}g.putImageData(id,0,0);
   for(let i=0;i<30;i++){const x=R()*w,y0=R()*h;g.strokeStyle=`rgba(40,36,30,${.06+R()*.08})`;g.lineWidth=1+R()*2;g.beginPath();g.moveTo(x,y0);g.lineTo(x+(R()-.5)*6,y0+10+R()*30);g.stroke()}});
 // roche : grain, veines, lichens
 const rockCv=cv(256,256,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=ftP(x,y,256,256,8,4),f=vtP(x*.375,y*.375,96,96),gr=ht(x*3,y*7);let v=108+n*52+(f-.5)*20+(gr-.5)*26;const vein=Math.abs(ftP(x,y,256,256,4,3,5)-.5)<.014?-16:0;v+=vein;
   const li=ftP(x,y,256,256,12,3,9);let r=v+15,gg=v+8,b=v-10;if(li>.66){const k=Math.min(1,(li-.66)*8);r=r*(1-k*.3)+k*150;gg=gg*(1-k*.3)+k*160;b=b*(1-k*.3)+k*95}D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)});
 const WH=new Float32Array(256*128),WI=new Int16Array(256*128).fill(-1),WS=[];{let tries=0;while(WS.length<110&&tries<6000){tries++;const rx=8+R()*12,ry=5.5+R()*7,x=R()*256,y=R()*128;let ok=true;
   for(const q of WS){let dx=Math.abs(x-q[0]),dy=Math.abs(y-q[1]);dx=Math.min(dx,256-dx);dy=Math.min(dy,128-dy);if((dx/(rx+q[2]))**2+(dy/(ry+q[3]))**2<.62){ok=false;break}}if(ok)WS.push([x,y,rx,ry,R()*.7-.35,R()])}
  WS.forEach(([sx,sy,rx,ry,a],i)=>{const c=Math.cos(a),sn=Math.sin(a),B=Math.ceil(Math.max(rx,ry)*1.2);for(let py=-B;py<=B;py++)for(let px=-B;px<=B;px++){const u=(px*c+py*sn)/rx,v=(-px*sn+py*c)/ry,w=1-(u*u+v*v)+(vtP((sx+px)*.18+i*7,(sy+py)*.18,256,256)-.5)*.3;if(w<=0)continue;
   const X=((Math.round(sx+px)%256)+256)%256,Y=((Math.round(sy+py)%128)+128)%128,k=Y*256+X;if(w>WH[k]){WH[k]=w;WI[k]=i}}})}
 const wallCv=cv(256,128,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,i=k*4,hh=WH[k],si=WI[k];
   if(si<0||hh<.04){const m=58+vtP(x*.5,y*.5,128,64)*26+(ht(x,y)-.5)*14;D[i]=m+8;D[i+1]=m+2;D[i+2]=m-8;D[i+3]=255;continue}
   const q=WS[si],t=q[5],up=WH[Math.max(0,y-2)*w+x]-hh,base=118+t*70,sh=.62+.38*Math.sqrt(Math.min(1,hh*1.6))-up*1.8,gr=(ht(x+si*7,y*2)-.5)*20+(ftP(x,y,256,128,24,2,si)-.5)*26;
   let r=(base+gr)*sh+6,gg=(base+gr)*sh+1,b=(base+gr)*sh-9-t*10;const moss=(y-q[1])>q[3]*.25&&ftP(x,y,256,128,20,2,si+50)>.6;if(moss){r=r*.7+20;gg=gg*.7+38;b=b*.7+10}D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)});
 TX={
  tileC:mk(cv(128,128,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,t=(x%64)/64,c=Math.abs(t-.5),cy=(y%32)/32,cx=c<.19,tid=ht(((x/64|0)*2+(cx?1:0))*7,(y/32|0)*13+(cx?5:0));
   let v=cx?62+26*Math.sqrt(Math.max(0,1-(c/.19)**2)):44+16*Math.min(1,(c-.19)/.08)-8*((c-.19)/.31);v+=(tid-.5)*14+(ht(x,y)-.5)*7-(cy>.9?18*(cy-.9)*10:0)+cy*6;
   const dirt=!cx&&ftP(x,y,128,128,8,2,3)>.6?1:0;let r=v+1,gg=v+2,b=v+5;if(dirt){r=r*.85+10;gg=gg*.85+14;b=b*.85+4}D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)})),
  tileN:nmapF(128,128,(x,y)=>{const t=(x%64)/64,c=Math.abs(t-.5),cy=(y%32)/32;return (c<.19?.55+.45*Math.sqrt(Math.max(0,1-(c/.19)**2)):.05+.3*(1-(c-.19)/.31)**2)+cy*.16},3.2),
  bambooC:mk(cv(32,256,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,ny=y%86,st=(ht(x*5,0)-.5)*14+(vtP(x*.25,y*.05,8,13)-.5)*16;
   let r=118+st,gg=150+st,b=70+st*.6;if(ny<2){r*=.55;gg*=.6;b*=.55}else if(ny<6){r=r*.6+80;gg=gg*.6+86;b=b*.6+70}else if(ny>80){r*=.88;gg*=.9;b*=.88}
   const bl=ftP(x,y,32,256,2,2,4);if(bl>.66){r+=26;gg+=8;b-=6}D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)})),
  paper:mk(cv(64,128,(g,w,h)=>{g.fillStyle="#f4ecda";g.fillRect(0,0,w,h);g.strokeStyle="#6b4426";g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.lineWidth=1.8;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}for(let i=1;i<10;i++){g.beginPath();g.moveTo(0,i*h/10);g.lineTo(w,i*h/10);g.stroke()}})),
  plaster:mk(cv(256,256,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=ftP(x,y,256,256,4,4),f=ht(x,y),v=y/h,
   dirt=Math.pow(Math.max(0,(v-.72)/.28),1.6)*(.55+.45*ftP(x,y,256,256,12,3,2)),streak=Math.max(0,ftP(x,0,256,256,24,2,7)-.55)*Math.pow(v,3)*1.2,eave=Math.pow(Math.max(0,(.16-v)/.16),1.4)*.35;
   let r=241-n*16-(f-.5)*10,gg=236-n*17-(f-.5)*10,b=225-n*20-(f-.5)*10;const dk=Math.min(.75,dirt*.7+streak*.5+eave);r=r*(1-dk)+120*dk;gg=gg*(1-dk)+98*dk;b=b*(1-dk)+72*dk;D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0);
   g.strokeStyle="rgba(90,75,55,.18)";g.lineWidth=.8;for(let k=0;k<7;k++){let x=R()*w,y=R()*h*.8;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=(R()-.5)*14;y+=4+R()*9;g.lineTo(x,y)}g.stroke()}})),
  mud:mk(cv(128,128,(g,w,h)=>{g.fillStyle="#c9ae82";g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=R()<.5?`rgba(110,85,55,${R()*.25})`:`rgba(235,215,170,${R()*.3})`;g.fillRect(R()*w,R()*h,1+R()*4,1+R()*2)}for(let i=0;i<160;i++){g.strokeStyle="rgba(200,170,100,.6)";g.lineWidth=.8;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*6-3,y+R()*6-3);g.stroke()}})),
  wood:mk(cv(128,512,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,wx=x+(vtP(x/64,y/256,2,2)*.6+vtP(x/32+5,y/128,4,4)*.4)*30,ring=.5+.5*Math.sin(wx*.55+vtP(x*5/128,y*5/512,5,5)*6),fine=ht(x,y*.3|0),kn=Math.max(0,1-Math.hypot((x-40)*.06,(y-300)*.025))+Math.max(0,1-Math.hypot((x-96)*.07,(y-120)*.03));
   const v=.62+ring*.22+(fine-.5)*.12-kn*.35+(vtP(x*2/128,y*2/512,2,2)-.5)*.2;D[i]=150*v+20;D[i+1]=100*v+12;D[i+2]=62*v+6;D[i+3]=255}g.putImageData(id,0,0)})),
  stoneC:mk(stoneCv),rockC:mk(rockCv),rockN:nmapF(128,128,(x,y)=>ftP(x,y,128,128,16,4)*.7+ftP(x,y,128,128,64,2,3)*.3,3.5),stoneN:nmapF(256,256,ashH,2.6),
  wallC:mk(wallCv),
  wallN:nmapF(256,128,(x,y)=>Math.sqrt(Math.max(0,WH[y*256+x]))*1.4,2.2),
  grass:mk(cv(256,256,(g,w,h)=>{g.fillStyle="#dcdcdc";g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const v=200+R()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*w,R()*h,1+R()*2,2+R()*4)}})),
  grassN:nmapF(128,128,(x,y)=>fbm(x/9,y/9,3)*.6+fbm(x/2.5,y/2.5,2)*.4,4),
  dan:mk(cv(64,16,(g,w,h)=>{const cs=["#2f7d6b","#c8402e","#e9d38a","#2f7d6b","#1f4e9c","#c8402e"];for(let i=0;i<8;i++){g.fillStyle=cs[i%cs.length];g.fillRect(i*8,0,8,h)}g.fillStyle="rgba(255,255,255,.25)";g.fillRect(0,0,w,3)})),
  blob:ctex(cv(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(0,0,0,.85)");gr.addColorStop(.45,"rgba(0,0,0,.5)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,128,128)}),{clamp:true}),
  soft:ctex(cv(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,64,64)}),{clamp:true}),
  pathA:mk(cv(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.28,"rgba(255,255,255,.95)");gr.addColorStop(.72,"rgba(255,255,255,.95)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(0,0,0,${R()*.25})`;g.fillRect(R()*w,R()*h,2,2)}})),
  thatchC:mk(thatch),thatchN:nmapC(thatch,3),barkC:mk(bark),barkN:nmapC(bark,4),earth:ctex(earth,{clamp:true}),fence:mk(fence),blade:ctex(blade,{clamp:true}),
  flowerS:ctex(flowers(["#fff7ea","#f6e04a","#b493d9","#f0f0ff","#f5a3c0"],false),{clamp:true}),flowerA:ctex(flowers(["#f19fc4","#e05a9c","#fbeef4","#c7428a"],true),{clamp:true}),
  lotusL:mk(cv(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,3,64,64,64);gr.addColorStop(0,"#c3d488");gr.addColorStop(.18,"#86ab52");gr.addColorStop(.8,"#5c8a3a");gr.addColorStop(1,"#4a7330");g.fillStyle=gr;g.fillRect(0,0,w,h);
   g.lineCap="round";for(let k=0;k<21;k++){const a=k/21*Math.PI*2+R()*.1;g.strokeStyle="rgba(214,232,168,.5)";g.lineWidth=1.4;g.beginPath();g.moveTo(64,64);for(let r=6;r<=66;r+=6){const b=a+Math.sin(r*.09+k)*.035;g.lineTo(64+Math.cos(b)*r,64+Math.sin(b)*r)}g.stroke();
    g.strokeStyle="rgba(214,232,168,.22)";g.lineWidth=.8;for(let r=24;r<64;r+=13){const b=a+.1,c2=a+Math.PI/21;g.beginPath();g.moveTo(64+Math.cos(b)*r,64+Math.sin(b)*r);g.lineTo(64+Math.cos(c2)*(r+9),64+Math.sin(c2)*(r+9));g.stroke()}}
   for(let i=0;i<1400;i++){const l=R()<.5;g.fillStyle=l?`rgba(220,235,190,${R()*.1})`:`rgba(30,55,20,${R()*.1})`;g.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}})),
  granC:mk(cv(256,256,(g,w,h)=>{const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=ftP(x,y,256,256,4,4),sp=ht(x*2+1,y*3),sp2=ht(x>>1,(y>>1)+100),li=ftP(x,y,256,256,8,3,4);
   let v=188+(n-.5)*34+(sp-.5)*26;if(sp2>.93)v-=70;else if(sp2<.05)v+=22;let r=v+3,gg=v+1,b=v-5;
   if(li>.62){const k=Math.min(1,(li-.62)*6),tone=ftP(x,y,256,256,20,2,9);const lr=tone>.55?[150,150,138]:tone>.4?[92,96,84]:[196,170,120];r=r*(1-k*.6)+lr[0]*k*.6;gg=gg*(1-k*.6)+lr[1]*k*.6;b=b*(1-k*.6)+lr[2]*k*.6}
   const dirt=Math.max(0,ftP(x,y,256,256,4,2,5)-.6)*2;r-=dirt*40;gg-=dirt*40;b-=dirt*38;D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}g.putImageData(id,0,0)})),
  flowT:mk(cv(32,128,(g,w,h)=>{g.fillStyle="rgba(200,225,235,.35)";g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=R()*w,y=R()*h,l=14+R()*40;g.strokeStyle=`rgba(255,255,255,${.25+R()*.5})`;g.lineWidth=.8+R()*1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*1.5,y+l);g.stroke();g.beginPath();g.moveTo(x,y-h);g.lineTo(x,y-h+l);g.stroke()}})),
  leaf:{},paddy:{}};
 return TX}
function leafTex(kind0){const tx=tex(),kind=kind0,key=kind0+leafRes();if(!tx.leaf[key])tx.leaf[key]=ctex(leafCanvas(kind,{broad:5,maple:9,needle:13,blossom:17,bamboo:21}[kind]),{clamp:true});return tx.leaf[key]}
function paddyTex(kind){const tx=tex();if(tx.paddy[kind])return tx.paddy[kind];const R=rng(3);
 return tx.paddy[kind]=ctex(cv(128,128,(g,w,h)=>{
  if(kind==="water"||kind==="sprout"){g.fillStyle=kind==="water"?"#566f62":"#6f8f4c";g.fillRect(0,0,w,h);for(let y=3;y<h;y+=6)for(let x=2;x<w;x+=5){g.fillStyle=kind==="water"?"rgba(120,175,70,.95)":"rgba(80,150,55,1)";g.fillRect(x+R(),y+R(),kind==="water"?2.5:4,kind==="water"?3:5)}}
  else if(kind==="gold"){g.fillStyle="#86703f";g.fillRect(0,0,w,h);for(let i=0;i<1800;i++){const v=R();g.fillStyle=v<.45?"#a8904f":v<.8?"#6c5832":"#9c8a52";g.fillRect(R()*w,R()*h,1.5,3)}}
  else if(kind==="mud"){const id=g.createImageData(w,h),D=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=ftP(x,y,128,128,6,3),f=ht(x,y),v=.7+n*.42+(f-.5)*.05;D[i]=112*v;D[i+1]=118*v;D[i+2]=92*v;D[i+3]=255}g.putImageData(id,0,0)}
  else{g.fillStyle="#f3f6f9";g.fillRect(0,0,w,h);for(let y=6;y<h;y+=10)for(let x=0;x<w;x+=3){g.fillStyle=`rgba(120,100,70,${R()*.5})`;g.fillRect(x,y+R()*2,1.2,2)}}}))}

let WN=null,WN2=null;
function waterN(copy){if(!WN){WN=new T.TextureLoader().load("lib/tex/waternormals.jpg",()=>{if(WN2)WN2.needsUpdate=true});WN.wrapS=WN.wrapT=T.RepeatWrapping}if(!copy)return WN;if(!WN2){WN2=WN.clone();WN2.wrapS=WN2.wrapT=T.RepeatWrapping}return WN2}
/* ---------- matériaux, géométries, fusion ---------- */
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const CLOUD={tex:{value:null},t:{value:0},on:{value:0},cov:{value:.52}};
function cloudTex(){const N=256,c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d"),im=g.createImageData(N,N),h2=(i,j,p)=>hash(((i%p)+p)%p,((j%p)+p)%p),
  pv=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=h2(i,j,p),b=h2(i+1,j,p),cc=h2(i,j+1,p),d=h2(i+1,j+1,p);return a+(b-a)*u+(cc-a)*v+(a-b-cc+d)*u*v};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,m=.5,f=6,n=0;for(let o=0;o<5;o++){s+=m*pv(x/N*f,y/N*f,f);n+=m;m*=.5;f*=2}const i=(y*N+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=s/n*255;im.data[i+3]=255}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function cloudPatch(sh){sh.uniforms.uCloud=CLOUD.tex;sh.uniforms.uCT=CLOUD.t;sh.uniforms.uCOn=CLOUD.on;sh.uniforms.uCCov=CLOUD.cov;
 sh.fragmentShader=sh.fragmentShader.replace("#include <lights_pars_begin>","#include <lights_pars_begin>\nuniform sampler2D uCloud;uniform float uCT,uCOn,uCCov;")
  .replace("#include <lights_fragment_begin>",T.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );","getDirectionalLightInfo( directionalLight, directLight );\n\t\tif(uCOn>0.){vec3 cw=(vec4(-vViewPosition-viewMatrix[3].xyz,0.)*viewMatrix).xyz;float cn=texture2D(uCloud,cw.xz*.00143+vec2(uCT*.0042,uCT*.0016)).r;directLight.color*=1.-uCOn*.58*smoothstep(uCCov,uCCov+.17,cn);}"))}
const M=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));m.onBeforeCompile=cloudPatch;return m};
const GC=new Map();const geo=(k,f)=>{if(!GC.has(k)){const g=f();g.userData.keep=1;GC.set(k,g)}return GC.get(k)};
function mesh(g,m,cast=true,recv=true){const x=new T.Mesh(g,m);x.castShadow=cast;x.receiveShadow=recv;return x}
function box(w,h,d,m,x=0,y=0,z=0){const b=mesh(geo(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d)),m);b.position.set(x,y,z);return b}
function cyl(r1,r2,h,m,x=0,y=0,z=0,seg=12){const b=mesh(geo(`c${r1},${r2},${h},${seg}`,()=>new T.CylinderGeometry(r1,r2,h,seg)),m);b.position.set(x,y,z);return b}
const W=()=>mat("wood",()=>M(0x7a4e2c,{map:tex().wood,roughness:.75}));
const WD=()=>mat("wooddk",()=>M(0x5b3a22,{map:tex().wood,roughness:.8}));
const RED=()=>mat("red",()=>M(0x8e2e22,{map:tex().wood,roughness:.6}));
const STONE=(rx,ry)=>mat("stone"+rx+"_"+ry,()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(rx,ry);n.repeat.set(rx,ry);t.needsUpdate=n.needsUpdate=true;return M(0xd8d2c6,{map:t,normalMap:n,roughness:.95})});
const GRANITE=()=>mat("granite",()=>M(0xd2ccc0,{map:tex().stoneC,normalMap:tex().stoneN,normalScale:new T.Vector2(.6,.6),roughness:.95}));
const SNOW=()=>mat("snow",()=>M(0xf8fbff,{roughness:.9}));
const ROCK=()=>mat("rockR",()=>M(0xffffff,{map:tex().rockC,normalMap:tex().rockN,normalScale:new T.Vector2(1.1,1.1),vertexColors:true,roughness:.9,envMapIntensity:.6}));
function idxGeo(g0){const p=g0.attributes.position,map=new Map(),P=[],I=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x*1e4)+","+Math.round(y*1e4)+","+Math.round(z*1e4);let j=map.get(k);if(j===undefined){j=P.length/3;map.set(k,j);P.push(x,y,z)}I.push(j)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g0.dispose();return g}
function rockGeo(seed,det,r){const k="rockG"+seed+"_"+det+"_"+r+"_"+(sea().snow?1:0);return geo(k,()=>{const R=rng(seed),g=idxGeo(new T.IcosahedronGeometry(1,det)),p=g.attributes.position,v=new T.Vector3(),C=[],U=[],planes=[];
  for(let i=0;i<4+Math.floor(R()*3);i++){const n=new T.Vector3(R()-.5,(R()-.3)*.8,R()-.5).normalize();planes.push([n,.62+R()*.3])}
  const sx=.8+R()*.6,sy=.55+R()*.35,sz=.8+R()*.6,o=R()*50;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let d=1+(fbm(n.x*1.7+o,n.z*1.7+n.y*1.3,4)-.5)*.55+(vn(n.x*6+o,n.y*6+n.z*3)-.5)*.12;
   for(const [pn,pd] of planes){const t=n.dot(pn)*d;if(t>pd)d*=pd/t}v.copy(n).multiplyScalar(d);if(v.y<-.25)v.y=-.25+(v.y+.25)*.25;p.setXYZ(i,v.x*sx,v.y*sy,v.z*sz)}
  g.computeVertexNormals();const nr=g.attributes.normal,snow=!!sea().snow;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ny=nr.getY(i),dd=Math.hypot(v.x/sx,v.y/sy,v.z/sz),cav=Math.min(1,Math.max(0,(1.02-dd)*2.2)),sh=.72+.28*Math.min(1,(v.y/sy+.3)*1.3)-cav*.3;let c=[sh,sh,sh];
   if(ny>.5&&v.y>0){const m=Math.min(1,(ny-.5)*2.4)*(snow?.85+.15*vn(v.x*4+o,v.z*4):Math.max(0,vn(v.x*2.5+o,v.z*2.5)*1.5-.35));c=snow?[c[0]*(1-m)+1.75*m,c[1]*(1-m)+1.78*m,c[2]*(1-m)+1.85*m]:[c[0]*(1-m)+.5*m,c[1]*(1-m)+.66*m,c[2]*(1-m)+.3*m]}C.push(...c);U.push(v.x*.55+v.z*.3,v.y*.6+v.z*.35-v.x*.1)}
  g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.scale(r||1,r||1,r||1);return g})}
const DARK=()=>mat("dark",()=>M(0x2c1d12));
const GRAN2=()=>mat("granite2",()=>M(0xffffff,{map:tex().granC,normalMap:tex().rockN,normalScale:new T.Vector2(.22,.22),roughness:.88}));
// pavé aux UV proportionnelles à la taille de chaque face (texture à densité constante, sans étirement)
function boxW(w,h,d,m,x=0,y=0,z=0,k=.45,kv=k){const b=mesh(geo(`bw${w},${h},${d},${k},${kv}`,()=>{const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,F=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let j=0;j<4;j++){const i=f*4+j;uv.setXY(i,uv.getX(i)*F[f][0]*k+f*.37,uv.getY(i)*F[f][1]*kv+f*.21)}return g}),m);b.position.set(x,y,z);return b}
function rockFit(seed,w,h,d,x,y,z,ry){const g=rockGeo(seed,2,1);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,m=mesh(g,ROCK()),o=new T.Group();
 m.scale.set(w/(b.max.x-b.min.x),h/(b.max.y-b.min.y),d/(b.max.z-b.min.z));m.position.set(-(b.max.x+b.min.x)/2*m.scale.x,-b.min.y*m.scale.y,-(b.max.z+b.min.z)/2*m.scale.z);o.add(m);o.position.set(x,y,z);o.rotation.y=ry||0;return o}
// feuille ronde (lotus, bord relevé et ondulé) ou nénuphar (plate, fendue)
function padGeo(cup,notch){return geo("padL"+cup+"_"+notch,()=>{const P=[],U=[],I=[],S=22,Rn=4,a0=notch?.2:0,a1=Math.PI*2-(notch?.2:0);P.push(0,cup?-.02:0,0);U.push(.5,.5);
 for(let r=1;r<=Rn;r++){const rr=r/Rn;for(let k=0;k<=S;k++){const a=a0+(a1-a0)*k/S,x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=cup*rr*rr+(cup?.05*Math.sin(a*6)*rr*rr*rr:0);P.push(x,y,z);U.push(.5+x*.5,.5-z*.5)}}
 for(let k=0;k<S;k++)I.push(0,2+k,1+k);for(let r=1;r<Rn;r++){const b0=1+(r-1)*(S+1),b1=1+r*(S+1);for(let k=0;k<S;k++)I.push(b0+k,b1+k+1,b1+k,b0+k,b0+k+1,b1+k+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g})}
// fleur : pétales en coupe sur trois couronnes, cœur jaune (kind 0 = lotus rose, 1 = nénuphar blanc rosé, 2 = bouton de lotus)
function flowerGeo(kind){return geo("flowerG"+kind,()=>{const P=[],C=[],I=[];let v0=0;
 const rings=kind===1?[[12,.12,.12,0],[10,.1,.42,.3],[8,.075,.78,.15]]:kind===2?[[6,.15,1.32,0],[5,.13,1.42,.5]]:[[8,.16,.42,0],[8,.145,.78,.45],[6,.11,1.12,.2]];
 const base=kind===1?[1,.98,.96]:[1,.95,.94],tip=kind===1?[.97,.84,.89]:[.92,.4,.6];
 for(const [n,L,el,ph] of rings)for(let k=0;k<n;k++){const az=(k+ph)/n*Math.PI*2,dx=Math.cos(az),dz=Math.sin(az),tx=-dz,tz=dx;let px=dx*.02,py=.02,pz=dz*.02;
  for(let i=0;i<=4;i++){const u=i/4,th=el+u*(kind===1?.12:kind===2?.18:.3),ax=Math.cos(th),ay=Math.sin(th);if(i>0){px+=dx*ax*L/4;py+=ay*L/4;pz+=dz*ax*L/4}
   const wd=L*(kind===2?.42:.36)*Math.pow(Math.sin(Math.PI*(u*.96+.02)),.7),nx=-dx*ay,ny=ax,nz=-dz*ay,m=Math.pow(u,1.4);
   for(const vv of [-1,0,1]){const cup=wd*.4*vv*vv;P.push(px+tx*vv*wd+nx*cup,py+ny*cup,pz+tz*vv*wd+nz*cup);C.push(base[0]*(1-m)+tip[0]*m,base[1]*(1-m)+tip[1]*m,base[2]*(1-m)+tip[2]*m)}}
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=v0+i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4)}v0+=15}
 if(kind!==2){const cB=v0;P.push(0,.075,0);C.push(.78,.8,.32);for(let k=0;k<=10;k++){const a=k/10*Math.PI*2;P.push(Math.cos(a)*.04,.065,Math.sin(a)*.04);C.push(.98,.82,.26)}for(let k=0;k<10;k++)I.push(cB,cB+2+k,cB+1+k)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})}
const noAO=m=>{m.userData.noAO=1;return m};
function blob(w,d,op){const m=new T.Mesh(geo("plane1",()=>new T.PlaneGeometry(1,1)),mat("blob"+(op||.6),()=>noAO(new T.MeshBasicMaterial({map:tex().blob,transparent:true,depthWrite:false,opacity:op||.6,color:0x000000,polygonOffset:true,polygonOffsetFactor:-2}))));m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.y=.05;m.renderOrder=1;m.castShadow=false;return m}
function yard(w,d,x=0,z=0){const m=new T.Mesh(geo("plane1",()=>new T.PlaneGeometry(1,1)),mat("yard"+scn(),()=>noAO(M(sea().snow?0xf3f6f9:0xffffff,{map:tex().earth,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}))));m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,.04,z);m.renderOrder=1;m.castShadow=false;m.receiveShadow=true;return m}
// fusion : tous les maillages fixes d'un groupe sont regroupés par matériau (peu d'appels de dessin)
// fusion indexée (sans dé-indexer : 3 à 6 fois moins de sommets), calcul direct sur les tableaux
const NMX=[];
function mergeList(list){let nv=0,ni=0,hasC=false;for(const [g] of list){const c=g.attributes.position.count;nv+=c;ni+=g.index?g.index.count:c;if(g.attributes.color)hasC=true}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=hasC?new Float32Array(nv*3).fill(1):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),nm=NMX[0]||(NMX[0]=new T.Matrix3());let vo=0,io=0;
 for(const [g,m] of list){const A=g.attributes,p=A.position.array,nr=A.normal?A.normal.array:null,uv=A.uv?A.uv.array:null,c=A.color&&A.color.itemSize===3?A.color.array:null,cnt=A.position.count,e=m.elements;nm.getNormalMatrix(m);const q=nm.elements;
  for(let i=0;i<cnt;i++){const i3=i*3,x=p[i3],y=p[i3+1],z=p[i3+2],k=(vo+i)*3;P[k]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
   if(nr){const a=nr[i3],b=nr[i3+1],d=nr[i3+2],nx=q[0]*a+q[3]*b+q[6]*d,ny=q[1]*a+q[4]*b+q[7]*d,nz=q[2]*a+q[5]*b+q[8]*d,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;N[k]=nx/l;N[k+1]=ny/l;N[k+2]=nz/l}else N[k+1]=1;
   if(uv){const u2=(vo+i)*2;U[u2]=uv[i*2];U[u2+1]=uv[i*2+1]}if(C&&c){C[k]=c[i3];C[k+1]=c[i3+1];C[k+2]=c[i3+2]}}
  const flip=m.determinant()<0;
  if(g.index){const ia=g.index.array,L=g.index.count;for(let j=0;j<L;j+=3){I[io+j]=ia[j]+vo;I[io+j+1]=ia[j+(flip?2:1)]+vo;I[io+j+2]=ia[j+(flip?1:2)]+vo}io+=L}
  else{for(let j=0;j<cnt;j+=3){I[io+j]=vo+j;I[io+j+1]=vo+j+(flip?2:1);I[io+j+2]=vo+j+(flip?1:2)}io+=cnt}
  vo+=cnt}
 const out=new T.BufferGeometry();out.setAttribute("position",new T.BufferAttribute(P,3));out.setAttribute("normal",new T.BufferAttribute(N,3));out.setAttribute("uv",new T.BufferAttribute(U,2));if(C)out.setAttribute("color",new T.BufferAttribute(C,3));out.setIndex(new T.BufferAttribute(I,1));out.computeBoundingSphere();return out}
function collect(root){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),rm=[];
 const add=(c,m4)=>{const k=c.material.uuid+(c.castShadow?"c":"")+(c.receiveShadow?"r":"")+(c.renderOrder||"");let g=groups.get(k);if(!g)groups.set(k,g={m:c.material,cast:c.castShadow,recv:c.receiveShadow,ro:c.renderOrder,list:[]});g.list.push([c.geometry,m4])};
 const walk=o=>{for(const c of [...o.children]){if(c.userData.dyn||c.isSprite||c.isPoints||c.isLight)continue;
  if(c.isInstancedMesh){if(c.userData.bake){const im=new T.Matrix4(),base=new T.Matrix4().multiplyMatrices(inv,c.matrixWorld);for(let i=0;i<c.count;i++){c.getMatrixAt(i,im);add(c,new T.Matrix4().multiplyMatrices(base,im))}rm.push(c)}continue}
  if(c.isMesh&&!Array.isArray(c.material)&&c.visible){add(c,new T.Matrix4().multiplyMatrices(inv,c.matrixWorld));rm.push(c)}
  walk(c)}};
 walk(root);for(const c of rm){for(const ch of [...c.children])root.attach(ch);if(c.parent)c.parent.remove(c)}return [...groups.values()]}
function bake(root){for(const g of collect(root)){const m=new T.Mesh(mergeList(g.list),g.m);if(g.m.userData.depth)m.customDepthMaterial=g.m.userData.depth;m.castShadow=g.cast;m.receiveShadow=g.recv;m.renderOrder=g.ro||0;root.add(m)}return root}

/* ---------- vent (feuilles, herbe) ---------- */
const ALPHAFIX=`#ifdef USE_MAP
 {vec2 lu=vMapUv*256.;float lm=max(0.,.5*log2(max(dot(dFdx(lu),dFdx(lu)),dot(dFdy(lu),dFdy(lu)))));diffuseColor.a*=1.+lm*.33;}
#endif
#include <alphatest_fragment>`;
function cutDepth(){const m=new T.MeshDepthMaterial();m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace("#include <alphatest_fragment>",ALPHAFIX)};m.customProgramCacheKey=()=>"cutdepth";return m}
function aniU(){return V3.aniU||(V3.aniU={value:Array.from({length:24},()=>new T.Vector4())})}
function windify(m,amp,key){m.onBeforeCompile=sh=>{cloudPatch(sh);sh.uniforms.uTime=V3.wind;if(key==="grass")sh.uniforms.uAni=aniU();sh.vertexShader="uniform float uTime;\n"+(key==="grass"?"uniform vec4 uAni[24];\n":"")+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 ${key==="grass"?`#ifdef USE_INSTANCING
  vec3 ic=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
  transformed*=smoothstep(95.,55.,distance(ic,cameraPosition));
  float tr=1.;for(int i=0;i<24;i++){vec4 an=uAni[i];if(an.z>0.){tr=min(tr,smoothstep(an.z*.3,an.z,length(ic.xz-an.xy)));}}
  transformed.y*=mix(.1,1.,tr);transformed.xz*=1.+(1.-tr)*.45;
 #endif`:""}
 #ifdef USE_INSTANCING
  vec3 wq=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
  vec3 wq=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif
 float wk=${key==="grass"?"clamp(position.y/0.7,0.,1.)":key==="rice"?"clamp(position.y,0.,1.)":"1."};wk*=wk;
 transformed.x+=(sin(uTime*1.7+wq.x*.31+wq.z*.17)*.7+sin(uTime*3.1+wq.z*.9)*.3)*${amp.toFixed(3)}*wk;
 transformed.z+=(cos(uTime*1.3+wq.z*.27+wq.x*.11))*${(amp*.6).toFixed(3)}*wk;`);
 sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>",T.ShaderChunk.normal_fragment_begin.replace("normal *= faceDirection;","")).replace("#include <alphatest_fragment>",ALPHAFIX+(key==="leaf"?`
 {float nd=length(vViewPosition),nf=smoothstep(3.,9.5,nd);if(nf<1.){float dz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(dz>nf)discard;}}`:""))};m.userData.depth=cutDepth();m.customProgramCacheKey=()=>"wind"+key;return m}
const leafMat=kind=>mat("leafM"+kind,()=>windify(noAO(M(0xffffff,{map:leafTex(kind),alphaTest:.5,side:T.DoubleSide,vertexColors:true,roughness:.82})),.045,"leaf"));
const barkMat=()=>mat("barkM",()=>M(0x9a8170,{map:tex().barkC,normalMap:tex().barkN,roughness:.95}));
const barkRed=()=>mat("barkR",()=>M(0xa86a4a,{map:tex().barkC,normalMap:tex().barkN,roughness:.9}));

/* ---------- arbres : branches effilées + cartes de feuilles ---------- */
function limbGeo(pts,r0,r1,rs,sg){const cvv=new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new T.Vector3(...p))),seg=sg||Math.max(4,pts.length*3),fr=cvv.computeFrenetFrames(seg,false),len=cvv.getLength(),P=[],N=[],U=[],I=[];
 for(let i=0;i<=seg;i++){const t=i/seg,p=cvv.getPointAt(t),r=r0+(r1-r0)*t,n=fr.normals[i],b=fr.binormals[i];
  for(let j=0;j<=rs;j++){const a=j/rs*Math.PI*2,c=Math.cos(a),s=Math.sin(a),nx=c*n.x+s*b.x,ny=c*n.y+s*b.y,nz=c*n.z+s*b.z;P.push(p.x+r*nx,p.y+r*ny,p.z+r*nz);N.push(nx,ny,nz);U.push(j/rs*2,t*len/1.6)}}
 for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const a=i*(rs+1)+j,b=a+rs+1;I.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function cardsGeo(clumps,pal,seed,o){o=o||{};const R=rng(seed),P=[],N=[],U=[],C=[],I=[],col=new T.Color(),white=new T.Color(0xffffff),hd=!V3||V3.hd;let vi=0;
 for(const [cx,cy,cz,rx,ry,rz,n0,sz0] of clumps){const n=Math.max(4,Math.round(n0*(hd||o.lod?1:.75)*(o.dens||1))),sz=sz0*(o.big||1);
  for(let k=0;k<n;k++){let dx,dy,dz,d;do{dx=R()*2-1;dy=R()*2-1;dz=R()*2-1;d=dx*dx+dy*dy+dz*dz}while(d>1||d<.02);const l=Math.sqrt(d);dx/=l;dy/=l;dz/=l;const sh=Math.pow(R(),.4);
   const px=cx+dx*rx*sh,py=cy+dy*ry*sh,pz=cz+dz*rz*sh,th=R()*Math.PI*2,ph=o.flat?(Math.PI/2+(R()-.5)*o.flat):(R()-.5)*Math.PI,ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(ph),sp=Math.sin(ph);
   const ax=ct,az=-st,bx=st*sp,by=cp,bz=ct*sp,w=sz*(.75+R()*.5)/2,nx=dx,ny=dy*.8+(o.up||.4),nz=dz,nl=Math.hypot(nx,ny,nz);
   col.set(pal[Math.floor(R()*pal.length)]).multiplyScalar((.5+.5*sh)*(.82+.25*(dy*.5+.5))*(.86+R()*.28));
   if(o.snow&&ny/nl>.45)col.lerp(white,Math.min(1,(ny/nl-.45)*2)*.92);
   const fl=R()<.5;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(px+(ax*u+bx*v)*w,py+(by*v)*w,pz+(az*u+bz*v)*w);const qx=nx/nl+(ax*u+bx*v)*.25,qy=ny/nl+(by*v)*.25,qz=nz/nl+(az*u+bz*v)*.25,ql=Math.hypot(qx,qy,qz);N.push(qx/ql,qy/ql,qz/ql);U.push(fl?(1-(u+1)/2):(u+1)/2,(v+1)/2);C.push(col.r,col.g,col.b)}
   I.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const PALS={pine:{d:[0x2a4b2e,0x335a36,0x264429,0x3b623e]},broad:{spring:[0x3f6f2a,0x4d7f32,0x5a8a3a,0x37612a,0x6a9a40],autumn:[0xb5652a,0xc98a2e,0xa8431f,0xd6a23a,0x8f7a35]},
 maple:{spring:[0x4f8034,0x5c8c3a,0x6a9a42],autumn:[0xc8261c,0xd9381e,0xe0562a,0xb81f1f,0xe8702a]},kaki:{spring:[0x3a6f2c,0x47803a,0x2f6128],autumn:[0xd2702c,0xc4502a,0xe39a3a,0xb89a3a]},
 cherry:{bloom:[0xf7c6d6,0xf2b3c9,0xfbe3ea,0xf5d2de],spring:[0x4f8034,0x5c8c3e],autumn:[0xc8502a,0xd9862e,0xb5652a]},ginkgo:{spring:[0x5a8f3a,0x6a9c44],autumn:[0xf0c62a,0xe8b820,0xf5d84a]},bamboo:{d:[0x4c7a32,0x5a8a3a,0x426e2c]}};
const TREEP={pine:{h:8.5,r:.34,bend:1.3,nb:5,t0:.5,pitch:[-.15,.3],len:[2.2,3.4],cl:[2.1,.55,2.1],n:70,sz:1,top:[2.4,.7,2.4]},
 broad:{h:4.2,r:.28,bend:.7,nb:6,t0:.38,pitch:[.45,1.05],len:[2,3],cl:[1.6,1.3,1.6],n:58,sz:1.15,top:[1.9,1.5,1.9]},
 zelkova:{h:4.6,r:.85,bend:.6,nb:8,t0:.45,pitch:[.35,.85],len:[4.5,6.5],cl:[2.7,2,2.7],n:120,sz:1.4,top:[3.4,2.4,3.4]},
 kaki:{h:3.6,r:.26,bend:.9,nb:5,t0:.4,pitch:[.5,1.1],len:[1.8,2.6],cl:[1.4,1.1,1.4],n:42,sz:1.05,top:[1.6,1.3,1.6]},
 maple:{h:3.8,r:.24,bend:.7,nb:6,t0:.38,pitch:[.4,1],len:[1.9,2.7],cl:[1.6,1.2,1.6],n:56,sz:1.05,top:[1.8,1.4,1.8]},
 cherry:{h:3.6,r:.27,bend:.8,nb:6,t0:.36,pitch:[.3,.9],len:[2.2,3],cl:[1.7,1.1,1.7],n:60,sz:1.1,top:[1.8,1.2,1.8]},
 ginkgo:{h:6,r:.3,bend:.4,nb:6,t0:.35,pitch:[.7,1.2],len:[1.6,2.4],cl:[1.3,1.6,1.3],n:50,sz:1.05,top:[1.5,2.2,1.5]}};
function leafMesh(g,kind){const m=mesh(g,leafMat(kind));m.customDepthMaterial=m.material.userData.depth;return m}
function makeTree(kind,seed,sc,lod){const s=sea(),sn=scn(),R=rng(seed),G=new T.Group(),bare=!!s.snow&&kind!=="pine"&&kind!=="bamboo";sc=sc||1;
 if(kind==="bamboo"){const m=mat("bambooS",()=>{const t=tex().bambooC.clone();t.repeat.set(1,5);t.needsUpdate=true;return M(0xffffff,{map:t,roughness:.5})}),clumps=[];for(let i=0;i<18;i++){const x=(R()-.5)*5,z=(R()-.5)*3,h=6.5+R()*3.5;G.add(cyl(.055,.07,+h.toFixed(1),m,x,h/2,z,7));clumps.push([x+(R()-.5)*.6,h-1.4,z,.9,1.8,.9,22,.9])}
  G.add(leafMesh(cardsGeo(clumps,PALS.bamboo.d,seed,{snow:s.snow,up:.2}),"bamboo"));return G}
 const P=TREEP[kind]||TREEP.broad,bk=kind==="pine"?barkRed():barkMat(),tp=[];let x=0,z=0;for(let i=0;i<=5;i++){tp.push(new T.Vector3(x,i/5*P.h,z));x+=(R()-.5)*P.bend;z+=(R()-.5)*P.bend}
 G.add(mesh(limbGeo(tp,lod?P.r*1.15:P.r,P.r*.42,lod?6:10,lod?7:0),bk));const crv=new T.CatmullRomCurve3(tp),clumps=[];
 for(let b=0;b<P.nb;b++){const t=P.t0+(1-P.t0)*b/P.nb*.92+R()*.06,base=crv.getPointAt(Math.min(.98,t)),yaw=b*2.4+R()*.8,pit=P.pitch[0]+R()*(P.pitch[1]-P.pitch[0]),len=P.len[0]+R()*(P.len[1]-P.len[0]),dir=new T.Vector3(Math.cos(yaw)*Math.cos(pit),Math.sin(pit),Math.sin(yaw)*Math.cos(pit));
  const end=base.clone().addScaledVector(dir,len),mid=base.clone().addScaledVector(dir,len*.5).add(new T.Vector3((R()-.5)*.4,(R()-.2)*.5,(R()-.5)*.4));
  if(!lod||bare)G.add(mesh(limbGeo([base,mid,end],P.r*.5*(1-t*.4),P.r*.14,lod?4:7,lod?4:0),bk));
  if(bare&&!lod)for(let k=0;k<4;k++){const d2=new T.Vector3((R()-.5)*1.4,.4+R()*.8,(R()-.5)*1.4).normalize(),e2=end.clone().addScaledVector(d2,.9+R()*1.2);G.add(mesh(limbGeo([end,end.clone().lerp(e2,.5).add(new T.Vector3(0,.15,0)),e2],P.r*.12,.02,5),bk))}
  clumps.push([end.x,end.y+(kind==="pine"?.3:.4),end.z,P.cl[0]*(.8+R()*.4),P.cl[1]*(.8+R()*.4),P.cl[2]*(.8+R()*.4),P.n,P.sz])}
 const top=tp[5];clumps.push([top.x,top.y+(kind==="pine"?.6:P.top[1]*.6),top.z,P.top[0],P.top[1],P.top[2],Math.round(P.n*1.3),P.sz]);
 let pal=null,lk="broad";
 if(kind==="pine"){pal=PALS.pine.d;lk="needle"}
 else if(!bare){const pp=PALS[kind==="zelkova"?"broad":kind]||PALS.broad;if(kind==="cherry"&&sn==="cherry"){pal=pp.bloom;lk="blossom"}else if(sn==="autumn")pal=pp.autumn||PALS.broad.autumn;else pal=pp.spring||PALS.broad.spring;if(kind==="maple")lk="maple"}
 if(pal)G.add(leafMesh(cardsGeo(clumps,pal,seed,{flat:kind==="pine"?1.1:0,snow:s.snow,up:kind==="pine"?.8:.4,dens:(kind==="kaki"&&sn==="autumn"?.55:1)*(lod?.34:1),big:lod?1.75:1,lod}),lk));
 if(kind==="kaki"&&!lod&&(sn==="autumn"||s.snow)){const fm=mat("kaki",()=>M(0xf07c1f,{roughness:.42}));for(const c of clumps)for(let i=0;i<4;i++){const f=mesh(geo("kakiF",()=>new T.SphereGeometry(.15,10,8)),fm,true,false);f.position.set(c[0]+(R()-.5)*c[3]*1.4,c[1]+(R()-.6)*c[4],c[2]+(R()-.5)*c[5]*1.4);G.add(f)}}
 G.scale.setScalar(sc);return G}

/* ---------- toits ---------- */
function roofGeo(L,D,H,over,up,ridge){const N=80,NV=14,pos=[],uv=[],idx=[],sx=L/2+over,sz=D/2+over,rl=L/2*ridge,ring=[],per=2*(2*sx+2*sz),slope=Math.hypot(sz,H);
 for(let i=0;i<=NV;i++){const v=i/NV,a=sx*(1-v)+rl*v+.05,b=sz*(1-v)+.05*v,y=H*Math.pow(v,1.45),r=[];
  for(let j=0;j<=N;j++){const t=j/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),x=a*Math.sign(c)*Math.pow(Math.abs(c),.22),z=b*Math.sign(s)*Math.pow(Math.abs(s),.22),corner=Math.pow(Math.abs(Math.sin(2*t)),3),ends=Math.pow(Math.abs(x)/sx,2.2),yy=y+up*Math.pow(1-v,2)*(ends*.55+corner*.9);
   pos.push(x,yy,z);uv.push(j/N*per/.75,v*slope/.8);r.push(new T.Vector3(x,yy,z))}ring.push(r)}
 for(let i=0;i<NV;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const ep=[],euv=[],ei=[];for(let j=0;j<=N;j++){const p=ring[0][j];ep.push(p.x,p.y,p.z,p.x*.965,p.y-.34,p.z*.965);euv.push(j/N*26,0,j/N*26,1)}
 for(let j=0;j<N;j++){const a=j*2;ei.push(a,a+1,a+2,a+1,a+3,a+2)}
 const e=new T.BufferGeometry();e.setAttribute("position",new T.Float32BufferAttribute(ep,3));e.setAttribute("uv",new T.Float32BufferAttribute(euv,2));e.setIndex(ei);e.computeVertexNormals();
 return {g,e,ring,hips:[N/8,3*N/8,5*N/8,7*N/8].map(j=>ring.map(r=>r[Math.round(j)].clone().add(new T.Vector3(0,.1,0)))),rl,H,N}}
function roof(L,D,H,over,up,o){o=o||{};const s=sea(),tx=tex(),R=roofGeo(L,D,H,over,up,o.ridge==null?.55:o.ridge),G=new T.Group();
 const rm=s.snow?mat("roofS",()=>M(0xf4f7fa,{normalMap:tx.tileN,normalScale:new T.Vector2(.35,.35),roughness:.9,side:T.DoubleSide})):mat("roof",()=>M(0xffffff,{map:tx.tileC,normalMap:tx.tileN,normalScale:new T.Vector2(1.3,1.3),roughness:.78,envMapIntensity:.45,side:T.DoubleSide}));
 G.add(mesh(R.g,rm));G.add(mesh(R.e,o.dan?mat("dan",()=>M(0xffffff,{map:tx.dan,side:T.DoubleSide})):mat("eave",()=>M(0x4b3220,{side:T.DoubleSide})),false));
 const raf=new T.InstancedMesh(geo("rafter",()=>new T.CylinderGeometry(.07,.07,1,6)),o.dan?mat("rafD",()=>M(0x2f7d6b,{roughness:.6})):WD(),R.N),mk=new T.InstancedMesh(geo("makssae",()=>new T.CylinderGeometry(.13,.13,.1,10)),mat("ridgeT",()=>M(0x2a2d33,{roughness:.55})),R.N/2),d=new T.Object3D(),upv=new T.Vector3(0,1,0);
 for(let j=0;j<R.N;j++){const p0=R.ring[0][j],p1=R.ring[3][j],dir=p0.clone().sub(p1),len=dir.length()*.95+.25;dir.normalize();const mid=p1.clone().lerp(p0,.55).addScaledVector(dir,.1);mid.y-=.2;d.position.copy(mid);d.quaternion.setFromUnitVectors(upv,dir);d.scale.set(1,len,1);d.updateMatrix();raf.setMatrixAt(j,d.matrix);
  if(j%2===0){d.position.copy(p0).addScaledVector(dir,.02);d.position.y-=.08;d.scale.set(1,1,1);d.updateMatrix();mk.setMatrixAt(j/2,d.matrix)}}
 raf.userData.bake=1;raf.castShadow=false;G.add(raf);if(!s.snow){mk.userData.bake=1;mk.castShadow=false;G.add(mk)}
 const dark=s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55}));
 if(R.rl>.3){const pts=[];for(let k=0;k<=12;k++){const u=k/12*2-1;pts.push(new T.Vector3(u*(R.rl+.55),R.H+.2+Math.pow(Math.abs(u),5)*.55,0))}
  G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),30,.22,10,false),dark));G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.clone().add(new T.Vector3(0,-.28,0)))),30,.2,10,false),mat("mortar",()=>M(0xd9d4c9,{roughness:.95}))))}
 else G.add(cyl(.14,.26,.55,dark,0,R.H+.25,0));
 for(const h of R.hips)G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(h.filter((_,i)=>i%2===0||i===h.length-1)),24,.11,6,false),dark,true,false));
 return G}
function thatchRoof(L,D,H,over){const s=sea(),tx=tex(),N=64,sx=L/2+over,sz=D/2+over,rl=L/2*.42,pos=[],uv=[],idx=[],per=2*(2*sx+2*sz),rings=[[sx*.95,sz*.95,-.42]];
 for(let i=0;i<=10;i++){const v=i/10;rings.push([sx*(1-v)+rl*v+.05,sz*(1-v)+.12*v,H*(1-Math.pow(1-v,1.9))])}
 rings.forEach(([a,b,y],i)=>{for(let j=0;j<=N;j++){const t=j/N*Math.PI*2,c=Math.cos(t),sn=Math.sin(t);pos.push(a*Math.sign(c)*Math.pow(Math.abs(c),.42),y+(i===0?0:.05*Math.sin(j*1.7)),b*Math.sign(sn)*Math.pow(Math.abs(sn),.42));uv.push(j/N*per/1.4,i/rings.length*2.2)}});
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const G=new T.Group(),m=s.snow?mat("thS",()=>M(0xf6f8fb,{normalMap:tx.thatchN,normalScale:new T.Vector2(.4,.4),roughness:.95,side:T.DoubleSide})):mat("thatch",()=>M(0xffffff,{map:tx.thatchC,normalMap:tx.thatchN,normalScale:new T.Vector2(1.6,1.6),roughness:1,side:T.DoubleSide}));
 G.add(mesh(g,m));const pts=[];for(let k=0;k<=8;k++){const u=k/8*2-1;pts.push(new T.Vector3(u*(rl+.2),H+.06-Math.pow(Math.abs(u),4)*.25,0))}
 G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.3,8,false),s.snow?SNOW():mat("thRidge",()=>M(0x8c7448,{map:tx.thatchC,normalMap:tx.thatchN,roughness:1}))));return G}

/* ---------- pièces de construction ---------- */
function gidan(w,d,h){return box(w,h,d,STONE(Math.max(1,Math.round(w/2)),h<.7?.4:.55),0,h/2,0)}
function lantern(x,y,z,G,lights){const s=sea(),body=mat("lanR"+(s.night?"n":""),()=>M(0xc8202e,{emissive:s.night?0xff7a2a:0,emissiveIntensity:s.night?2.4:0,roughness:.6})),blue=mat("lanB",()=>M(0x1f3e8c,{roughness:.6}));
 G.add(cyl(.26,.26,.55,body,x,y,z,14));G.add(cyl(.27,.27,.12,blue,x,y+.33,z,14));G.add(cyl(.27,.27,.1,blue,x,y-.32,z,14));G.add(cyl(.015,.015,.5,WD(),x,y+.64,z,4));if(s.night&&lights)lights.push([x,y,z,G])}
function smoke(G,x,y,z){const o=new T.Object3D();o.position.set(x,y,z);o.userData.smoke=1;o.userData.dyn=1;G.add(o)}
function hall(L,D,Hw,bays,o){o=o||{};const s=sea(),tx=tex(),G=new T.Group(),base=o.base||.9,post=o.red?RED():W();
 G.add(gidan(L+1.7,D+1.7,base));const fl=base+.42,top=base+Hw;
 if(!o.noFloor)G.add(box(L+.3,.42,D+.3,WD(),0,base+.21,0));
 for(let i=0;i<=bays;i++)for(const z of [-D/2,D/2])G.add(cyl(.17,.19,Hw,post,-L/2+i*L/bays,base+Hw/2,z,10));
 for(const x of [-L/2,L/2])G.add(cyl(.17,.19,Hw,post,x,base+Hw/2,0,10));
 if(!o.open){const pl=mat("plaster",()=>M(0xffffff,{map:tx.plaster,roughness:.95})),win=mat("paper"+(s.night?"n":""),()=>M(0xffffff,{map:tx.paper,roughness:.9,emissive:s.night?0xffb057:0,emissiveIntensity:s.night?1.6:0,emissiveMap:s.night?tx.paper:null})),wh=top-fl-.25,mid=fl+wh*.42;
  G.add(box(L-.1,wh,D-.25,pl,0,fl+wh/2,0));
  for(let i=0;i<bays;i++){const x=-L/2+(i+.5)*L/bays,bw=L/bays,isDoor=bays>=3?(i>0&&i<bays-1):i===0;if(o.maru&&i===Math.floor(bays/2)){G.add(box(bw*.9,wh*.96,.1,DARK(),x,fl+wh/2,D/2-.1));continue}
   const ph=isDoor?wh*.9:wh*.52,py=isDoor?fl+wh*.47:mid+(wh*.58)/2+.02,p=mesh(geo(`pane${(bw*.78).toFixed(2)},${ph.toFixed(2)}`,()=>new T.PlaneGeometry(bw*.78,ph)),win,false);p.position.set(x,py,D/2-.11);G.add(p);
   if(!isDoor){const p2=p.clone();p2.position.z=-D/2+.11;p2.rotation.y=Math.PI;G.add(p2)}}
  G.add(box(L,.16,.2,WD(),0,mid,D/2-.08));G.add(box(L,.16,.2,WD(),0,mid,-D/2+.08));
  if(o.hwabang)for(const x of [-L/2+.06,L/2-.06])G.add(box(.25,+(wh*.42).toFixed(2),D-.2,STONE(2,1),x,fl+wh*.21,0))}
 G.add(box(L+.5,.32,.32,W(),0,top-.16,D/2));G.add(box(L+.5,.32,.32,W(),0,top-.16,-D/2));
 if(!o.noFloor&&!o.open){G.add(box(L+.3,.16,1,W(),0,fl-.08,D/2+.55));G.add(box(1.6,.3,.7,GRANITE(),0,base,D/2+1.55))}
 const r=roof(L,D,o.rh||2.2,o.over||1.6,o.up||1,{dan:o.dan,ridge:o.ridge});r.position.y=top;G.add(r);
 if(o.chimney){G.add(box(.75,2.2,.75,STONE(1,2),L/2+1.6,1.1,-D/2-.9));G.add(box(1,.18,1,mat("ridgeT",()=>M(0x2a2d33)),L/2+1.6,2.25,-D/2-.9));smoke(G,L/2+1.6,2.5,-D/2-.9)}
 return G}
function onggi(sz){const pts=[];for(let i=0;i<=14;i++){const t=i/14,r=(Math.sin(t*Math.PI)*.42+.18)*(t<.15?(.7+t*2):1);pts.push(new T.Vector2(Math.max(.05,r),t*1.05))}pts.push(new T.Vector2(.2,1.1));
 const G=new T.Group(),s=sea(),b=mesh(geo("onggi",()=>new T.LatheGeometry(pts,20)),mat("onggi",()=>M(0x4a2817,{roughness:.22,metalness:.08})));b.scale.setScalar(sz);G.add(b);
 const lid=mesh(geo("onggiL",()=>new T.CylinderGeometry(.27,.31,.08,20)),s.snow?SNOW():mat("onggi",()=>M(0x4a2817,{roughness:.22})));lid.position.y=1.12*sz;lid.scale.setScalar(sz);G.add(lid);
 if(s.snow){const sn=mesh(geo("snowcap",()=>new T.SphereGeometry(.3,12,6,0,Math.PI*2,0,Math.PI/2)),SNOW());sn.scale.set(sz,sz*.4,sz);sn.position.y=1.16*sz;G.add(sn)}return G}
// murs d'enceinte (돌담 avec chaperon de tuiles) ou palissade de branchages (싸리 울타리), ouverture devant
function enclosure(w,d,kind,gate){const G=new T.Group(),s=sea(),tx=tex(),side=(len,x,z,ry)=>{if(len<.3)return;const g=new T.Group();
  if(kind==="stone"){g.add(boxW(+len.toFixed(2),1.5,.7,mat("wallM",()=>M(0xd0c6b2,{map:tx.wallC,normalMap:tx.wallN,roughness:1})),0,.75,0,.4,.8));g.add(box(+(len+.2).toFixed(2),.2,1,s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55})),0,1.6,0))}
  else{g.add(mesh(geo("fen"+len.toFixed(1),()=>{const pg=new T.PlaneGeometry(len,1.25);pg.translate(0,.62,0);const u=pg.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*len/2.5);return pg}),mat("fence",()=>M(0xffffff,{map:tx.fence,alphaTest:.5,side:T.DoubleSide,roughness:1}))));const np=Math.max(1,Math.floor(len/2));for(let k=0;k<=np;k++)g.add(cyl(.06,.07,1.4,WD(),-len/2+k*len/np,.7,0,5))}
  g.position.set(x,0,z);g.rotation.y=ry;G.add(g)};
 const gw=2.4;side(w,0,-d/2,0);side(d,-w/2,0,Math.PI/2);side(d,w/2,0,Math.PI/2);side((w-gw)/2,-(w+gw)/4,d/2,0);side((w-gw)/2,(w+gw)/4,d/2,0);
 if(gate&&kind==="stone"){G.add(cyl(.16,.18,2.4,W(),-1.2,1.2,d/2,8));G.add(cyl(.16,.18,2.4,W(),1.2,1.2,d/2,8));const r=roof(2.4,1.2,.8,.7,.5,{ridge:.6});r.position.set(0,2.4,d/2);G.add(r)}
 return G}
function woodpile(){const G=new T.Group(),m=mat("log",()=>M(0x8a6a48,{map:tex().barkC,roughness:1}));for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const l=cyl(.13,.13,1.4,m,-.75+i*.28+r*.14,.14+r*.24,0,7);l.rotation.x=Math.PI/2;G.add(l)}return G}
function haystack(){const G=new T.Group(),s=sea(),m=s.snow?SNOW():mat("hay",()=>M(0xd2b26a,{map:tex().thatchC,normalMap:tex().thatchN,roughness:1})),b=mesh(geo("hayB",()=>new T.CylinderGeometry(.9,1.1,1.6,14)),m),t=mesh(geo("hayT",()=>new T.ConeGeometry(1.15,1.2,14)),m);b.position.y=.8;t.position.y=2.2;G.add(b,t);return G}
let CHILI=null;const chiliMat=()=>mat("chili",()=>M(0xffffff,{map:CHILI||(CHILI=ctex(cv(64,64,(g)=>{g.fillStyle="#d9c7a0";g.fillRect(0,0,64,64);const R=rng(5);for(let i=0;i<260;i++){g.fillStyle=R()<.8?"#b81c12":"#8a1a10";g.save();g.translate(R()*64,R()*64);g.rotate(R()*6);g.fillRect(-3,-1,6,2.2);g.restore()}}))),roughness:.8}));
function choga(seed){const R=rng(seed),s=sea(),sn=scn(),tx=tex(),G=new T.Group(),L=6+R()*1.8,D=3.4+R()*.5,base=.42,Hw=1.95,mud=mat("mud",()=>M(0xffffff,{map:tx.mud,roughness:1}));
 G.add(box(+(L+1).toFixed(2),base,+(D+1).toFixed(2),STONE(3,1),0,base/2,0));
 for(let i=0;i<=3;i++)for(const z of [-D/2,D/2])G.add(cyl(.12,.14,Hw,WD(),-L/2+i*L/3,base+Hw/2,z,8));
 G.add(box(+(L-.08).toFixed(2),Hw-.1,+(D-.2).toFixed(2),mud,0,base+(Hw-.1)/2,0));
 const win=mat("paper"+(s.night?"n":""),()=>M(0xffffff,{map:tx.paper,roughness:.9,emissive:s.night?0xffb057:0,emissiveIntensity:s.night?1.6:0,emissiveMap:s.night?tx.paper:null}));
 for(let i=0;i<3;i++){const door=i!==2,p=mesh(geo(door?"chD":"chW",()=>new T.PlaneGeometry(door?1.05:.8,door?1.5:.7)),win,false);p.position.set(-L/2+(i+.5)*L/3,base+(door?.85:1.15),D/2-.09);G.add(p)}
 G.add(box(+(L*.66).toFixed(2),.14,.8,W(),-L/6,base+.3,D/2+.45));G.add(box(1.1,.24,.55,GRANITE(),-L/6,.14,D/2+1.1));
 const r=thatchRoof(L,D,1.75,.75);r.position.y=base+Hw;G.add(r);
 G.add(box(.55,1.1,.55,mat("mudSt",()=>M(0xb8a888,{map:tx.wallC,normalMap:tx.wallN,roughness:1})),L/2+.7,.55,.6));smoke(G,L/2+.7,1.2,.6);
 G.add(yard(L+7,D+8,0,1.8));if(R()<.7){const e=enclosure(L+6,D+7,"fence");e.position.z=1.5;G.add(e)}
 const j=onggi(.75);j.position.set(-L/2-1.6,0,-1);G.add(j);if(R()<.6){const j2=onggi(.6);j2.position.set(-L/2-1.1,0,-1.9);G.add(j2)}
 const wp=woodpile();wp.position.set(L/2+.4,0,-D/2-.9);G.add(wp);
 if(sn==="autumn"){if(R()<.7){const h=haystack();h.position.set(-L/2-1.3,0,3.4);G.add(h)}const m=mesh(geo("chiliP",()=>new T.PlaneGeometry(2.6,1.6)),chiliMat(),false,true);m.rotation.x=-Math.PI/2;m.position.set(L/4,.06,3.4);G.add(m);
  const km=mat("kaki",()=>M(0xf07c1f,{roughness:.42}));for(let k=0;k<4;k++)for(let q=0;q<6;q++){const f=mesh(geo("kakiG",()=>new T.SphereGeometry(.09,8,6)),km,false,false);f.position.set(-L/2+.8+k*.5,base+Hw-.2-q*.2,D/2+.55);G.add(f)}}
 if(s.snow){const h=haystack();h.position.set(-L/2-1.3,0,3.2);h.scale.setScalar(.8);G.add(h)}
 if(R()<.45){const w2=new T.Group(),l2=3.6,d2=3;w2.add(box(l2+.8,base,d2+.8,STONE(2,1),0,base/2,0));w2.add(box(l2,1.8,d2-.2,mud,0,base+.9,0));const r2=thatchRoof(l2,d2,1.4,.7);r2.position.y=base+1.85;w2.add(r2);w2.rotation.y=Math.PI/2;w2.position.set(L/2+2.4,0,3);G.add(w2)}
 return G}
function giwaHouse(seed){const R=rng(seed),G=new T.Group(),L=6.4+R()*1.6;G.add(hall(L,3.9,2.45,3,{hwabang:R()<.6,chimney:true}));G.add(yard(L+8,13,0,2.2));const e=enclosure(L+7,12,"stone",true);e.position.z=2;G.add(e);
 const j=new T.Group();j.add(gidan(3.2,1.8,.35));for(let i=0;i<4;i++){const o=onggi(i%2?.6:.8);o.position.set(-1.1+i*.75,.35,(i%2)*.4-.2);j.add(o)}j.position.set(-L/2-1,0,-3);G.add(j);
 if(R()<.6){const k=makeTree(R()<.5?"kaki":"maple",seed+3,.85);k.position.set(L/2+1.2,0,4.4);G.add(k)}return G}

/* ---------- les 8 bâtiments ---------- */
function model(id,lv,lights){const L=Math.max(1,lv),G=new T.Group(),s=sea();
 switch(id){
 case "hanok":G.add(hall(8.4,4.6,2.7,3,{chimney:true,hwabang:true}));G.add(yard(16,13,1.5,2));if(L>=2){const w=hall(5.2,3.8,2.4,2,{hwabang:true});w.rotation.y=Math.PI/2;w.position.set(7,0,2.6);G.add(w)}
  if(L>=3){lantern(-2.4,3.25,2.95,G,lights);lantern(2.4,3.25,2.95,G,lights);const b=makeTree("bamboo",41,1);b.position.set(-1,0,-6.5);G.add(b);const k=makeTree("kaki",42,.9);k.position.set(-7,0,-2.5);G.add(k);const e=enclosure(21,17,"stone",true);e.position.set(1.8,0,1.6);G.add(e)}break;
 case "seodang":{G.add(hall(6.4,4,2.5,3,{maru:true,chimney:L>=2}));G.add(yard(11,10,0,2.4));const c=document.createElement("canvas");c.width=256;c.height=96;const g=c.getContext("2d");g.fillStyle="#24221f";g.fillRect(0,0,256,96);g.strokeStyle="#b08a3e";g.lineWidth=7;g.strokeRect(4,4,248,88);g.fillStyle="#e6c36a";g.font="bold 58px serif";g.textAlign="center";g.fillText("書堂",128,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const p=mesh(new T.PlaneGeometry(1.6,.6),new T.MeshStandardMaterial({map:t,roughness:.6}),false);p.position.set(0,3.2,2.2);G.add(p);
  if(L>=2){const p2=makeTree("pine",51,.8);p2.position.set(5.6,0,-1.8);G.add(p2)}if(L>=3){const k=makeTree("ginkgo",52,.9);k.position.set(-5.4,0,1);G.add(k)}break}
 case "jeongja":{G.add(hall(3.8,3.8,2.5,1,{open:true,red:true,base:1.2,rh:2,over:1.4,up:1,dan:true,ridge:.06}));
  if(L>=2)for(const [x,z,ry] of [[0,1.9,0],[0,-1.9,0],[1.9,0,Math.PI/2],[-1.9,0,Math.PI/2]]){const r=box(3.8,.09,.09,RED(),x,1.95,z);r.rotation.y=ry;G.add(r);for(let i=-1;i<=1;i++)G.add(box(.06,.5,.06,RED(),x+(ry?0:i*1.1),1.7,z+(ry?i*1.1:0)))}
  if(L>=3){lantern(-1.7,3.2,1.7,G,lights);lantern(1.7,3.2,1.7,G,lights);const t=makeTree("maple",61,.8);t.position.set(3.6,0,-2.4);G.add(t)}break}
 case "pagoda":{const gm=GRAN2();G.add(boxW(5.6,.7,5.6,gm,0,.35,0));G.add(boxW(4.5,.6,4.5,gm,0,1,0));let y=1.3;const n=1+2*L;
  for(let i=0;i<n;i++){const w=+(2.7-i*(1.1/n)).toFixed(3),bh=i===0?1.8:.78;G.add(boxW(w,bh,w,gm,0,y+bh/2,0));for(const sx of [-1,1])G.add(boxW(.18,bh,.18,gm,sx*w/2,y+bh/2,w/2));y+=bh;
   G.add(boxW(+(w+1.4).toFixed(3),.24,+(w+1.4).toFixed(3),gm,0,y+.12,0));G.add(boxW(+(w+.6).toFixed(3),.2,+(w+.6).toFixed(3),gm,0,y+.34,0));y+=.44;if(s.snow)G.add(box(+(w+1.3).toFixed(3),.09,+(w+1.3).toFixed(3),SNOW(),0,y-.18,0))}
  G.add(cyl(.12,.12,1.7,mat("finial",()=>M(0x8d8a82,{roughness:.6})),0,y+.85,0));[.3,.6,.9,1.2].forEach(h=>G.add(cyl(+(.3-h*.08).toFixed(3),+(.3-h*.08).toFixed(3),.09,mat("finial",()=>M(0x8d8a82)),0,y+h,0)));G.add(yard(8,8));break}
 case "pond":{const rx=4.4+L*.8,rz=3+L*.5,wm=mat("pondW"+scn(),()=>s.snow?M(0xd3e0e8,{roughness:.22,metalness:0}):M(new T.Color(s.water).multiplyScalar(.5),{roughness:.08,metalness:.25,envMapIntensity:.55,transparent:true,opacity:.7}));
  const w=mesh(geo("disc",()=>new T.CircleGeometry(1,48)),wm,false,true);w.rotation.x=-Math.PI/2;w.scale.set(rx,rz,1);w.position.y=.07;G.add(w);
  if(!s.snow){const bed=mesh(geo("disc",()=>new T.CircleGeometry(1,48)),mat("pondBed",()=>M(0x2c3327,{roughness:1})),false,true);bed.rotation.x=-Math.PI/2;bed.scale.set(rx,rz,1);bed.position.y=.012;G.add(bed)}
  const sm=ROCK(),NR=34+L*5;for(let i=0;i<NR;i++){const a=(i+(hash(i,3)-.5)*.7)/NR*Math.PI*2,big=hash(i,5),rr=.3+big*.3,r=mesh(rockGeo(700+i%9,2,+rr.toFixed(2)),sm),o=.12+hash(i,4)*.3;
   r.position.set(Math.cos(a)*(rx+o),.02,Math.sin(a)*(rz+o));r.rotation.set(0,i*2.3,0);r.scale.set(1,.75+hash(i,6)*.5,1);G.add(r);
   if(hash(i,7)<.45){const r2=mesh(rockGeo(720+i%5,2,+(rr*.55).toFixed(2)),sm);r2.position.set(Math.cos(a+.05)*(rx+o+rr*1.1),.02,Math.sin(a+.05)*(rz+o+rr*1.1));r2.rotation.y=i;G.add(r2)}}
  // carpes koï (잉어) sous la surface : kohaku, showa, yamabuki, tancho
  if(!s.snow)[0,1,2,3,0].forEach((kd,i)=>{const k=mesh(koiGeo(kd),mat("koiM",()=>M(0xffffff,{vertexColors:true,roughness:.42})),false);k.userData.koi=[rx*(.42+.1*(i%3)),rz*(.4+.08*(i%2)),i*1.37,i%2?-1:1];k.userData.dyn=1;k.position.y=.032;k.scale.setScalar(.9+.12*(i%3));G.add(k)});
  if(!s.snow){const lilyM=mat("lilyPad",()=>M(0xc9d4b8,{map:tex().lotusL,roughness:.32,side:T.DoubleSide})),lotM=mat("lotusLeaf",()=>M(0xd8e2cc,{map:tex().lotusL,roughness:.62,side:T.DoubleSide})),
    petM=mat("petal",()=>M(0xffffff,{vertexColors:true,roughness:.5,side:T.DoubleSide})),stM=mat("lotusStem",()=>M(0x5d7f3a,{roughness:.7})),R=rng(41),inP=(cx,cz,sp)=>{for(let k=0;k<20;k++){const x=cx+(R()-.5)*sp*2,z=cz+(R()-.5)*sp*1.6;if((x/(rx-.7))**2+(z/(rz-.6))**2<1&&Math.abs(x)>1.25)return [x,z]}return [cx,cz]};
   // nénuphars (수련) : feuilles plates fendues posées sur l'eau, fleurs blanc rosé
   for(let i=0;i<9+L*4;i++){const [x,z]=inP(-rx*.48,-rz*.25,1.5+L*.3),p=mesh(padGeo(0,1),lilyM,false);p.position.set(x,.078+i*.0004,z);p.rotation.y=R()*6.3;p.scale.setScalar(.2+R()*.12);G.add(p)}
   for(let i=0;i<2+L;i++){const [x,z]=inP(-rx*.48,-rz*.25,1.3+L*.3),f=mesh(flowerGeo(1),petM,false);f.position.set(x,.075,z);f.rotation.y=R()*6;f.scale.setScalar(.9+R()*.3);G.add(f)}
   // lotus (연꽃) : grandes feuilles en coupe dressées sur leur tige, fleurs roses et boutons au-dessus
   if(L>=2)for(let i=0;i<7+L*4;i++){const [x,z]=inP(rx*.45,rz*.2,1.6+L*.35),hh=R()<.35?0:.2+R()*.45,p=mesh(padGeo(hh?.26:.06,0),lotM,false);p.position.set(x,.085+hh,z);p.rotation.set((R()-.5)*.25,R()*6.3,(R()-.5)*.25);p.scale.setScalar(.3+R()*.17);G.add(p);
    if(hh)G.add(cyl(.012,.014,+hh.toFixed(2),stM,x,.075+hh/2,z,5))}
   if(L>=2)for(let i=0;i<2+L*2;i++){const [x,z]=inP(rx*.45,rz*.2,1.4+L*.3),bud=i%3===2,hh=.38+R()*.4,f=mesh(flowerGeo(bud?2:0),petM,false);f.position.set(x,.075+hh,z);f.rotation.y=R()*6;f.scale.setScalar(bud?.8:.95+R()*.3);G.add(f);G.add(cyl(.011,.013,+hh.toFixed(2),stM,x,.075+hh/2,z,5))}}
  if(L>=3){const gs=GRAN2(),len=rz*2+1.6,ns=Math.ceil(len/1.7),sl=+(len/ns-.06).toFixed(2);for(let i=0;i<ns;i++){const z=-len/2+(i+.5)*len/ns;G.add(boxW(1.4,.24,sl,gs,(hash(i,2)-.5)*.06,.4,+z.toFixed(2)));if(i>0)G.add(boxW(.9,.36,.5,gs,0,.14,+(z-len/ns/2).toFixed(2)))}[-1,1].forEach(z=>G.add(boxW(1.6,.42,.6,gs,0,.21,z*(rz+.5))))}
  const wl=makeTree("broad",71,.75);wl.position.set(rx+2.2,0,-rz);G.add(wl);break}
 case "jangdok":{G.add(gidan(7.4,3.8,.55));const n=2+L*2;for(let i=0;i<n;i++){const sz=i%3===0?1.05:.82,j=onggi(sz);j.position.set(-2.8+(i%5)*1.4,.55,(i<5?.75:-.85)+((i*13)%3-1)*.1);G.add(j)}G.add(yard(10,7));break}
 case "market":{const cols=[0x2f4a7a,0xb5803a,0x7a3b2e,0x4d6b4a];G.add(yard(6+L*4.4,8));for(let i=0;i<=L;i++){const S2=new T.Group();
   for(const [px,pz] of [[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]])S2.add(cyl(.08,.09,2.5,W(),px,1.25,pz,6));
   const cl=box(3.9,.06,2.9,mat("cloth"+i%4,()=>M(cols[i%4],{roughness:.95})),0,2.5,0);cl.rotation.x=-.12;S2.add(cl);
   S2.add(box(3.2,.12,1.6,W(),0,.92,.2));for(let k=0;k<3;k++){S2.add(cyl(.42,.32,.28,mat("basket",()=>M(0xc8a66a,{map:tex().wood})),-1+k,1.12,.3,14));
    for(let q=0;q<5;q++){const f=mesh(geo("fruit",()=>new T.SphereGeometry(.13,10,8)),mat("fr"+(k%3),()=>M([0xd9542b,0xe7a33a,0x5f8f3e][k%3],{roughness:.45})),false);f.position.set(-1+k+Math.cos(q*1.3)*.18,1.32+(q===4?.12:0),.3+Math.sin(q*1.3)*.18);S2.add(f)}}
   const j=onggi(.7);j.position.set(1.9,0,1.3);S2.add(j);S2.position.x=(i-L/2)*4.3;G.add(S2)}break}
 case "gate":{const sh=new T.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,4.6);sh.lineTo(-6,4.6);sh.lineTo(-6,0);const hole=new T.Path();hole.moveTo(-1.6,0);hole.lineTo(-1.6,2.3);hole.absarc(0,2.3,1.6,Math.PI,0,true);hole.lineTo(1.6,0);hole.lineTo(-1.6,0);sh.holes.push(hole);
  G.add(mesh(geo("gateG",()=>{const g=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});g.translate(0,0,-2);return g}),mat("gateSt",()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(.3,.3);n.repeat.set(.3,.3);t.needsUpdate=n.needsUpdate=true;return M(0xd8d2c6,{map:t,normalMap:n,roughness:.95})})));
  const up=hall(7,2.8,2,3,{open:true,red:true,base:4.6,rh:1.7,over:1.6,up:1,dan:true,noFloor:true});up.children[0].visible=false;G.add(up);
  if(L>=2){const up2=hall(5,2,1.5,2,{open:true,red:true,base:7.9,rh:1.5,over:1.4,up:.9,dan:true,noFloor:true});up2.children[0].visible=false;G.add(up2)}
  if(L>=3)[[-5.4,0xc8102e],[5.4,0x1f4e9c]].forEach(([x,c])=>{G.add(cyl(.06,.06,5,mat("pole",()=>M(0x555555)),x,7.1,1.2,6));const f=mesh(new T.PlaneGeometry(1.4,.9,8,1),mat("flag"+c,()=>M(c,{side:T.DoubleSide,roughness:.9})),false);f.position.set(x+(x<0?-.75:.75),9,1.2);f.userData.flag=1;f.userData.dyn=1;G.add(f)});break}
 default:newModel(id,L,G,lights)}
 return G}
/* ---------- 24 déc. : bâtiments utiles (bibliothèque, auberge, maison commune, puits) et maisons des villageois ----------
   Façade vers +z (au sud, comme les maisons coréennes) ; chaque niveau ajoute quelque chose. */
function signBoard(txt,w,h,x,y,z){const c=document.createElement("canvas");c.width=320;c.height=110;const g=c.getContext("2d");g.fillStyle="#24221f";g.fillRect(0,0,320,110);g.strokeStyle="#b08a3e";g.lineWidth=8;g.strokeRect(5,5,310,100);
 g.fillStyle="#e6c36a";g.font="bold 56px 'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,160,58);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 const p=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6}),false);p.position.set(x,y,z);return p}
function mudHouse(L,D,o){o=o||{};const s=sea(),tx=tex(),G=new T.Group(),base=.42,Hw=1.95,mud=mat("mud",()=>M(0xffffff,{map:tx.mud,roughness:1}));
 G.add(box(+(L+1).toFixed(2),base,+(D+1).toFixed(2),STONE(3,1),0,base/2,0));
 for(let i=0;i<=3;i++)for(const z of [-D/2,D/2])G.add(cyl(.12,.14,Hw,WD(),-L/2+i*L/3,base+Hw/2,z,8));
 G.add(box(+(L-.08).toFixed(2),Hw-.1,+(D-.2).toFixed(2),mud,0,base+(Hw-.1)/2,0));
 const win=mat("paper"+(s.night?"n":""),()=>M(0xffffff,{map:tx.paper,roughness:.9,emissive:s.night?0xffb057:0,emissiveIntensity:s.night?1.6:0,emissiveMap:s.night?tx.paper:null}));
 for(let i=0;i<3;i++){const door=i!==2,p=mesh(geo(door?"chD":"chW",()=>new T.PlaneGeometry(door?1.05:.8,door?1.5:.7)),win,false);p.position.set(-L/2+(i+.5)*L/3,base+(door?.85:1.15),D/2-.09);G.add(p)}
 G.add(box(+(L*.66).toFixed(2),.14,.8,W(),-L/6,base+.3,D/2+.45));const r=thatchRoof(L,D,1.6,.7);r.position.y=base+Hw;G.add(r);
 if(o.chim!==false){G.add(box(.55,1.1,.55,mat("mudSt",()=>M(0xb8a888,{map:tx.wallC,normalMap:tx.wallN,roughness:1})),L/2+.7,.55,.6));smoke(G,L/2+.7,1.2,.6)}return G}
function shed(L,D,h){const G=new T.Group();for(const sx of [-1,1])for(const sz of [-1,1])G.add(cyl(.1,.12,h,WD(),sx*L/2,h/2,sz*D/2,7));const r=thatchRoof(L,D,1.1,.55);r.position.y=h;G.add(r);return G}
function pyeong(w,d){const G=new T.Group();G.add(box(w,.12,d,W(),0,.5,0));for(const sx of [-1,1])for(const sz of [-1,1])G.add(box(.12,.45,.12,WD(),sx*(w/2-.15),.22,sz*(d/2-.15)));return G}
function stoneLamp(){const G=new T.Group(),g=GRANITE();G.add(box(.5,.18,.5,g,0,.09,0));G.add(cyl(.11,.13,.75,g,0,.55,0,8));G.add(box(.55,.42,.55,g,0,1.13,0));G.add(box(.72,.12,.72,g,0,1.4,0));G.add(cyl(.05,.22,.25,g,0,1.58,0,4));return G}
function sacks(n){const G=new T.Group(),m=mat("sack",()=>M(0xcdb889,{map:tex().thatchC,roughness:1}));for(let i=0;i<n;i++){const b=mesh(geo("sackG",()=>new T.CapsuleGeometry(.28,.38,4,8)),m);b.rotation.z=Math.PI/2;b.position.set((i%3)*.62-.62,.3+Math.floor(i/3)*.5,(Math.floor(i/3)%2)*.15);G.add(b)}return G}
function waterWheel(r,w){const G=new T.Group(),wd=WD(),pm=W();const hub=cyl(.22,.22,w+.55,wd,0,0,0,10);hub.rotation.z=Math.PI/2;G.add(hub);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,p=box(+(w-.06).toFixed(2),.055,+(r*.34).toFixed(2),pm,0,Math.sin(a)*r*.83,Math.cos(a)*r*.83);p.rotation.x=-a-.35;G.add(p)}
 for(const sx of [-1,1]){for(let i=0;i<6;i++){const sp=box(.07,.08,+(r*2-.12).toFixed(2),wd,sx*(w/2-.04),0,0);sp.rotation.x=i/6*Math.PI;G.add(sp)}
  const rim=mesh(geo("rimG"+r,()=>new T.TorusGeometry(r,.07,6,32)),wd);rim.rotation.y=Math.PI/2;rim.position.x=sx*w/2;G.add(rim);
  const rim2=mesh(geo("rimH"+r,()=>new T.TorusGeometry(r*.66,.05,6,28)),wd);rim2.rotation.y=Math.PI/2;rim2.position.x=sx*w/2;G.add(rim2)}
 bake(G);G.userData.wheel=1;G.userData.dyn=1;return G}
function newModel(id,L,G,lights){const s=sea(),tree=(k,seed,sc,x,z)=>{const t=makeTree(k,seed,sc);t.position.set(x,0,z);G.add(t)},jar=(sz,x,z)=>{const j=onggi(sz);j.position.set(x,0,z);G.add(j)};
 switch(id){
 case "library":{G.add(hall(6.4,4,2.5,3,{maru:true}));G.add(yard(10.5,8,0,1.2));G.add(signBoard("도서관",1.7,.6,0,3.15,2.2));
  if(L>=2){for(const x of [-4.4,4.4]){const l=stoneLamp();l.position.set(x,0,3.2);G.add(l)}const sh=new T.Group();for(let i=0;i<5;i++)sh.add(box(.9,.12,.32,mat("book"+i%3,()=>M([0x8e2e22,0x2f4a7a,0x4d6b4a][i%3],{roughness:.8})),-1.2+i*.6,1.42,1.6));G.add(sh)}
  if(L>=3){tree("ginkgo",811,.75,4.5,3.7);lantern(-2.3,3.1,2.9,G,lights);lantern(2.3,3.1,2.9,G,lights)}break}
 case "inn":{const h=mudHouse(6,3.6);h.position.set(-1.6,0,-1.4);G.add(h);const p=pyeong(2.2,1.6);p.position.set(3.2,0,2.4);G.add(p);jar(.8,-5,1.6);jar(.62,-4.4,2.4);
  G.add(cyl(.07,.08,3.4,WD(),4.9,1.7,3.9,6));G.add(box(.9,.07,.07,WD(),4.5,3.2,3.9));lantern(4.15,2.85,3.9,G,lights);G.add(signBoard("주막",1.1,.42,4.9,2.2,3.97));
  if(L>=2){const k=shed(2.6,2.2,2.1);k.position.set(3.8,0,-2.2);G.add(k);const b=box(1.2,.8,.7,mat("mudSt",()=>M(0xb8a888,{map:tex().wallC,normalMap:tex().wallN,roughness:1})),3.8,.4,-2.2);G.add(b);smoke(G,3.8,1,-2.2);const p2=pyeong(1.8,1.4);p2.position.set(.4,0,3.2);G.add(p2);jar(.7,-5.2,-.2)}
  if(L>=3){const e=enclosure(12,10,"fence",true);e.position.z=.5;G.add(e);tree("kaki",821,.8,-4.6,3.7);lantern(-3.4,2.9,1.2,G,lights)}G.add(yard(12,10,0,.5));break}
 case "hall":{G.add(hall(6,3.8,2.4,3,{}));G.add(yard(10.5,8,0,1.2));G.add(signBoard("마을회관",1.9,.55,0,3.05,2.15));
  if(L>=2){const p=pyeong(2.2,1.5);p.position.set(-2.6,0,3.4);G.add(p);const p2=pyeong(2.2,1.5);p2.position.set(2.6,0,3.4);G.add(p2);const bd=new T.Group();bd.add(cyl(.06,.06,1.8,WD(),-.55,.9,0,5));bd.add(cyl(.06,.06,1.8,WD(),.55,.9,0,5));bd.add(box(1.3,.8,.06,W(),0,1.35,0));bd.add(box(1.1,.6,.02,mat("paperB",()=>M(0xf1ead8,{map:tex().paper,roughness:.9})),0,1.35,.04));bd.position.set(4.6,0,.6);G.add(bd)}
  if(L>=3){tree("broad",831,.95,-4.6,-3);lantern(-2.2,3,2.75,G,lights);lantern(2.2,3,2.75,G,lights)}break}
 case "well":{const g=GRANITE();G.add(cyl(.95,1.02,.72,g,0,.36,0,18));G.add(cyl(.74,.74,.05,mat("wellW",()=>M(0x1c2a30,{roughness:.15,metalness:.2})),0,.6,0,18));G.add(cyl(.17,.14,.28,mat("bucket",()=>M(0x8a6a48,{map:tex().wood,roughness:.8})),.78,.86,.2,10));
  if(L>=2){G.add(box(3.6,.1,3.6,STONE(2,2),0,.05,0));for(const x of [-1.15,1.15])G.add(cyl(.08,.1,2.3,WD(),x,1.15,0,6));G.add(box(2.6,.12,.12,WD(),0,2.25,0));G.add(cyl(.012,.012,1.4,mat("rope",()=>M(0xc8b088)),0,1.55,0,4));G.add(cyl(.15,.12,.26,mat("bucket",()=>M(0x8a6a48,{map:tex().wood,roughness:.8})),0,.95,0,10))}
  if(L>=3){for(const sx of [-1,1])for(const sz of [-1,1])G.add(cyl(.08,.1,2.6,RED(),sx*1.45,1.3,sz*1.45,6));const rf=mesh(geo("wellRoof",()=>new T.ConeGeometry(2.6,1.2,4,1)),s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55})));rf.rotation.y=Math.PI/4;rf.position.y=3.2;G.add(rf);jar(.7,-2.3,1.9);jar(.55,-1.6,2.4);tree("kaki",841,.6,2.1,-2)}break}
 case "cottage":{G.add(mudHouse(6.4,3.6));
  if(L>=2){G.add(yard(13,10,0,1.5));const w=woodpile();w.position.set(3.9,0,-2.6);G.add(w);jar(.75,-4.9,-1);jar(.6,-4.4,-1.9);const hs=haystack();hs.position.set(-4.6,0,3.6);G.add(hs)}
  if(L>=3){const e=enclosure(13,10.5,"fence",true);e.position.z=1.4;G.add(e);const a=mudHouse(3.2,2.6,{chim:false});a.rotation.y=Math.PI/2;a.position.set(5.3,0,2.3);G.add(a);tree("kaki",851,.8,-5,4.6)}break}
 case "manor":{G.add(hall(7,3.9,2.45,3,{chimney:true,hwabang:true}));G.add(yard(15,13,0,2.2));
  if(L>=2){const e=enclosure(14,12,"stone",true);e.position.z=2;G.add(e);const j=new T.Group();j.add(gidan(3.2,1.8,.35));for(let i=0;i<4;i++){const o=onggi(i%2?.6:.8);o.position.set(-1.1+i*.75,.35,(i%2)*.4-.2);j.add(o)}j.position.set(-4.6,0,-3);G.add(j)}
  if(L>=3){const w=hall(4,2.8,2.2,2,{hwabang:true});w.rotation.y=-Math.PI/2;w.position.set(4.4,0,3.6);G.add(w);tree("kaki",861,.85,-4.8,4.6);lantern(-2.6,3.05,2.8,G,lights);lantern(2.6,3.05,2.8,G,lights)}break}
 case "farm":{const h=mudHouse(6,3.5);h.position.set(-2.6,0,-1.6);G.add(h);G.add(yard(16,12,0,1));
  if(L>=2){const st=shed(3.6,2.8,2.2);st.position.set(4.6,0,-1.4);G.add(st);G.add(box(2.2,.35,.6,W(),4.6,.18,-.2));for(const [x,z] of [[-6.2,3.6],[-5,4.4]]){const hs=haystack();hs.position.set(x,0,z);G.add(hs)}}
  if(L>=3){const soil=mat("soil",()=>M(0x6b5238,{map:tex().earth,roughness:1})),leaf=mat("veg",()=>M(0x4f8a3a,{roughness:.8}));for(let r=0;r<4;r++){G.add(box(5.4,.18,.6,soil,2.4,.09,2.6+r*1));for(let k=0;k<7;k++){const v=mesh(geo("vegG",()=>new T.SphereGeometry(.17,7,5)),leaf,false);v.position.set(.1+k*.78,.28,2.6+r*1);G.add(v)}}
   const e=enclosure(16,12,"fence",true);e.position.z=1;G.add(e);jar(.75,-6.6,-1.6)}break}
 case "mill":{const h=mudHouse(5.4,3.4,{chim:false});h.position.set(-1.2,0,-.6);G.add(h);const WX=2.2,WZ=2.6,WR=1.55,WY=1.72,wh=waterWheel(WR,.9);wh.position.set(WX,WY,WZ);G.add(wh);
  for(const sx of [-1,1]){G.add(box(.24,+(WY+.12).toFixed(2),.3,WD(),WX+sx*.66,+((WY+.12)/2).toFixed(2),WZ));G.add(box(.36,.14,.44,WD(),WX+sx*.66,WY+.05,WZ))}
  const pw=mat("millW"+scn(),()=>s.snow?M(0xd3e0e8,{roughness:.25}):new T.MeshLambertMaterial({color:new T.Color(s.water).multiplyScalar(.3)})),st=STONE(2,1);
  // bassin de pierre sous la roue (les augets trempent dans l'eau), ouvert vers l'avant
  G.add(box(1.6,.03,3.3,mat("pondBed",()=>M(0x2c3327,{roughness:1})),WX,.02,WZ+.4));G.add(box(1.6,.04,3.3,pw,WX,.2,WZ+.4));
  for(const sx of [-1,1])G.add(box(.3,.36,3.5,st,WX+sx*.95,.18,WZ+.4));G.add(box(2.2,.36,.3,st,WX,.18,WZ-1.3));
  // bassin surélevé à l'arrière et chenal en bois (홈통) posé sur des chevalets, qui verse l'eau sur le haut de la roue
  const TY=+(WY+WR+.22).toFixed(2),z0=-4.4,z1=WZ-.05,Lc=+(z1-z0).toFixed(2),zc=+((z0+z1)/2).toFixed(2);
  G.add(rockFit(861,2.9,TY+.2,2.2,WX+.1,0,-5.0,.3));G.add(rockFit(862,1.9,TY*.72,1.7,WX-1.5,0,-4.6,1.1));G.add(rockFit(863,1.6,TY*.55,1.5,WX+1.6,0,-4.3,2));G.add(rockFit(864,1.2,TY*.35,1.1,WX+.9,0,-3.7,.7));
  G.add(box(.5,.06,Lc,WD(),WX,TY,zc));for(const sx of [-1,1])G.add(box(.06,.26,Lc,WD(),WX+sx*.25,TY+.12,zc));if(!s.snow)G.add(box(.38,.03,Lc,pw,WX,TY+.1,zc));
  for(const z of [-2.9,-.9,1.1]){for(const sx of [-1,1]){const lg=box(.14,+TY.toFixed(2),.14,WD(),WX+sx*.36,TY/2,z);lg.rotation.z=sx*.07;G.add(lg)}G.add(box(.9,.12,.16,WD(),WX,TY-.1,z))}
  if(!s.snow){const fm=mat("fall",()=>{const t=tex().flowT;return M(0xffffff,{map:t,transparent:true,opacity:.8,depthWrite:false,roughness:.15,side:T.DoubleSide})}),fl=mesh(geo("fallG",()=>new T.PlaneGeometry(.36,.62)),fm,false,false);fl.position.set(WX,TY-.24,z1+.08);fl.rotation.x=-.35;fl.userData.dyn=1;fl.userData.flow=fm.map;fl.userData.fs=1.6;G.add(fl)}
  if(L>=2){const sh2=shed(2.4,2.2,2);sh2.position.set(-3.2,0,2.4);G.add(sh2);G.add(cyl(.62,.62,.22,GRAN2(),-3.2,.5,2.4,16));G.add(cyl(.5,.5,.18,GRAN2(),-3.2,.7,2.4,16));const sk=sacks(5);sk.position.set(.2,0,-2.95);G.add(sk)}
  // niveau 3 : un 연자방아 (grande meule de pierre qu'on fait tourner autour d'un pivot)
  if(L>=3){tree("broad",871,.8,-4.4,-2.4);lantern(.6,2.5,1.4,G,lights);const gs=GRAN2(),yx=-6.1,yz=.9;G.add(cyl(1.3,1.38,.42,gs,yx,.21,yz,26));G.add(cyl(.11,.11,1.6,WD(),yx,.8,yz,8));
   const ys=new T.Group(),rs=cyl(.55,.55,.34,gs,.62,.97,0,22);rs.rotation.z=Math.PI/2;ys.add(rs);const arm=cyl(.05,.05,1.75,W(),.85,.97,0,6);arm.rotation.z=Math.PI/2;ys.add(arm);ys.add(box(.1,.1,.6,W(),1.62,.97,0));
   bake(ys);ys.position.set(yx,0,yz);ys.userData.turn=1;ys.userData.dyn=1;G.add(ys)}break}
 case "forge":{G.add(shed(4.8,3.2,2.3));const st=STONE(2,1),fire=mat("fire",()=>M(0xff7a2a,{emissive:0xff5a1a,emissiveIntensity:2.2,roughness:.6}));G.add(box(1.3,1.1,1.2,st,-1.4,.55,-.7));G.add(box(.5,.3,.05,fire,-1.4,.6,-.08));G.add(box(.5,1.6,.5,st,-1.4,1.9,-.9));smoke(G,-1.4,2.8,-.9);
  G.add(cyl(.28,.32,.6,mat("log",()=>M(0x8a6a48,{map:tex().barkC,roughness:1})),.9,.3,.3,10));G.add(box(.7,.22,.3,mat("iron",()=>M(0x3a3c40,{metalness:.7,roughness:.4})),.9,.71,.3));if(s.night&&lights)lights.push([-1.4,.8,0,G]);G.add(yard(10,8.5,0,.4));
  if(L>=2){G.add(box(.9,.5,.6,mat("leather",()=>M(0x5a3b26,{roughness:.9})),-2.6,.5,-.4));G.add(box(1.6,1.2,.08,W(),1.9,1.2,-1.5));for(let i=0;i<4;i++)G.add(box(.06,.55,.06,mat("iron",()=>M(0x3a3c40,{metalness:.7,roughness:.4})),1.3+i*.4,1.25,-1.44));G.add(cyl(.35,.35,.7,W(),2.6,.35,1.2,12));const cp=mesh(geo("coal",()=>new T.ConeGeometry(.7,.6,9)),mat("coalM",()=>M(0x1d1d1f,{roughness:1})));cp.position.set(-3.1,.3,1.3);G.add(cp)}
  if(L>=3){const e=enclosure(10,8,"stone",true);e.position.z=.4;G.add(e);G.add(signBoard("대장간",1.3,.45,0,2.15,1.65));lantern(-2.4,2.2,1.6,G,lights);lantern(2.4,2.2,1.6,G,lights)}break}
 }}

/* ---------- quartiers d'époque ---------- */
function eraModel(id){const G=new T.Group(),s=sea(),gm=GRANITE(),rock=mat("dolmen",()=>M(0x8f897e,{normalMap:tex().wallN,roughness:1})),grass=mat("mound"+scn(),()=>M(s.snow?0xeef3f8:s.grass[1],{map:tex().grass,roughness:1}));
 const hut=(x,z,r)=>{const g=new T.Group(),th=s.snow?SNOW():mat("thatch",()=>M(0xffffff,{map:tex().thatchC,normalMap:tex().thatchN,normalScale:new T.Vector2(1.6,1.6),roughness:1,side:T.DoubleSide})),c=mesh(geo("hutC"+r,()=>new T.ConeGeometry(r,r*1.5,18)),th);c.position.y=r*.75;g.add(c);g.add(box(.7,1,.1,DARK(),0,.5,+(r*.62).toFixed(2)));g.add(blob(r*2.6,r*2.6,.5));g.position.set(x,0,z);return g};
 const mound=(x,z,r)=>{const m=mesh(geo("mound"+r,()=>new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2)),grass);m.scale.y=.55;m.position.set(x,0,z);return m};
 switch(id){
 case "ganghwa":{G.add(rockFit(811,.8,2.15,2.7,-1.3,0,0,.06));G.add(rockFit(812,.8,2.1,2.6,1.3,0,.1,-.05));const cap=rockFit(813,5.6,.85,4.4,0,1.98,0,.12);cap.rotation.z=.04;G.add(cap);G.add(blob(7,6,.5));G.add(hut(-6,3,2.2));G.add(hut(5.5,4,1.9));G.add(hut(-2,7,1.7));break}
 case "gongju":{G.add(box(6,.5,6,gm,0,.25,0));let y=.5;for(let i=0;i<5;i++){const w=+(3.2-i*.35).toFixed(2),bh=i===0?1.4:.55;G.add(box(w,bh,w,gm,0,y+bh/2,0));y+=bh;G.add(box(+(w+2).toFixed(2),.16,+(w+2).toFixed(2),gm,0,y+.08,0));y+=.16}
  G.add(cyl(.1,.1,1.2,gm,0,y+.6,0,8));G.add(mound(8,-2,4.2));G.add(box(1.4,1.6,.3,DARK(),8,.8,2.1));G.add(blob(8,8,.5));break}
 case "gyeongju":{const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new T.Vector2(2.6-1.3*Math.pow(t,.9)+(t>.9?.15:0),t*9))}pts.push(new T.Vector2(.01,9));
  G.add(mesh(geo("cheom",()=>new T.LatheGeometry(pts,32)),mat("cheomM",()=>{const t=tex().stoneC.clone(),n=tex().stoneN.clone();t.repeat.set(6,6);n.repeat.set(6,6);t.needsUpdate=n.needsUpdate=true;return M(0xe3d9c3,{map:t,normalMap:n,roughness:.95})})));
  G.add(box(3.4,.5,3.4,gm,0,.25,0));G.add(box(2.3,.5,2.3,gm,0,9.2,0));G.add(box(.9,.9,.2,DARK(),0,4.6,2.1));G.add(blob(7,7,.55));G.add(mound(-9,4,5.5));G.add(mound(-3,10,4));G.add(mound(8,7,4.6));break}
 case "seoul":{G.add(box(16,.8,12,gm,0,.4,0));G.add(box(13,.8,9,gm,0,1.2,0));G.add(box(3,.8,2.5,gm,0,.4,7.2));G.add(box(2.4,.8,2,gm,0,1.2,5.6));
  const h=hall(10,5.2,3.4,5,{base:1.6,red:true,rh:2.6,over:2,up:1.2,dan:true,noFloor:true});h.children[0].visible=false;G.add(h);
  const r2=roof(8,3.6,1.9,1.7,1,{dan:true});r2.position.y=7.7;G.add(r2);G.add(box(7.6,1.3,4.2,RED(),0,7.3,0));
  for(const x of [-6,6]){G.add(box(.9,.9,1.4,gm,x,.45,8.8));const hd=mesh(geo("haetae",()=>new T.SphereGeometry(.55,14,10)),gm);hd.position.set(x,1.2,9.2);G.add(hd)}G.add(blob(20,16,.45));break}
 case "suwon":{for(let i=-3;i<=3;i++){if(i===0)continue;G.add(box(4,4.2,3,gm,i*4,2.1,0));for(let k=0;k<2;k++)G.add(box(1.1,.9,3,mat("bricks",()=>M(0x5b5550,{normalMap:tex().stoneN})),i*4-1+k*2,4.65,0))}
  const sh=new T.Shape();sh.moveTo(-2.4,0);sh.lineTo(2.4,0);sh.lineTo(2.4,5);sh.lineTo(-2.4,5);sh.lineTo(-2.4,0);const hole=new T.Path();hole.moveTo(-1.2,0);hole.lineTo(-1.2,2.3);hole.absarc(0,2.3,1.2,Math.PI,0,true);hole.lineTo(1.2,0);hole.lineTo(-1.2,0);sh.holes.push(hole);
  G.add(mesh(geo("suwonG",()=>{const g=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});g.translate(0,0,-2);return g}),gm));const up=hall(4,2.6,1.7,2,{open:true,red:true,base:5,rh:1.6,over:1.3,up:.9,dan:true,noFloor:true});up.children[0].visible=false;G.add(up);
  const cr=new T.Group();[[-1.4,-1],[1.4,-1],[-1.4,1],[1.4,1]].forEach(([x,z])=>{const p=cyl(.1,.12,5,W(),+(x*.7).toFixed(2),2.5,+(z*.7).toFixed(2),6);p.rotation.z=-x*.06;p.rotation.x=z*.06;cr.add(p)});cr.add(box(2.6,.2,.2,W(),0,4.9,0));cr.add(cyl(.02,.02,2.4,DARK(),0,3.7,0,4));cr.add(box(1,.7,1,gm,0,2.2,0));cr.position.set(0,0,6);G.add(cr);G.add(blob(26,6,.45));break}
 case "daejeon":{const steel=mat("steel",()=>M(0xb4bcc4,{metalness:.55,roughness:.4,envMapIntensity:.55}));G.add(cyl(3.2,3.6,1,gm,0,.5,0,28));G.add(cyl(.9,1.3,16,steel,0,9,0,24));
  const sp=mesh(geo("hanbit",()=>new T.SphereGeometry(2.4,32,20)),mat("glass"+(s.night?"n":""),()=>M(0x7fa9c8,{metalness:.5,roughness:.2,envMapIntensity:.7,emissive:s.night?0x4a8ac0:0,emissiveIntensity:s.night?1.2:0})));sp.position.y=16.5;G.add(sp);
  const ring=mesh(geo("hring",()=>new T.TorusGeometry(3.2,.18,10,48)),steel);ring.position.y=16.5;ring.rotation.x=Math.PI/2.4;G.add(ring);G.add(cyl(.12,.05,5,steel,0,21.4,0,8));
  const dome=mesh(geo("dome",()=>new T.SphereGeometry(3.2,28,14,0,Math.PI*2,0,Math.PI/2)),mat("domeM",()=>M(0xc9c9c3,{roughness:.6})));dome.position.set(7,0,3);G.add(dome);G.add(blob(9,9,.5));const b2=blob(9,9,.45);b2.position.set(7,.05,3);G.add(b2);break}
 case "busan":{const hull=new T.Group(),wd=W();hull.add(box(9,1.4,3.4,wd,0,.7,0));hull.add(box(2,1.4,3.4,wd,5,.7,0));
  const shell=mesh(geo("shell",()=>new T.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2)),mat("shellM",()=>M(0x5a4a3a,{normalMap:tex().tileN,roughness:.85})));shell.scale.set(5,1.6,1.9);shell.position.y=1.4;hull.add(shell);
  for(let i=0;i<28;i++){const sp=mesh(geo("spike",()=>new T.ConeGeometry(.08,.5,5)),DARK(),false);const a=i/28*Math.PI*2;sp.position.set(Math.cos(a)*3.8,2.2+Math.sin(i)*.2,Math.sin(a)*1.3);hull.add(sp)}
  hull.add(box(1,1,.9,RED(),6.2,1.8,0));for(let i=0;i<8;i++){const o=box(.12,.12,2.6,wd,-3.5+i,.6,i%2?2.6:-2.6);o.rotation.x=(i%2?.5:-.5);hull.add(o)}
  bake(hull);hull.position.y=-.55;hull.userData.bob=1;hull.userData.dyn=1;G.add(hull);break}
 case "jeju":{const ba=mat("basalt",()=>M(0x3a3836,{normalMap:tex().wallN,roughness:1}));
  const har=(x,z)=>{const g=new T.Group();g.add(cyl(.55,.7,2.2,ba,0,1.1,0,12));const hh=mesh(geo("harH",()=>new T.SphereGeometry(.75,14,12)),ba);hh.position.y=2.7;g.add(hh);g.add(cyl(.55,.75,.5,ba,0,3.4,0,14));const nn=mesh(geo("harN",()=>new T.SphereGeometry(.2,8,6)),ba);nn.position.set(0,2.6,.72);g.add(nn);g.add(blob(2.4,2.4,.55));g.position.set(x,0,z);return g};
  G.add(har(-1.8,3));G.add(har(1.8,3));G.add(hut(0,-3,2.6));for(let a=0;a<Math.PI*2;a+=.42){if(Math.sin(a)>.85)continue;const r=box(1.6,1,.6,ba,Math.cos(a)*7,.5,Math.sin(a)*7);r.rotation.y=-a;G.add(r)}break}}
 return G}
function eras(){const G=new T.Group();for(const id of Object.keys(ERA3)){const [x,z,ry,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null,on=typeof hasStamp==="function"&&hasStamp(id),E=new T.Group();E.userData.era=id;E.position.set(x,0,z);E.rotation.y=ry;
  if(on)E.add(eraModel(id));
  else{E.add(cyl(.12,.12,2.4,W(),0,1.2,0,6));E.add(box(2.4,1.1,.12,mat("sign",()=>M(0xc8a66a,{map:tex().wood})),0,2.2,0))}
  bake(E);G.add(E)}return G}

/* ---------- plan du village (déterministe) ---------- */
const riverZ=x=>37+5*Math.sin(x*.018)+2*Math.sin(x*.05+1);
function hgt(x,z){const r=Math.hypot(x,z);let h=.25*fbm(x*.03,z*.03,3);const t=sstep(66,130,r);h+=t*(14+26*fbm(x*.011+3,z*.011-2,4))+t*1.4*fbm(x*.3,z*.3,2);
 const m=sstep(170,330,r);h+=m*(55+120*ridged(x*.0055,z*.0055,5));const d=Math.abs(z-riverZ(x));if(r<200)h-=1.6*Math.exp(-(d*d)/25)*(1-t);return h}
const forestMask=(x,z,y)=>sstep(64,92,Math.hypot(x,z))*(1-sstep(95,150,y));
const BZ=riverZ(0);
const PATHS=[[[[0,28],[0,14],[0,4],[0,-2]],3],[[[0,25],[0,BZ-5.5]],3],[[[0,BZ+5.5],[0,BZ+18],[-6,70],[-20,110]],3],[[[0,11],[-8,9],[-15,8.5],[-18,6]],2.2],[[[0,7],[8,6.5],[14,6]],2.2],[[[0,-1],[8,-5],[15,-9]],2.2],[[[0,-1],[-8,-7],[-15,-13]],2],
 [[[3,28],[14,30],[30,26],[42,20]],2],[[[-3,28],[-16,31],[-26,31]],2],[[[-14,-20],[-24,-34],[-21,-40]],2],[[[10,-22],[9,-36],[9,-44]],2],[[[18,-20],[30,-30]],2],[[[22,-2],[44,-3]],2],[[[-22,-6],[-38,-20]],2],[[[-24,10],[-44,7]],2]];
function dSeg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l)):0;return Math.hypot(px-ax-t*dx,pz-az-t*dz)}
function dPath(x,z){let m=1e9;for(const [pts] of PATHS)for(let i=0;i<pts.length-1;i++)m=Math.min(m,dSeg(x,z,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));return m}
let PLAN=null;
// emprises au sol (rectangles orientés) : bâtiments au niveau 3 et maisons du décor, mesurées sur les modèles (xmin, xmax, zmin, zmax dans leur repère)
const FOOT={hanok:[-9.2,12.8,-9.1,11.6],seodang:[-8,9.1,-6.6,7.4],jangdok:[-5,5,-3.5,3.5],jeongja:[-3.6,6.7,-4.9,3.6],pond:[-7.8,11.8,-7.6,5.7],pagoda:[-4,4,-4,4],market:[-9.6,9.6,-4,4],gate:[-6.9,6.9,-3.3,3.3],
 library:[-5.3,6.7,-3.9,5.9],well:[-3.7,3.7,-3.7,3.7],hall:[-10.2,5.3,-6.8,5.3],inn:[-7.9,6.1,-4.6,6.6],mill:[-7.8,3.3,-5.8,4.7],farm:[-8.1,8.1,-5.1,7.1],cottage:[-7.7,7.5,-4,6.8],manor:[-8.2,7.7,-4.5,9.6],forge:[-5.5,5.5,-4.1,6]};
const HFOOT={giwa:[-7.6,7.6,-4.6,9.6],choga:[-7.2,8.4,-4.2,7.8]};
const obb=(x,z,ry,f,pad)=>{const cx=(f[0]+f[1])/2,cz=(f[2]+f[3])/2,c=Math.cos(ry),s=Math.sin(ry);return {x:x+cx*c+cz*s,z:z-cx*s+cz*c,a:[c,-s,s,c],hx:(f[1]-f[0])/2+pad,hz:(f[3]-f[2])/2+pad}};
const obbR=(O,u,w)=>O.hx*Math.abs(O.a[0]*u+O.a[1]*w)+O.hz*Math.abs(O.a[2]*u+O.a[3]*w);
const obbHit=(A,B)=>{for(const [u,w] of [[A.a[0],A.a[1]],[A.a[2],A.a[3]],[B.a[0],B.a[1]],[B.a[2],B.a[3]]])if(Math.abs((B.x-A.x)*u+(B.z-A.z)*w)>obbR(A,u,w)+obbR(B,u,w))return false;return true};
const inObb=(O,x,z,pad)=>{const dx=x-O.x,dz=z-O.z;return Math.abs(dx*O.a[0]+dz*O.a[1])<O.hx+pad&&Math.abs(dx*O.a[2]+dz*O.a[3])<O.hz+pad};
function plan(){if(PLAN)return PLAN;const R=rng(2024),houses=[],trees=[];
 // les maisons du décor ne doivent jamais empiéter sur un bâtiment à construire (même au niveau 3), ni sur une autre maison
 const BOB=Object.keys(V3POS).map(k=>obb(V3POS[k][0],V3POS[k][1],V3POS[k][2],FOOT[k],.5));
 const okB=(x,z,pad)=>BOB.every(O=>!inObb(O,x,z,pad-.5));
 const fits=H=>!BOB.some(O=>obbHit(O,H))&&!houses.some(h=>obbHit(h.ob,H));
 const okE=(x,z,pad)=>Object.keys(ERA3).every(k=>Math.hypot(x-ERA3[k][0],z-ERA3[k][1])>pad);
 // placement d'origine (le village garde son allure), puis on retire les maisons qui empiètent sur un bâtiment ou sur une autre maison
 for(let i=0;i<3000&&houses.filter(h=>h.in).length<10;i++){const a=R()*Math.PI*2,d=8+R()*15.5,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.abs(x)<6&&z>14)continue;if(!BOB.every(O=>!inObb(O,x,z,3))||Math.hypot(x,z)<0||dPath(x,z)<5)continue;if(houses.some(h=>Math.hypot(h.x-x,h.z-z)<11))continue;const ry=(R()-.5)*.5,kind=R()<.45?"giwa":"choga",seed=Math.floor(R()*1e6),H=obb(x,z,ry,HFOOT[kind],0);if(!fits(H))continue;houses.push({x,z,ry,in:1,kind,seed,ob:H})}
 const kinds=["pine","pine","broad","kaki","maple","cherry","pine","broad","ginkgo"];
 const FRONT=Object.keys(V3POS).map(k=>{const f=FOOT[k];return obb(V3POS[k][0],V3POS[k][1],V3POS[k][2],[f[0]-1,f[1]+1,f[3],f[3]+7.5],0)});
 for(let i=0;i<4000&&trees.length<15;i++){const a=R()*Math.PI*2,d=4+R()*25,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.abs(x)<5&&z>14)continue;if(!okB(x,z,1.5)||dPath(x,z)<2.6||FRONT.some(O=>inObb(O,x,z,.5)))continue;if(houses.some(h=>inObb(h.ob,x,z,1.2)||Math.hypot(h.x-x,h.z-z)<5.5))continue;if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<5.5))continue;trees.push({x,z,kind:kinds[trees.length%kinds.length],seed:Math.floor(R()*1e6),sc:.85+R()*.35})}
 for(let i=0;i<4000&&trees.length<34;i++){const a=R()*Math.PI*2,d=33+R()*30,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.abs(z-riverZ(x))<7||!okE(x,z,11)||dPath(x,z)<2.6||!okB(x,z,2.5)||FRONT.some(O=>inObb(O,x,z,.5)))continue;if(Math.abs(x)<9&&z>14&&z<BZ)continue;if(houses.some(h=>Math.hypot(h.x-x,h.z-z)<8))continue;if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<6.5))continue;trees.push({x,z,kind:["pine","broad","kaki","maple","ginkgo"][trees.length%5],seed:Math.floor(R()*1e6),sc:.9+R()*.4})}
 return PLAN={houses,trees}}

/* ---------- paysage ---------- */
let PADC=null;function padCells(pl){if(PADC)return PADC;const cells=[];for(let x=-64;x<=64;x+=7.2)for(let z=-64;z<=64;z+=5.6){const r=Math.hypot(x,z);if(r<37||r>61)continue;if(Math.abs(x)<10&&z>18)continue;if(Math.abs(z-riverZ(x))<9)continue;if(dPath(x,z)<3.8)continue;if(pl.houses.some(h=>Math.hypot(h.x-x,h.z-z)<10))continue;if(Object.keys(V3POS).some(k=>Math.hypot(x-V3POS[k][0],z-V3POS[k][1])<BRAD[k]+5))continue;if(pl.trees.some(t=>Math.hypot(t.x-x,t.z-z)<4.5))continue;if(Object.keys(ERA3).some(k=>Math.hypot(x-ERA3[k][0],z-ERA3[k][1])<13))continue;cells.push([x,z])}return PADC=cells}
function riceGeo(){return geo("riceTuft",()=>{const P=[],Nn=[],U=[],C=[],I=[];let v=0;for(let k=0;k<4;k++){const a=k/4*Math.PI+.2,cx=Math.cos(a),cz=Math.sin(a);
  for(const [u,y] of [[-1,0],[1,0],[1,1],[-1,1]]){const w=y>0?.3:.05;P.push(cx*u*w,y,cz*u*w);Nn.push(0,1,0);U.push((u+1)/2,y);const sh=.5+.5*y;C.push(sh,sh,sh)}I.push(v,v+1,v+2,v,v+2,v+3);v+=4}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(Nn,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);return g})}
function paddies(G,pl){const s=sea(),wet=s.paddy==="water"||s.paddy==="sprout",top=wet?mat("padW"+scn(),()=>M(s.night?0x46525c:0xbcc4b2,{map:paddyTex("mud"),roughness:.24,metalness:.05,envMapIntensity:.45})):mat("pad"+s.paddy,()=>M(0xe6ece0,{map:paddyTex(s.paddy),roughness:.95,envMapIntensity:.5}));
 const dike=mat("dike"+scn(),()=>M(s.snow?0xe9eef3:new T.Color(s.grass[1]).multiplyScalar(.8),{map:tex().grass,roughness:1})),cells=padCells(pl);
 const it=new T.InstancedMesh(geo("padTop",()=>new T.PlaneGeometry(6.6,5)),top,Math.max(1,cells.length)),idk=new T.InstancedMesh(geo("dike",()=>new T.BoxGeometry(1,.5,1)),dike,Math.max(1,cells.length*2)),d=new T.Object3D();let n=0;
 cells.forEach(([x,z],i)=>{d.position.set(x,.06,z);d.rotation.set(-Math.PI/2,0,0);d.scale.set(1,1,1);d.updateMatrix();it.setMatrixAt(i,d.matrix);d.rotation.set(0,0,0);d.position.set(x,.18,z+2.8);d.scale.set(7.2,1,.5);d.updateMatrix();idk.setMatrixAt(n++,d.matrix);d.position.set(x+3.6,.18,z);d.scale.set(.5,1,5.6);d.updateMatrix();idk.setMatrixAt(n++,d.matrix)});
 it.count=cells.length;idk.count=n;it.receiveShadow=idk.receiveShadow=true;it.userData.dyn=idk.userData.dyn=1;G.add(it,idk);
 // riz repiqué en lignes : jeunes plants dans l'eau (printemps), riz vert, riz doré (automne), chaume sous la neige
 const RP={water:[.3,0x9fc85e,0x86b34c,.03],sprout:[.56,0x6ea83f,0x568f33,.05],gold:[.92,0xe0b847,0xb98d2c,.075],snow:[.17,0x8c7d62,0x6c6250,.001]}[s.paddy]||[.56,0x6ea83f,0x568f33,.05];
 {const hd=V3.hd,sx=hd?.4:.7,sz=hd?.34:.6,nx=Math.floor(6.2/sx),nz=Math.floor(4.6/sz),R=rng(5),c0=new T.Color(RP[1]),c1=new T.Color(RP[2]),cc=new T.Color();
  const rm=mat("riceM"+s.paddy,()=>windify(noAO(M(0xffffff,{map:tex().blade,alphaTest:.45,side:T.DoubleSide,vertexColors:true,roughness:.9})),RP[3],"rice"));
  const ri=new T.InstancedMesh(riceGeo(),rm,Math.max(1,cells.length*nx*nz));let m=0;
  for(const [x,z] of cells){const ox=x-(nx-1)*sx/2,oz=z-(nz-1)*sz/2,patch=fbm(x*.1,z*.1,2);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(s.paddy==="snow"&&R()<.4)continue;
    const h=RP[0]*(.84+R()*.28)*(.9+patch*.2);d.position.set(ox+i*sx+(R()-.5)*.05,.05,oz+j*sz+(R()-.5)*.05);d.rotation.set(0,R()*6.3,0);d.scale.set(h*.85+.12,h,h*.85+.12);d.updateMatrix();ri.setMatrixAt(m,d.matrix);
    cc.copy(c0).lerp(c1,Math.min(1,R()*.6+patch*.4)).multiplyScalar(.9+R()*.2);ri.setColorAt(m,cc);m++}}
  ri.count=m;ri.receiveShadow=true;ri.castShadow=false;ri.userData.dyn=1;G.add(ri);if(G.userData.noRefl)G.userData.noRefl.push(ri)}
 return cells}
function vgGrass(x,z){const r=Math.hypot(x,z);if(r>29.6)return 1;let g=.64+.62*fbm(x*.085+3,z*.085-1,3);g*=sstep(1.4,4.2,dPath(x,z));
 for(const k in V3POS){const p=V3POS[k],d=Math.hypot(x-p[0],z-p[1]);g*=sstep(BRAD[k]*.8,BRAD[k]*1.2,d)}
 for(const h of plan().houses)if(h.in)g*=sstep(5.2,8,Math.hypot(x-h.x,z-h.z));
 return Math.max(0,Math.min(1,g+sstep(25.5,29.6,r)*.7))}
let VGM=null;function vgMask(){if(VGM)return VGM;const N=128,a=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)a[j*N+i]=vgGrass(-33+(i+.5)/N*66,-33+(j+.5)/N*66);return VGM={N,a}}
function vground(){const s=sea(),sn=scn(),pl=plan(),hd=V3.hd,W=hd?1024:512,M2=vgMask(),k=W/66,px=x=>(x+33)*k,R=rng(12);
 const hex=c=>"#"+new T.Color(c).getHexString(),earth=s.snow?"#eef2f6":sn==="autumn"?"#a48c66":"#a8916e",grass=s.snow?"#f4f7fa":hex(s.grass[1]),lane=s.snow?"#cfc5b6":"#bcaa86";
 const mc=cv(M2.N,M2.N,g=>{const im=g.createImageData(M2.N,M2.N),gc=new T.Color(grass);for(let i=0;i<M2.a.length;i++){const v=M2.a[i];im.data[i*4]=gc.r*255;im.data[i*4+1]=gc.g*255;im.data[i*4+2]=gc.b*255;im.data[i*4+3]=sstep(.35,.7,v)*255}g.putImageData(im,0,0)});
 const c=cv(W,W,g=>{g.fillStyle=earth;g.fillRect(0,0,W,W);
  for(let i=0;i<W*1.6;i++){const v=R();g.fillStyle=v<.5?`rgba(90,70,45,${R()*.09})`:`rgba(255,250,235,${R()*.1})`;g.beginPath();g.arc(R()*W,R()*W,(2+R()*14)*k/8,0,7);g.fill()}
  g.imageSmoothingEnabled=true;g.drawImage(mc,0,0,W,W);
  const gm=(x,z)=>{const i=Math.floor((x+33)/66*M2.N),j=Math.floor((z+33)/66*M2.N);return i<0||j<0||i>=M2.N||j>=M2.N?0:M2.a[j*M2.N+i]};
  if(!s.snow){g.lineCap="round";for(let i=0;i<W*W/40;i++){const x=R()*66-33,z=R()*66-33;if(gm(x,z)<.5)continue;const l=R()*.6;g.strokeStyle=`rgba(${R()<.5?"40,70,20":"170,190,110"},${.25+R()*.3})`;g.lineWidth=Math.max(1,k*.03);g.beginPath();g.moveTo(px(x),px(z));g.lineTo(px(x)+(R()-.5)*k*.08,px(z)-k*(.06+l*.1));g.stroke()}}
  for(let i=0;i<W*W/90;i++){const x=R()*66-33,z=R()*66-33;if(gm(x,z)>.4)continue;const v=120+R()*90|0;g.fillStyle=`rgba(${v},${v-8},${v-20},${.35+R()*.4})`;g.beginPath();g.arc(px(x),px(z),Math.max(.6,k*(.02+R()*.04)),0,7);g.fill()}
  for(const [pts,w] of PATHS){g.strokeStyle=lane;g.lineJoin=g.lineCap="round";for(const [lw,al] of [[1.5,.35],[1.15,.5],[.8,.6]]){g.globalAlpha=al;g.lineWidth=w*lw*k;g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(px(x),px(z)):g.moveTo(px(x),px(z)));g.stroke()}g.globalAlpha=1;
   g.strokeStyle="rgba(90,70,45,.18)";g.lineWidth=Math.max(1,k*.12);for(const off of [-.28,.28]){g.beginPath();pts.forEach(([x,z],i)=>{const q=pts[Math.min(i+1,pts.length-1)],p0=pts[Math.max(i-1,0)],dx=q[0]-p0[0],dz=q[1]-p0[1],l=Math.hypot(dx,dz)||1,ox=-dz/l*w*off,oz=dx/l*w*off;i?g.lineTo(px(x+ox),px(z+oz)):g.moveTo(px(x+ox),px(z+oz))});g.stroke()}}
  if(sn==="autumn"||sn==="cherry")for(const t of pl.trees){if(Math.hypot(t.x,t.z)>31)continue;const cols=sn==="cherry"?["#f6c3d4","#fbe2ea","#eeb0c6"]:["#c8461f","#e0862e","#d9b03a","#a8361a"];for(let i=0;i<140;i++){const a=R()*6.28,r=Math.sqrt(R())*3.2*t.sc;g.fillStyle=cols[i%cols.length];g.globalAlpha=.75;g.beginPath();g.ellipse(px(t.x+Math.cos(a)*r),px(t.z+Math.sin(a)*r),k*.06,k*.035,R()*3,0,7);g.fill()}g.globalAlpha=1}
  g.globalCompositeOperation="destination-in";const gr=g.createRadialGradient(px(0),px(0),k*28.5,px(0),px(0),k*31.2);gr.addColorStop(0,"#000");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,W,W)});
 const t=ctex(c,{clamp:true}),geo2=new T.PlaneGeometry(66,66,48,48);geo2.rotateX(-Math.PI/2);const p=geo2.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.max(hgt(p.getX(i),p.getZ(i)),-.2)+.03);geo2.computeVertexNormals();
 const m=new T.Mesh(geo2,noAO(M(0xffffff,{map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1})));m.receiveShadow=true;m.renderOrder=0;m.userData.dyn=1;m.userData.tex=t;return m}
let OCC=null;
function occ(){if(OCC)return OCC;const pl=plan(),cells=padCells(pl),W=300,ok=new Uint8Array(W*W),dp=new Float32Array(W*W),cellSet=new Set(cells.map(([x,z])=>x.toFixed(1)+","+z.toFixed(1))),
 inCell=(x,z)=>{const cx=Math.round((x+64)/7.2)*7.2-64,cz=Math.round((z+64)/5.6)*5.6-64;return Math.abs(x-cx)<3.8&&Math.abs(z-cz)<3&&cellSet.has(cx.toFixed(1)+","+cz.toFixed(1))};
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=-75+(i+.5)*.5,z=-75+(j+.5)*.5,k=j*W+i,r=Math.hypot(x,z);if(r>76)continue;const d=dPath(x,z);dp[k]=d;if(r<30&&vgGrass(x,z)<.55)continue;
  if(Math.abs(r-30.5)<1.3||Math.abs(z-riverZ(x))<6.2||d<1.7||inCell(x,z))continue;let bad=false;
  for(const q in V3POS){const p=V3POS[q];if(Math.hypot(x-p[0],z-p[1])<BRAD[q]-1.5){bad=true;break}}if(!bad)for(const h of pl.houses)if(Math.hypot(x-h.x,z-h.z)<(h.kind==="giwa"?7.5:6.5)){bad=true;break}
  if(!bad)for(const q in ERA3){const e=ERA3[q];if(Math.hypot(x-e[0],z-e[1])<9){bad=true;break}}if(!bad)ok[k]=1}
 return OCC={W,ok,dp,at:(x,z)=>{const i=Math.floor((x+75)*2),j=Math.floor((z+75)*2);return i<0||j<0||i>=W||j>=W?-1:j*W+i}}}
function grass(G,pl,cells){const s=sea(),sn=scn();if(s.snow)return;const hd=V3.hd,N=hd?26000:8000,FN=s.flowers?(hd?2400:800):0;
 const tuft=geo("tuft",()=>{const P=[],Nn=[],U=[],C=[],I=[];let v=0;for(let k=0;k<3;k++){const a=k/3*Math.PI,cx=Math.cos(a)*.36,cz=Math.sin(a)*.36;for(const [u,y] of [[-1,0],[1,0],[1,.7],[-1,.7]]){const sp=y>0?1.35:1;P.push(cx*u*sp,y,cz*u*sp);Nn.push(0,1,0);U.push((u+1)/2,y/.7);const sh=.78+.22*y/.7;C.push(sh,sh,sh)}I.push(v,v+1,v+2,v,v+2,v+3);v+=4}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(Nn,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);return g});
 const gm=mat("grassM"+sn,()=>windify(noAO(M(0xffffff,{map:tex().blade,alphaTest:.5,side:T.DoubleSide,vertexColors:true,roughness:1})),.11,"grass"));
 const O=occ(),ok=(x,z)=>{if(Math.hypot(x,z)>72)return false;const k=O.at(x,z);return k>=0&&O.ok[k]===1},pd=(x,z)=>{const k=O.at(x,z);return k<0?99:O.dp[k]};
 const R=rng(99),g0=new T.Color(s.grass[0]),g1=new T.Color(s.grass[1]),g2=new T.Color(s.grass[2]),inst=new T.InstancedMesh(tuft,gm,N),d=new T.Object3D(),cc=new T.Color();let n=0;
 for(let i=0;i<N*4&&n<N;i++){const x=(R()-.5)*150,z=(R()-.5)*150;if(!ok(x,z))continue;d.position.set(x,hgt(x,z)-.03,z);d.rotation.set(0,R()*6.3,0);const k=.6+R()*.7;d.scale.set(k,k*(.8+R()*.6),k);d.updateMatrix();inst.setMatrixAt(n,d.matrix);
  cc.copy(g0).lerp(g1,fbm(x*.05,z*.05,3)*.5+.5).lerp(g2,Math.max(0,fbm(x*.21,z*.21,2))*.5).multiplyScalar(.9+R()*.25);inst.setColorAt(n,cc);n++}
 inst.count=n;inst.receiveShadow=true;inst.castShadow=false;inst.userData.dyn=1;inst.userData.grass=1;G.add(inst);G.userData.noRefl.push(inst);
 if(FN){const fm=mat("flowerM"+s.flowers,()=>windify(noAO(M(0xffffff,{map:s.flowers==="cosmos"?tex().flowerA:tex().flowerS,alphaTest:.5,side:T.DoubleSide,roughness:.9})),.08,"grass"));
  const fg=geo("ftuft",()=>{const g=new T.PlaneGeometry(.9,.9);g.translate(0,.45,0);const g2=g.clone();g2.rotateY(Math.PI/2);return mergeList([[g,new T.Matrix4()],[g2,new T.Matrix4()]])}),fi=new T.InstancedMesh(fg,fm,FN);let f=0;
  for(let i=0;i<FN*8&&f<FN;i++){const x=(R()-.5)*140,z=(R()-.5)*140;if(!ok(x,z))continue;if(s.flowers==="cosmos"&&pd(x,z)>5)continue;d.position.set(x,hgt(x,z),z);d.rotation.set(0,R()*6.3,0);const k=s.flowers==="cosmos"?1+R()*.5:.5+R()*.4;d.scale.set(k,k,k);d.updateMatrix();fi.setMatrixAt(f++,d.matrix)}
  fi.count=f;fi.receiveShadow=true;fi.userData.dyn=1;G.add(fi);G.userData.noRefl.push(fi)}}
const PF=(k,t0)=>{if(V3){V3.prof=V3.prof||{};V3.prof[k]=Math.round((V3.prof[k]||0)+performance.now()-t0)}return performance.now()};
const HC={};
// relief affiché : le maillage du terrain est une grille de triangles (un sommet tous les 4 à 6 m) ; hgt() a des détails plus fins qui n'y sont pas.
// Les animaux et leurs ombres se posent sur ce qui est vraiment dessiné.
const TER={seg:0,h:null,tex:null};
function terGrid(){const seg=V3&&V3.hd?300:210;if(TER.seg===seg&&TER.h)return TER;const HH=HC[seg];if(!HH)return null;const pa=HH.g.attributes.position,h=new Float32Array(pa.count);for(let i=0;i<pa.count;i++)h[i]=pa.getY(i);
 if(TER.tex)TER.tex.dispose();const tx=new T.DataTexture(h,seg+1,seg+1,T.RedFormat,T.FloatType);tx.minFilter=tx.magFilter=T.NearestFilter;tx.needsUpdate=true;Object.assign(TER,{seg,h,tex:tx,cs:1300/seg});return TER}
function hgtR(x,z){if(Math.hypot(x,z)<60)return hgt(x,z);const G=terGrid();if(!G)return hgt(x,z);const n=G.seg+1,fx=(x+650)/G.cs,fy=(z+650)/G.cs,ix=Math.min(G.seg-1,Math.max(0,Math.floor(fx))),iy=Math.min(G.seg-1,Math.max(0,Math.floor(fy))),u=fx-ix,v=fy-iy,H=G.h;
 const ha=H[ix+n*iy],hb=H[ix+n*(iy+1)],hc=H[ix+1+n*(iy+1)],hd=H[ix+1+n*iy];return u+v<=1?ha+(hd-ha)*u+(hb-ha)*v:hc+(hb-hc)*(1-u)+(hd-hc)*(1-v)}
function heights(SEG){if(HC[SEG])return HC[SEG];const tg=new T.PlaneGeometry(1300,1300,SEG,SEG);tg.rotateX(-Math.PI/2);const tp=tg.attributes.position,n=tp.count;
 for(let i=0;i<n;i++)tp.setY(i,hgt(tp.getX(i),tp.getZ(i)));tg.computeVertexNormals();const Z=()=>new Float32Array(n),A={n1:Z(),n2:Z(),n3:Z(),fk:Z(),fv:Z()};
 for(let i=0;i<n;i++){const x=tp.getX(i),z=tp.getZ(i);A.n1[i]=fbm(x*.05,z*.05,3);A.n2[i]=fbm(x*.21,z*.21,2);A.n3[i]=fbm(x*.013+5,z*.013+2,3);if(Math.hypot(x,z)>60){A.fk[i]=fbm(x*.04+9,z*.04,3);A.fv[i]=fbm(x*.6,z*.6,2)}}
 return HC[SEG]=Object.assign({g:tg},A)}
function landscape(){let t0=performance.now();const s=sea(),sn=scn(),G=new T.Group(),tx=tex(),hd=V3.hd,pl=plan();t0=PF("tex+plan",t0);
 const SZ=1300,SEG=hd?300:210,HH=heights(SEG),tg=HH.g.clone(),tp=tg.attributes.position,nr=tg.attributes.normal,tc=new Float32Array(tp.count*3);
 const C=a=>new T.Color(a),g0=C(s.grass[0]),g1=C(s.grass[1]),g2=C(s.grass[2]),rk=C(s.rock),bank=C(s.snow?0xe4e8ec:s.night?0x4a4436:0x9a8a68),fc=s.forest.map(C),snow=C(0xf6f9fc),c=new T.Color(),f=new T.Color();
 const dry=C(s.snow?0xffffff:s.night?s.grass[2]:sn==="autumn"?0xb8a060:0xa8ae62),lush=C(s.grass[1]).multiplyScalar(.78);
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),y=tp.getY(i),ny=nr.getY(i),n1=HH.n1[i],n2=HH.n2[i],n3=HH.n3[i];c.copy(g0).lerp(g1,n1*.5+.5).lerp(g2,Math.max(0,n2)*.5);
  if(!s.snow){c.lerp(dry,sstep(.15,.55,n3)*.45);c.lerp(lush,sstep(.1,.6,-n3)*.5)}
  const fm=forestMask(x,z,y);if(fm>0){const k=(HH.fk[i]*.5+.5)*(fc.length-1),k0=Math.floor(k);f.copy(fc[k0]).lerp(fc[Math.min(fc.length-1,k0+1)],k-k0);f.multiplyScalar(.72+.35*(HH.fv[i]*.5+.5));c.lerp(f,fm)}
  const rd=Math.abs(z-riverZ(x));if(rd<9&&Math.hypot(x,z)<240)c.lerp(bank,(1-sstep(4.2,8.5,rd))*.85);
  const steep=1-sstep(.62,.82,ny),hi=sstep(110,170,y);c.lerp(rk,Math.max(steep*.85,hi*.9));if(s.snow)c.lerp(snow,Math.max(1-fm*.55,sstep(60,110,y)));else if(y>150)c.lerp(snow,sstep(150,200,y)*.85);tc[i*3]=c.r;tc[i*3+1]=c.g;tc[i*3+2]=c.b}
 tg.setAttribute("color",new T.BufferAttribute(tc,3));const gmap=tx.grass.clone(),gn=tx.grassN.clone();gmap.repeat.set(SZ/7,SZ/7);gn.repeat.set(SZ/9,SZ/9);gmap.needsUpdate=gn.needsUpdate=true;
 const tmat=new T.MeshStandardMaterial({vertexColors:true,map:gmap,normalMap:gn,normalScale:new T.Vector2(.16,.16),roughness:1});tmat.onBeforeCompile=cloudPatch;const ter=new T.Mesh(tg,tmat);ter.receiveShadow=true;ter.userData.dyn=1;G.add(ter);t0=PF("terrain",t0);
 // forêt : arbres simplifiés instanciés ; les proches portent des ombres, les lointains non (et n'entrent pas dans le reflet)
 G.userData.noRefl=[];const d=new T.Object3D(),cc=new T.Color(),FK=s.snow?[["pine",901,hd?700:260],["broad",902,hd?520:190]]:[["pine",901,hd?650:240],[sn==="autumn"?"maple":"broad",902,hd?520:190],[sn==="autumn"?"ginkgo":sn==="cherry"?"cherry":"kaki",903,hd?260:95]],
  probs=s.snow?[.58,1]:[.46,.82,1],lists=FK.map(()=>({near:[],far:[]})),cnt=FK.map(()=>0);
 for(let i=0;i<16000&&cnt.some((c,k)=>c<FK[k][2]);i++){const a=hash(i,1)*Math.PI*2,r=62+Math.pow(hash(i,2),.9)*105,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(z-riverZ(x))<9)continue;if(Object.keys(ERA3).some(k=>Math.hypot(x-ERA3[k][0],z-ERA3[k][1])<12))continue;if(pl.houses.some(h=>Math.hypot(h.x-x,h.z-z)<9))continue;
  const y=hgt(x,z);if(y>75)continue;const pk=hash(i,5),k=probs.findIndex(p=>pk<p);if(cnt[k]>=FK[k][2])continue;cnt[k]++;
  const sc=.8+hash(i,3)*.7;d.position.set(x,y-.3,z);d.rotation.set(0,hash(i,4)*6.3,0);d.scale.setScalar(sc);d.updateMatrix();lists[k][r<92?"near":"far"].push([d.matrix.clone(),.85+hash(i,6)*.3,.85+hash(i,7)*.3,.85+hash(i,8)*.3])}
 FK.forEach(([kind,seed],k)=>{const parts=collect(makeTree(kind,seed,1,true)).map(g=>[mergeList(g.list),g.m]);
  for(const zone of ["near","far"]){const L=lists[k][zone];if(!L.length)continue;let first=null;
   for(const [g,m] of parts){const im=new T.InstancedMesh(g,m,L.length);if(!first){L.forEach(([m4,r,gg,b],i)=>{im.setMatrixAt(i,m4);im.setColorAt(i,cc.setRGB(r,gg,b))});first=im}else{im.instanceMatrix=first.instanceMatrix;im.instanceColor=first.instanceColor}
    im.castShadow=zone==="near";im.receiveShadow=true;if(m.userData.depth)im.customDepthMaterial=m.userData.depth;im.userData.dyn=1;im.computeBoundingSphere();G.add(im);if(zone==="far")G.userData.noRefl.push(im)}}});t0=PF("forest",t0);
 // rivière : eau réfléchissante (HD) ou eau simple ; géométrie dans le plan XY (normale +Z) puis couchée
 const rp=[],ri=[],ru=[],X0=-420,X1=420,NS=160;for(let k=0;k<=NS;k++){const x=X0+(X1-X0)*k/NS,z=riverZ(x),w=4.6+.8*Math.sin(x*.03);rp.push(x,-(z-w),0,x,-(z+w),0);ru.push(k*.6,0,k*.6,1)}
 for(let k=0;k<NS;k++){const a=k*2;ri.push(a,a+1,a+2,a+1,a+3,a+2)}const rg=new T.BufferGeometry();rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));rg.setAttribute("uv",new T.Float32BufferAttribute(ru,2));rg.setIndex(ri);rg.computeVertexNormals();
 let river;if(PP&&PP.Water&&!s.snow){const wn=waterN();
  river=new PP.Water(rg,{textureWidth:hd?1024:512,textureHeight:hd?1024:512,waterNormals:wn,sunDirection:new T.Vector3(0,1,0),sunColor:new T.Color(s.sun[0]).multiplyScalar(s.night?.18:1),waterColor:new T.Color(s.water).multiplyScalar(s.night?.12:.8),distortionScale:.7,fog:true});river.material.uniforms.size.value=1.6}
 else{const wn=s.snow?null:waterN(true);if(wn)wn.repeat.set(60,1.2);
  river=new T.Mesh(rg,mat("riverW"+sn,()=>M(s.snow?new T.Color(s.water).multiplyScalar(.8):new T.Color(s.night?0x14263a:0x3d5f58).multiplyScalar(.62),{roughness:s.snow?.4:.06,metalness:0,envMapIntensity:s.night?.25:.3,normalMap:wn,normalScale:new T.Vector2(.5,.5)})));G.userData.flow=wn}
 river.rotation.x=-Math.PI/2;river.position.y=-.65;river.receiveShadow=true;river.userData.dyn=1;river.userData.noAO=1;G.add(river);G.userData.river=river;
 if(river.isWater||river.material.uniforms){const ob=river.onBeforeRender;river.onBeforeRender=(...a)=>{if(!V3.hd&&V3.fr%2&&V3.rv)return;V3.rv=1;const h=(G.userData.noRefl||[]).concat(V3.spr||[]),vis=h.map(o=>o.visible);h.forEach(o=>o.visible=false);try{ob(...a)}finally{h.forEach((o,i)=>o.visible=vis[i])}}}
 for(let q=0;q<3;q++){const rki=new T.InstancedMesh(rockGeo(731+q,2,.62),ROCK(),87);rki.userData.dyn=1;
  for(let j=0;j<87;j++){const k=j*3+q,x=-160+320*hash(k,11),side=hash(k,12)<.5?-1:1,z=riverZ(x)+side*(4.7+hash(k,13)*1.3);d.position.set(x,-.28,z);d.rotation.set(0,k*2.3,0);const sc=.6+hash(k,14)*.9;d.scale.set(sc,sc*(.7+hash(k,16)*.5),sc*(.7+hash(k,15)*.6));d.updateMatrix();rki.setMatrixAt(j,d.matrix)}rki.receiveShadow=rki.castShadow=true;G.add(rki)}
 for(let k=0;k<9;k++){const t=k/8;G.add(box(3.4,.45,1.45,GRANITE(),0,.4+Math.sin(t*Math.PI)*1.1,BZ-6+12*t));for(const sx of [-1.75,1.75])G.add(box(.25,.5,1.45,GRANITE(),sx,.85+Math.sin(t*Math.PI)*1.1,BZ-6+12*t))}
 const pm=mat("path"+sn,()=>noAO(M(s.path,{map:tx.pathA,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1})));
 for(const [pts,w] of PATHS){const cvv=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z))),n=Math.max(8,Math.round(cvv.getLength()/1.5)),P=[],U=[],I=[];
  for(let k=0;k<=n;k++){const t=k/n,p=cvv.getPoint(t),tg2=cvv.getTangent(t),nx=-tg2.z,nz=tg2.x,y=Math.max(hgt(p.x,p.z),0)+.06;P.push(p.x+nx*w/2,y,p.z+nz*w/2,p.x-nx*w/2,y,p.z-nz*w/2);U.push(0,k*.3,1,k*.3)}
  for(let k=0;k<n;k++){const a=k*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new T.Mesh(g,pm);m.receiveShadow=true;m.renderOrder=2;G.add(m)}
 t0=PF("river+paths",t0);G.add(vground());t0=PF("village ground",t0);const cells=paddies(G,pl);t0=PF("paddies",t0);
 for(let a=0;a<Math.PI*2;a+=.08){const x=Math.sin(a)*31,z=Math.cos(a)*30;if(Math.abs(x)<7&&z>0)continue;if(dPath(x,z)<1.8)continue;const w=new T.Group();w.add(boxW(2.7,1.45,.85,mat("wallM",()=>M(0xd0c6b2,{map:tx.wallC,normalMap:tx.wallN,roughness:1})),0,.72,0));w.add(box(2.9,.24,1.2,s.snow?SNOW():mat("ridgeT",()=>M(0x2a2d33,{roughness:.55})),0,1.56,0));w.position.set(x,0,z);w.rotation.y=a;G.add(w)}
 t0=PF("walls",t0);for(const h of pl.houses){const g=h.kind==="giwa"?giwaHouse(h.seed):choga(h.seed);g.position.set(h.x,0,h.z);g.rotation.y=h.ry;G.add(g)}t0=PF("houses",t0);
 for(const t of pl.trees){const tr=makeTree(t.kind,t.seed,t.sc);tr.position.set(t.x,0,t.z);tr.rotation.y=t.seed%6;G.add(tr);const b=blob(7*t.sc,7*t.sc,.4);b.position.set(t.x,.05,t.z);G.add(b)}
 const zk=makeTree("zelkova",777,1);zk.position.set(9,0,BZ+9.5);G.add(zk);const rope=mesh(geo("rope",()=>new T.TorusGeometry(1.05,.08,6,24)),mat("rope",()=>M(0xd9c79a)));rope.rotation.x=Math.PI/2;rope.position.set(9,1.6,BZ+9.5);G.add(rope);G.add(box(2.2,.5,1.2,GRANITE(),9,.25,BZ+11.3));const zb=blob(15,15,.45);zb.position.set(9,.05,BZ+9.5);G.add(zb);
 t0=PF("trees",t0);grass(G,pl,cells);PF("grass",t0);
 return G}

/* ---------- ciel, lumière ---------- */
function sunDir(){const s=sea();return new T.Vector3().setFromSphericalCoords(1,Math.PI/2-T.MathUtils.degToRad(s.el||30),T.MathUtils.degToRad(248))}
function backdrop(){const s=sea(),G=new T.Group(),hz=new T.Color(s.fog),N=300,
  L=s.night?[[1000,150,0x0b1224,.5],[1550,230,0x0a1020,.66],[2350,330,0x090e1c,.8]]:[[980,150,s.snow?0x8d99a8:0x4c6472,.4],[1500,235,s.snow?0xa3aebb:0x6c8292,.58],[2300,345,s.snow?0xb7c1cc:0x8b9eae,.74]];
 L.forEach(([R,H,col,hzk],li)=>{const P=[],C=[],I=[],base=new T.Color(col).lerp(hz,Math.min(1,hzk+.25)),top=new T.Color(col).lerp(hz,hzk),snw=new T.Color(0xf2f6fa).lerp(hz,hzk*.6);
  for(let j=0;j<=N;j++){const a=j/N*Math.PI*2,n=ridged(Math.cos(a)*2.6+li*7.3,Math.sin(a)*2.6-li*3.1,6),h=H*(.3+.95*n*n);
   P.push(Math.cos(a)*R,-40,Math.sin(a)*R,Math.cos(a)*R,h,Math.sin(a)*R);C.push(base.r,base.g,base.b);const tc=(s.snow&&n>.5)||(!s.night&&n>.82&&li===2)?snw:top;C.push(tc.r,tc.g,tc.b)}
  for(let j=0;j<N;j++){const a=j*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}));m.renderOrder=-2-li;m.userData.noAO=1;m.frustumCulled=false;G.add(m)});return G}
function skyAndLight(){const s=sea(),G=new T.Group();G.add(backdrop());
 if(SKY&&!s.night){const sky=new SKY();sky.scale.setScalar(4500);const u=sky.material.uniforms;u.rayleigh.value=s.ray;u.mieCoefficient.value=s.snow?.006:.0045;u.mieDirectionalG.value=.82;
  if(u.cloudCoverage){u.cloudCoverage.value=s.cloud;u.cloudDensity.value=s.snow?.55:.45;u.cloudScale.value=.00022}const sv=sunDir();u.sunPosition.value.copy(sv);sky.userData.noAO=1;G.add(sky);G.userData.sky=sky;G.userData.sunv=sv}
 else{const sg=new T.SphereGeometry(4000,32,16),cols=[],top=new T.Color(s.night?0x040a1c:0x5f9fd6),hor=new T.Color(s.night?0x1d2b52:0xdcecf6),p=sg.attributes.position;
  for(let i=0;i<p.count;i++){const h=Math.max(0,p.getY(i)/4000),c=hor.clone().lerp(top,Math.pow(h,.5));cols.push(c.r,c.g,c.b)}sg.setAttribute("color",new T.Float32BufferAttribute(cols,3));
  const sm=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));sm.userData.noAO=1;G.add(sm);
  if(s.night){const sp=[];for(let i=0;i<1400;i++){const a=hash(i,1)*Math.PI*2,e=.08+hash(i,2)*1.4;sp.push(Math.cos(a)*Math.cos(e)*3800,Math.sin(e)*3800,Math.sin(a)*Math.cos(e)*3800)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(sp,3));
   G.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,fog:false,toneMapped:false})));
   const moon=new T.Mesh(new T.SphereGeometry(60,32,16),new T.MeshBasicMaterial({color:0xfff6dc,fog:false,toneMapped:false}));moon.position.set(-900,1100,-2600);moon.userData.noAO=1;G.add(moon);
   const glow=new T.Sprite(new T.SpriteMaterial({map:tex().soft,color:0x9fb6ff,transparent:true,opacity:.35,fog:false,depthWrite:false,toneMapped:false}));glow.scale.set(700,700,1);glow.position.copy(moon.position);G.add(glow)}}
 return G}
function particles(){const sc=scn(),s=sea();if(!(s.snow||sc==="cherry"||sc==="autumn"))return null;const n=s.snow?1400:400,p=[],v=[];
 for(let i=0;i<n;i++){p.push((Math.random()-.5)*130,Math.random()*45,(Math.random()-.5)*130);v.push(.6+Math.random())}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));const P=new T.Points(g,new T.PointsMaterial({map:tex().soft,color:s.snow?0xffffff:sc==="cherry"?0xf7b8cf:0xd9642b,size:s.snow?.35:.45,transparent:true,opacity:.95,depthWrite:false}));P.userData.v=v;return P}
function magpie(){const G=new T.Group(),bk=mat("mgB",()=>M(0x111318,{roughness:.35,metalness:.15})),wh=mat("mgW",()=>M(0xf3f3f3,{roughness:.6})),bl=mat("mgBl",()=>M(0x16305e,{roughness:.25,metalness:.45}));
 const prof=[];for(let i=0;i<=12;i++){const t=i/12;prof.push(new T.Vector2(Math.sin(t*Math.PI)*.42*(1-t*.35)+.01,t*1.7))}
 const body=mesh(geo("mgBody2",()=>{const g=new T.LatheGeometry(prof,14);g.rotateZ(-Math.PI/2);g.translate(-.85,0,0);return g}),bk);body.scale.set(1,.85,.8);G.add(body);
 const belly=mesh(geo("mgBel",()=>new T.SphereGeometry(.36,14,10)),wh);belly.scale.set(1.25,.62,.72);belly.position.set(-.05,-.12,0);G.add(belly);
 const head=mesh(geo("mgHead",()=>new T.SphereGeometry(.26,14,10)),bk);head.position.set(.9,.12,0);G.add(head);const beak=mesh(geo("mgBeak",()=>new T.ConeGeometry(.06,.28,6)),bk);beak.rotation.z=-Math.PI/2;beak.position.set(1.22,.08,0);G.add(beak);
 const tshape=new T.Shape();tshape.moveTo(0,-.1);tshape.lineTo(-1.6,-.18);tshape.lineTo(-1.75,0);tshape.lineTo(-1.6,.18);tshape.lineTo(0,.1);const tail=mesh(geo("mgTail",()=>{const g=new T.ExtrudeGeometry(tshape,{depth:.03,bevelEnabled:false});g.rotateX(Math.PI/2);return g}),bl);tail.position.set(-.75,.08,0);tail.rotation.z=.08;G.add(tail);
 const wshape=new T.Shape();wshape.moveTo(.3,0);wshape.bezierCurveTo(.4,.6,.1,1.3,-.25,1.55);wshape.lineTo(-.45,1.35);wshape.lineTo(-.4,1.1);wshape.lineTo(-.55,.95);wshape.lineTo(-.45,.7);wshape.lineTo(-.6,.5);wshape.lineTo(-.35,0);
 const wg=geo("mgWing",()=>{const g=new T.ExtrudeGeometry(wshape,{depth:.025,bevelEnabled:false});g.rotateX(Math.PI/2);return g});
 const wing=sgn=>{const w=new T.Group(),m=mesh(wg,bk);m.scale.z=sgn;w.add(m);const p=mesh(geo("mgPatch",()=>new T.CircleGeometry(.18,10)),wh);p.rotation.x=-Math.PI/2;p.position.set(-.05,.02,sgn*.55);p.scale.set(1.4,1,1);w.add(p);w.position.set(.15,.12,sgn*.12);return w};
 const wl=wing(1),wr=wing(-1);G.add(wl,wr);G.userData.wings=[wl,wr];G.traverse(o=>{if(o.isMesh)o.castShadow=false});G.userData.noAO=1;return G}

/* ---------- animaux de Corée : géométries lissées, animées dans le shader (une instance par espèce) ---------- */
const AH=h=>{const c=new T.Color(h);return [c.r,c.g,c.b]};
function aTube(G,pts,rads,o){const AQ=V3&&V3.hd?1:.68,V=pts.map(p=>new T.Vector3(p[0],p[1],p[2])),cvv=new T.CatmullRomCurve3(V,false,"centripetal"),seg=Math.max(3,Math.round((o.seg||12)*AQ)),rs=Math.max(5,Math.round((o.rs||10)*AQ)),Rr=rads.map(r=>Array.isArray(r)?r:[r,r]),len=cvv.getLength()||1;
 const rAt=t=>{const f=t*(Rr.length-1),i=Math.min(Rr.length-2,Math.floor(f)),k=f-i,s=k*k*(3-2*k);return [Rr[i][0]+(Rr[i+1][0]-Rr[i][0])*s,Rr[i][1]+(Rr[i+1][1]-Rr[i][1])*s]};
 const up=new T.Vector3(...(o.up||[0,1,0])),base=G.vi,pv=o.pivot||[0,0,0],c=new T.Vector3(),tg=new T.Vector3(),S=new T.Vector3(),U=new T.Vector3(),p=new T.Vector3(),n=new T.Vector3();
 for(let i=0;i<=seg;i++){const t=i/seg;cvv.getPoint(t,c);cvv.getTangent(t,tg).normalize();S.crossVectors(tg,up);if(S.lengthSq()<1e-6)S.set(0,0,1);S.normalize();U.crossVectors(S,tg).normalize();
  const [ry,rz]=rAt(t),t1=Math.min(1,t+.02),t0=Math.max(0,t-.02),a1=rAt(t1),a0=rAt(t0),slope=((a1[0]+a1[1])-(a0[0]+a0[1]))/2/((t1-t0)*len);
  for(let j=0;j<=rs;j++){const a=j/rs*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);p.copy(c).addScaledVector(U,ca*ry).addScaledVector(S,sa*rz);n.copy(U).multiplyScalar(ca*rz).addScaledVector(S,sa*ry).normalize().addScaledVector(tg,-slope).normalize();
   G.P.push(p.x,p.y,p.z);G.N.push(n.x,n.y,n.z);if(o.uvFix)G.U.push(o.uvFix[0],o.uvFix[1]);else G.U.push(j/rs,t);const col=typeof o.col==="function"?o.col(p,n,j/rs,t):o.col;G.C.push(col[0],col[1],col[2]);G.Pa.push(o.part||0);G.Pv.push(pv[0],pv[1],pv[2])}}
 for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const a=base+i*(rs+1)+j,b=a+rs+1;G.I.push(a,a+1,b,b,a+1,b+1)}G.vi+=(seg+1)*(rs+1)}
function aSph(G,c,r,o){const [rx,ry,rz]=Array.isArray(r)?r:[r,r,r];aTube(G,[[c[0]-rx,c[1],c[2]],[c[0]-rx*.7,c[1],c[2]],[c[0],c[1],c[2]],[c[0]+rx*.7,c[1],c[2]],[c[0]+rx,c[1],c[2]]],[[.001,.001],[ry*.72,rz*.72],[ry,rz],[ry*.72,rz*.72],[.001,.001]],Object.assign({seg:8,rs:10},o))}
function aLeg(G,pts,rads,o){aTube(G,pts,rads,Object.assign({seg:10,rs:8,up:[1,0,0],pivot:pts[0]},o))}
function aGeo(build){const G={P:[],N:[],U:[],C:[],Pa:[],Pv:[],I:[],vi:0};build(G);const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(G.P,3));g.setAttribute("normal",new T.Float32BufferAttribute(G.N,3));g.setAttribute("uv",new T.Float32BufferAttribute(G.U,2));g.setAttribute("color",new T.Float32BufferAttribute(G.C,3));
 g.setAttribute("aPart",new T.Float32BufferAttribute(G.Pa,1));g.setAttribute("aPivot",new T.Float32BufferAttribute(G.Pv,3));g.setIndex(G.I);g.computeBoundingSphere();return g}
// pattes : 1 avant gauche, 2 avant droite, 3 arrière gauche, 4 arrière droite ; 5 queue ; 6 tête et cou ; 7-8 ailes
function legs4(G,f,h,col){for(const [sd,pa,pb] of [[1,1,3],[-1,2,4]]){aLeg(G,f.pts.map(q=>[q[0],q[1],q[2]*sd]),f.r,{part:pa,col});aLeg(G,h.pts.map(q=>[q[0],q[1],q[2]*sd]),h.r,{part:pb,col})}}
const hoof=(c,d)=>(p,n,u,v)=>v>.88?d:c;
// carpe koï vue du dessus (tête vers +z) : corps fuselé, nageoires en éventail, motifs selon la variété
function koiGeo(kd){return geo("koi"+kd,()=>aGeo(G=>{const W=AH(0xfbf8f2),R=AH(0xe8401a),K=AH(0x151413),Gd=AH(0xf0b440),F=AH(kd===2?0xf0c870:0xf6efe6);
 const col=(p,n)=>{const z=p.z,up=n.y>.05;if(kd===2)return Gd;if(kd===3)return up&&Math.hypot(p.x,z-.15)<.04?R:W;
  const pt=Math.sin(z*19+1.3+kd)*Math.sin(z*8.5+p.x*28)>.12;if(kd===1)return up?(pt?R:(Math.sin(z*31+p.x*40)>.3?W:K)):W;return up&&pt?R:W};
 aTube(G,[[0,0,-.21],[0,0,-.13],[0,0,0],[0,0,.11],[0,0,.19],[0,0,.235]],[[.011,.014],[.024,.034],[.036,.058],[.035,.055],[.025,.035],[.006,.008]],{seg:14,rs:10,up:[0,1,0],col});
 aTube(G,[[0,0,-.2],[0,0,-.27],[0,-.002,-.33]],[[.004,.018],[.003,.055],[.002,.07]],{seg:6,rs:6,up:[0,1,0],col:F});
 for(const sd of [1,-1])aTube(G,[[.045*sd,-.01,.1],[.085*sd,-.016,.06],[.1*sd,-.018,.035]],[[.003,.018],[.002,.02],[.001,.008]],{seg:4,rs:5,up:[0,1,0],col:F});
 for(const sd of [1,-1])aSph(G,[.026*sd,.012,.19],.006,{col:K})}))}
// oiseaux (24 déc., refaits) : poule coréenne à queue relevée, grue / aigrette élancées aux pattes articulées, canard mandarin
function bHen(G){const Rb=AH(0x9a4a22),Dk=AH(0x5e2a14),Gd=AH(0xc88a34),Tl=AH(0x1f1914),Rd=AH(0xc81e1e),Y=AH(0xe0b040),D=AH(0x111111),hp=[.1,.36,0];
 aTube(G,[[-.17,.35,0],[-.13,.325,0],[-.04,.3,0],[.05,.295,0],[.12,.31,0],[.16,.34,0]],[[.035,.03],[.09,.08],[.12,.105],[.12,.105],[.09,.08],[.035,.03]],{seg:14,rs:14,col:(p,n)=>p.x>.07&&n.y>-.2?Gd:n.y>.55?Dk:Rb});
 for(const sd of [1,-1])aTube(G,[[.08,.33,.085*sd],[0,.335,.102*sd],[-.1,.34,.097*sd],[-.16,.355,.07*sd]],[[.02,.01],[.06,.018],[.055,.016],[.015,.008]],{seg:10,rs:8,col:(p,n,u,v)=>v>.55?Dk:Rb});
 for(const k of [-1,0,1])aTube(G,[[-.13,.36,.03*k],[-.2,.44,.04*k],[-.23,.52,.05*k],[-.215,.565,.05*k]],[[.04,.012],[.045,.012],[.03,.01],[.005,.004]],{seg:8,rs:6,col:Tl});
 aTube(G,[[.1,.36,0],[.14,.43,0],[.165,.48,0]],[.055,.045,.042],{seg:8,rs:10,part:6,pivot:hp,col:Gd});
 aSph(G,[.18,.5,0],[.046,.04,.035],{part:6,pivot:hp,col:Rb});
 for(const i of [0,1,2,3])aSph(G,[.148+i*.022,.55-Math.abs(i-1.5)*.009,0],[.014,.022-Math.abs(i-1.5)*.004,.006],{part:6,pivot:hp,col:Rd});
 aSph(G,[.205,.455,0],[.012,.02,.008],{part:6,pivot:hp,col:Rd});aTube(G,[[.215,.5,0],[.25,.49,0]],[[.014,.01],[.002,.002]],{seg:4,rs:6,part:6,pivot:hp,col:Y});
 for(const sd of [1,-1])aSph(G,[.198,.512,.03*sd],.007,{part:6,pivot:hp,col:D});
 for(const [sd,pa] of [[1,1],[-1,2]]){const z=.045*sd,hip=[0,.25,z];aLeg(G,[hip,[.005,.14,z],[.012,.025,z]],[.016,.011,.009],{part:pa,col:Y});
  for(const a of [-.45,0,.45])aTube(G,[[.012,.02,z],[.012+.05*Math.cos(a),.008,z+.05*Math.sin(a)]],[.006,.004],{seg:3,rs:5,part:pa,pivot:hip,col:Y});
  aTube(G,[[.012,.02,z],[-.025,.008,z]],[.005,.003],{seg:3,rs:5,part:pa,pivot:hip,col:Y})}}
function bCrane(G,eg){const Wh=AH(eg?0xf8f8f4:0xf6f6f2),Bk=AH(0x151515),Rd=AH(0xc8102e),Bl=AH(eg?0xe8c235:0x7d876a),Lg=AH(eg?0x1c1c1c:0x2b2b2b),hp=[.24,1.06,0];
 aTube(G,[[-.42,.98,0],[-.3,1.0,0],[-.1,1.02,0],[.1,1.05,0],[.22,1.08,0],[.28,1.1,0]],[[.02,.02],[.09,.1],[.165,.15],[.16,.145],[.11,.1],[.05,.05]],{seg:16,rs:14,col:Wh});
 for(const sd of [1,-1])aTube(G,[[.15,1.08,.12*sd],[-.05,1.085,.152*sd],[-.28,1.045,.122*sd],[-.46,.975,.05*sd]],[[.03,.015],[.1,.02],[.08,.018],[.02,.006]],{seg:12,rs:8,col:(p,n,u,v)=>!eg&&v>.45?Bk:Wh});
 aTube(G,[[-.18,1.1,0],[-.34,1.06,0],[-.48,.98,0],[-.54,.9,0]],[[.07,.1],[.08,.12],[.06,.09],[.015,.03]],{seg:10,rs:10,col:eg?Wh:Bk});
 const nk=eg?[[.22,1.07,0],[.3,1.2,0],[.28,1.34,0],[.31,1.47,0],[.38,1.55,0],[.44,1.57,0]]:[[.22,1.07,0],[.29,1.22,0],[.32,1.38,0],[.35,1.52,0],[.4,1.62,0],[.46,1.64,0]];
 aTube(G,nk,[[.085,.08],[.05,.05],[.036,.036],[.034,.034],[.038,.036],[.032,.03]],{seg:20,rs:10,part:6,pivot:hp,col:(p,n,u,v)=>eg?Wh:(v>.12&&v<.8&&n.x>-.35)?Bk:Wh});
 const H=nk[5];aSph(G,[H[0]+.02,H[1]+.005,0],[.05,.034,.03],{part:6,pivot:hp,col:(p,n)=>!eg&&n.y>.45?Rd:Wh});
 aTube(G,[[H[0]+.06,H[1],0],[H[0]+.14,H[1]-.012,0],[H[0]+.2,H[1]-.025,0]],[[.016,.012],[.009,.007],[.002,.002]],{seg:6,rs:6,part:6,pivot:hp,col:Bl});
 for(const sd of [1,-1])aSph(G,[H[0]+.035,H[1]+.012,.026*sd],.007,{part:6,pivot:hp,col:AH(0x111111)});
 for(const [sd,pa] of [[1,1],[-1,2]]){const z=.065*sd,hip=[0,.96,z];
  aLeg(G,[hip,[.04,.8,z],[-.03,.5,z],[.0,.26,z],[.03,.03,z]],[.035,.017,.012,.011,.01],{seg:14,part:pa,col:(p,n,u,v)=>v<.13?Wh:Lg});
  for(const a of [-.5,0,.5])aTube(G,[[.03,.025,z],[.03+.1*Math.cos(a),.008,z+.1*Math.sin(a)]],[.008,.004],{seg:3,rs:5,part:pa,pivot:hip,col:Lg});
  aTube(G,[[.03,.025,z],[-.03,.01,z]],[.006,.003],{seg:3,rs:5,part:pa,pivot:hip,col:Lg})}}
function bDuck(G,male){const hp=[.13,.12,0],Fl=AH(male?0xc98f4b:0x7a6c5c),Bk=AH(male?0x3c3128:0x5e5246),Br=AH(male?0x5b2a4a:0x7a6c5c),Wt=AH(0xf3efe6),Tl=AH(male?0x2a2420:0x4e443a),Or=AH(0xd8742a),Gr=AH(male?0x2e4a3c:0x8b8580),Rd=AH(male?0xc8302a:0x5c5650),D=AH(0x111111);
 aTube(G,[[-.21,.11,0],[-.15,.095,0],[-.04,.085,0],[.07,.088,0],[.14,.1,0],[.17,.12,0]],[[.012,.02],[.045,.06],[.068,.082],[.07,.08],[.055,.06],[.015,.015]],{seg:14,rs:14,col:(p,n)=>{
   if(n.y>.6)return Bk;if(p.x>.085)return male?Br:Fl;if(male&&p.x>.062)return p.x>.074?D:Wt;if(n.y<-.35)return Wt;
   return male?Fl:(Math.sin(p.x*140)*Math.sin(p.y*160+p.z*90)>.55?Wt:Fl)}});
 if(male)for(const sd of [1,-1])aTube(G,[[-.06,.13,.04*sd],[-.045,.17,.045*sd],[-.035,.2,.04*sd]],[[.035,.004],[.03,.003],[.008,.002]],{seg:5,rs:6,col:(p,n,u,v)=>v>.8?D:Or});
 aTube(G,[[-.16,.11,0],[-.24,.125,0]],[[.02,.03],[.004,.01]],{seg:4,rs:6,col:Tl});
 aTube(G,[[.12,.11,0],[.15,.16,0],[.165,.19,0]],[.042,.034,.036],{seg:6,rs:10,part:6,pivot:hp,col:male?Or:Gr});
 aSph(G,[.175,.205,0],male?[.042,.036,.032]:[.038,.032,.028],{part:6,pivot:hp,col:(p,n)=>male?(n.y>.55?Gr:p.y>.2&&p.x<.19&&Math.abs(n.z)>.4?Wt:Or):(p.y>.205&&p.x<.18&&p.x>.15&&Math.abs(n.z)>.5?Wt:Gr)});
 if(male)aTube(G,[[.15,.225,0],[.12,.21,0],[.105,.19,0]],[[.03,.02],[.025,.018],[.008,.006]],{seg:5,rs:8,part:6,pivot:hp,col:Gr});
 else aTube(G,[[.15,.222,0],[.13,.212,0],[.12,.2,0]],[[.016,.012],[.012,.01],[.004,.004]],{seg:4,rs:6,part:6,pivot:hp,col:Gr});
 aTube(G,[[.21,.2,0],[.235,.192,0],[.245,.188,0]],[[.012,.014],[.008,.01],[.004,.005]],{seg:4,rs:6,part:6,pivot:hp,col:Rd});
 for(const sd of [1,-1])aSph(G,[.19,.212,.03*sd],.006,{part:6,pivot:hp,col:D})}
function bCraneFly(G){const Wh=AH(0xf6f6f2),Bk=AH(0x161616),Rd=AH(0xc8102e),Lg=AH(0x2e2e2e);
 aTube(G,[[-.3,0,0],[-.2,.01,0],[0,.01,0],[.2,0,0],[.3,0,0]],[[.03,.03],[.13,.12],[.15,.14],[.13,.12],[.06,.06]],{seg:12,rs:12,col:Wh});
 aTube(G,[[.25,.01,0],[.5,.02,0],[.75,.02,0],[.86,.02,0]],[.06,.04,.045,.035],{seg:10,rs:8,col:(p,n)=>p.x>.78&&n.y>.5?Rd:p.x<.8?Bk:Wh});aTube(G,[[.86,.02,0],[1.0,.012,0]],[.018,.003],{seg:4,rs:6,col:AH(0x8a9470)});
 for(const sd of [1,-1]){aTube(G,[[-.25,-.03,.03*sd],[-.6,-.05,.03*sd],[-.86,-.06,.03*sd]],[.015,.012,.01],{seg:6,rs:5,col:Lg});
  aTube(G,[[.05,.04,.1*sd],[.08,.05,.5*sd],[.05,.06,.9*sd],[-.05,.05,1.15*sd]],[[.025,.28],[.022,.3],[.018,.25],[.008,.08]],{seg:12,rs:10,part:sd>0?7:8,pivot:[.05,.04,.1*sd],col:(p,n,u,v)=>v<.72&&p.x<(.06-.12*v)?Bk:Wh})}}
function furStrokes(g,w,h,R,n,a){for(let i=0;i<n;i++){const x=R()*w,y=R()*h,l=3+R()*6,v=R()<.5?0:255;g.strokeStyle=`rgba(${v},${v},${v},${a*R()})`;g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*1.5,y+l);g.stroke()}}
function furTex(){return ctex(cv(128,128,(g,w,h)=>{g.fillStyle="#f2f2f2";g.fillRect(0,0,w,h);furStrokes(g,w,h,rng(4),2600,.28)}))}
const ASP={
 tiger:{ko:"호랑이",fr:"tigre",en:"tiger",glb:1,sz:[2.4,.95],turn:1.1,pause:[3,7],graze:0,fact:"Le tigre de l'Amour, symbole de la Corée : mascotte des JO de Séoul 1988 (호돌이) et de PyeongChang 2018 (수호랑)."},
 boar:{ko:"멧돼지",fr:"sanglier",en:"wild boar",glb:1,sz:[1.5,.75],turn:1.3,pause:[3,7],graze:.8,fact:"멧 (sauvage, des montagnes) + 돼지 (cochon). Très nombreux dans les montagnes coréennes, il descend parfois jusqu'aux villages et aux villes."},
 bear:{ko:"반달가슴곰",fr:"ours à collier",en:"Asiatic black bear",glb:1,sz:[1.7,1.05],turn:1,pause:[3,8],graze:0,fact:"반달 (demi-lune) + 가슴 (poitrine) + 곰 (ours) : la tache blanche en croissant sur sa poitrine. Il hiberne l'hiver."},
 deer:{ko:"고라니",fr:"cerf d'eau",en:"water deer",glb:1,sz:[1.05,.5],turn:1.5,pause:[3,7],graze:1,fact:"Pas de bois, mais deux petites canines en défenses. La Corée abrite la plupart des cerfs d'eau du monde."},
 stag:{ko:"사슴",fr:"cerf",en:"deer",glb:1,sz:[1.5,.7],turn:1.3,pause:[4,9],graze:1,fact:"Le cerf fait partie des dix symboles de longévité (십장생). 꽃사슴 = cerf sika, le « cerf-fleur », pour ses taches blanches."},
 fox:{ko:"여우",fr:"renard roux",en:"red fox",glb:1,sz:[.85,.4],turn:2,pause:[2,6],graze:0,fact:"Héros des contes coréens (구미호, le renard à neuf queues). Presque disparu en Corée du Sud, il a été réintroduit dans le parc du Sobaeksan."},
 wolf:{ko:"늑대",fr:"loup",en:"wolf",glb:1,sz:[1.25,.55],turn:1.5,pause:[3,7],graze:0,fact:"Le loup a disparu à l'état sauvage en Corée du Sud au XXᵉ siècle ; on le retrouve dans les contes et les proverbes."},
 dog:{ko:"진돗개",fr:"chien de Jindo",en:"Jindo dog",glb:1,sz:[.8,.38],turn:2.2,pause:[2,6],graze:0,fact:"Le chien de l'île de Jindo (진도 + 개), monument naturel n° 53, célèbre pour sa fidélité."},
 cow:{ko:"소 · 한우",fr:"bœuf coréen",en:"Korean cattle",glb:1,sz:[2,.95],turn:.8,pause:[6,12],graze:1,fact:"한우, la race bovine coréenne à la robe fauve. 소 = bœuf, vache."},
 horse:{ko:"제주마",fr:"cheval de Jeju",en:"Jeju horse",glb:1,sz:[1.8,.8],turn:1,pause:[5,11],graze:1,fact:"Petit cheval de l'île de Jeju, monument naturel n° 347. 말 = cheval."},
 hen:{ko:"닭",fr:"poule",en:"chicken",b:bHen,sz:[.5,.35],sp:.45,st:.3,turn:3,pause:[1,4],peck:1,fact:"닭 = poule, 닭고기 = poulet (viande), 달걀 / 계란 = œuf."},
 crane:{ko:"두루미",fr:"grue du Japon",en:"red-crowned crane",b:g=>bCrane(g,0),sz:[1,.5],sp:.4,st:.7,turn:1.2,pause:[3,9],graze:.85,fact:"Aussi appelée 학, l'un des dix symboles de longévité (십장생) ; elle passe l'hiver en Corée, à Cheorwon (철원)."},
 egret:{ko:"백로",fr:"aigrette",en:"egret",b:g=>bCrane(g,1),sz:[.75,.38],sp:.35,st:.5,turn:1.3,pause:[3,10],graze:.85,scale:.72,fact:"백 (blanc) + 로 (héron) : elle pêche dans les rizières inondées au printemps."},
 duckM:{ko:"원앙",fr:"canard mandarin",en:"mandarin duck",b:g=>bDuck(g,1),sz:[.5,.3],sp:.3,st:1,turn:1,pause:[2,6],swim:1,fact:"Symbole du couple heureux : on offre un couple de canards mandarins en bois (원앙 한 쌍) au mariage."},
 duckF:{ko:"원앙",fr:"canard mandarin",en:"mandarin duck",b:g=>bDuck(g,0),sz:[.5,.3],sp:.3,st:1,turn:1,pause:[2,6],swim:1,hide:1},
 craneF:{ko:"두루미",fr:"grue du Japon",en:"red-crowned crane",b:bCraneFly,sz:[0,0],fly:1,hide:1}};
const ANIORDER=["tiger","bear","boar","deer","stag","fox","wolf","dog","cow","horse","hen","crane","egret","duckM"];
/* ---------- animaux en vrais modèles animés : textures photo de 0 A.D. (Wildfire Games, CC BY-SA 3.0) ; Quaternius (CC0) pour les autres ---------- */
const GSP={
 tiger:{src:"TigerR",cr:"« Running Tiger » de Amil (francescolima74), CC BY 4.0 — marche et repos refaits",len:3.0,sp:.9,fur:.02},
 bear:{src:"BearR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:1.75,sp:.62,fur:.03,rough:.95},
 boar:{src:"BoarR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:1.6,sp:.55,fur:.025},
 deer:{src:"DeerR",cr:"« Deer (Demo Free Download) » de All For $19.99, CC BY 4.0 — sans bois, animations refaites",len:1.0,sp:.6,fur:.01,hide:"antler",tint:[.9,.86,.8]},
 stag:{src:"DeerR",cr:"« Deer (Demo Free Download) » de All For $19.99, CC BY 4.0 — taches et animations refaites",len:1.75,sp:.7,fur:.01,coat:"sika"},
 fox:{src:"FoxR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:1.12,sp:.5,fur:.022},
 wolf:{src:"WolfR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:1.85,sp:.7,fur:.025},
 dog:{src:"DogR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:1.05,sp:.55,fur:.018},
 cow:{src:"CowR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:2.45,sp:.5},
 horse:{src:"HorseR",cr:"0 A.D. — Wildfire Games (CC BY-SA 3.0), texture retouchée",len:2.4,sp:.75}};
let GLL=null,GSU=null;const GLC={},GTPL={};
function glbMods(){return GLL?Promise.resolve():Promise.all([import("three/addons/loaders/GLTFLoader.js"),import("three/addons/utils/SkeletonUtils.js")]).then(([a,b])=>{GLL=new a.GLTFLoader();GSU=b})}
function glbGet(src){return GLC[src]||(GLC[src]=glbMods().then(()=>new Promise((res,rej)=>GLL.load("lib/ani/"+src+".glb",res,undefined,rej))))}
// pelage dessiné dans le shader à partir de la pose de repos (il suit les mouvements) : rayures du tigre, croissant blanc et museau de l'ours
function coatPatch(m,kind,X,SH){m.onBeforeCompile=sh=>{cloudPatch(sh);const u=X.u||.01,e=X.eye||[0,0,0],c=X.chest||[0,0,0];X={top:0,belly:0,tail0:0,tail1:0,...X};
 const TX=!!X.tex;Object.assign(sh.uniforms,{uUpv:{value:X.upv||new T.Vector3(0,0,1)},uBk:{value:X.bk||new T.Vector3(0,1,0)},uBk2:{value:X.bk||new T.Vector3(0,1,0)},uEye:{value:new T.Vector3(e[0]/u,e[1]/u,e[2]/u)},uChest:{value:new T.Vector3(c[0]/u,c[1]/u,c[2]/u)},uLm:{value:new T.Vector4(X.top/u,X.belly/u,X.tail0/u,X.tail1/u)},uU:{value:u},uH:{value:SH?SH.H*SH.t:0},uT:{value:SH?SH.t:0},uDen:{value:SH?SH.den:1}});
 // couche de poils : le maillage regonflé le long de la normale (avant le squelette, donc elle suit les mouvements), poils couchés vers l'arrière et le bas
 sh.vertexShader="attribute vec3 aReg;attribute float aFur;uniform float uH,uT;uniform vec3 uUpv,uBk;varying vec3 vReg,vBind,vNb;varying float vF;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvBind=position;vReg=aReg;vNb=normal;vF=aFur;"+(SH?"transformed+=(normalize(normal)+(uBk*.3-uUpv*.5)*uT)*uH*aFur;":""));
 sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(.16,roughnessFactor,clamp(vF,0.,1.));");
 sh.fragmentShader="varying vec3 vReg,vBind,vNb;varying float vF;uniform vec3 uEye,uChest,uUpv,uBk2;uniform vec4 uLm;uniform float uU,uT,uDen;\nfloat hsh(float n){return fract(sin(n*91.7)*43758.5);}\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+`
 {vec3 Q=vBind/uU;`+(TX?`float fz=vn(Q*14.)*.6+vn(Q*37.)*.4;diffuseColor.rgb*=.95+.09*fz;diffuseColor.rgb*=mix(.86,1.,smoothstep(-.75,.25,dot(normalize(vNb),uUpv)));}`:`float fz=vn(vec3(Q.x*15.,Q.y*4.,Q.z*15.))*.6+vn(vec3(Q.x*41.,Q.y*11.,Q.z*41.))*.4;diffuseColor.rgb*=.9+.17*fz;
  diffuseColor.rgb*=mix(.74,1.,smoothstep(-.75,.25,dot(normalize(vNb),uUpv)));}`)+(SH?`
 {if(vF<.5)discard;vec3 cc=vBind*uDen,ci=floor(cc);float hh=fract(sin(dot(ci,vec3(12.9898,78.233,37.719)))*43758.5453),rr=length(fract(cc)-.5);
  if(hh<uT*.8||rr>.52*(1.-uT*.75))discard;diffuseColor.rgb*=mix(.6,1.05,uT)*(.9+.2*hh);}`:"")+(kind==="fur"?"":kind==="sika"&&TX?`
 {vec3 P=vBind/uU,fw=-uBk2,sd=normalize(cross(uUpv,fw));float pf=dot(P,fw),pu=dot(P,uUpv),ps=dot(P,sd);float nb=clamp(1.-vReg.x-vReg.y-vReg.z,0.,1.),hn=clamp((pu-uLm.y)/max(uLm.x-uLm.y,.01),0.,1.);
  vec2 q=vec2(pf*12.,pu*12.+abs(ps)*3.),ci=floor(q),f=fract(q)-.5;float hh=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453),h2=fract(hh*13.7);
  float rr=.13+.09*h2,sp=nb*step(.22,hh)*smoothstep(rr,rr*.55,length(f+vec2(hh-.5,fract(hh*7.)-.5)*.42))*smoothstep(.45,.62,hn)*smoothstep(.98,.88,hn);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.8,.7),sp*.62);}`:kind==="sika"?`
 {vec3 P=vBind/uU;float nb=clamp(1.-vReg.x-vReg.y-vReg.z,0.,1.),hn=clamp((P.z-uLm.y)/max(uLm.x-uLm.y,.01),0.,1.);
  vec2 q=vec2(P.y*6.5,P.z*6.5+abs(P.x)*2.),ci=floor(q),f=fract(q)-.5;float hh=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453);
  float sp=nb*step(.3,hh)*smoothstep(.2,.12,length(f+vec2(hh-.5,fract(hh*7.)-.5)*.3))*smoothstep(.3,.5,hn)*smoothstep(.97,.84,hn);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.86,.78),sp*.85);}`:kind==="tiger"?`
 {vec3 P=vBind/uU;float leg=vReg.x,tl=vReg.y,hd=vReg.z,bd=clamp(1.-leg-tl-hd,0.,1.);float org=smoothstep(.12,.25,diffuseColor.r-diffuseColor.b);
  float hn=clamp((P.z-uLm.y)/(uLm.x-uLm.y),0.,1.),st=0.;
  float ab=smoothstep(uLm.y-.08,uLm.y+.18,P.z),nb=clamp(1.-tl-hd,0.,1.);bd=ab*nb;leg=(1.-ab)*nb;
  float t1=P.y*4.2+sin(P.z*3.1+P.y*1.7)*.42+sin(abs(P.x)*7.)*.18,i1=floor(t1+.5),d1=abs(t1-i1);float w1=mix(.05,.22,hn)*(.65+.6*hsh(i1));
  st=max(st,bd*smoothstep(w1,w1*.5,d1)*step(.18,hsh(i1+7.)));
  float t2=P.z*4.6+sin(P.y*6.)*.25,i2=floor(t2+.5),d2=abs(t2-i2);st=max(st,leg*smoothstep(.15,.08,d2)*smoothstep(.22,.55,P.z)*step(.3,hsh(i2+3.)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.1,.03),(1.-org)*smoothstep(.16,.04,P.z));
  float t3=P.y*3.3-P.z*1.6,i3=floor(t3+.5),d3=abs(t3-i3);st=max(st,tl*max(smoothstep(.24,.16,d3),smoothstep(uLm.w-.45,uLm.w-.3,P.y)));
  float fh=hd*smoothstep(uEye.z+.03,uEye.z+.12,P.z)*smoothstep(uEye.y-.05,uEye.y+.12,P.y);float t4=abs(P.x)*11.,d4=abs(t4-floor(t4+.5));st=max(st,fh*smoothstep(.17,.09,d4)*step(.08,abs(P.x)));
  float ck=hd*smoothstep(.13,.22,abs(P.x))*smoothstep(uEye.z+.02,uEye.z-.1,P.z)*smoothstep(uEye.y,uEye.y+.15,P.y);float t5=P.z*8.+P.y*2.5,d5=abs(t5-floor(t5+.5));st=max(st,ck*smoothstep(.16,.08,d5));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.022,.016),st*org*.95);}`:`
 {vec3 P=vBind/uU;float hd=vReg.z;
  float mz=hd*smoothstep(uEye.y-.05,uEye.y-.17,P.y)*smoothstep(uEye.z+.1,uEye.z-.02,P.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.31,.23),mz*.9);
  float fr=smoothstep(uChest.y+.5,uChest.y+.15,P.y)*(1.-hd);float v=P.z-(uChest.z-.32+.95*abs(P.x));float cr=fr*smoothstep(.09,.04,abs(v))*smoothstep(.62,.45,abs(P.x));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.83,.76),cr);}`))};m.customProgramCacheKey=()=>"coat-"+kind+(SH?"-s":"")+(X.tex?"-t":"");return m}
// lissage d'un maillage peu détaillé : chaque triangle → 4, milieux des arêtes posés sur la surface courbe (triangles PN), poids des os mélangés
function pnSub(A){const {P,N,C,SI,SW,RG,F,I}=A,UV=A.UV,UV2=UV?Array.from(UV):null,nv=P.length/3,em=new Map(),P2=Array.from(P),N2=Array.from(N),C2=Array.from(C),SI2=Array.from(SI),SW2=Array.from(SW),RG2=Array.from(RG),F2=Array.from(F),I2=[];
 const mid=(a,b)=>{const key=a<b?a*nv+b:b*nv+a;let m=em.get(key);if(m!==undefined)return m;m=P2.length/3;em.set(key,m);
  const e0=P[b*3]-P[a*3],e1=P[b*3+1]-P[a*3+1],e2=P[b*3+2]-P[a*3+2],el=Math.hypot(e0,e1,e2)||1e-9,n0=[N[a*3],N[a*3+1],N[a*3+2]],n1=[N[b*3],N[b*3+1],N[b*3+2]];
  const w01=e0*n0[0]+e1*n0[1]+e2*n0[2],w10=-(e0*n1[0]+e1*n1[1]+e2*n1[2]),dn=n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2];
  let o=[(w01*n0[0]+w10*n1[0])/8,(w01*n0[1]+w10*n1[1])/8,(w01*n0[2]+w10*n1[2])/8];const ol=Math.hypot(o[0],o[1],o[2]),lim=dn<0?0:.22*el;if(ol>lim){const k=lim/(ol||1);o=o.map(v=>v*k)}
  for(let i=0;i<3;i++)P2.push((P[a*3+i]+P[b*3+i])/2-o[i]);
  const s0=n0[0]+n1[0],s1=n0[1]+n1[1],s2=n0[2]+n1[2],v=2*(e0*s0+e1*s1+e2*s2)/(el*el),h0=s0-v*e0,h1=s1-v*e1,h2=s2-v*e2,hl=Math.hypot(h0,h1,h2)||1,m0=s0+2*h0/hl,m1=s1+2*h1/hl,m2=s2+2*h2/hl,ml=Math.hypot(m0,m1,m2)||1;N2.push(m0/ml,m1/ml,m2/ml);
  for(let i=0;i<3;i++){C2.push((C[a*3+i]+C[b*3+i])/2);RG2.push((RG[a*3+i]+RG[b*3+i])/2)}F2.push(Math.min(F[a],F[b]));if(UV2)UV2.push((UV[a*2]+UV[b*2])/2,(UV[a*2+1]+UV[b*2+1])/2);
  const w=new Map();for(let k=0;k<4;k++){for(const q of [a,b]){const j=SI[q*4+k],x=SW[q*4+k]/2;if(x>0)w.set(j,(w.get(j)||0)+x)}}
  const top=[...w].sort((x,y)=>y[1]-x[1]).slice(0,4),sw=top.reduce((t,x)=>t+x[1],0)||1;for(let k=0;k<4;k++){SI2.push(top[k]?top[k][0]:0);SW2.push(top[k]?top[k][1]/sw:0)}
  return m};
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);I2.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)}
 return {P:new Float32Array(P2),N:new Float32Array(N2),C:new Float32Array(C2),SI:new Uint16Array(SI2),SW:new Float32Array(SW2),RG:new Float32Array(RG2),F:new Float32Array(F2),I:new Uint32Array(I2),UV:UV2?new Float32Array(UV2):null}}
function glbTpl(key){if(GTPL[key])return GTPL[key];const G=GSP[key];return GTPL[key]=glbGet(G.src).then(g=>{
 const root=GSU.clone(g.scene);root.updateMatrixWorld(true);if(G.hide){const re=new RegExp(G.hide,"i"),rm=[];root.traverse(o=>{if(o.isMesh&&re.test(o.name+"|"+(o.material&&o.material.name)))rm.push(o)});rm.forEach(o=>o.parent.remove(o))}
 const all=[];root.traverse(o=>{if(o.isSkinnedMesh)all.push(o)});
 // modèles « réalistes » : une texture photo sur le corps ; crinière, bois… gardent leur propre matériau
 const base=all.find(m=>m.material&&m.material.map&&m.material.name!=="hair")||all[0],sk=base.skeleton,TX=!!(base.material&&base.material.map),sks=TX?[base]:all;
 let meta={},TXW=null;root.traverse(o=>{if(o.userData&&o.userData.walkSpeed!=null)meta=o.userData});
 // modèles texturés : avant (tête), boîte et repère maillage → monde mesurés sur la pose réelle (la pose de liaison peut porter échelle et rotation)
 if(TX){const bx=new T.Box3().setFromObject(base,true),c=bx.getCenter(new T.Vector3()),hbi=sk.bones.findIndex(b=>/head/i.test(b.name)&&!/nub|end|top|bottom/i.test(b.name)),f=(hbi>=0?sk.bones[hbi].getWorldPosition(new T.Vector3()):c.clone()).sub(c);f.y=0;f.normalize();
  const wsum=new Float32Array(sk.bones.length),A0=base.geometry.attributes;for(let i=0;i<A0.position.count;i++)for(let k=0;k<4;k++)wsum[A0.skinIndex.getComponent(i,k)]+=A0.skinWeight.getComponent(i,k);const bi=wsum.indexOf(Math.max(...wsum));
  const B0=new T.Matrix4().multiplyMatrices(sk.bones[bi].matrixWorld,sk.boneInverses[bi]),G2W=new T.Matrix4().multiplyMatrices(base.matrixWorld,base.bindMatrixInverse).multiply(B0).multiply(base.bindMatrix);TXW={box:bx,wf:f,G2W,W2G:G2W.clone().invert()}}
 const X=(base.userData&&base.userData.eye?base.userData:base.parent&&base.parent.userData)||{};
 let nv=0,ni=0;sks.forEach(m=>{nv+=m.geometry.attributes.position.count;ni+=m.geometry.index.count});
 let P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),C=new Float32Array(nv*3),SI=new Uint16Array(nv*4),SW=new Float32Array(nv*4),RG=new Float32Array(nv*3),FM=new Float32Array(nv),I=new Uint32Array(ni),UV=TX?new Float32Array(nv*2):null;let vo=0,io=0;
 // régions (patte, queue, tête) d'après les os, pour le pelage
 const bt=sk.bones.map(b=>TX?(/tail/i.test(b.name)?1:/head|ear|jaw|nose|eye/i.test(b.name)?2:/leg|shoulder|foot|toe|hoof|paw|claw|arm|hand|finger|thigh|calf|knee|ankle|femur|shin|clavicle|scapula|tibia/i.test(b.name)?0:-1):/^Tail/.test(b.name)?1:/^(Head|Ear)/.test(b.name)?2:/Leg|Shoulder|^FF|^IK/.test(b.name)?0:-1);
 for(const m of sks){const g2=m.geometry,A=g2.attributes,cnt=A.position.count,col=TX?new T.Color(1,1,1):new T.Color().copy(m.material.color);if(!TX&&G.col&&G.col[m.material.name]!=null)col.set(G.col[m.material.name]);
  FM.fill(!TX&&/^Eye|Eyes|Nose|Hoof|Hooves|Horn|Pupil/i.test(m.material.name)?0:1,vo,vo+cnt);if(TX&&A._fur)for(let i=0;i<cnt;i++)FM[vo+i]=A._fur.getX(i);
  P.set(A.position.array,vo*3);if(A.normal)Nn.set(A.normal.array,vo*3);if(UV&&A.uv)for(let i=0;i<cnt;i++){UV[(vo+i)*2]=A.uv.getX(i);UV[(vo+i)*2+1]=A.uv.getY(i)}
  for(let i=0;i<cnt;i++){const j=vo+i;for(let k=0;k<4;k++){const b=A.skinIndex.getComponent(i,k),w=A.skinWeight.getComponent(i,k);SI[j*4+k]=b;SW[j*4+k]=w;if(w>0&&bt[b]>=0)RG[j*3+bt[b]]+=w}C[j*3]=col.r;C[j*3+1]=col.g;C[j*3+2]=col.b}
  const ia=g2.index.array;for(let j=0;j<ia.length;j++)I[io+j]=ia[j]+vo;io+=ia.length;vo+=cnt}
 // normales lissées d'une couleur à l'autre (pas de couture)
 {const mp=new Map(),q=v=>Math.round(v*2e4);for(let i=0;i<nv;i++){const k=q(P[i*3])+","+q(P[i*3+1])+","+q(P[i*3+2]);let a=mp.get(k);if(!a){a=[0,0,0];mp.set(k,a)}a[0]+=Nn[i*3];a[1]+=Nn[i*3+1];a[2]+=Nn[i*3+2]}
  for(let i=0;i<nv;i++){const a=mp.get(q(P[i*3])+","+q(P[i*3+1])+","+q(P[i*3+2])),l=Math.hypot(a[0],a[1],a[2])||1;Nn[i*3]=a[0]/l;Nn[i*3+1]=a[1]/l;Nn[i*3+2]=a[2]/l}}
 // corps arrondis (fini les facettes) : une subdivision courbe
 const DBG=(location.search.match(/anidbg=([\w,]+)/)||[])[1]||"";
 if(!/nodiff/.test(DBG)&&!TX){const q=v=>Math.round(v*2e4),gm=new Map(),gid=new Int32Array(nv);let ng=0;for(let i=0;i<nv;i++){const k=q(P[i*3])+","+q(P[i*3+1])+","+q(P[i*3+2]);let g=gm.get(k);if(g===undefined){g=ng++;gm.set(k,g)}gid[i]=g}
  const gc=new Float32Array(ng*3),gn=new Float32Array(ng);for(let i=0;i<nv;i++){if(!FM[i])continue;const g=gid[i];gc[g*3]+=C[i*3];gc[g*3+1]+=C[i*3+1];gc[g*3+2]+=C[i*3+2];gn[g]++}
  for(let g=0;g<ng;g++)if(gn[g]){gc[g*3]/=gn[g];gc[g*3+1]/=gn[g];gc[g*3+2]/=gn[g]}
  const nb=Array.from({length:ng},()=>new Set());for(let t=0;t<I.length;t+=3){const a=gid[I[t]],b=gid[I[t+1]],c=gid[I[t+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  for(let it=0;it<2;it++){const nc=gc.slice();for(let g=0;g<ng;g++){if(!gn[g])continue;let r=0,gg=0,b=0,n=0;for(const h of nb[g]){if(!gn[h])continue;r+=gc[h*3];gg+=gc[h*3+1];b+=gc[h*3+2];n++}
   if(n){nc[g*3]=gc[g*3]*.5+r/n*.5;nc[g*3+1]=gc[g*3+1]*.5+gg/n*.5;nc[g*3+2]=gc[g*3+2]*.5+b/n*.5}}gc.set(nc)}
  for(let i=0;i<nv;i++)if(FM[i]){const g=gid[i];C[i*3]=gc[g*3];C[i*3+1]=gc[g*3+1];C[i*3+2]=gc[g*3+2]}}
 if(!/nosub/.test(DBG)&&(!TX||I.length<12000)){const R=pnSub({P,N:Nn,C,SI,SW,RG,F:FM,I,UV});P=R.P;Nn=R.N;C=R.C;SI=R.SI;SW=R.SW;RG=R.RG;FM=R.F;I=R.I;UV=R.UV;nv=P.length/3}
 // repères pour le pelage (haut du dos, ventre) si le modèle n'en donne pas
 let zt=-1e9,zb=1e9;for(let i=0;i<nv;i++)if(RG[i*3]+RG[i*3+1]+RG[i*3+2]<.2){zt=Math.max(zt,P[i*3+2]);zb=Math.min(zb,P[i*3+2])}
 const X2={u:.01,top:zt,belly:zb,...X};
 const gb=new T.Box3().setFromArray(P),gc=gb.getCenter(new T.Vector3()),gs=gb.getSize(new T.Vector3()),hb=TX?sk.bones.findIndex(b=>/head/i.test(b.name)&&!/nub|end|top|bottom/i.test(b.name)):sk.bones.findIndex(b=>b.name==="Head"),tmp=new T.Matrix4();
 const hpos=hb>=0?new T.Vector3().setFromMatrixPosition(tmp.copy(sk.boneInverses[hb]).invert()):gc.clone();
 // modèles texturés : la pose de liaison peut porter une échelle/rotation ; on passe par les os pour aller du maillage au monde
 const mw=TX?TXW.G2W:base.matrixWorld,axes=[[1,0,0],[0,1,0],[0,0,1]].map(a=>new T.Vector3(...a)),wy=axes.map(a=>a.clone().transformDirection(mw).y),ui=wy.map(Math.abs).indexOf(Math.max(...wy.map(Math.abs))),upAx=axes[ui].clone().multiplyScalar(Math.sign(wy[ui]));
 const fwd=TX?TXW.wf.clone().transformDirection(TXW.W2G):hpos.clone().sub(gc);fwd.addScaledVector(upAx,-fwd.dot(upAx)).normalize();
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(P,3));geo.setAttribute("normal",new T.BufferAttribute(Nn,3));geo.setAttribute("color",new T.BufferAttribute(C,3));geo.setAttribute("aReg",new T.BufferAttribute(RG,3));
 geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(SI,4));geo.setAttribute("skinWeight",new T.Float32BufferAttribute(SW,4));geo.setAttribute("aFur",new T.BufferAttribute(FM,1));geo.setIndex(new T.BufferAttribute(I,1));if(UV)geo.setAttribute("uv",new T.BufferAttribute(UV,2));
 if(TX){let lo=1e9,hi=-1e9,t2=-1e9,b2=1e9;for(let i=0;i<nv;i++){const d=P[i*3]*fwd.x+P[i*3+1]*fwd.y+P[i*3+2]*fwd.z;lo=Math.min(lo,d);hi=Math.max(hi,d);if(RG[i*3]+RG[i*3+1]+RG[i*3+2]<.2){const h=P[i*3]*upAx.x+P[i*3+1]*upAx.y+P[i*3+2]*upAx.z;t2=Math.max(t2,h);b2=Math.min(b2,h)}}
  Object.assign(X2,{tex:1,u:(hi-lo)/G.len,upv:upAx.clone(),bk:fwd.clone().negate(),top:t2,belly:b2})}
 const kind=TX?(G.coat==="sika"?"sika":"fur"):G.coat&&(X.eye||G.coat==="sika")?G.coat:"fur",mopt=()=>TX?{map:base.material.map,roughness:G.rough||.9,alphaTest:base.material.alphaTest||0}:{vertexColors:true,roughness:G.rough||.86};let mtl=noAO(M(G.tint?new T.Color(...G.tint):0xffffff,mopt()));coatPatch(mtl,kind,X2,null);
 const sm=new T.SkinnedMesh(geo,mtl);sm.name="ani";sm.userData.main=1;all.filter(m=>!sks.includes(m)).forEach(m=>{m.material=noAO(m.material);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true});sm.position.copy(base.position);sm.quaternion.copy(base.quaternion);sm.scale.copy(base.scale);base.parent.add(sm);sm.bind(sk,base.bindMatrix);sks.forEach(m=>m.parent.remove(m));
 sm.frustumCulled=false;sm.castShadow=false;sm.receiveShadow=true;
 // taille réelle, orientation (tête vers +X), pieds au sol
 root.updateMatrixWorld(true);const wf=TX?TXW.wf.clone():fwd.clone().transformDirection(sm.matrixWorld),box=TX?TXW.box.clone():new T.Box3().setFromObject(sm),bs=box.getSize(new T.Vector3()),wl=Math.abs(wf.x)>Math.abs(wf.z)?bs.x:bs.z;
 const scale=G.len/(TX&&meta.lenWalk?meta.lenWalk:wl),yaw=Math.atan2(wf.z,wf.x),wk=g.animations.find(c=>c.name==="Walk"),dur=wk?wk.duration:1;
 // pas : amplitude avant/arrière d'une cible de patte avant pendant la marche (animation sur place) → vitesse qui ne fait pas glisser les pieds
 let vnat=0;if(TX&&wk){const gs=meta.walkSpeed>0?meta.walkSpeed:gaitSpeed(root,wk,TXW.wf,TXW.box,base);vnat=gs*scale}else if(wk){const tr=wk.tracks.find(t=>/^IKFrontLeg/.test(t.name)&&/position$/.test(t.name));if(tr){let lo=1e9,hi=-1e9;for(let i=0;i<tr.values.length;i+=3){const d=tr.values[i]*fwd.x+tr.values[i+1]*fwd.y+tr.values[i+2]*fwd.z;lo=Math.min(lo,d);hi=Math.max(hi,d)}
  vnat=(hi-lo)*new T.Vector3().setFromMatrixScale(sm.matrixWorld).x*scale/(.6*dur)}}
 // fourrure : couches de poils (vues de près seulement), longueur réelle en mètres convertie dans l'espace du modèle
 if(G.fur&&!/noshell/.test(DBG)){const ws=new T.Vector3().setFromMatrixScale(TX?TXW.G2W:sm.matrixWorld).x*scale,K=Math.min(V3.hd?8:5,Math.floor(60000/(I.length/3)));for(let i=1;i<=K;i++){
  const shm=new T.SkinnedMesh(geo,coatPatch(noAO(M(G.tint?new T.Color(...G.tint):0xffffff,Object.assign(mopt(),{roughness:.95}))),kind,X2,{H:G.fur/ws,t:i/K,den:ws/.0075}));shm.userData.shell=i;
  shm.position.copy(sm.position);shm.quaternion.copy(sm.quaternion);shm.scale.copy(sm.scale);sm.parent.add(shm);shm.bind(sk,base.bindMatrix);shm.frustumCulled=false;shm.castShadow=false;shm.receiveShadow=false}}
 return {root,clips:g.animations,scale,yaw,y0:-(TX&&meta.minY!=null?meta.minY:box.min.y)*scale,dur,len:G.len,vnat,vwalk:vnat>0?vnat*(G.ts||1):G.sp}})}
// pendant l'appui, un pied posé recule (dans le repère de l'animal) exactement à la vitesse où le corps doit avancer pour qu'il ne glisse pas
function gaitSpeed(root,clip,wf,box,sm){const v=new T.Vector3(),bones=[];root.traverse(o=>{if(o.isBone)bones.push(o)});if(!bones.length)return 0;
 const wb=new Set();if(sm){const A=sm.geometry.attributes,sk=sm.skeleton.bones,w=new Float32Array(sk.length);for(let i=0;i<A.position.count;i++)for(let k=0;k<4;k++)w[A.skinIndex.getComponent(i,k)]+=A.skinWeight.getComponent(i,k);sk.forEach((b,i)=>{if(w[i]>.5)wb.add(b.name)})}
 const save=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);root.updateMatrixWorld(true);const c=box.getCenter(new T.Vector3()),sd=new T.Vector3(-wf.z,0,wf.x),q={};
 const ok=b=>/toe|foot|hoof|claw|paw|digit|finger|hand/i.test(b.name)&&!/nub|end|ik|target|pole|prop/i.test(b.name)&&(!wb.size||wb.has(b.name));let cand=bones.filter(ok);if(cand.length<4)cand=bones.filter(b=>!/nub|end|ik|target|pole|prop|root/i.test(b.name));
 for(const b of cand){b.getWorldPosition(v);const f=v.clone().sub(c),k=(f.dot(wf)>0?"F":"B")+(f.dot(sd)>0?"L":"R");if(Math.abs(f.dot(sd))<.02*(box.max.x-box.min.x+box.max.z-box.min.z))continue;if(!q[k]||v.y<q[k].y)q[k]={b,y:v.y}}
 const feet=Object.values(q).map(o=>o.b),mx=new T.AnimationMixer(root),ac=mx.clipAction(clip);ac.play();const n=Math.max(60,Math.round(clip.duration*60)),dt=clip.duration/n,rec=feet.map(()=>[]);
 for(let i=0;i<=n;i++){mx.setTime(i*dt);root.updateMatrixWorld(true);feet.forEach((b,k)=>{b.getWorldPosition(v);rec[k].push([v.dot(wf),v.y])})}
 ac.stop();mx.uncacheRoot(root);bones.forEach((b,i)=>{b.position.copy(save[i][0]);b.quaternion.copy(save[i][1]);b.scale.copy(save[i][2])});root.updateMatrixWorld(true);
 const vs=[];for(const r of rec){const lo=Math.min(...r.map(x=>x[1])),hi=Math.max(...r.map(x=>x[1])),th=lo+Math.max(.06*(hi-lo),1e-4);for(let i=1;i<r.length;i++)if(r[i][1]<th&&r[i-1][1]<th)vs.push(-(r[i][0]-r[i-1][0])/dt)}
 if(vs.length<4)return 0;vs.sort((x,y)=>x-y);const a=Math.floor(vs.length*.2),b2=Math.ceil(vs.length*.8),m=vs.slice(a,b2);return m.reduce((s2,x)=>s2+x,0)/m.length}
function glbSpawn(N){const want={};N.A.forEach(a=>{if(GSP[a.sp])(want[a.sp]=want[a.sp]||[]).push(a)});
 for(const k in want)glbTpl(k).then(tp=>{if(!V3||V3.ani!==N)return;for(const a of want[k]){const inner=GSU.clone(tp.root),hold=new T.Group();inner.rotation.y=tp.yaw;inner.scale.setScalar(tp.scale*(a.sc||1));inner.position.y=tp.y0*(a.sc||1);hold.add(inner);
   a.shells=[];hold.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;if(o.userData.shell)a.shells.push(o);if(a.tint){const om=o.material;o.material=om.clone();o.material.onBeforeCompile=om.onBeforeCompile;o.material.customProgramCacheKey=om.customProgramCacheKey;o.material.color.setRGB(...a.tint)}}});
   const mx=new T.AnimationMixer(inner),cl=n=>tp.clips.find(c=>c.name===n),acts={};for(const [k2,n] of [["walk","Walk"],["idle","Idle"],["idle2","Idle2"],["idle3","Idle3"],["eat","Eating"]]){const c=cl(n);if(c)acts[k2]=mx.clipAction(c)}
   for(const k2 in acts){acts[k2].play();acts[k2].setEffectiveWeight(k2==="idle"?1:0)}a.mx=mx;a.acts=acts;a.cur="idle";a.tp=tp;mx.update(Math.random()*2);a.hold=hold}
  // shaders compilés avant l'apparition (pas d'à-coup), puis on les montre
  const grp=new T.Group();want[k].forEach(a=>{a.hold.position.set(a.x,a.y||0,a.z);grp.add(a.hold)});
  const show=()=>{if(!V3||V3.ani!==N)return;want[k].forEach(a=>{a.obj=a.hold;N.G.add(a.hold);pshAdd(a,N)});refreshNoAO()};
  try{V3.sc.add(grp);grp.visible=true;const pr=V3.r.compileAsync(grp,V3.cam,V3.sc);V3.sc.remove(grp);(pr&&pr.then?pr:Promise.resolve()).then(show,show)}catch(e){V3.sc.remove(grp);show()}}).catch(e=>console.warn("animal",k,e))}
const PSH={m:null,S:null,L:null,pl:null};
function pshMat(){if(PSH.m)return PSH.m;const m=noAO(new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.32,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));
 const G=terGrid();PSH.hg={value:new T.Vector4(650,G?G.cs:6.19,G?G.seg:210,.035)};PSH.ht={value:G?G.tex:null};
 m.onBeforeCompile=sh=>{sh.uniforms.uHT=PSH.ht;sh.uniforms.uHG=PSH.hg;
  sh.vertexShader="uniform sampler2D uHT;uniform vec4 uHG;\nfloat terH(vec2 p){float fx=clamp((p.x+uHG.x)/uHG.y,0.,uHG.z-.001),fy=clamp((p.y+uHG.x)/uHG.y,0.,uHG.z-.001),ix=floor(fx),iy=floor(fy),u=fx-ix,v=fy-iy;ivec2 a=ivec2(ix,iy);\n float ha=texelFetch(uHT,a,0).r,hb=texelFetch(uHT,a+ivec2(0,1),0).r,hc=texelFetch(uHT,a+ivec2(1,1),0).r,hd=texelFetch(uHT,a+ivec2(1,0),0).r;\n return u+v<=1.?ha+(hd-ha)*u+(hb-ha)*v:hc+(hb-hc)*(1.-u)+(hd-hc)*(1.-v);}\n"+
   sh.vertexShader.replace("#include <project_vertex>","vec4 wpS=modelMatrix*vec4(transformed,1.);wpS.xyz/=wpS.w;wpS.w=1.;float rr=length(wpS.xz);wpS.y=(rr<60.?wpS.y:terH(wpS.xz))+uHG.w;vec4 mvPosition=viewMatrix*wpS;gl_Position=projectionMatrix*mvPosition;")};
 m.customProgramCacheKey=()=>"psh2";return PSH.m=m}
function pshAdd(a,N){let base=null;a.hold.traverse(o=>{if(o.isSkinnedMesh&&o.userData.main&&!base)base=o});if(!base)a.hold.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.shell&&!base)base=o});if(!base)return;
 const m=new T.SkinnedMesh(base.geometry,pshMat());m.bind(base.skeleton,base.bindMatrix);m.bindMode="detached";m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.frustumCulled=false;m.renderOrder=1;m.userData.dyn=1;
 m.userData.noAO=1;m.onBeforeRender=()=>{const L=PSH.L||(PSH.L=new T.Vector3()),S=PSH.S||(PSH.S=new T.Matrix4()),n=PSH.up||(PSH.up=new T.Vector3(0,1,0));L.copy(V3.sun.position).sub(V3.sun.target.position).normalize();
  // soleil d'hiver très bas : l'ombre s'allongerait à l'infini sur les pentes ; on la limite (au plus ~2 fois la hauteur de l'animal)
  if(L.y<.45){const hz=Math.hypot(L.x,L.z)||1,k=Math.sqrt(1-.45*.45)/hz;L.x*=k;L.z*=k;L.y=.45}
  const TG=terGrid();if(TG&&PSH.ht&&PSH.ht.value!==TG.tex){PSH.ht.value=TG.tex;PSH.hg.value.set(650,TG.cs,TG.seg,.035)}
  const d=-(n.x*a.x+n.y*(a.y+.03)+n.z*a.z),dot=n.x*L.x+n.y*L.y+n.z*L.z;
  S.set(dot-L.x*n.x,-L.x*n.y,-L.x*n.z,-L.x*d, -L.y*n.x,dot-L.y*n.y,-L.y*n.z,-L.y*d, -L.z*n.x,-L.z*n.y,dot-L.z*n.z,-L.z*d, 0,0,0,dot);
  m.matrixWorld.multiplyMatrices(S,base.matrixWorld);m.bindMatrixInverse.copy(base.bindMatrixInverse)};
 a.psh=m;N.G.add(m)}
function aniObs(){if(V3.aobs)return V3.aobs;const O=camObs(),G=new Map(),cs=6,put=(x,z,r)=>{const k=Math.floor(x/cs)+","+Math.floor(z/cs);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(x,z,r)};
 const S=O.S;for(let i=0;i<S.length;i+=4){const x=S[i],y=S[i+1],z=S[i+2],r=S[i+3],h=hgtR(x,z);if(y-h>r*.6)put(x,z,.5);else if(r<4)put(x,z,r*.75)}
 const C=O.C;for(let i=0;i<C.length;i+=4)put(C[i],C[i+1],C[i+2]);return V3.aobs={G,cs}}
function obsNear(x,z,R,cb){const A=aniObs(),cs=A.cs,i0=Math.floor((x-R)/cs),i1=Math.floor((x+R)/cs),j0=Math.floor((z-R)/cs),j1=Math.floor((z+R)/cs);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=A.G.get(i+","+j);if(L)for(let k=0;k<L.length;k+=3)cb(L[k],L[k+1],L[k+2])}}
function freeSpot(x,z,m){let ok=true;obsNear(x,z,m+5,(ox,oz,r)=>{if(Math.hypot(ox-x,oz-z)<r+m)ok=false});return ok}
// la tête part dans le virage avant le corps (anticipation), en douceur ; ajouté par-dessus l'animation
let HLQ=null;
function headLook(a,dt){if(!HLQ)HLQ={u:new T.Vector3(0,1,0),d:new T.Quaternion(),p:new T.Quaternion()};if(!a.hb){const L=[];a.hold.traverse(o=>{if(o.isBone&&/neck|head/i.test(o.name)&&!/nub|end|jaw|ear|eye|top|bottom|fix|inf|ik/i.test(o.name))L.push(o)});a.hb=L.slice(-4);a.hbq=a.hb.map(()=>new T.Quaternion());a.hbs=a.hb.map(()=>null)}
 const n=a.hb.length;if(!n)return;const tgt=Math.max(-.5,Math.min(.5,(a.yr||0)*.6));a.la=(a.la||0)+(tgt-(a.la||0))*Math.min(1,dt*3);
 for(let i=0;i<n;i++){const b=a.hb[i];if(a.hbs[i]&&b.quaternion.equals(a.hbs[i]))b.quaternion.copy(a.hbq[i]);a.hbq[i].copy(b.quaternion)}
 if(Math.abs(a.la)<.004){a.hbs.fill(null);return}
 for(let i=0;i<n;i++){const b=a.hb[i];b.parent.getWorldQuaternion(HLQ.p);HLQ.d.setFromAxisAngle(HLQ.u,-a.la/n);b.quaternion.premultiply(HLQ.p.clone().invert().multiply(HLQ.d).multiply(HLQ.p));b.updateMatrixWorld();a.hbs[i]=(a.hbs[i]||new T.Quaternion()).copy(b.quaternion)}}
function pickIdle(a,R){const ks=["idle","idle2","idle3"].filter(k=>a.acts&&a.acts[k]);if(!ks.length)return "idle";const r=R(),i=r<.5?0:r<.8?1:2;return ks[Math.min(i,ks.length-1)]}
function glbMove(a,S,dt,t,N){const vw=(a.tp?a.tp.vwalk:GSP[a.sp].sp)*(a.sc||1);
 if(a.sleep||!a.obj){a.v=0;a.headT=0;return}
 if(a.state===1){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz),h=Math.atan2(dz,dx),dy=Math.atan2(Math.sin(h-a.hd),Math.cos(h-a.hd)),v0=a.v||0;
  // on tourne d'autant plus vite qu'on avance (pas de pivot sur place), en douceur
  // on contourne ce qui est devant (troncs, rochers, maisons) au lieu de passer au travers
  const bw=a.tp.len*(a.sc||1)*.28,look=Math.max(1.6,v0*2.4+bw*2.5),ch=Math.cos(a.hd),shd=Math.sin(a.hd);let av=0;
  obsNear(a.x,a.z,look+4,(ox,oz,r)=>{const ex=ox-a.x,ez=oz-a.z,fa=ex*ch+ez*shd,la=-ex*shd+ez*ch,R=r+bw,dd=Math.hypot(ex,ez);
   if(dd<R){const k=(R-dd)/(dd||1);a.x-=ex*k;a.z-=ez*k}
   if(fa<-R*.5||fa>look+R||Math.abs(la)>R+.5)return;av+=(la>=0?-1:1)*(1-Math.max(0,fa)/(look+R))*Math.min(1,(R+.5-Math.abs(la))/(R+.5))*1.5});
  const dyA=Math.max(-2.5,Math.min(2.5,dy+av));a.wt=(a.wt||0)+dt;
  const wmax=S.turn*(.35+.65*Math.min(1,v0/vw)),yr=Math.max(-wmax,Math.min(wmax,dyA*1.6));a.yr=(a.yr||0)+(yr-(a.yr||0))*Math.min(1,dt*3);a.hd+=a.yr*dt;
  // vitesse visée : moins vite dans un virage serré et en arrivant ; accélération ~1,2 s, freinage ~0,8 s
  const vt=vw*Math.max(.2,1-Math.abs(dy)/2)*Math.min(1,.15+d/(vw*1.8));a.v=v0+Math.max(-dt*vw*1.3,Math.min(dt*vw*.8,vt-v0));
  a.x+=Math.cos(a.hd)*a.v*dt;a.z+=Math.sin(a.hd)*a.v*dt;a.headT=0;
  if(d<.4||(d<1.2&&Math.abs(dy)>2.2)||a.wt>30){a.state=0;a.wt=0;a.timer=S.pause[0]+N.R()*S.pause[1];a.idleK=pickIdle(a,N.R)}}
 else{const v0=a.v||0;a.v=Math.max(0,v0-dt*vw*1.3);if(a.v>0){a.x+=Math.cos(a.hd)*a.v*dt;a.z+=Math.sin(a.hd)*a.v*dt}a.yr=(a.yr||0)*(1-Math.min(1,dt*3));a.hd+=a.yr*dt;
  a.timer-=dt;a.headT=S.graze?(Math.sin(t*.35+a.seed)>.6?0:S.graze):0;if(a.timer<=0&&a.v<.05){let p=null;for(let i=0;i<6&&!p;i++){const q=a.pick();if(q&&freeSpot(q[0],q[1],a.tp.len*(a.sc||1)*.5))p=q}if(p){a.tx=p[0];a.tz=p[1];a.state=1;a.wt=0}else a.timer=2}}
 a.spd=a.v}
// mélange des animations : le poids de la marche suit la vitesse (les pattes ne tournent jamais à vide), les pas sont calés sur la vitesse réelle
function glbBlend(a,S,dt){const vw=a.tp.vwalk*(a.sc||1),v=a.v||0,x=Math.min(1,Math.max(0,(v-.03*vw)/(.42*vw))),wW=a.sleep?0:x*x*(3-2*x);
 const rest=(S.graze&&a.headT>.3&&a.acts.eat)?"eat":(a.acts[a.idleK]?a.idleK:"idle"),k=Math.min(1,dt*2.2),rw=a.rw||(a.rw={});
 let sum=0;for(const n in a.acts){if(n==="walk")continue;const w=rw[n]||0,tw=n===rest?1:0;if(w<.01&&tw===1)a.acts[n].time=0;rw[n]=w+(tw-w)*k;sum+=rw[n]}
 for(const n in a.acts){if(n==="walk")a.acts[n].setEffectiveWeight(wW);else a.acts[n].setEffectiveWeight((1-wW)*(rw[n]||0)/(sum||1))}
 if(a.acts.walk)a.acts.walk.timeScale=a.tp.vnat>0?v/(a.tp.vnat*(a.sc||1)):1}
function glbAct(a,name,dt){if(!a.acts[name])name="idle";const k=Math.min(1,dt*3);for(const n in a.acts){const ac=a.acts[n],w=ac.getEffectiveWeight(),tw=n===name?1:0;ac.setEffectiveWeight(w+(tw-w)*k)}a.cur=name}

function aniMat(map){const m=M(0xffffff,{vertexColors:true,map:map||null,roughness:.82});
 m.onBeforeCompile=sh=>{cloudPatch(sh);sh.uniforms.uTime=V3.wind;
  sh.vertexShader="attribute float aPart;attribute vec3 aPivot;attribute vec4 aAnim;uniform float uTime;\nvec3 rZ(vec3 p,vec3 c,float a){p-=c;float s=sin(a),k=cos(a);return vec3(p.x*k-p.y*s,p.x*s+p.y*k,p.z)+c;}\nvec3 rX(vec3 p,vec3 c,float a){p-=c;float s=sin(a),k=cos(a);return vec3(p.x,p.y*k-p.z*s,p.y*s+p.z*k)+c;}\nvec3 rY(vec3 p,vec3 c,float a){p-=c;float s=sin(a),k=cos(a);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k)+c;}\n"+
   sh.vertexShader.replace("#include <beginnormal_vertex>",`float aA=0.;int aX=0;float pd=aPart,ph=aAnim.x,gt=aAnim.y;
 if(pd>.5&&pd<4.5){aA=gt*.55*sin(ph+((pd<1.5||pd>3.5)?0.:3.14159));aX=1;}
 else if(pd>4.5&&pd<5.5){aA=.22*sin(uTime*1.6+ph*.37)+gt*.12*sin(ph);aX=3;}
 else if(pd>5.5&&pd<6.5){aA=-aAnim.z+gt*.05*sin(2.*ph);aX=1;}
 else if(pd>6.5){aA=(pd<7.5?1.:-1.)*aAnim.w*sin(ph);aX=2;}
 #include <beginnormal_vertex>
 if(aX==1)objectNormal=rZ(objectNormal,vec3(0.),aA);else if(aX==2)objectNormal=rX(objectNormal,vec3(0.),aA);else if(aX==3)objectNormal=rY(objectNormal,vec3(0.),aA);`).replace("#include <begin_vertex>",`#include <begin_vertex>
 if(aX==1)transformed=rZ(transformed,aPivot,aA);else if(aX==2)transformed=rX(transformed,aPivot,aA);else if(aX==3)transformed=rY(transformed,aPivot,aA);`)};
 m.customProgramCacheKey=()=>"animal"+(map?"m":"");return noAO(m)}
function animals(){const s=sea(),pl=plan(),cells=padCells(pl),night=!!s.night,snow=!!s.snow,sn=scn(),A=[],R=rng(31);
 const wild=(x,z)=>Math.abs(z-riverZ(x))>7.5&&Object.keys(ERA3).every(k=>Math.hypot(x-ERA3[k][0],z-ERA3[k][1])>13)&&pl.houses.every(h=>Math.hypot(h.x-x,h.z-z)>9)&&Math.abs(Math.hypot(x,z)-30.5)>3&&hgt(x,z)<30;
 const ring=(r0,r1,a0,a1)=>()=>{for(let i=0;i<40;i++){const a=a0+R()*(a1-a0),r=r0+R()*(r1-r0),x=Math.cos(a)*r,z=Math.sin(a)*r;if(wild(x,z))return [x,z]}return null};
 const free=(x,z)=>pl.houses.every(h=>Math.hypot(h.x-x,h.z-z)>6.5)&&Object.keys(V3POS).every(k=>Math.hypot(x-V3POS[k][0],z-V3POS[k][1])>BRAD[k]+.5)&&Object.keys(ERA3).every(k=>Math.hypot(x-ERA3[k][0],z-ERA3[k][1])>11);
 const circ=(cx,cz,rr,okf)=>()=>{for(let i=0;i<30;i++){const a=R()*6.283,r=Math.sqrt(R())*rr,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(!okf||okf(x,z))return [x,z]}return null};
 const add=(sp,pick,o)=>{const p=pick();if(!p)return;const a=Object.assign({sp,pick,x:p[0],z:p[1],y:0,tx:p[0],tz:p[1],hd:R()*6.283,ph:R()*6,gait:0,head:0,headT:0,flap:0,state:0,timer:R()*3,seed:R()*100,sc:(ASP[sp].scale||1)*(.92+R()*.16)},o||{});A.push(a);return a};
 add("tiger",ring(68,86,-2.7,-1.7));add("tiger",ring(70,88,.25,1.0));
 if(!snow)add("bear",ring(84,98,2.05,2.8));add("boar",ring(66,84,-1.05,-.25));add("boar",ring(66,84,1.55,2.25));
 for(let i=0;i<3;i++)add("deer",ring(57,70,-.7+i*1.4,.1+i*1.4));
 add("fox",ring(60,76,-.3,.5));add("fox",ring(60,76,2.5,3.1));add("stag",ring(64,82,-1.5,-.7));add("stag",ring(64,82,-1.45,-.75));add("wolf",ring(76,92,1.15,1.85));add("wolf",ring(76,92,1.2,1.9));
 const onPath=pi=>()=>{const pts=PATHS[pi][0];for(let i=0;i<12;i++){const k=Math.floor(R()*(pts.length-1)),t=R(),x=pts[k][0]+(pts[k+1][0]-pts[k][0])*t,z=pts[k][1]+(pts[k+1][1]-pts[k][1])*t;if(Math.hypot(x,z)<58&&Math.abs(z-riverZ(x))>6)return [x,z]}return [pts[0][0],pts[0][1]]};
 [0,4,7].slice(0,night?1:3).forEach((pi,i)=>add("dog",onPath(pi),{tint:i===1?[1,.76,.5]:null,sleep:night}));
 {const [fx,fz]=V3POS.farm,cx=fx-9.5,cz=fz+5;for(let i=0;i<3;i++)add("cow",circ(cx,cz,4.5,(x,z)=>free(x,z)&&Math.abs(z-riverZ(x))>7),{sleep:night})} // pré à l'ouest de la ferme
 for(let i=0;i<3;i++)add("horse",circ(-41,21,9,(x,z)=>free(x,z)&&Math.abs(z-riverZ(x))>8),{sleep:night});
 if(!night){["cottage","farm","inn","mill"].forEach(k=>{const [hx,hz,hr]=V3POS[k],r=BRAD[k]+2.5,cx=hx+r*Math.sin(hr),cz=hz+r*Math.cos(hr);for(let i=0;i<3;i++)add("hen",circ(cx,cz,1.8,(x,z)=>free(x,z)&&Math.abs(z-riverZ(x))>6.5))});
  const bird=(sp,n)=>{for(let g=0;g<n;g+=2){const c=cells[Math.floor(R()*cells.length)];if(!c)continue;for(let k=0;k<2;k++)add(sp,circ(c[0],c[1],2.4,free),{wade:1})}};
  if(sn==="autumn"||snow)bird("crane",6);if(!snow)bird("egret",6);
  const pondL=bLv("pond");if(!snow&&pondL>0){const rr=(4.4+pondL*.8)*.55;["duckM","duckF","duckM","duckF"].forEach(sp=>add(sp,circ(-7,13,rr),{swimY:.05}))}
  else ["duckM","duckF","duckM","duckF"].forEach((sp,i)=>add(sp,()=>{const x=(i<2?-1:1)*(8+R()*16);return [x,riverZ(x)+(R()-.5)*3]},{swimY:-.68,riv:1}));
  if(sn==="autumn"||snow)for(let i=0;i<5;i++)A.push({sp:"craneF",fly:1,k:i,x:0,y:40,z:0,hd:0,ph:i*.7,gait:0,head:0,flap:.85,sc:1})}
 return A}
function aniBuild(){const A=animals(),G=new T.Group(),by={};A.forEach(a=>(by[a.sp]=by[a.sp]||[]).push(a));const meshes=[];
 const pmat=mat("aniP",()=>aniMat(furTex()));
 for(const sp in by){if(ASP[sp].glb)continue;const L=by[sp],g=aGeo(ASP[sp].b);g.setAttribute("aAnim",new T.InstancedBufferAttribute(new Float32Array(L.length*4),4));
  const im=new T.InstancedMesh(g,pmat,L.length);im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.userData.sp=sp;im.userData.dyn=1;
  L.forEach((a,i)=>{a.im=im;a.idx=i;if(a.tint)im.setColorAt(i,new T.Color(...a.tint))});if(im.instanceColor)L.forEach((a,i)=>{if(!a.tint)im.setColorAt(i,new T.Color(1,1,1))});G.add(im);meshes.push(im)}
 const bl=new T.InstancedMesh(geo("plane1",()=>new T.PlaneGeometry(1,1)),mat("blob.5",()=>noAO(new T.MeshBasicMaterial({map:tex().blob,transparent:true,depthWrite:false,opacity:.5,color:0x000000,polygonOffset:true,polygonOffsetFactor:-2}))),A.length);
 bl.frustumCulled=false;bl.renderOrder=1;bl.userData.dyn=1;G.add(bl);
 return {A,G,meshes,blob:bl,m4:new T.Matrix4(),q:new T.Quaternion(),e:new T.Euler(),v:new T.Vector3(),s:new T.Vector3(),bq:new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),qg:new T.Quaternion(),up:new T.Vector3(0,1,0),R:rng(5)}}
function aniStep(dt,t){const N=V3.ani;if(!N)return;const {m4,q,e,v,s}=N;let bi=0;
 const lead=N.A.find(a=>a.fly);let lx=0,lz=0,lh=0;if(lead){const ang=t*.045,Rr=95;lx=Math.cos(ang)*Rr;lz=Math.sin(ang)*Rr;lh=ang+Math.PI/2}
 for(const a of N.A){const S=ASP[a.sp];
  if(a.fly){const k=a.k,side=k%2?1:-1,back=Math.ceil(k/2)*2.4,ch=Math.cos(lh),shh=Math.sin(lh);a.x=lx-ch*back-shh*side*Math.ceil(k/2)*2;a.z=lz-shh*back+ch*side*Math.ceil(k/2)*2;a.y=42+Math.sin(t*.3+k)*1.5;a.hd=lh;a.roll=.18;
   a.ph=t*2.6+k*.5;a.flap=.75+.15*Math.sin(t*.2+k)}
  else{if(S.glb)glbMove(a,S,dt,t,N);
   else if(a.sleep){a.gait=Math.max(0,a.gait-dt*4);a.headT=a.sp==="dog"?.35:0}
   else if(a.state===1){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);
    if(d<.3){a.state=0;a.timer=S.pause[0]+N.R()*S.pause[1]}
    else{const h=Math.atan2(dz,dx);let dy=h-a.hd;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.hd+=Math.max(-dt*S.turn*1.6,Math.min(dt*S.turn*1.6,dy));const sp=(S.glb?GSP[a.sp].sp:S.sp)*(Math.abs(dy)>1.1?.3:1)*(a.sc||1)*(a.obj||!S.glb?1:0);a.spd=sp;a.x+=Math.cos(a.hd)*sp*dt;a.z+=Math.sin(a.hd)*sp*dt;a.ph+=dt*sp/(S.st||1)*6.283}
    a.gait+=(1-a.gait)*Math.min(1,dt*5);a.headT=0}
   else{a.timer-=dt;a.gait+=(0-a.gait)*Math.min(1,dt*5);
    a.headT=S.peck?(Math.sin(t*7+a.seed)>.25?1.15:.15):S.graze?(Math.sin(t*.35+a.seed)>.6?0:S.graze):0;
    if(a.timer<=0){const p=a.pick();if(p){a.tx=p[0];a.tz=p[1];a.state=1}else a.timer=2}}
   a.head+=(a.headT-a.head)*Math.min(1,dt*(S.peck?14:2.5));
   a.y=a.swimY!=null?a.swimY+Math.sin(t*2+a.seed)*.008:a.wade?.06:hgtR(a.x,a.z);if(a.y<-.4&&a.swimY==null)a.y=Math.max(a.y,-.5)}
  if(a.im){e.set(a.roll||0,-a.hd,0,"YXZ");q.setFromEuler(e);v.set(a.x,a.y,a.z);s.setScalar(a.sc||1);m4.compose(v,q,s);a.im.setMatrixAt(a.idx,m4);a.im.geometry.attributes.aAnim.setXYZW(a.idx,a.ph,a.gait,a.head,a.flap||0)}
  else if(a.obj){const L=a.tp.len*(a.sc||1),c=Math.cos(a.hd),sn=Math.sin(a.hd),hx=L*.32,wz=L*.12,hf=hgtR(a.x+c*hx,a.z+sn*hx),hb=hgtR(a.x-c*hx,a.z-sn*hx),hl=hgtR(a.x-sn*wz,a.z+c*wz),hr=hgtR(a.x+sn*wz,a.z-c*wz);
   const gy=Math.max(-.5,Math.min(hf,hb,hl,hr)*.35+(hf+hb+hl+hr)*.1625);a.y=gy;(a.gn||(a.gn=new T.Vector3())).set(-(hf-hb)/(2*hx)*c+(hl-hr)/(2*wz)*sn,1,-(hf-hb)/(2*hx)*sn-(hl-hr)/(2*wz)*c).normalize();(a.gs||(a.gs=a.gn.clone())).lerp(a.gn,Math.min(1,dt*6)).normalize();a.obj.position.set(a.x,gy,a.z);a.obj.rotation.set(-Math.atan2(hl-hr,2*wz)*.7,-a.hd,Math.atan2(hf-hb,2*hx)*.85,"YZX");glbBlend(a,S,dt);const cd=V3.cam.position.distanceTo(a.obj.position),far=cd>140,nearF=cd<(V3.hd?42:28);if(a.psh)a.psh.visible=!a.sleep&&cd<75&&!sea().night;if(a.shells&&a.shellOn!==nearF){a.shellOn=nearF;a.shells.forEach(o=>o.visible=nearF)}a.acc=(a.acc||0)+dt;if(!far||a.acc>.12){a.mx.update(a.acc);if(cd<60)headLook(a,a.acc);a.acc=0}}
  if(!a.fly&&S.sz[0]>0){const k=a.sc||1;v.set(a.x,a.y+.06,a.z);e.set(-Math.PI/2,0,-a.hd,"XYZ");q.setFromEuler(e);if(a.gs)q.premultiply(N.qg.setFromUnitVectors(N.up,a.gs));s.set(S.sz[0]*k,S.sz[1]*k,1);m4.compose(v,q,s);N.blob.setMatrixAt(bi++,m4)}}
 {const U=aniU().value;let n=0;for(const a of N.A)if(a.obj&&n<24)U[n++].set(a.x,a.z,Math.max(.8,a.tp.len*(a.sc||1)*.62),0);for(;n<24;n++)U[n].z=0}
 if(PSH.m)PSH.m.opacity=.34*Math.min(1,V3.sun.intensity/2.6);
 N.blob.count=bi;N.blob.instanceMatrix.needsUpdate=true;for(const im of N.meshes){im.instanceMatrix.needsUpdate=true;im.geometry.attributes.aAnim.needsUpdate=true}
 if(V3.follow){const a=V3.follow;V3.goal=null;V3.tgt.lerp(v.set(a.x,a.y+(a.fly?0:.8),a.z),Math.min(1,dt*3));
  // point de vue dégagé : on cherche autour de l'animal un angle sans arbre, maison ni colline devant
  V3.fcT=(V3.fcT||0)-dt;if(V3.fcT<=0&&!a.fly){V3.fcT=.3;camFix(a)}
  const F=V3.fgoal;if(F){const k=Math.min(1,dt*2.2);let d=F.th-V3.th;d=Math.atan2(Math.sin(d),Math.cos(d));V3.th+=d*k;V3.ph+=(F.ph-V3.ph)*k;V3.rad+=(F.rad-V3.rad)*k}}}
/* ---------- étiquettes des bâtiments et des quartiers : leurs noms restent lisibles, on les touche pour y aller ----------
   Trois tailles (nom complet, nom coréen, pastille) : la plus grande qui ne chevauche ni une autre étiquette ni les boutons. */
const LBL={sz:new Map(),v:null};
function labGo(key){const s=cur();if(s.v!=="village")return;if(V3)V3.follow=null;s.v3dir=false;s.card=1;s.ani=null;
 if(key.startsWith("era:")){s.era=key.slice(4);if(V3)V3.focused=null}else{s.era=null;const same=s.sel===key;s.sel=key;if(same&&V3)flyBld(key)}
 try{sfx("next")}catch(x){}s.keepScroll=true;render();s.keepScroll=false}
function labBuild(el){if(!V3||!el)return;let box=el.querySelector(".v3labs");
 if(!box){box=document.createElement("div");box.className="v3labs";el.appendChild(box);const H=()=>V3&&V3.navH;
  box.addEventListener("pointerdown",e=>{const lab=e.target.closest(".v3lab");if(lab&&H())H().down(e,lab)});box.addEventListener("pointermove",e=>{if(H())H().move(e)});
  box.addEventListener("pointerup",e=>{if(H())H().up(e)});box.addEventListener("pointercancel",e=>{if(H())H().cancel(e)});box.addEventListener("wheel",e=>{if(H())H().wheel(e)},{passive:false})}
 const s=cur(),L=[],prev=new Map((V3.labs||[]).map(l=>[l.key,l]));let h="";
 const add=(key,emo,ko,fr,st,x,z,pri,sel)=>{const o=prev.get(key),on=o&&o.shown&&o.cm>=0;h+=`<button type="button" class="v3lab ${on?"m"+o.cm:"off"} ${st.c}${sel?" sel":""}" data-v3go="${key}" aria-label="${ko} · ${fr}"${on?` style="transform:translate3d(${o.tx}px,${o.ty}px,0)"`:""}><i>${emo}</i><span class="t"><b class="ko">${ko}</b><span class="fr">${fr}</span></span><small>${st.t}</small></button>`;
  L.push(on?{key,x,z,pri,sel:sel?1:0,m:o.cm,cm:o.cm,shown:1,tx:o.tx,ty:o.ty,px:o.px,py:o.py}:{key,x,z,pri,sel:sel?1:0,m:-1,cm:-1,shown:0})};
 for(const id of Object.keys(BLD)){const b=BLD[id],st=typeof bState==="function"?bState(id):{t:"",c:""};add(id,typeof BEMO!=="undefined"&&BEMO[id]||"🏠",b[0],b[1],st,V3POS[id][0],V3POS[id][1],st.c==="lock"?2:0,s.card&&!s.era&&s.sel===id)}
 for(const id of Object.keys(ERA3)){const [x,z,,ko,fr]=ERA3[id],on=typeof hasStamp==="function"&&hasStamp(id),st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null;
  add("era:"+id,on?(st&&st.ic||"🏛"):"🔒",ko,fr.split(" · ")[0],on?{t:"quartier d'époque",c:"era"}:{t:"🔒 tampon de "+(st?st.ko:"?"),c:"lock"},x,z,on?1:3,s.card&&s.era===id)}
 box.innerHTML=h;[...box.children].forEach((e,i)=>{L[i].el=e});box.hidden=!!(S.cfg&&S.cfg.v3nolab);
 V3.labs=L;V3.labBox=box;V3.labEl=el;V3.labTop=null;V3.labUIt=0}
function labSize(l){const e=l.el,k=e.innerHTML;let z=LBL.sz.get(k);if(!z){z={w:[],h:[]};const c0=[0,1,2,3].filter(m=>e.classList.contains("m"+m));c0.forEach(m=>e.classList.remove("m"+m));for(let m=0;m<4;m++){e.classList.add("m"+m);z.w[m]=e.offsetWidth;z.h[m]=e.offsetHeight;e.classList.remove("m"+m)}c0.forEach(m=>e.classList.add("m"+m));if(z.w[0])LBL.sz.set(k,z)}l.w=z.w;l.h=z.h}
function labTops(){const top={},bb=new T.Box3();for(const [G,f] of [[V3.vil,"bid"],[V3.era,"era"]]){if(!G)continue;G.updateMatrixWorld(true);for(const B of G.children){const k=B.userData[f];if(!k)continue;bb.setFromObject(B);top[f==="era"?"era:"+k:k]=isFinite(bb.max.y)?bb.max.y:null}}
 for(const l of V3.labs){const y=top[l.key];l.y=(y!=null?Math.min(y,30):hgtR(l.x,l.z)+3)+.6}V3.labTop=V3.sig+"|"+V3.erasig}
function labUI(){const el=V3.labEl,R=[];if(!el)return R;const b=el.getBoundingClientRect();for(const q of el.querySelectorAll(".v3ui,.v3title,.v3tools,.v3card,.v3hint,.v3sheet")){const r=q.getBoundingClientRect();if(r.width&&r.height)R.push([r.left-b.left,r.top-b.top,r.width,r.height])}return R}
function labUpdate(){const L=V3.labs,box=V3.labBox;if(!L||!box||box.hidden||!box.isConnected)return;const cv=V3.r.domElement,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
 if(V3.labTop!==V3.sig+"|"+V3.erasig)labTops();if(!(V3.labUIt-->0)){V3.labUI=labUI();V3.labUIt=20}
 const cam=V3.cam,v=LBL.v||(LBL.v=new T.Vector3()),P=V3.labUI.slice();
 for(const l of L){if(!l.w||!l.w[0])labSize(l);v.set(l.x,l.y,l.z);l.d=v.distanceTo(cam.position);v.project(cam);l.on=v.z<1&&l.d<(l.pri>2?115:340)&&l.w[0]>0;l.sx=(v.x+1)*.5*W;l.sy=(1-v.y)*.5*H}
 const ord=L.filter(l=>l.on).sort((a,b)=>(b.sel-a.sel)||(a.pri-b.pri)||(b.shown-a.shown)||(a.d-b.d));for(const l of L)l.m=-1;
 for(const r of P)r.ui=1;
 // marge entre deux pastilles négative : elles peuvent se toucher un peu, comme des épingles sur une carte
 const fits=(x,y,w,h,self,mg,md)=>{if(x<2||x+w>W-2||y<2||y+h>H-2)return false;for(const r of P){if(r===self)continue;const g=r.ui?Math.max(2,mg):r.dt&&md!=null?md:mg;if(x<r[0]+r[2]+g&&x+w+g>r[0]&&y<r[1]+r[3]+g&&y+h+g>r[1])return false}return true};
 // 1) tout le monde en pastille (chaque bâtiment reste touchable) : d'abord à sa place exacte, puis à côté pour ceux qui restent ; 2) on agrandit, les plus proches d'abord, sans recouvrir les autres
 const place=(l,ox,oy)=>{const w=l.w[3],h=l.h[3],x=l.sx-w/2+ox*w,y=l.sy-h-8+oy*h;if(!fits(x,y,w,h,null,2,-9))return false;l.r=[x,y,w,h];l.r.dt=1;P.push(l.r);l.m=3;l.px=x;l.py=y;l.dot=ox||oy;return true};
 for(const l of ord)place(l,0,0);
 for(const l of ord)if(l.m<0)for(const [ox,oy] of [[-.8,0],[.8,0],[0,-.85],[-.75,-.75],[.75,-.75],[0,.85]])if(place(l,ox,oy))break;
 for(const l of ord){if(l.m<0||l.dot)continue;for(let m=0;m<3;m++){const w=l.w[m],h=l.h[m],x=l.sx-w/2,y=l.sy-h-8;if(!fits(x,y,w,h,l.r,m<l.cm?8:3))continue;l.r[0]=x;l.r[1]=y;l.r[2]=w;l.r[3]=h;l.r.dt=0;l.m=m;l.px=x;l.py=y;break}}
 for(const l of L){const e=l.el;if(l.m<0){if(l.shown){e.classList.add("off");l.shown=0}continue}if(l.cm!==l.m){if(l.cm>=0)e.classList.remove("m"+l.cm);e.classList.add("m"+l.m);l.cm=l.m}
  const tx=Math.round(l.px),ty=Math.round(l.py);if(tx!==l.tx||ty!==l.ty){e.style.transform=`translate3d(${tx}px,${ty}px,0)`;l.tx=tx;l.ty=ty}if(!l.shown){e.classList.remove("off");l.shown=1}}}
/* ---------- se promener partout : glisser = se déplacer (le sol suit le doigt), 2 doigts = zoomer vers les doigts, tourner, incliner ;
   souris : glisser = se déplacer, clic droit ou Maj + glisser = tourner/incliner, molette = zoomer vers le pointeur ; clavier : flèches/ZQSD, A/E, +/− ---------- */
const NAV={R:175,rMin:6,rMax:230,v:null,m:null,rc:null,keys:new Set(),tilt:-1e9,last:null};
const phMin=r=>{const k=Math.min(1,Math.max(0,(r-10)/80));return .8+(.22-.8)*k},phMax=r=>{const k=Math.min(1,Math.max(0,(r-8)/68));return 1.52+(1.25-1.52)*k},phPref=r=>{const k=Math.min(1,Math.max(0,(r-8)/92));return 1.42+(.95-1.42)*k};
const clampPh=()=>{V3.ph=Math.min(phMax(V3.rad),Math.max(phMin(V3.rad),V3.ph))};
function groundAt(cx,cy,y0,out){const el=V3.r.domElement,b=el.getBoundingClientRect(),m=NAV.m||(NAV.m=new T.Vector2()),rc=NAV.rc||(NAV.rc=new T.Raycaster());m.set((cx-b.left)/b.width*2-1,-(cy-b.top)/b.height*2+1);rc.setFromCamera(m,V3.cam);
 const o=rc.ray.origin,d=rc.ray.direction,dy=Math.min(d.y,-.04),t=Math.min(500,(y0-o.y)/dy);return out.set(o.x+d.x*t,y0,o.z+d.z*t)}
// garde sous le doigt le même point du sol pendant qu'on zoome / tourne / incline (et suit le doigt qui glisse)
function keepUnder(x0,y0,x1,y1,fn,cap){const A=new T.Vector3(),B=new T.Vector3(),y=V3.tgt.y;camApply();groundAt(x0,y0,y,A);fn();clampPh();camApply();groundAt(x1,y1,y,B);let dx=A.x-B.x,dz=A.z-B.z;const L=Math.hypot(dx,dz),C=cap||(V3.rad*.3+1.5);if(L>C){dx*=C/L;dz*=C/L}V3.tgt.x+=dx;V3.tgt.z+=dz;navClamp();return [dx,dz]}
function navClamp(){const t=V3.tgt,r=Math.hypot(t.x,t.z);if(r>NAV.R){t.x*=NAV.R/r;t.z*=NAV.R/r}}
function zoomBy(f,cx,cy){V3.follow=null;V3.goal=null;const el=V3.r.domElement,b=el.getBoundingClientRect();if(cx==null){cx=b.left+b.width/2;cy=b.top+b.height/2}
 keepUnder(cx,cy,cx,cy,()=>{V3.rad=Math.min(NAV.rMax,Math.max(NAV.rMin,V3.rad*f));if(performance.now()-NAV.tilt>4000)V3.ph+=(phPref(V3.rad)-V3.ph)*.35},V3.rad*Math.abs(1-f)*1.2+.5)}
function flyTo(x,z,rad,ph,th){if(!V3)return;V3.follow=null;V3.goal=new T.Vector3(x,hgtR(x,z)+1.5,z);V3.grad=rad;V3.gph=ph;V3.gth=th;V3.vpan=null}
// caméra : bras qui se raccourcit au lieu d'entrer dans un mur, jamais sous le sol
function camGrid(){if(V3.cgrid)return V3.cgrid;const O=camObs(),G=new Map(),cs=8;for(let i=0;i<O.C.length;i+=4){const x=O.C[i],z=O.C[i+1],r=O.C[i+2],h=hgtR(x,z)+O.C[i+3];
  for(let a=Math.floor((x-r)/cs);a<=Math.floor((x+r)/cs);a++)for(let b=Math.floor((z-r)/cs);b<=Math.floor((z+r)/cs);b++){const k=a+","+b;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(x,z,r,h)}}return V3.cgrid={G,cs}}
function camInside(x,y,z){const g=camGrid(),L=g.G.get(Math.floor(x/g.cs)+","+Math.floor(z/g.cs));if(!L)return false;for(let i=0;i<L.length;i+=4){const dx=x-L[i],dz=z-L[i+1];if(dx*dx+dz*dz<L[i+2]*L[i+2]&&y<L[i+3])return true}return false}
function camApply(){const c=V3.cam,t=V3.tgt,sp=Math.sin(V3.ph);c.position.set(t.x+V3.rad*sp*Math.sin(V3.th),t.y+V3.rad*Math.cos(V3.ph),t.z+V3.rad*sp*Math.cos(V3.th));
 if(V3.rad<60&&camInside(c.position.x,c.position.y,c.position.z)&&!camInside(t.x,t.y,t.z)){const dx=c.position.x-t.x,dy=c.position.y-t.y,dz=c.position.z-t.z;for(let k=1;k<=24;k++){const u=1-k/25;if(!camInside(t.x+dx*u,t.y+dy*u,t.z+dz*u)){c.position.set(t.x+dx*u,t.y+dy*u,t.z+dz*u);break}}}
 const gy=hgtR(c.position.x,c.position.z)+(V3.rad<14?.9:2.2);if(c.position.y<gy)c.position.y=gy;c.lookAt(t);c.updateMatrixWorld()}
// au ras du sol, on contourne les maisons et les bâtiments au lieu de passer à travers
function pushOut(t,dt){const g=camGrid(),L=g.G.get(Math.floor(t.x/g.cs)+","+Math.floor(t.z/g.cs));if(!L)return;for(let i=0;i<L.length;i+=4){const dx=t.x-L[i],dz=t.z-L[i+1],d=Math.hypot(dx,dz)||1e-3,r=L[i+2]+.6;if(d<r){const k=Math.min(1,dt*8)*(r-d);t.x+=dx/d*k;t.z+=dz/d*k}}}
function navStep(dt){const now=performance.now();
 // vol vers un bâtiment, une époque ou le centre
 if(V3.goal){const k=Math.min(1,dt*3.2);V3.tgt.lerp(V3.goal,k);if(V3.grad)V3.rad+=(V3.grad-V3.rad)*k;if(V3.gph)V3.ph+=(V3.gph-V3.ph)*k;if(V3.gth!=null){let d=V3.gth-V3.th;d=Math.atan2(Math.sin(d),Math.cos(d));V3.th+=d*k}
  if(V3.tgt.distanceTo(V3.goal)<.08&&(!V3.grad||Math.abs(V3.rad-V3.grad)<.2)){V3.goal=null;V3.grad=V3.gph=0;V3.gth=null}}
 // élan après avoir lâché
 if(!V3.ptr.size&&V3.vpan&&!V3.follow){V3.tgt.x+=V3.vpan[0]*dt;V3.tgt.z+=V3.vpan[1]*dt;const f=Math.exp(-dt*4.5);V3.vpan[0]*=f;V3.vpan[1]*=f;if(Math.hypot(V3.vpan[0],V3.vpan[1])<.05)V3.vpan=null;navClamp()}
 if(!V3.ptr.size&&Math.abs(V3.vth||0)>1e-4){V3.th+=V3.vth;V3.vth*=Math.exp(-dt*5)}
 // clavier
 if(NAV.keys.size&&!V3.follow){const K=NAV.keys,f=(K.has("KeyW")||K.has("ArrowUp")?1:0)-(K.has("KeyS")||K.has("ArrowDown")?1:0),r=(K.has("KeyD")||K.has("ArrowRight")?1:0)-(K.has("KeyA")||K.has("ArrowLeft")?1:0),sp=Math.max(4,V3.rad*.9)*dt;
  if(f||r){V3.goal=null;V3.tgt.x+=(-Math.sin(V3.th)*f+Math.cos(V3.th)*r)*sp;V3.tgt.z+=(-Math.cos(V3.th)*f-Math.sin(V3.th)*r)*sp;navClamp()}
  if(K.has("KeyQ"))V3.th+=dt*1.4;if(K.has("KeyE"))V3.th-=dt*1.4;if(K.has("Equal")||K.has("NumpadAdd"))zoomBy(Math.exp(-dt*1.6));if(K.has("Minus")||K.has("NumpadSubtract"))zoomBy(Math.exp(dt*1.6))}
 // le pivot reste posé sur le sol (on peut monter sur les collines)
 if(!V3.follow&&!V3.goal){if(V3.rad<9)pushOut(V3.tgt,dt);const gy=hgtR(V3.tgt.x,V3.tgt.z)+1.2;V3.tgt.y+=(gy-V3.tgt.y)*Math.min(1,dt*4)}
 clampPh()}
function hintOff(){const h=document.querySelector(".v3hint");if(h&&!h.classList.contains("out")){h.classList.add("out");setTimeout(()=>h.remove(),400);try{localStorage.setItem("hgn-v3nav","1")}catch(x){}if(V3)V3.labUIt=0}}
function navInput(c){const P=V3.ptr,isRot=e=>e.pointerType==="mouse"&&(e.buttons&2||e.shiftKey||e.ctrlKey||e.altKey);let pin=null,lastTap=null,capEl=null;
 const down=(e,lab)=>{if(e.pointerType==="mouse"&&e.button===1)return;V3.follow=null;V3.goal=null;V3.vpan=null;V3.vth=0;capEl=lab||c;try{capEl.setPointerCapture(e.pointerId)}catch(x){}
  P.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:performance.now(),rot:isRot(e),lab:lab||null});V3.moved=0;V3.idle=0;NAV.vh=[];hintOff();
  if(P.size===2){const [a,b]=[...P.values()];a.x0=a.x;a.y0=a.y;b.x0=b.x;b.y0=b.y;pin={d:Math.hypot(a.x-b.x,a.y-b.y),ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d0:Math.hypot(a.x-b.x,a.y-b.y),mode:null}}};
 const move=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!dx&&!dy)return;V3.moved+=Math.abs(dx)+Math.abs(dy);V3.idle=0;
  if(P.size===1){if(p.rot||isRot(e)){V3.vth=-dx*.006;V3.th+=V3.vth;V3.ph-=dy*.005;NAV.tilt=performance.now();clampPh();p.x=e.clientX;p.y=e.clientY;return}
   const d=keepUnder(p.x,p.y,e.clientX,e.clientY,()=>{});p.x=e.clientX;p.y=e.clientY;const now=performance.now();NAV.vh.push([now,d[0],d[1]]);while(NAV.vh.length&&now-NAV.vh[0][0]>90)NAV.vh.shift();return}
  p.x=e.clientX;p.y=e.clientY;if(P.size!==2||!pin)return;const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,ang=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  // geste verrouillé au début : deux doigts qui montent ou descendent ensemble = incliner ; sinon zoomer, tourner et se déplacer
  if(!pin.mode){const ya=a.y-a.y0,yb=b.y-b.y0,xa=a.x-a.x0,xb=b.x-b.x0,dd=Math.abs(d-pin.d0),tot=Math.abs(ya)+Math.abs(yb)+Math.abs(xa)+Math.abs(xb)+dd;
   if(tot>14)pin.mode=Math.sign(ya)===Math.sign(yb)&&Math.min(Math.abs(ya),Math.abs(yb))>6&&dd<.2*(Math.abs(ya)+Math.abs(yb))&&Math.abs(xa+xb)<Math.abs(ya+yb)*.6?"tilt":"pz"}
  if(pin.mode==="tilt"){V3.ph-=(my-pin.my)*.006;NAV.tilt=performance.now();clampPh()}
  else if(pin.mode==="pz")keepUnder(pin.mx,pin.my,mx,my,()=>{V3.rad=Math.min(NAV.rMax,Math.max(NAV.rMin,V3.rad*pin.d/d));let da=ang-pin.ang;da=Math.atan2(Math.sin(da),Math.cos(da));V3.th+=da;if(performance.now()-NAV.tilt>4000&&Math.abs(d-pin.d)>.5)V3.ph+=(phPref(V3.rad)-V3.ph)*.08});
  pin.d=d;pin.ang=ang;pin.mx=mx;pin.my=my};
 const up=e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(P.size<2)pin=null;if(P.size===1){const [q]=[...P.values()];q.x0=q.x;q.y0=q.y}
  const now=performance.now(),tap=P.size===0&&V3.moved<9&&now-p.t0<450;if(p.lab&&!tap)V3.dragEnd=now;
  if(!tap&&P.size===0&&NAV.vh&&NAV.vh.length>1){const h=NAV.vh,t=(h[h.length-1][0]-h[0][0])/1000||.016;let sx=0,sz=0;for(const x of h){sx+=x[1];sz+=x[2]}if(now-h[h.length-1][0]<110)V3.vpan=[sx/t*.9,sz/t*.9]}
  if(tap&&!p.lab){V3.vth=0;if(lastTap&&now-lastTap.t<320&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<30){lastTap=null;zoomBy(.5,e.clientX,e.clientY);return}lastTap={t:now,x:e.clientX,y:e.clientY};pick(e)}};
 const cancel=e=>{P.delete(e.pointerId);pin=null};
 const wheel=e=>{e.preventDefault();const k=e.ctrlKey?.012:.0015,f=Math.exp(Math.max(-.5,Math.min(.5,e.deltaY*k*(e.deltaMode?30:1))));zoomBy(f,e.clientX,e.clientY);V3.idle=0;hintOff()};
 V3.navH={down,move,up,cancel,wheel};
 c.addEventListener("contextmenu",e=>e.preventDefault());c.addEventListener("pointerdown",e=>down(e));c.addEventListener("pointermove",move);c.addEventListener("pointerup",up);c.addEventListener("pointercancel",cancel);
 c.addEventListener("wheel",wheel,{passive:false});c.addEventListener("pointerenter",()=>NAV.hover=1);c.addEventListener("pointerleave",()=>NAV.hover=0)}
document.addEventListener("keydown",e=>{if(!V3||!V3.r.domElement.isConnected)return;const full=!!document.querySelector(".vwrap.v3full");if(e.code==="Escape"&&full){const s=cur();s.v3full=false;s.keepScroll=true;render();s.keepScroll=false;return}
 if(!(NAV.hover||full)||/input|textarea|select/i.test(e.target.tagName))return;if(/^(Arrow|Key[WASDQE]$|Equal|Minus|Numpad(Add|Subtract))/.test(e.code)){e.preventDefault();NAV.keys.add(e.code)}});
document.addEventListener("keyup",e=>NAV.keys.delete(e.code));addEventListener("blur",()=>NAV.keys.clear());
// obstacles vus par la caméra qui suit un animal : couronnes d'arbres (sphères), maisons, bâtiments et quartiers (cylindres), relief (hgt)
function camObs(){if(V3.obs)return V3.obs;const S=[],C=[],v=new T.Vector3(),sc=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4();
 V3.sc.traverse(o=>{if(!o.isInstancedMesh||!o.visible||o.userData.grass||(V3.ani&&o.parent===V3.ani.G))return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(!bs)return;o.updateWorldMatrix(true,false);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);m.decompose(v,q,sc);const r=bs.radius*Math.max(sc.x,sc.y,sc.z);if(r<1.2)continue;v.copy(bs.center).applyMatrix4(m);S.push(v.x,v.y,v.z,r*.9)}});
 plan().houses.forEach(h=>C.push(h.x,h.z,4.4,6.5));for(const k in V3POS)C.push(V3POS[k][0],V3POS[k][1],BRAD[k]*.8,k==="pagoda"?15:9);for(const k in ERA3)C.push(ERA3[k][0],ERA3[k][1],5.5,9);
 return V3.obs={S,C}}
function camBlocked(t,c){const O=camObs(),dx=c.x-t.x,dy=c.y-t.y,dz=c.z-t.z,L2=dx*dx+dy*dy+dz*dz||1;
 for(let i=1;i<=10;i++){const u=i/11,x=t.x+dx*u,z=t.z+dz*u;if(t.y+dy*u<hgt(x,z)+.25)return true}
 const S=O.S;for(let i=0;i<S.length;i+=4){const ex=S[i]-t.x,ey=S[i+1]-t.y,ez=S[i+2]-t.z,r=S[i+3];if(ex*ex+ey*ey+ez*ez<r*r)continue;let u=(ex*dx+ey*dy+ez*dz)/L2;if(u<0||u>1)continue;const px=ex-dx*u,py=ey-dy*u,pz=ez-dz*u;if(px*px+py*py+pz*pz<r*r)return true}
 const C=O.C,dl=Math.hypot(dx,dz)||1;for(let i=0;i<C.length;i+=4){const ex=C[i]-t.x,ez=C[i+1]-t.z,r=C[i+2];if(ex*ex+ez*ez<r*r)continue;const u=Math.max(0,Math.min(1,(ex*dx+ez*dz)/(dl*dl))),px=ex-dx*u,pz=ez-dz*u;if(px*px+pz*pz<r*r&&t.y+dy*u<C[i+3])return true}
 return false}
function camPos(t,th,ph,rad,o){const sp=Math.sin(ph);o.set(t.x+rad*sp*Math.sin(th),t.y+rad*Math.cos(ph),t.z+rad*sp*Math.cos(th));o.y=Math.max(o.y,hgt(o.x,o.z)+2.5);return o}
function camFix(a){const t=new T.Vector3(a.x,a.y+.6,a.z),p=new T.Vector3(),F=V3.fgoal||{th:V3.th,ph:V3.ph,rad:V3.rad};
 if(!camBlocked(t,camPos(t,F.th,F.ph,F.rad,p))){V3.fgoal=F;return}
 const base=F.th;for(const rk of [1,.72])for(const ph of [F.ph,.95,.78,.62])for(let k=0;k<12;k++){const th=base+(k%2?-1:1)*Math.ceil(k/2)*.5;if(!camBlocked(t,camPos(t,th,ph,F.rad*rk,p))){V3.fgoal={th,ph,rad:F.rad*rk};return}}
 V3.fgoal={th:base,ph:.55,rad:F.rad*.7}}
// début du suivi : vue de trois quarts avant, assez près, un peu en hauteur
function followStart(a){V3.follow=a;V3.idle=0;const S=ASP[a.sp]||{},Ln=S.glb&&GSP[a.sp]?GSP[a.sp].len:0,R=a.fly?60:Ln>1.6?9.5:Ln>1?7.5:Ln?5.8:a.swimY!=null||a.sp==="hen"?4.6:7.5;
 const th=Math.atan2(Math.cos(a.hd+1.05),Math.sin(a.hd+1.05));V3.fgoal={th,ph:a.fly?1.12:.98,rad:R};V3.fcT=0}
function aniFollow(sp){if(!V3||!V3.ani)return false;const a=V3.ani.A.find(x=>x.sp===sp||(sp==="duckM"&&x.sp==="duckF"));if(!a)return false;followStart(a);return true}
function aniPanel(s){const present=new Set(V3&&V3.ani?V3.ani.A.map(a=>a.sp==="duckF"?"duckM":a.sp==="craneF"?"crane":a.sp):[]);
 const chips=ANIORDER.map(k=>`<button class="chip" aria-pressed="${s.ani===k}" data-ani="${k}">${present.has(k)?"":"💤 "}<span class="ko">${ASP[k].ko}</span></button>`).join("");
 let card="";if(s.ani&&ASP[s.ani]){const A=ASP[s.ani],here=present.has(s.ani);card=`<section class="vpanel"><div class="vph"><b class="ko">${A.ko}</b><span>${A.fr} · ${A.en}</span></div><p class="count">${A.fact}</p>${GSP[s.ani]&&GSP[s.ani].cr?`<p class="count" style="font-size:.78em;opacity:.7">Modèle 3D : ${GSP[s.ani].cr}</p>`:""}${here?"":`<p class="count">💤 ${s.ani==="bear"?"Il hiberne en hiver.":"Absent à cette saison ou la nuit."}</p>`}<div class="actions"><button class="btn ghost" data-ani="">✕ Fermer</button></div></section>`}
 return `<section><h2><span class="ko">동물</span> · Les animaux du village</h2><div class="chips">${chips}</div><p class="count">Touche un nom (ou l'animal dans la 3D) : la caméra le suit.</p></section>${card}`}

/* ---------- moteur ---------- */
function init(){const hd=v3HD(),r=new T.WebGLRenderer({antialias:!(hd&&PP&&PP.EffectComposer),powerPreference:"high-performance",stencil:true});r.setPixelRatio(Math.min(devicePixelRatio||1,hd?(PP&&PP.EffectComposer?1.5:2):1.5));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.toneMapping=T.ACESFilmicToneMapping;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.6,9000);
 V3={T,r,sc,cam,hd,th:.42,ph:.94,rad:innerWidth<700?140:120,tgt:new T.Vector3(0,3,6),vth:0,vph:0,land:null,sky:null,vil:null,era:null,sel:null,selId:null,sig:"",esig:"",ptr:new Map(),moved:0,idle:0,t0:performance.now(),tl:performance.now(),birds:[],smoke:[],wind:{value:0},noAO:[]};
 const hemi=new T.HemisphereLight(0xffffff,0x444444,1),sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const sm=hd?4096:2048;sun.shadow.mapSize.set(sm,sm);
 Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:20,far:460});sun.shadow.bias=-.0003;sun.shadow.normalBias=.04;sun.shadow.radius=hd?2.6:1.8;sc.add(hemi,sun,sun.target);V3.hemi=hemi;V3.sun=sun;
 if(hd&&PP&&PP.EffectComposer){try{const rt=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:4,stencilBuffer:true}),cp=new PP.EffectComposer(r,rt);cp.addPass(new PP.RenderPass(sc,cam));
  if(PP.GTAOPass){const ao=new PP.GTAOPass(sc,cam,2,2);ao.output=PP.GTAOPass.OUTPUT.Default;ao.blendIntensity=1;ao.updateGtaoMaterial({radius:2.4,distanceExponent:1.5,thickness:1.4,scale:1.3,samples:16,distanceFallOff:1,screenSpaceRadius:false});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16});
   const orig=ao.render.bind(ao);ao.render=(...a)=>{const h=V3.noAO,vis=h.map(o=>o.visible);h.forEach(o=>o.visible=false);try{orig(...a)}finally{h.forEach((o,i)=>o.visible=vis[i])}};cp.addPass(ao);V3.ao=ao}
  const bloom=new PP.UnrealBloomPass(new T.Vector2(256,256),.1,.3,1.3);cp.addPass(bloom);const vg=new PP.ShaderPass({uniforms:{tDiffuse:{value:null},amount:{value:.3}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:"uniform sampler2D tDiffuse;uniform float amount;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;gl_FragColor=vec4(c.rgb*(1.-amount*smoothstep(.25,.8,dot(d,d)*2.)),c.a);}"});cp.addPass(vg);cp.addPass(new PP.OutputPass());V3.cp=cp;V3.bloom=bloom}catch(e){console.warn(e);V3.cp=null}}
 const c=r.domElement;c.className="v3canvas";c.style.touchAction="none";
 c.addEventListener("webglcontextlost",e=>{e.preventDefault();if(V3)V3.lost=1},false);
 c.addEventListener("webglcontextrestored",()=>{if(!V3)return;V3.lost=0;V3.esig="";V3.sig="";V3.erasig=null;V3.selId=undefined;V3.envRT=null;try{build(cur().sel);V3.r.shadowMap.needsUpdate=true}catch(e){console.warn(e)}},false);
 navInput(c);
 V3.ro=new ResizeObserver(()=>size())}
function size(){if(!V3)return;const el=V3.r.domElement.parentElement;if(!el)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;V3.r.setSize(w,h,false);V3.cam.aspect=w/h;V3.cam.fov=Math.min(62,Math.max(38,2*Math.atan(Math.tan(.3)/(w/h))*180/Math.PI));V3.cam.updateProjectionMatrix();V3.labUIt=0;if(V3.cp){V3.cp.setPixelRatio(V3.r.getPixelRatio());V3.cp.setSize(w,h)}}
function pick(e){const c=V3.r.domElement,b=c.getBoundingClientRect(),m=new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),rc=new T.Raycaster();rc.setFromCamera(m,V3.cam);
 const tg=(V3.vil?V3.vil.children:[]).concat(V3.era?V3.era.children:[]),hit=rc.intersectObjects(tg,true).find(h=>{let o=h.object;while(o&&!o.userData.bid&&!o.userData.era)o=o.parent;return o});
 if(V3.ani){let ah=null,best=1e9;const pv=new T.Vector3();for(const a of V3.ani.A){const S=ASP[a.sp],r=Math.max(.45,(S.sz[0]||1.2)*.55*(a.sc||1));pv.set(a.x,a.y+r*.8,a.z);const d=rc.ray.distanceToPoint(pv),t=pv.distanceTo(rc.ray.origin);if(d<r&&t<best){best=t;ah=a}}
  if(ah&&(!hit||best<hit.distance+1.5)){const sp=ah.sp,key=sp==="duckF"?"duckM":sp==="craneF"?"crane":sp,a=ah;if(a)followStart(a)
   const s=cur();if(s.v==="village"){s.ani=key;try{sfx("next")}catch(x){}try{syToast(ASP[key].ko+" · "+ASP[key].fr+" · "+ASP[key].en)}catch(x){}s.keepScroll=true;render();s.keepScroll=false}return}}
 let key=null;if(hit){let o=hit.object;while(!o.userData.bid&&!o.userData.era)o=o.parent;key=o.userData.era?"era:"+o.userData.era:o.userData.bid}
 else{const g=groundAt(e.clientX,e.clientY,hgtR(V3.tgt.x,V3.tgt.z),new T.Vector3());let best=1e9;for(const k in V3POS){const d=Math.hypot(g.x-V3POS[k][0],g.z-V3POS[k][1])/BRAD[k];if(d<1&&d<best){best=d;key=k}}
  if(!key)for(const k in ERA3){const d=Math.hypot(g.x-ERA3[k][0],g.z-ERA3[k][1])/7;if(d<1&&d<best){best=d;key="era:"+k}}
  if(!key&&plan().houses.some(h=>Math.hypot(g.x-h.x,g.z-h.z)<4.6)){try{syToast("🏠 Maison de villageois (décor) · les bâtiments à construire ont une étiquette")}catch(x){}return}}
 if(key)labGo(key)}
function disposeTree(g){g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.userData.tex){o.userData.tex.dispose();o.material.dispose()}if(o.isSprite&&o.material.userData.own){o.material.map&&o.material.map.dispose();o.material.dispose()}})}
function refreshNoAO(){const L=[],sp=[];V3.sc.traverse(o=>{if(o===V3.sc)return;if(o.isSprite||o.isPoints)sp.push(o);const m=o.material;if(o.isSprite||o.isPoints||o.userData.noAO||(m&&(Array.isArray(m)?m.some(x=>x.userData.noAO):m.userData.noAO)))L.push(o)});V3.noAO=L;V3.spr=sp}
function smokeFrom(G){G.updateMatrixWorld(true);const out=[];G.traverse(o=>{if(o.userData.smoke)out.push(o.getWorldPosition(new T.Vector3()))});return out}
function setSmoke(){V3.smoke.forEach(p=>V3.sc.remove(p.sp));V3.smoke=[];const s=sea(),srcs=(V3.smokeL||[]).filter((_,i)=>i%2===0).concat(V3.smokeV||[]);if(!srcs.length)return;const base=new T.SpriteMaterial({map:tex().soft,color:s.night?0x9aa3b5:0xe9ecef,transparent:true,opacity:.5,depthWrite:false});
 for(const wp of srcs)for(let k=0;k<6;k++){const sp=new T.Sprite(base.clone());sp.position.copy(wp);V3.sc.add(sp);V3.smoke.push({sp,o:wp.clone(),t:k/6})}}
function build(sel){const s=sea(),esig=scn();V3.obs=null;V3.aobs=null;V3.cgrid=null;
 if(V3.esig!==esig){const ov=V3.land&&V3.land.userData.river;if(ov&&ov.dispose&&ov.material.uniforms)try{ov.dispose()}catch(x){}
  for(const k of ["land","sky","pt"])if(V3[k]){V3.sc.remove(V3[k]);disposeTree(V3[k])}
  for(const k in MC){if(/^(snow|roof|paper|lan|glass|pad|dike|path|riverW|pondW|leaf|mound|thatch|thS|plotP|grass|flower|yard|hay|chili)/.test(k)){delete MC[k]}}
  if(!CLOUD.tex.value)CLOUD.tex.value=cloudTex();CLOUD.on.value=s.night?0:1;CLOUD.cov.value=s.snow?.47:scn()==="autumn"?.57:scn()==="cherry"?.54:.52;
  let t0=performance.now();V3.sky=skyAndLight();V3.sc.add(V3.sky);t0=PF("sky",t0);V3.land=landscape();t0=performance.now();V3.smokeL=smokeFrom(V3.land);bake(V3.land);V3.sc.add(V3.land);PF("bake land",t0);V3.pt=particles();if(V3.pt)V3.sc.add(V3.pt);V3.esig=esig;V3.erasig=null;V3.sig="";
  V3.sc.fog=new T.FogExp2(s.fog,s.night?.0034:s.snow?.0026:.0021);V3.hemi.color.set(s.hemi[0]);V3.hemi.groundColor.set(s.hemi[1]);V3.sun.color.set(s.sun[0]);V3.sun.intensity=s.sun[1];
  const sv=s.night?new T.Vector3(-.35,.75,-.45).normalize():sunDir();V3.sun.position.copy(sv).multiplyScalar(220);
  const rv=V3.land.userData.river;if(rv&&rv.material.uniforms&&rv.material.uniforms.sunDirection)rv.material.uniforms.sunDirection.value.copy(sv);
  V3.r.toneMappingExposure=s.exp*(V3.sky.userData.sky?.52:1);if(V3.envRT){V3.envRT.dispose();V3.envRT=null}V3.sc.environment=null;V3.hemi.intensity=s.hemi[2];
  if(V3.sky.userData.sky){const ps=new T.PMREMGenerator(V3.r),tmp=new T.Scene();tmp.add(V3.sky.userData.sky.clone());V3.envRT=ps.fromScene(tmp,0,1,9000);ps.dispose();V3.sc.environment=V3.envRT.texture;V3.sc.environmentIntensity=.65;V3.hemi.intensity=s.hemi[2]*.35}
  if(V3.ani){V3.sc.remove(V3.ani.G);disposeTree(V3.ani.G)}V3.follow=null;V3.ani=aniBuild();V3.sc.add(V3.ani.G);V3.ani.pend=1;
  if(V3.bloom){V3.bloom.strength=s.night?.5:.08;V3.bloom.threshold=s.night?.8:1.3;V3.bloom.radius=s.night?.6:.3}
  if(!V3.birds.length)for(let i=0;i<2;i++){const b=magpie();b.userData.ph=i*Math.PI;V3.birds.push(b);V3.sc.add(b)}}
 const esig2=esig+Object.keys((S.voy&&S.voy.st)||{}).sort().join("");if(V3.erasig!==esig2){if(V3.era){V3.sc.remove(V3.era);disposeTree(V3.era)}V3.era=eras();V3.sc.add(V3.era);V3.erasig=esig2;refreshNoAO();V3.r.shadowMap.needsUpdate=true}
 const now=Date.now(),sig=esig+"|"+Object.keys(BLD).map(id=>{const x=vil().b[id];return id+bLv(id)+(bBusy(id)?"b"+(x&&x.lv):"")+(typeof bldLocked==="function"&&bldLocked(id)?"L":"")+(id==="market"&&bLv(id)&&!bBusy(id)&&mktStock()>0?"c":"")}).join(",");
 if(V3.sig!==sig){if(V3.vil){V3.sc.remove(V3.vil);disposeTree(V3.vil)}const G=new T.Group(),lights=[];V3.sc.add(G);
  for(const id of Object.keys(BLD)){const [x,z,ry]=V3POS[id],lv=bLv(id),busy=bBusy(id),xx=vil().b[id],B=new T.Group();B.userData.bid=id;B.position.set(x,0,z);B.rotation.y=ry;G.add(B);
   if(lv||busy){const m=model(id,Math.max(1,busy?xx.lv:lv),lights);B.add(m);const bb=new T.Box3().setFromObject(m),sz=bb.getSize(new T.Vector3());B.add(blob(Math.min(24,sz.x*1.1+2),Math.min(24,sz.z*1.1+2),.5));
    if(busy){const sp=mat("scaf",()=>M(0xb08850,{map:tex().wood})),hx=Math.min(sz.x,14)/2+.4,hz=Math.min(sz.z,12)/2+.4,hy=Math.min(sz.y,12)+1;for(const sx of [-1,1])for(const sz2 of [-1,1])B.add(box(.12,+hy.toFixed(1),.12,sp,sx*hx,hy/2,sz2*hz));for(const h of [1.4,3,4.6])if(h<hy){const lx=+(hx*2).toFixed(1);B.add(box(lx,.1,.1,sp,0,h,hz));B.add(box(lx,.1,.1,sp,0,h,-hz))}
    }}
   else{const ring=mesh(geo("plotRing",()=>new T.RingGeometry(3.3,3.65,48)),mat("plotR",()=>noAO(new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:T.DoubleSide}))),false,false);ring.rotation.x=-Math.PI/2;ring.position.y=.07;B.add(ring);
    B.add(yard(7,7));for(let k=0;k<4;k++){const a=k*Math.PI/2+.78;B.add(box(.12,.8,.12,W(),Math.cos(a)*3,.4,Math.sin(a)*3))}
   }
   if(id==="market"&&lv&&!busy&&mktStock()>0){const coin=cyl(.9,.9,.2,mat("gold",()=>M(0xf2c14e,{metalness:.85,roughness:.25,emissive:0x553300})),0,7,0,32);coin.rotation.x=Math.PI/2;coin.castShadow=false;coin.userData.spin=1;coin.userData.dyn=1;B.add(coin)}}
  V3.smokeV=smokeFrom(G);
  lights.slice(0,8).forEach(([x,y,z,o])=>{const L=new T.PointLight(0xffa64d,14,18,2);L.position.set(x,y,z);o.add(L)});
  if(s.night)[[-3.5,22],[3.5,22],[-3.5,10],[3.5,10],[2,-1],[-2,-1]].forEach(([x,z])=>{const g=new T.Group();g.add(cyl(.08,.08,2.6,WD(),0,1.3,0,6));lantern(0,2.9,0,g,null);const L=new T.PointLight(0xffa64d,9,15,2);L.position.set(0,2.9,0);g.add(L);g.position.set(x,0,z);G.add(g)});
  for(const B of G.children)bake(B);
  V3.vil=G;V3.sig=sig;V3.selId=null;setSmoke();refreshNoAO();V3.r.shadowMap.needsUpdate=true}
 if(V3.selId!==sel){if(V3.selId!==undefined)V3.follow=null;if(V3.sel&&V3.sel.parent)V3.sel.parent.remove(V3.sel);const B=V3.vil.children.find(b=>b.userData.bid===sel);
  if(B){const r=mesh(geo("selRing",()=>new T.RingGeometry(4.8,5.3,56)),mat("selM",()=>noAO(new T.MeshBasicMaterial({color:0xffd33d,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false,toneMapped:false}))),false,false);r.rotation.x=-Math.PI/2;r.position.y=.12;r.userData.pulse=1;B.add(r);V3.sel=r;
   if(V3.selId!==null&&!V3.noFly)flyBld(sel)}V3.selId=sel;V3.noFly=0;refreshNoAO()}}
const cardOff=(t,r)=>!cur().card?[0,0]:innerWidth>=760?[Math.cos(t)*r*.19,-Math.sin(t)*r*.19]:[Math.sin(t)*r*.28,Math.cos(t)*r*.28];
function focusEra(id){if(!V3||!ERA3[id])return;const [x,z]=ERA3[id],th=Math.atan2(x,z),o=cardOff(th,30);flyTo(x+o[0],z+o[1],30,1.02,th)}
function flyBld(id){const p=V3POS[id];if(!p||!V3)return;const r=Math.max(16,BRAD[id]*2.5),ph=1.02,c=new T.Vector3(),q=new T.Vector3(),tb=new T.Vector3(p[0],hgtR(p[0],p[1])+3,p[1]);let th=V3.th;
 for(let i=0;i<15;i++){const t=V3.th+(i%2?-1:1)*Math.ceil(i/2)*.42,o=cardOff(t,r);q.set(p[0]+o[0],tb.y-1.8,p[1]+o[1]);camPos(q,t,ph,r,c);if(!camBlocked(tb,c)){th=t;break}}
 const o=cardOff(th,r);flyTo(p[0]+o[0],p[1]+o[1],r,ph,th)}
function loop(){if(!V3||!V3.r.domElement.isConnected){if(V3)V3.running=false;return}requestAnimationFrame(loop);if(V3.lost||V3.busy)return;if(V3.hold){if(!V3.once)return;V3.once=0}
 const now=performance.now(),dt=Math.min(.05,(now-V3.tl)/1000),t=(now-V3.t0)/1000;V3.tl=now;V3.idle+=dt;V3.wind.value=t;CLOUD.t.value=t;V3.fr=(V3.fr||0)+1;
 navStep(dt);
 aniStep(dt,t);
 const c=V3.cam;camApply();labUpdate();
 if(V3.sky&&V3.sky.userData.sky&&V3.sky.userData.sky.material.uniforms.time)V3.sky.userData.sky.material.uniforms.time.value=t;
 const rv=V3.land&&V3.land.userData.river;if(rv&&rv.material.uniforms&&rv.material.uniforms.time)rv.material.uniforms.time.value=t*.6;const fl=V3.land&&V3.land.userData.flow;if(fl)fl.offset.set(t*.012,t*.004);
 if(V3.vil)V3.vil.traverse(o=>{const u=o.userData;if(u.koi){const [a,b,p,d]=u.koi,ang=(t*.32+p)*(d||1);o.position.x=Math.cos(ang)*a;o.position.z=Math.sin(ang)*b;o.rotation.y=-ang-(d<0?Math.PI:0)+Math.sin(t*5.5+p)*.12}
  else if(u.spin){o.rotation.z=t*2;o.position.y=7+Math.sin(t*2)*.3}else if(u.wheel){o.rotation.x=-t*.9}else if(u.turn){o.rotation.y=t*.35}else if(u.flow){u.flow.offset.y=(t*u.fs)%1}else if(u.pulse){o.material.opacity=.55+Math.sin(t*4)*.35}else if(u.flag){o.rotation.y=Math.sin(t*3+o.position.x)*.25}});
 if(V3.era)V3.era.traverse(o=>{if(o.userData.bob){o.position.y=-.55+Math.sin(t*1.3)*.12;o.rotation.z=Math.sin(t)*.03}});
 V3.birds.forEach((b,i)=>{const a=t*.2+b.userData.ph,R=34+6*Math.sin(t*.13+i),x=Math.cos(a)*R,z=Math.sin(a)*R;b.position.set(x,16+3*Math.sin(t*.5+i*2),z);b.rotation.set(Math.sin(t*.5+i)*.15,-a-Math.PI/2,0);const f=Math.sin(t*8+i*3);b.userData.wings[0].rotation.x=f*.8+.1;b.userData.wings[1].rotation.x=-f*.8-.1});
 V3.smoke.forEach(p=>{p.t=(p.t+dt*.11)%1;const k=p.t;p.sp.position.set(p.o.x+Math.sin(k*4+p.o.x)*.6+k*2.4,p.o.y+k*6.5,p.o.z+k*.8);const sz=.6+k*3.4;p.sp.scale.set(sz,sz,1);p.sp.material.opacity=.38*(1-k)*Math.min(1,k*6)});
 if(V3.pt){const p=V3.pt.geometry.attributes.position,v=V3.pt.userData.v,sn=sea().snow;for(let i=0;i<p.count;i++){let y=p.getY(i)-v[i]*dt*(sn?2.2:1.4);if(y<0)y=45;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t+i)*dt*.6)}p.needsUpdate=true}
 if(V3.cp)V3.cp.render(dt);else V3.r.render(V3.sc,c)}
/* ---------- chargement : modules préchargés, calculs faits à l'avance, shaders compilés sans bloquer ---------- */
let V3mods=null,V3modHD=null;
const idle=f=>typeof requestIdleCallback==="function"?requestIdleCallback(f,{timeout:1500}):setTimeout(f,50);
function v3dImport(){const hd=v3HD();if(V3mods&&V3modHD===hd)return V3mods;V3modHD=hd;
 const files=hd?["postprocessing/EffectComposer.js","postprocessing/RenderPass.js","postprocessing/ShaderPass.js","postprocessing/OutputPass.js","postprocessing/UnrealBloomPass.js","postprocessing/GTAOPass.js","objects/Water.js"]:[];
 return V3mods=Promise.all([import("./lib/three.module.js"),import("three/addons/objects/Sky.js").catch(()=>null),Promise.all(files.map(f=>import("three/addons/"+f).catch(e=>{console.warn(f,e);return {}}))).then(ms=>Object.assign({},...ms))])
  .then(([m,k,pp])=>{T=m;SKY=k&&k.Sky;PP=pp;return true}).catch(e=>{V3mods=null;throw e})}
// quelques secondes après l'ouverture du site, si le village a déjà été visité : on charge three.js et on prépare textures, plan et relief
function v3dPreload(){try{if(V3||!localStorage.getItem("hgn-v3seen")||!v3dOn())return}catch(e){return}
 v3dImport().then(()=>{const q=[()=>tex(),()=>plan(),()=>padCells(plan()),()=>heights(v3HD()?300:210),()=>vgMask(),()=>occ(),()=>["broad","needle"].forEach(leafTex),()=>glbMods().then(()=>[...new Set(Object.values(GSP).map(g=>g.src))].forEach(glbGet)).catch(()=>{})];
  const step=()=>{const f=q.shift();if(!f||V3)return;try{f()}catch(e){console.warn(e)}idle(step)};idle(step)}).catch(()=>{})}
setTimeout(()=>idle(v3dPreload),2500);
function firstFrame(){camApply()}
function compileAll(){firstFrame();const r=V3.r,rt=V3.cp?V3.cp.renderTarget1:null;let p;try{if(rt)r.setRenderTarget(rt);p=r.compileAsync(V3.sc,V3.cam)}catch(e){p=Promise.resolve()}finally{r.setRenderTarget(null)}
 return Promise.race([p,new Promise(res=>setTimeout(res,9000))]).catch(()=>{})}
function v3dMount(el,sel){if(!el)return;try{localStorage.setItem("hgn-v3seen","1")}catch(e){}
 if(!V3load){const ti=performance.now();V3load=v3dImport().then(()=>{const t1=performance.now();if(!V3)init();V3.prof={"import":Math.round(t1-ti),"init":Math.round(performance.now()-t1)};V3.t0m=ti}).catch(err=>{console.warn(err);V3FAIL=true;V3load=null;try{render()}catch(e){}})}
 V3load.then(()=>{if(!V3||!el.isConnected)return;
  if(!el.querySelector(".v3ui")){const s=cur(),full=!!s.v3full,nolab=!!(S.cfg&&S.cfg.v3nolab),fine=matchMedia("(pointer:fine)").matches;let hint="";try{if(!localStorage.getItem("hgn-v3nav"))hint=`<div class="v3hint">${fine?"🖱 Glisse pour te promener · clic droit pour tourner · molette pour zoomer · ZQSD ou flèches":"☝️ Glisse pour te promener · 🤏 pince pour zoomer · ✌️ tourne à deux doigts"}<br><b>Touche un nom pour voir le bâtiment.</b></div>`}catch(e){}
   el.insertAdjacentHTML("beforeend",`<div class="v3ui"><button data-v3z="-1" aria-label="Zoomer">＋</button><button data-v3z="1" aria-label="Dézoomer">－</button><button data-v3z="0" aria-label="Vue d'ensemble">⟲</button></div><div class="v3title"><b class="ko">까치 마을</b><span>${typeof villageLv==="function"?"Nv "+villageLv():""}</span></div><div class="v3tools"><button data-v3dir="1" class="wide">🏛 Bâtiments</button><button data-v3lab="1" aria-pressed="${!nolab}" aria-label="Afficher les noms">🏷</button><button data-v3f="1" aria-label="${full?"Quitter le plein écran":"Plein écran"}">${full?"✕":"⛶"}</button><button data-v3q="1" aria-label="Qualité" class="v3q">${V3.hd?"HD":"SD"}</button></div>${hint}`)}
  el.classList.toggle("hasov",!!el.querySelector(".v3card,.v3sheet"));
  if(V3.r.domElement.parentElement!==el){el.prepend(V3.r.domElement);V3.ro.disconnect();V3.ro.observe(el)}size();labBuild(el);
  const finish=()=>{if(el.querySelector(".v3hint:not(.out)")){clearTimeout(V3.hintT);V3.hintT=setTimeout(hintOff,12000)}if(V3.prof&&V3.t0m){V3.prof.ready=Math.round(performance.now()-V3.t0m);V3.t0m=0}
   // vrais animaux (modèles animés) : chargés une fois le village affiché, pour ne pas ralentir l'ouverture
   if(V3.ani&&V3.ani.pend){const N=V3.ani;N.pend=0;setTimeout(()=>{if(V3&&V3.ani===N)glbSpawn(N)},80)}const ap=document.querySelector(".anipanel");if(ap)ap.innerHTML=aniPanel(cur());el.querySelectorAll(".v3dload").forEach(x=>{x.classList.add("out");setTimeout(()=>x.remove(),400)});if(!V3.running){V3.running=true;V3.tl=performance.now();loop()}};
  const go=()=>{if(!V3||!el.isConnected)return;V3.busy=1;let changed=false;
   try{const tb=performance.now(),before=V3.esig+"|"+V3.sig+"|"+V3.erasig;build(sel);changed=before!==V3.esig+"|"+V3.sig+"|"+V3.erasig;PF("build total",tb);const s=cur();if(s.era&&s.era!==V3.focused){focusEra(s.era);V3.focused=s.era}else if(!s.era)V3.focused=null}
   catch(e){console.error(e);V3.busy=0;V3FAIL=true;render();return}
   if(changed){const tc=performance.now();compileAll().then(()=>{PF("compile",tc);V3.busy=0;if(V3.hold)V3.once=1;finish()})}else{V3.busy=0;finish()}};
  const rebuilding=V3.esig&&V3.esig!==scn();if(rebuilding){V3.prof={};V3.t0m=performance.now()}
  if(!V3.esig||rebuilding){if(!el.querySelector(".v3dload"))el.insertAdjacentHTML("beforeend",`<p class="v3dload v3dbusy">${rebuilding?"🍃 Changement de décor…":"🏯 마을을 짓는 중… · Chargement du village en 3D…"}</p>`);setTimeout(go,40)}else go()})}
function eraCardIn(id,close,n){const [,,,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null,on=typeof hasStamp==="function"&&hasStamp(id);
 return `<div class="vph"><b class="ko">${on?(st&&st.ic||"🏛")+" ":"🔒 "}${ko}</b><span>${fr}</span></div>${st?`<p class="count">${st.era}</p>`:""}${on&&st?st.t.slice(0,n||3).map(([k,f])=>`<p><span class="ko">${k}</span><br><small class="count">${f}</small></p>`).join(""):`<p class="count">🔒 Gagne le tampon de <b class="ko">${st?st.ko:""}</b> dans le voyage pour faire apparaître ce quartier.</p>`}<div class="actions"><button class="btn ghost" data-act="voyage">🧭 여행 · ${on?"Revoir l'étape":"Aller au voyage"}</button>${close||""}</div>`}
function eraPanel(s){if(!v3dOn())return "";return eraPanel0(s)+`<div class="anipanel">${aniPanel(s)}</div>`}
function eraPanel0(s){const chips=Object.keys(ERA3).map(id=>{const [,,,ko]=ERA3[id],on=typeof hasStamp==="function"&&hasStamp(id);return `<button class="chip" aria-pressed="${s.era===id}" data-era="${id}">${on?"":"🔒 "}${ko}</button>`}).join("");
 let bx="";if(s.era&&ERA3[s.era])bx=`<section class="vpanel">${eraCardIn(s.era,`<button class="btn ghost" data-era="">✕ Fermer</button>`)}</section>`;
 return `<section><h2><span class="ko">시대</span> · Les époques autour du village</h2><div class="chips">${chips}</div><p class="count">Chaque tampon du voyage fait apparaître un quartier d'une époque de l'histoire coréenne autour des remparts. Touche-le dans la 3D ou ici.</p></section>${bx}`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3d]");if(!b)return;e.stopPropagation();S.cfg.v2d=b.dataset.v3d==="0";save();const s=cur();s.keepScroll=true;render();s.keepScroll=false},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3z]");if(!b||!V3)return;e.stopPropagation();const z=+b.dataset.v3z;V3.idle=0;
 V3.follow=null;if(z===0){flyTo(0,6,innerWidth<700?140:120,.94,.42);cur().era=null}else zoomBy(z>0?1.4:.7)},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3go]");if(!b)return;e.stopPropagation();if(b.closest(".v3labs")&&V3&&performance.now()-(V3.dragEnd||0)<500)return;labGo(b.dataset.v3go)},true);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-v3dir],[data-v3f],[data-v3card],[data-v3lab]");if(!t)return;e.stopPropagation();const s=cur();
 if(t.dataset.v3lab){S.cfg.v3nolab=!S.cfg.v3nolab;save();if(V3&&V3.labBox){V3.labBox.hidden=!!S.cfg.v3nolab;V3.labUIt=0}t.setAttribute("aria-pressed",String(!S.cfg.v3nolab));try{syToast(S.cfg.v3nolab?"Noms masqués":"Noms des bâtiments affichés")}catch(x){}return}
 if(t.dataset.v3dir!=null){s.v3dir=t.dataset.v3dir==="1";if(s.v3dir)s.card=0}else if(t.dataset.v3f!=null)s.v3full=!s.v3full;else if(t.dataset.v3card!=null)s.card=0;
 const out=!t.closest(".v3d");try{sfx("next")}catch(x){}s.keepScroll=true;render();s.keepScroll=false;
 // bouton sous la 3D : on ramène la 3D à l'écran pour voir la liste ou la fiche
 if(out&&!s.v3full){const d=document.getElementById("v3d");if(d)d.scrollIntoView({behavior:"smooth",block:"center"})}},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3q]");if(!b)return;e.stopPropagation();S.cfg.v3q=V3&&V3.hd?"sd":"hd";save();
 if(V3){try{V3.ro.disconnect();V3.r.dispose();V3.r.domElement.remove()}catch(x){}}V3=null;V3load=null;V3mods=null;for(const k in MC)delete MC[k];GC.clear();if(TX)TX.leaf={};WN=WN2=null;const s=cur();s.keepScroll=true;render();s.keepScroll=false;try{syToast(S.cfg.v3q==="hd"?"Village en HD : plus beau, plus gourmand.":"Village en qualité standard : plus léger.")}catch(x){}},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-era]");if(!b)return;e.stopPropagation();if(V3)V3.follow=null;const s=cur();s.era=b.dataset.era||null;if(!s.era&&V3)flyTo(0,6,Math.max(V3.rad,60),V3.ph);s.keepScroll=true;render();s.keepScroll=false},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ani]");if(!b)return;e.stopPropagation();const s=cur(),k=b.dataset.ani||null;s.ani=k;
 if(k){const ok=aniFollow(k);try{syToast(ASP[k].ko+" · "+ASP[k].fr+" · "+ASP[k].en+(ok?"":" · 💤"))}catch(x){}const v=document.getElementById("v3d");if(ok&&v&&innerWidth<1100)v.scrollIntoView({behavior:"smooth",block:"center"})}else if(V3)V3.follow=null;
 s.keepScroll=true;render();s.keepScroll=false},true);
window.v3dEraCard=id=>ERA3[id]?`<button class="v3x" data-v3card="0" aria-label="Fermer">✕</button>${eraCardIn(id,"",2)}`:"";
window.v3dEras=()=>Object.keys(ERA3).map(id=>{const [,,,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null;return {id,ko,fr:fr.split(" · ")[0],era:st?st.era:fr,ic:st&&st.ic||"🏛",on:typeof hasStamp==="function"&&hasStamp(id),st:st?st.ko:""}});
window.v3dFly=id=>{if(V3)flyBld(id)};window.v3dReady=()=>!!(V3&&V3.esig&&V3.running&&V3.esig===scn()&&!V3FAIL);window.eraPanel=eraPanel;window.v3dOn=v3dOn;window.v3dMount=v3dMount;window.webglOK=webglOK;window.v3dState=()=>V3;window.v3dFollow=sp=>aniFollow(sp);window.v3dDbg=()=>({ERA3,PADC,GSP,GTPL,glbTpl,GSU,T,hgt,hgtR,terGrid,aniStep,ASP,plan,V3POS,BRAD,model,giwaHouse,choga,rng,dPath,FOOT,HFOOT});
})();
