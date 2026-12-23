/* ---------- 까치 마을 en 3D (23 déc.) ----------
   three.js (lib/three.module.js, licence MIT) est chargé seulement à l'ouverture du village.
   Vallée entourée de montagnes, maisons hanok au toit de tuiles 기와 courbé, ombres du soleil, saisons, nuit aux lanternes.
   Glisser = tourner, pincer / molette = zoomer, toucher un bâtiment = le choisir. Si la 3D ne marche pas : vue dessinée. */
(()=>{
let T=null,SKY=null,V3=null,V3load=null,V3FAIL=false,V3GL=null;
function webglOK(){if(V3GL!==null)return V3GL;try{const c=document.createElement("canvas");V3GL=!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){V3GL=false}return V3GL}
const v3dOn=()=>webglOK()&&!V3FAIL&&!(S.cfg&&S.cfg.v2d);
// position (x, z) et orientation de chaque bâtiment ; la caméra regarde depuis le sud (+z)
const V3POS={hanok:[0,-7,0],seodang:[17,-11,-.35],jangdok:[-11,-2,.25],jeongja:[-19,9,.5],pond:[-7,13,0],pagoda:[-16,-15,.2],market:[15,8,-.55],gate:[0,25,0]};
const V3SEA={
 spring:{top:0x5f9fd6,hor:0xdcecf6,fog:0xd6e6ee,grass:[0x7da957,0x5f8f43],hill:[0x4f7d3c,0x3d6533],peak:0x6d8a5a,sun:[0xfff1da,3.2],hemi:[0xd8ecff,0x5b6e3c,1.1],leaf:0x4f8a3c,pine:0x2f6a45,roof:0x50565f,path:0xcdb991,water:0x4f8fae,exp:1.0},
 cherry:{top:0x6ba7da,hor:0xf3e6ee,fog:0xeadde6,grass:[0x88b462,0x6a9a4c],hill:[0x5d8a48,0x4a7240],peak:0x7a9468,sun:[0xfff0e2,3.1],hemi:[0xffe6f0,0x5b6e3c,1.15],leaf:0xf4b6cc,pine:0x2f6a45,roof:0x50565f,path:0xd4c19b,water:0x5a97b4,exp:1.02},
 autumn:{top:0x6c9dcc,hor:0xf1e3cc,fog:0xe7d8c0,grass:[0xa99a55,0x8c7a40],hill:[0x9c6a3a,0x7d5530],peak:0x8f6a46,sun:[0xffe3b8,3.0],hemi:[0xffe9cc,0x6e5a34,1.05],leaf:0xd2702c,pine:0x3a6040,roof:0x4f545c,path:0xd3bf98,water:0x55869e,exp:1.0},
 winter:{top:0x8fb2d0,hor:0xeef3f8,fog:0xe6edf3,grass:[0xf2f5f8,0xdfe7ef],hill:[0xe9eff5,0xc9d4de],peak:0xffffff,sun:[0xf4f7ff,2.6],hemi:[0xeaf2ff,0x9aa6b2,1.3],leaf:null,pine:0x2b5542,roof:0x5a6069,path:0xbfb7a8,water:0xbcd6e4,exp:1.05,snow:true},
 night:{top:0x050b1f,hor:0x1d2b52,fog:0x141f3c,grass:[0x2d4630,0x243a27],hill:[0x1d3123,0x16271c],peak:0x22324a,sun:[0xaabfff,1.4],hemi:[0x6676b8,0x24341f,1.35],leaf:0x24472e,pine:0x1b3a2a,roof:0x3d424a,path:0x6a604a,water:0x1c3550,exp:2.0,night:true}};
function v3sea(){return V3SEA[typeof vScene==="function"?vScene():"spring"]||V3SEA.spring}

/* ---- textures dessinées dans un canvas ---- */
function ctex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
let TX=null;
function v3tex(){if(TX)return TX;let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 TX={
  tile:ctex(64,128,(g,w,h)=>{g.fillStyle="#8e939b";g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,"#5d636c");gr.addColorStop(.45,"#b4b8be");gr.addColorStop(1,"#4d525a");g.fillStyle=gr;g.fillRect(x+1,0,14,h)}for(let y=0;y<h;y+=16){g.fillStyle="rgba(0,0,0,.35)";g.fillRect(0,y,w,2)}}),
  paper:ctex(64,64,(g,w,h)=>{g.fillStyle="#f3ead6";g.fillRect(0,0,w,h);g.strokeStyle="#6b4426";g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);g.lineWidth=1.6;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,i*h/5);g.lineTo(w,i*h/5);g.stroke()}}),
  stone:ctex(128,64,(g,w,h)=>{g.fillStyle="#8d8880";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){const off=(y/16)%2?16:0;for(let x=-32;x<w;x+=32){const v=150+R()*50|0;g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(x+off+1,y+1,30,14)}}}),
  wall:ctex(128,64,(g,w,h)=>{g.fillStyle="#7d7466";g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const v=140+R()*70|0;g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.beginPath();g.ellipse(R()*w,R()*h,5+R()*9,4+R()*6,R()*3,0,7);g.fill()}}),
  plaster:ctex(32,32,(g,w,h)=>{g.fillStyle="#f2ede2";g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(0,0,0,${R()*.04})`;g.fillRect(R()*w,R()*h,2,2)}}),
  dan:ctex(64,16,(g,w,h)=>{const cs=["#2f7d6b","#c8402e","#e9d38a","#2f7d6b","#1f4e9c","#c8402e"];for(let i=0;i<8;i++){g.fillStyle=cs[i%cs.length];g.fillRect(i*8,0,8,h)}g.fillStyle="rgba(255,255,255,.25)";g.fillRect(0,0,w,3)})};
 return TX}

/* ---- matériaux ---- */
const MC={};function mat(key,make){return MC[key]||(MC[key]=make())}
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{}));
function mesh(geo,m,cast=true,recv=true){const x=new T.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=recv;return x}
function box(w,h,d,m,x=0,y=0,z=0){const b=mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b}
function cyl(r1,r2,h,m,x=0,y=0,z=0,seg=10){const b=mesh(new T.CylinderGeometry(r1,r2,h,seg),m);b.position.set(x,y,z);return b}

/* ---- toit de tuiles 기와 : surface « tente » courbe, coins relevés, faîtage ---- */
function roofGeo(L,D,H,over,up,ridge){const N=72,NV=12,pos=[],uv=[],idx=[],sx=L/2+over,sz=D/2+over,rl=L/2*ridge;
 for(let i=0;i<=NV;i++){const v=i/NV,a=sx*(1-v)+rl*v+.05,b=sz*(1-v)+.06*v,y=H*Math.pow(v,1.45);
  for(let j=0;j<=N;j++){const t=j/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),x=a*Math.sign(c)*Math.pow(Math.abs(c),.25),z=b*Math.sign(s)*Math.pow(Math.abs(s),.25);
   const corner=Math.pow(Math.abs(Math.sin(2*t)),3),ends=Math.pow(Math.abs(x)/sx,2.2);
   pos.push(x,y+up*Math.pow(1-v,2)*(ends*.55+corner*.9),z);uv.push(j/N*Math.round((L+D)*2.2),v*Math.max(2,H*1.6))}}
 for(let i=0;i<NV;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 // bord de l'avant-toit (bande de bois ou 단청 sous les tuiles)
 const ep=[],euv=[],ei=[];for(let j=0;j<=N;j++){const x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2];ep.push(x,y,z,x*.97,y-.32,z*.97);euv.push(j/N*24,0,j/N*24,1)}
 for(let j=0;j<N;j++){const a=j*2;ei.push(a,a+1,a+2,a+1,a+3,a+2)}
 const e=new T.BufferGeometry();e.setAttribute("position",new T.Float32BufferAttribute(ep,3));e.setAttribute("uv",new T.Float32BufferAttribute(euv,2));e.setIndex(ei);e.computeVertexNormals();
 return [g,e,rl,H]}
function roof(L,D,H,over,up,o){o=o||{};const sea=v3sea(),[g,e,rl,h]=roofGeo(L,D,H,over,up,o.ridge==null?.55:o.ridge),G=new T.Group(),tx=v3tex();
 const rm=mat("roof"+sea.roof+(sea.snow?"s":""),()=>M(sea.snow?0xeef2f6:sea.roof,{map:sea.snow?null:tx.tile,roughness:.75,side:T.DoubleSide}));
 G.add(mesh(g,rm));
 G.add(mesh(e,o.dan?mat("dan",()=>M(0xffffff,{map:tx.dan,side:T.DoubleSide})):mat("eave",()=>M(0x5a3a22,{side:T.DoubleSide})),false));
 if(rl>.3){const pts=[];for(let k=0;k<=10;k++){const u=k/10*2-1;pts.push(new T.Vector3(u*(rl+.5),h+.12+Math.pow(Math.abs(u),5)*.45,0))}
  G.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.2,8,false),mat("ridge"+(sea.snow?"s":""),()=>M(sea.snow?0xf4f7fa:0x2d3036,{roughness:.6}))))}
 else G.add(cyl(.12,.22,.5,mat("ridge"+(sea.snow?"s":""),()=>M(sea.snow?0xf4f7fa:0x2d3036)),0,h+.2,0,8));
 return G}

/* ---- pièces de construction ---- */
function gidan(w,d,h){const tx=v3tex();return box(w,h,d,mat("gidan",()=>M(0xbab4a9,{map:tx.stone})),0,h/2,0)}
function hall(L,D,Hw,bays,o){o=o||{};const sea=v3sea(),tx=v3tex(),G=new T.Group(),base=o.base||.8,wood=mat("wood",()=>M(0x6b4426,{roughness:.7})),post=o.red?mat("red",()=>M(0x8b2b20,{roughness:.6})):wood;
 G.add(gidan(L+1.4,D+1.4,base));const top=base+Hw;
 for(let i=0;i<=bays;i++)for(const z of [-D/2,D/2])G.add(cyl(.16,.18,Hw,post,-L/2+i*L/bays,base+Hw/2,z,8));
 if(!o.open){const wall=mat("plaster",()=>M(0xffffff,{map:tx.plaster})),win=mat("paper"+(sea.night?"n":""),()=>M(0xffffff,{map:tx.paper,emissive:sea.night?0xffb347:0x000000,emissiveIntensity:sea.night?1.4:0,emissiveMap:sea.night?tx.paper:null}));
  G.add(box(L,Hw,D-.1,wall,0,base+Hw/2,0));
  for(let i=0;i<bays;i++){if(o.maru&&i===Math.floor(bays/2))continue;const x=-L/2+(i+.5)*L/bays,w=L/bays*.62;
   const p=mesh(new T.PlaneGeometry(w,Hw*.66),win,false);p.position.set(x,base+Hw*.48,D/2-.03);G.add(p);const p2=p.clone();p2.position.z=-D/2+.03;p2.rotation.y=Math.PI;G.add(p2)}
  if(o.maru){const i=Math.floor(bays/2),x=-L/2+(i+.5)*L/bays;G.add(box(L/bays*.92,Hw*.9,.2,mat("dark",()=>M(0x3a2618)),x,base+Hw*.45,D/2-.2))}}
 G.add(box(L+.4,.3,.3,wood,0,top-.15,D/2));G.add(box(L+.4,.3,.3,wood,0,top-.15,-D/2));
 G.add(box(L+1.2,.18,D+1.2,mat("floor",()=>M(0xa0754a)),0,base+.09,0));
 const r=roof(L,D,o.rh||2.1,o.over||1.5,o.up||.95,{dan:o.dan,ridge:o.ridge});r.position.y=top;G.add(r);
 return G}
function lanternM(x,y,z,G,lights){const sea=v3sea(),m=mat("lan"+(sea.night?"n":""),()=>M(0xd8432e,{emissive:sea.night?0xff9a3c:0x000000,emissiveIntensity:sea.night?2.2:0}));
 const l=mesh(new T.SphereGeometry(.32,12,10),m,false);l.scale.y=1.35;l.position.set(x,y,z);G.add(l);G.add(cyl(.02,.02,.5,mat("dark",()=>M(0x3a2618)),x,y+.6,z,4));
 if(sea.night&&lights)lights.push([x,y,z,G])}
function onggi(s){const pts=[];for(let i=0;i<=12;i++){const t=i/12,r=(Math.sin(t*Math.PI)*.42+.18)*(t<.15?(.7+t*2):1)*s;pts.push(new T.Vector2(Math.max(.05,r),t*1.05*s))}
 pts.push(new T.Vector2(.2*s,1.1*s));const G=new T.Group(),sea=v3sea();
 G.add(mesh(new T.LatheGeometry(pts,16),mat("onggi",()=>M(0x4a2817,{roughness:.28,metalness:.05}))));
 G.add(mesh(new T.CylinderGeometry(.26*s,.3*s,.08*s,16),sea.snow?mat("snow",()=>M(0xffffff,{roughness:.9})):mat("onggi",()=>M(0x4a2817,{roughness:.28}))).translateY(1.12*s));return G}
function pine(s){const sea=v3sea(),G=new T.Group(),tm=mat("bark",()=>M(0x7a4528)),lm=mat("pine"+sea.pine,()=>M(sea.pine,{roughness:.95}));
 const tr=cyl(.18*s,.3*s,5*s,tm,0,2.5*s,0,7);tr.rotation.z=.12;G.add(tr);
 [[0,4.2,0,1.9],[.7,5.4,.3,1.6],[-.5,6.4,-.2,1.3],[.2,7.3,0,.9]].forEach(([x,y,z,r])=>{const f=mesh(new T.IcosahedronGeometry(r*s,2),lm);f.scale.y=.42;f.position.set(x*s,y*s,z*s);G.add(f);
  if(sea.snow){const c=mesh(new T.IcosahedronGeometry(r*s*.92,1),mat("snow",()=>M(0xffffff,{flatShading:true})));c.scale.y=.2;c.position.set(x*s,y*s+.25*s,z*s);G.add(c)}});return G}
function leafTree(s,kind){const sea=v3sea(),G=new T.Group();G.add(cyl(.15*s,.25*s,3*s,mat("bark",()=>M(0x7a4528)),0,1.5*s,0,7));
 const col=kind==="cherry"&&(vScene()==="cherry")?0xf6bfd3:sea.leaf;
 if(col!==null)[[0,3.6,0,1.6],[.9,3.2,.4,1.1],[-.8,3.3,-.3,1.2],[.1,4.3,.2,1.1]].forEach(([x,y,z,r])=>{const f=mesh(new T.IcosahedronGeometry(r*s,2),mat("leaf"+col,()=>M(col,{roughness:.95})));f.position.set(x*s,y*s,z*s);G.add(f)});
 if(kind==="kaki"&&(vScene()==="autumn"||sea.snow))for(let i=0;i<9;i++){const f=mesh(new T.SphereGeometry(.16*s,8,6),mat("kaki",()=>M(0xf07c1f,{roughness:.5})),false);f.position.set(Math.cos(i*2.4)*1.3*s,(3+Math.sin(i*1.7)*.9)*s,Math.sin(i*2.4)*1.1*s);G.add(f)}
 return G}
function doldam(len){const tx=v3tex(),G=new T.Group();G.add(box(len,1.4,.8,mat("wallst",()=>M(0xb3a995,{map:tx.wall})),0,.7,0));
 G.add(box(len+.3,.22,1.15,mat("wallcap"+(v3sea().snow?"s":""),()=>M(v3sea().snow?0xf2f5f8:0x3a3d44,{roughness:.7})),0,1.5,0));return G}

/* ---- les 8 bâtiments, selon le niveau ---- */
function v3model(id,lv,lights){const L=Math.max(1,lv),G=new T.Group(),sea=v3sea(),tx=v3tex();
 switch(id){
 case "hanok":G.add(hall(8,4.4,2.6,3));if(L>=2){const w=hall(5,3.6,2.3,2);w.rotation.y=Math.PI/2;w.position.set(6.6,0,2.4);G.add(w)}
  if(L>=3){[-5.6,5.6].forEach(x=>{const d=doldam(3.4);d.position.set(x,0,4.8);G.add(d)});lanternM(-2.2,3.2,2.75,G,lights);lanternM(2.2,3.2,2.75,G,lights);const k=leafTree(.9,"kaki");k.position.set(-6,0,-2.5);G.add(k)}break;
 case "seodang":{G.add(hall(6.2,3.8,2.4,3,{maru:true}));const c=document.createElement("canvas");c.width=192;c.height=64;const g=c.getContext("2d");g.fillStyle="#2b2a28";g.fillRect(0,0,192,64);g.strokeStyle="#b08a3e";g.lineWidth=5;g.strokeRect(3,3,186,58);g.fillStyle="#e6c36a";g.font="bold 40px serif";g.textAlign="center";g.fillText("書堂",96,47);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const p=mesh(new T.PlaneGeometry(1.5,.5),new T.MeshStandardMaterial({map:t,roughness:.6}),false);p.position.set(0,3.05,2.1);G.add(p);
  if(L>=2){const p2=pine(.85);p2.position.set(5.4,0,-1.5);G.add(p2)}if(L>=3){const k=leafTree(.8,"kaki");k.position.set(-5.2,0,1.2);G.add(k)}break}
 case "jeongja":{G.add(hall(3.6,3.6,2.4,1,{open:true,red:true,base:1.1,rh:1.9,over:1.3,up:.9,dan:true,ridge:.06}));
  if(L>=2){const rm=mat("red",()=>M(0x8b2b20));for(const [x,z,ry] of [[0,1.8,0],[0,-1.8,0],[1.8,0,Math.PI/2],[-1.8,0,Math.PI/2]]){const r=box(3.6,.08,.08,rm,x,1.75,z);r.rotation.y=ry;G.add(r)}}
  if(L>=3){lanternM(-1.6,3.1,1.6,G,lights);lanternM(1.6,3.1,1.6,G,lights)}break}
 case "pagoda":{const gm=mat("granite",()=>M(0xc2bdb3,{map:tx.stone,roughness:.95}));G.add(box(5.2,.7,5.2,gm,0,.35,0));G.add(box(4.2,.6,4.2,gm,0,1,0));let y=1.3;const n=1+2*L;
  for(let i=0;i<n;i++){const w=2.6-i*(1.1/n),bh=i===0?1.7:.75;G.add(box(w,bh,w,gm,0,y+bh/2,0));y+=bh;const sl=box(w+1.3,.22,w+1.3,gm,0,y+.11,0);G.add(sl);G.add(box(w+.5,.18,w+.5,gm,0,y+.3,0));y+=.4;
   if(sea.snow)G.add(box(w+1.2,.08,w+1.2,mat("snow",()=>M(0xffffff)),0,y-.15,0))}
  G.add(cyl(.12,.12,1.6,mat("finial",()=>M(0x8d8a82,{roughness:.6})),0,y+.8,0,8));[.3,.6,.9].forEach(h=>G.add(cyl(.28,.28,.08,mat("finial",()=>M(0x8d8a82)),0,y+h,0,10)));break}
 case "pond":{const rx=4.2+L*.8,rz=2.8+L*.5,wm=mat("water"+sea.water,()=>M(sea.water,{roughness:sea.snow?.6:.04,metalness:sea.snow?0:.35,transparent:true,opacity:.95}));
  const w=mesh(new T.CircleGeometry(1,40),wm,false,true);w.rotation.x=-Math.PI/2;w.scale.set(rx,rz,1);w.position.y=.06;G.add(w);
  const sm=mat("rock",()=>M(0x9b958a,{flatShading:true}));for(let i=0;i<34;i++){const a=i/34*Math.PI*2,r=mesh(new T.DodecahedronGeometry(.35+((i*7)%5)*.06,0),sm);r.position.set(Math.cos(a)*(rx+.2),.12,Math.sin(a)*(rz+.2));r.rotation.set(i,i*2,0);G.add(r)}
  if(!sea.snow){const k1=mesh(new T.CapsuleGeometry(.12,.45,4,8),mat("koi1",()=>M(0xf2793a,{roughness:.4})),false),k2=mesh(new T.CapsuleGeometry(.11,.4,4,8),mat("koi2",()=>M(0xfff4ea,{roughness:.4})),false);
   [k1,k2].forEach((k,i)=>{k.rotation.z=Math.PI/2;k.userData.koi=[rx*.5,rz*.5,i*Math.PI];k.position.y=.02;G.add(k)})}
  if(L>=2&&!sea.snow)for(let i=0;i<6;i++){const p=mesh(new T.CircleGeometry(.45,12),mat("lotus",()=>M(0x4f7d3a,{side:T.DoubleSide})),false);p.rotation.x=-Math.PI/2;p.position.set(Math.cos(i*1.9)*rx*.6,.09,Math.sin(i*1.9)*rz*.55);G.add(p);
   if(i%2===0){const f=mesh(new T.ConeGeometry(.18,.3,8),mat("lotusf",()=>M(0xf3b2c8)),false);f.position.set(p.position.x,.25,p.position.z);f.rotation.x=Math.PI;G.add(f)}}
  if(L>=3){const sm2=mat("granite",()=>M(0xc2bdb3,{map:tx.stone}));G.add(box(1.4,.25,rz*2+1.4,sm2,0,.35,0));[-1,1].forEach(s=>G.add(box(1.4,.4,.5,sm2,0,.2,s*(rz+.4))))}
  break}
 case "jangdok":{G.add(gidan(7,3.6,.5));const n=2+L*2;for(let i=0;i<n;i++){const s=i%3===0?1.05:.8,j=onggi(s);j.position.set(-2.7+(i%5)*1.35,.5,(i<5?.7:-.8)+((i*13)%3-1)*.1);G.add(j)}break}
 case "market":{const cols=[0x2f4a7a,0xb5803a,0x7a3b2e,0x4d6b4a];for(let i=0;i<=L;i++){const S2=new T.Group(),x=(i-L/2)*4.2,wood=mat("wood",()=>M(0x6b4426));
   for(const [px,pz] of [[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]])S2.add(cyl(.08,.08,2.4,wood,px,1.2,pz,6));
   const cl=box(3.8,.06,2.8,mat("cloth"+i%4,()=>M(cols[i%4],{roughness:.95})),0,2.45,0);cl.rotation.x=-.12;S2.add(cl);
   S2.add(box(3.2,.12,1.6,mat("floor",()=>M(0xa0754a)),0,.9,.2));for(let k=0;k<3;k++){const b=cyl(.42,.32,.28,mat("basket",()=>M(0xc8a66a)),-1+k,1.1,.3,12);S2.add(b);
    for(let q=0;q<4;q++){const f=mesh(new T.SphereGeometry(.13,8,6),mat("fr"+(k%3),()=>M([0xd9542b,0xe7a33a,0x5f8f3e][k%3],{roughness:.5})),false);f.position.set(-1+k+Math.cos(q*1.6)*.18,1.3,.3+Math.sin(q*1.6)*.18);S2.add(f)}}
   const j=onggi(.7);j.position.set(1.9,0,1.3);S2.add(j);S2.position.x=x;G.add(S2)}break}
 case "gate":{const sh=new T.Shape();sh.moveTo(-6,0);sh.lineTo(6,0);sh.lineTo(6,4.4);sh.lineTo(-6,4.4);sh.lineTo(-6,0);const hole=new T.Path();hole.moveTo(-1.5,0);hole.lineTo(-1.5,2.2);hole.absarc(0,2.2,1.5,Math.PI,0,true);hole.lineTo(1.5,0);hole.lineTo(-1.5,0);sh.holes.push(hole);
  const eg=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});eg.translate(0,0,-2);const st=mat("gatest",()=>{const m=M(0xc2bdb3,{map:tx.stone});m.map.repeat.set(.25,.25);return m});G.add(mesh(eg,st));
  const up=hall(7,2.8,1.9,3,{open:true,red:true,base:4.4,rh:1.6,over:1.5,up:.9,dan:true});up.children[0].visible=false;G.add(up);
  if(L>=2){const up2=hall(5,2,1.4,2,{open:true,red:true,base:7.6,rh:1.4,over:1.3,up:.8,dan:true});up2.children[0].visible=false;G.add(up2)}
  if(L>=3)[[-5.4,0xc8102e],[5.4,0x1f4e9c]].forEach(([x,c])=>{G.add(cyl(.06,.06,5,mat("pole",()=>M(0x555555)),x,6.9,1.2,6));const f=mesh(new T.PlaneGeometry(1.4,.9),mat("flag"+c,()=>M(c,{side:T.DoubleSide,roughness:.9})),false);f.position.set(x+(x<0?-.75:.75),8.8,1.2);f.userData.flag=1;G.add(f)});
  break}}
 return G}

/* ---- étiquette (sprite) ---- */
function label(text,sub,color){const c=document.createElement("canvas"),g=c.getContext("2d");c.width=320;c.height=sub?116:76;g.font="bold 40px 'Noto Sans KR',sans-serif";
 g.fillStyle="rgba(255,255,255,.95)";const r=24;g.beginPath();g.roundRect(4,4,312,c.height-8,r);g.fill();g.strokeStyle=color||"#1f4e9c";g.lineWidth=5;g.stroke();
 g.fillStyle="#1d2330";g.textAlign="center";g.fillText(text,160,sub?50:52);if(sub){g.font="28px sans-serif";g.fillStyle="#5b6372";g.fillText(sub,160,92)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,sizeAttenuation:false}));const k=innerWidth<700?.095:.065;s.scale.set(k,k*c.height/320,1);s.renderOrder=10;return s}

/* ---- décor : ciel, vallée et montagnes, chemins, ruisseau, murets, arbres, particules ---- */
function v3env(){const sea=v3sea(),G=new T.Group(),tx=v3tex();
 // ciel : atmosphère physique avec nuages le jour (Sky de three.js), dégradé étoilé la nuit
 if(SKY&&!sea.night){const sky=new SKY();sky.scale.setScalar(1000);const u=sky.material.uniforms,sc=vScene();
  u.rayleigh.value=sea.snow?2.4:sc==="autumn"?1.2:1.7;u.mieCoefficient.value=sea.snow?.006:.004;u.mieDirectionalG.value=.8;
  if(u.cloudCoverage){u.cloudCoverage.value=sea.snow?.62:sc==="autumn"?.3:.42;u.cloudDensity.value=sea.snow?.55:.45;u.cloudScale.value=.00025}
  const el=T.MathUtils.degToRad(sea.snow?22:sc==="autumn"?24:34),az=T.MathUtils.degToRad(205),sunv=new T.Vector3().setFromSphericalCoords(1,Math.PI/2-el,az);u.sunPosition.value.copy(sunv);
  G.add(sky);G.userData.sky=sky;G.userData.sunv=sunv}
 else{
 const sg=new T.SphereGeometry(420,32,16),cols=[],top=new T.Color(sea.top),hor=new T.Color(sea.hor),p=sg.attributes.position;
 for(let i=0;i<p.count;i++){const h=Math.max(0,p.getY(i)/420),c=hor.clone().lerp(top,Math.pow(h,.6));cols.push(c.r,c.g,c.b)}
 sg.setAttribute("color",new T.Float32BufferAttribute(cols,3));G.add(new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false})))}
 if(sea.night){const sp=[];for(let i=0;i<500;i++){const a=Math.random()*Math.PI*2,e=.15+Math.random()*1.2;sp.push(Math.cos(a)*Math.cos(e)*400,Math.sin(e)*400,Math.sin(a)*Math.cos(e)*400)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(sp,3));G.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})));
  const moon=new T.Mesh(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:0xf6f0d8,fog:false}));moon.position.set(-140,150,-260);G.add(moon)}
 // vallée : plat au centre, collines puis montagnes en anneau (comme Hahoe)
 const noise=(x,z)=>Math.sin(x*.045)*Math.cos(z*.05)*1+Math.sin(x*.11+z*.07)*.5+Math.sin(z*.13-x*.04)*.35;
 const hgt=(x,z)=>{const r=Math.hypot(x,z),k=Math.max(0,r-64);return k*k*.012+(k>0?noise(x,z)*Math.min(1,k/12)*6:0)+(r>150?Math.pow((r-150)/40,1.5)*28*(1+.4*Math.sin(Math.atan2(z,x)*5)):0)};
 const tg=new T.PlaneGeometry(460,460,150,150);tg.rotateX(-Math.PI/2);const tp=tg.attributes.position,tc=[],g0=new T.Color(sea.grass[0]),g1=new T.Color(sea.grass[1]),h0=new T.Color(sea.hill[0]),h1=new T.Color(sea.hill[1]),pk=new T.Color(sea.peak);
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),y=hgt(x,z);tp.setY(i,y);const n=(noise(x*3,z*3)+2)/4;let c=g0.clone().lerp(g1,n);
  if(y>.6)c=h0.clone().lerp(h1,n).lerp(c,Math.max(0,1-y/4));if(y>28)c.lerp(pk,Math.min(1,(y-28)/18));tc.push(c.r,c.g,c.b)}
 tg.setAttribute("color",new T.Float32BufferAttribute(tc,3));tg.computeVertexNormals();
 const gt=ctex(256,256,(g,w,h)=>{g.fillStyle="#d9d9d9";g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=170+Math.random()*85|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,2+Math.random()*3)}},[90,90]);
 const ter=new T.Mesh(tg,new T.MeshStandardMaterial({vertexColors:true,map:gt,roughness:1}));ter.receiveShadow=true;G.add(ter);
 // forêts sur les collines
 const fm=new T.MeshStandardMaterial({color:0xffffff,roughness:1}),cone=new T.ConeGeometry(1,1,8),N=900,inst=new T.InstancedMesh(cone,fm,N),d=new T.Object3D(),base=new T.Color(sea.snow?0x3d5a4c:sea.pine),cc=new T.Color();let n=0;
 const blob=new T.IcosahedronGeometry(1,2),N2=500,inst2=new T.InstancedMesh(blob,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),N2),leafc=new T.Color(sea.leaf===null?0x8a7a66:(vScene()==="cherry"?0x4e7a3a:sea.leaf)).lerp(new T.Color(sea.pine),vScene()==="autumn"?.25:.55);let n2=0;
 for(let i=0;i<N2*3&&n2<N2;i++){const a=Math.random()*Math.PI*2,r=70+Math.random()*90,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hgt(x,z);if(y>26||y<1)continue;const s=1.4+Math.random()*1.6;d.position.set(x,y+s*.9,z);d.scale.set(s,s*.85,s);d.rotation.set(0,0,0);d.updateMatrix();inst2.setMatrixAt(n2,d.matrix);inst2.setColorAt(n2,cc.copy(leafc).offsetHSL((Math.random()-.5)*.05,(Math.random()-.5)*.15,(Math.random()-.5)*.12));n2++}
 inst2.count=n2;if(!sea.snow)G.add(inst2);
 for(let i=0;i<N*3&&n<N;i++){const a=Math.random()*Math.PI*2,r=74+Math.random()*120,x=Math.cos(a)*r,z=Math.sin(a)*r,y=hgt(x,z);if(y>34||y<1.5)continue;const s=.9+Math.random()*1.3;d.position.set(x,y+s*1.1,z);d.scale.set(s,s*2.4,s);d.rotation.y=Math.random()*3;d.updateMatrix();inst.setColorAt(n,cc.copy(base).offsetHSL((Math.random()-.5)*.04,(Math.random()-.5)*.1,(Math.random()-.5)*.1));inst.setMatrixAt(n++,d.matrix)}
 inst.count=n;inst.castShadow=false;G.add(inst);
 if(sea.snow){const cm=new T.MeshStandardMaterial({color:0xffffff,flatShading:true}),i2=new T.InstancedMesh(cone,cm,n);for(let i=0;i<n;i++){inst.getMatrixAt(i,d.matrix);d.matrix.decompose(d.position,d.quaternion,d.scale);d.position.y+=d.scale.y*.25;d.scale.multiplyScalar(.62);d.updateMatrix();i2.setMatrixAt(i,d.matrix)}G.add(i2)}
 // chemins de terre
 const pm=mat("path"+sea.path,()=>M(sea.path,{roughness:1}));const path=(x1,z1,x2,z2,w)=>{const l=Math.hypot(x2-x1,z2-z1),m=mesh(new T.PlaneGeometry(w,l),pm,false,true);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(x2-x1,z2-z1);m.position.set((x1+x2)/2,.03,(z1+z2)/2);G.add(m)};
 path(0,33,0,-3,2.6);path(0,10,-15,8,2);path(0,6,14,6,2);path(0,-2,15,-9,2);path(0,-2,-14,-12,1.8);path(-15,8,-18,6,1.6);
 // ruisseau devant la porte + pont de pierre
 const wm=mat("water"+sea.water,()=>M(sea.water,{roughness:sea.snow?.6:.04,metalness:sea.snow?0:.35,transparent:true,opacity:.95}));const st=new T.Mesh(new T.PlaneGeometry(140,5,1,1),wm);st.rotation.x=-Math.PI/2;st.position.set(0,.05,33);st.receiveShadow=true;G.add(st);
 const sm=mat("granite",()=>M(0xc2bdb3,{map:tx.stone}));G.add(box(3,.5,7,sm,0,.25,33));
 // murets 돌담 en arc (ouverts devant la porte)
 for(let a=0;a<Math.PI*2;a+=.16){const x=Math.sin(a)*31,z=Math.cos(a)*30;if(Math.abs(x)<8&&z>0)continue;const dw=doldam(5.2);dw.position.set(x,0,z);dw.rotation.y=a;G.add(dw)}
 // arbres
 const spots=[[-28,-6],[28,-3],[-24,18],[26,18],[-8,-22],[9,-24],[-27,-18],[25,-18],[-5,22],[20,16],[-30,6],[31,6],[-14,22],[12,-20],[-22,-24],[22,-25]];
 spots.forEach(([x,z],i)=>{const t=i%3===1?leafTree(1+((i*7)%4)*.1,vScene()==="cherry"&&i%2?"cherry":"kaki"):pine(1+((i*5)%4)*.12);t.position.set(x,0,z);t.rotation.y=i;G.add(t)});
 return G}
/* ---- quartiers d'époque autour des remparts : un par étape du voyage (apparaît avec son tampon) ---- */
const ERA3={ganghwa:[-43,-25,.9,"선사 시대","Préhistoire · dolmens et huttes"],gongju:[-21,-46,.4,"백제","Baekje · pagode et tombe royale"],gyeongju:[9,-50,-.2,"신라","Silla · observatoire et tumulus"],
 seoul:[36,-36,-.8,"조선 궁궐","Joseon · le palais royal"],suwon:[51,-3,-1.5,"조선 후기 · 화성","Fin de Joseon · la forteresse de Suwon"],daejeon:[40,26,-2.3,"현대","Corée moderne · la tour Hanbit"],
 busan:[-24,33.4,.15,"임진왜란","Guerre d'Imjin · le bateau-tortue"],jeju:[-50,6,1.7,"탐라","Tamna · les dol hareubang"]};
function eraModel(id){const G=new T.Group(),sea=v3sea(),tx=v3tex(),gm=mat("granite",()=>M(0xc2bdb3,{map:tx.stone,roughness:.95})),rock=mat("rock",()=>M(0x8f897e,{flatShading:true})),grass=mat("mound"+sea.grass[1],()=>M(sea.snow?0xeef3f8:sea.grass[1],{roughness:1})),thatch=mat("thatch"+(sea.snow?"s":""),()=>M(sea.snow?0xf1f4f7:0xb89a5e,{roughness:1,flatShading:true}));
 const hut=(x,z,r)=>{const g=new T.Group();g.add(mesh(new T.ConeGeometry(r,r*1.5,9),thatch).translateY(r*.75));const d=box(.7,1,.1,mat("dark",()=>M(0x3a2618)),0,.5,r*.62);g.add(d);g.position.set(x,0,z);return g};
 const mound=(x,z,r)=>{const m=mesh(new T.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI/2),grass);m.scale.y=.55;m.position.set(x,0,z);return m};
 switch(id){
 case "ganghwa":{G.add(box(.9,2,2.6,rock,-1.3,1,0));G.add(box(.9,2,2.6,rock,1.3,1,0));const cap=box(5.4,.7,4.2,rock,0,2.35,0);cap.rotation.z=.04;G.add(cap);G.add(hut(-6,3,2.2));G.add(hut(5.5,4,1.9));G.add(hut(-2,7,1.7));break}
 case "gongju":{G.add(box(6,.5,6,gm,0,.25,0));let y=.5;for(let i=0;i<5;i++){const w=3.2-i*.35,bh=i===0?1.4:.55;G.add(box(w,bh,w,gm,0,y+bh/2,0));y+=bh;G.add(box(w+2,.16,w+2,gm,0,y+.08,0));y+=.16}
  G.add(cyl(.1,.1,1.2,gm,0,y+.6,0,8));G.add(mound(8,-2,4.2));G.add(box(1.4,1.6,.3,mat("dark",()=>M(0x3a2618)),8,.8,2.1));break}
 case "gyeongju":{const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new T.Vector2(2.6-1.3*Math.pow(t,.9)+ (t>.9?.15:0),t*9))}pts.push(new T.Vector2(.01,9));
  const ch=mesh(new T.LatheGeometry(pts,28),mat("cheom",()=>{const m=M(0xcfc6b2,{map:tx.stone});return m}));G.add(ch);G.add(box(3.4,.5,3.4,gm,0,.25,0));G.add(box(2.3,.5,2.3,gm,0,9.2,0));G.add(box(.9,.9,.2,mat("dark",()=>M(0x2a2018)),0,4.6,2.1));
  G.add(mound(-9,4,5.5));G.add(mound(-3,10,4));G.add(mound(8,7,4.6));break}
 case "seoul":{G.add(box(16,.8,12,gm,0,.4,0));G.add(box(13,.8,9,gm,0,1.2,0));G.add(box(3,.8,2.5,gm,0,.4,7.2));G.add(box(2.4,.8,2,gm,0,1.2,5.6));
  const h=hall(10,5.2,3.4,5,{base:1.6,red:true,rh:2.5,over:2,up:1.1,dan:true});h.children[0].visible=false;G.add(h);
  const r2=roof(8,3.6,1.8,1.6,.9,{dan:true});r2.position.y=1.6+3.4+2.6;G.add(r2);G.add(box(7.6,1.2,4.2,mat("red",()=>M(0x8b2b20)),0,1.6+3.4+2.2,0));
  for(const x of [-6,6]){const hz=new T.Group();hz.add(box(.9,.9,1.4,gm,0,.45,0));hz.add(mesh(new T.SphereGeometry(.55,10,8),gm).translateY(1.2).translateZ(.4));hz.position.set(x,0,8.8);G.add(hz)}break}
 case "suwon":{for(let i=-3;i<=3;i++){if(i===0)continue;G.add(box(4,4.2,3,gm,i*4,2.1,0));for(let k=0;k<2;k++)G.add(box(1.1,.9,3,mat("bricks",()=>M(0x5b5550)),i*4-1+k*2,4.65,0))}
  const sh=new T.Shape();sh.moveTo(-2.4,0);sh.lineTo(2.4,0);sh.lineTo(2.4,5);sh.lineTo(-2.4,5);sh.lineTo(-2.4,0);const hole=new T.Path();hole.moveTo(-1.2,0);hole.lineTo(-1.2,2.3);hole.absarc(0,2.3,1.2,Math.PI,0,true);hole.lineTo(1.2,0);hole.lineTo(-1.2,0);sh.holes.push(hole);
  const eg=new T.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false});eg.translate(0,0,-2);G.add(mesh(eg,gm));const up=hall(4,2.6,1.7,2,{open:true,red:true,base:5,rh:1.5,over:1.2,up:.8,dan:true});up.children[0].visible=false;G.add(up);
  const wd=mat("wood",()=>M(0x6b4426));const cr=new T.Group();[[-1.4,-1],[1.4,-1],[-1.4,1],[1.4,1]].forEach(([x,z])=>{const p=cyl(.1,.12,5,wd,x*.7,2.5,z*.7,6);p.rotation.z=-x*.06;p.rotation.x=z*.06;cr.add(p)});cr.add(box(2.6,.2,.2,wd,0,4.9,0));cr.add(cyl(.02,.02,2.4,mat("dark",()=>M(0x3a2618)),0,3.7,0,4));cr.add(box(1,.7,1,gm,0,2.2,0));cr.position.set(0,0,6);G.add(cr);break}
 case "daejeon":{const steel=mat("steel",()=>M(0xd8dde3,{metalness:.6,roughness:.35}));G.add(cyl(3.2,3.6,1,gm,0,.5,0,24));G.add(cyl(.9,1.3,16,steel,0,9,0,20));
  const sp=mesh(new T.SphereGeometry(2.4,24,16),mat("glass",()=>M(0x8fc2e6,{metalness:.5,roughness:.15,emissive:sea.night?0x3a7ab0:0x000000,emissiveIntensity:sea.night?.8:0})));sp.position.y=16.5;G.add(sp);
  const ring=mesh(new T.TorusGeometry(3.2,.18,8,40),steel);ring.position.y=16.5;ring.rotation.x=Math.PI/2.4;G.add(ring);G.add(cyl(.12,.05,5,steel,0,21.4,0,8));
  const dome=mesh(new T.SphereGeometry(3.2,24,12,0,Math.PI*2,0,Math.PI/2),mat("dome",()=>M(0xf2f2f2,{roughness:.4})));dome.position.set(7,0,3);G.add(dome);break}
 case "busan":{const hull=new T.Group(),wd=mat("hull",()=>M(0x6b4426,{roughness:.8}));hull.add(box(9,1.4,3.4,wd,0,.7,0));const bow=box(2,1.4,3.4,wd,5,.7,0);bow.rotation.y=0;hull.add(bow);
  const shell=mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),mat("shell",()=>M(0x5a4a3a,{flatShading:true,roughness:.9})));shell.scale.set(5,1.6,1.9);shell.position.y=1.4;hull.add(shell);
  for(let i=0;i<26;i++){const sp=mesh(new T.ConeGeometry(.08,.5,5),mat("dark",()=>M(0x3a2618)),false);const a=i/26*Math.PI*2;sp.position.set(Math.cos(a)*3.8,2.2+Math.sin(i)*.2,Math.sin(a)*1.3);hull.add(sp)}
  const head=box(1,1,.9,mat("red",()=>M(0x8b2b20)),6.2,1.8,0);hull.add(head);for(let i=0;i<8;i++){const o=box(.12,.12,2.6,wd,-3.5+i,.6,i%2?2.6:-2.6);o.rotation.x=(i%2?.5:-.5);hull.add(o)}
  hull.position.y=-.2;hull.userData.bob=1;G.add(hull);break}
 case "jeju":{const ba=mat("basalt",()=>M(0x3a3836,{flatShading:true,roughness:1}));
  const har=(x,z)=>{const g=new T.Group();g.add(cyl(.55,.7,2.2,ba,0,1.1,0,10));g.add(mesh(new T.SphereGeometry(.75,12,10),ba).translateY(2.7));const hat=cyl(.55,.75,.5,ba,0,3.4,0,12);g.add(hat);g.add(mesh(new T.SphereGeometry(.2,8,6),ba).translateY(2.6).translateZ(.72));g.position.set(x,0,z);return g};
  G.add(har(-1.8,3));G.add(har(1.8,3));G.add(hut(0,-3,2.6));for(let a=0;a<Math.PI*2;a+=.42){const r=box(1.6,1,.6,ba,Math.cos(a)*7,.5,Math.sin(a)*7);r.rotation.y=-a;if(Math.sin(a)<.85)G.add(r)}break}}
 return G}
function v3era(){const G=new T.Group();for(const id of Object.keys(ERA3)){const [x,z,ry,ko,fr]=ERA3[id],st=(typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null),on=typeof hasStamp==="function"&&hasStamp(id),E=new T.Group();E.userData.era=id;E.position.set(x,0,z);E.rotation.y=ry;
  if(on){E.add(eraModel(id));const l=label(ko,fr.split(" · ")[0],"#8b2b20");l.position.set(0,id==="daejeon"?25:id==="gyeongju"?13:id==="seoul"?13:11,0);l.scale.multiplyScalar(1.05);E.add(l)}
  else{E.add(cyl(.12,.12,2.4,mat("wood",()=>M(0x6b4426)),0,1.2,0,6));const b=box(2.4,1.1,.12,mat("sign",()=>M(0xc8a66a)),0,2.2,0);E.add(b);const l=label("🔒 "+ko,st?`tampon de ${st.ko}`:"",'#8a8f99');l.position.set(0,5,0);l.scale.multiplyScalar(.85);E.add(l)}
  G.add(E)}return G}
function v3particles(){const sc=vScene(),sea=v3sea();if(!(sea.snow||sc==="cherry"||sc==="autumn"))return null;const n=sea.snow?900:260,p=[],v=[];
 for(let i=0;i<n;i++){p.push((Math.random()-.5)*90,Math.random()*40,(Math.random()-.5)*90);v.push(.6+Math.random())}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));const P=new T.Points(g,new T.PointsMaterial({color:sea.snow?0xffffff:sc==="cherry"?0xf7b8cf:0xd9642b,size:sea.snow?.25:.35,transparent:true,opacity:.9,depthWrite:false}));P.userData.v=v;return P}

/* ---- scène, caméra, contrôles ---- */
function v3init(){const r=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=T.VSMShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.5,1200);V3={r,sc,cam,th:.42,ph:.98,rad:innerWidth<700?135:110,tgt:new T.Vector3(0,1,4),env:null,vil:null,sel:null,selId:null,sig:"",esig:"",ptr:new Map(),moved:0,last:performance.now(),idle:0,t0:performance.now(),tl:performance.now()};
 const hemi=new T.HemisphereLight(0xffffff,0x444444,1),sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<800?1024:2048,innerWidth<800?1024:2048);
 Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:10,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=5;sun.shadow.blurSamples=10;sun.position.set(-50,80,45);sc.add(hemi,sun,sun.target);V3.hemi=hemi;V3.sun=sun;
 const c=r.domElement;c.className="v3canvas";c.style.touchAction="none";
 c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);V3.ptr.set(e.pointerId,[e.clientX,e.clientY]);V3.moved=0;V3.idle=0});
 c.addEventListener("pointermove",e=>{if(!V3.ptr.has(e.pointerId))return;const [px,py]=V3.ptr.get(e.pointerId),dx=e.clientX-px,dy=e.clientY-py;V3.ptr.set(e.pointerId,[e.clientX,e.clientY]);V3.moved+=Math.abs(dx)+Math.abs(dy);V3.idle=0;
  if(V3.ptr.size===1){V3.th-=dx*.006;V3.ph=Math.min(1.32,Math.max(.42,V3.ph-dy*.005))}
  else if(V3.ptr.size===2){const [a,b]=[...V3.ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(V3.pd)V3.rad=Math.min(175,Math.max(22,V3.rad*V3.pd/d));V3.pd=d}});
 const up=e=>{const tap=V3.ptr.size===1&&V3.moved<8;V3.ptr.delete(e.pointerId);if(V3.ptr.size<2)V3.pd=0;if(tap)v3pick(e)};
 c.addEventListener("pointerup",up);c.addEventListener("pointercancel",e=>{V3.ptr.delete(e.pointerId);V3.pd=0});
 c.addEventListener("wheel",e=>{e.preventDefault();V3.rad=Math.min(175,Math.max(22,V3.rad*(1+Math.sign(e.deltaY)*.08)));V3.idle=0},{passive:false});
 V3.ro=new ResizeObserver(()=>v3size());}
function v3size(){const el=V3.r.domElement.parentElement;if(!el)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;V3.r.setSize(w,h,false);V3.cam.aspect=w/h;V3.cam.updateProjectionMatrix()}
function v3pick(e){const c=V3.r.domElement,b=c.getBoundingClientRect(),m=new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),rc=new T.Raycaster();rc.setFromCamera(m,V3.cam);
 const tg=(V3.vil?V3.vil.children:[]).concat(V3.era?V3.era.children:[]),hit=rc.intersectObjects(tg,true).find(h=>{let o=h.object;while(o&&!o.userData.bid&&!o.userData.era)o=o.parent;return o});if(!hit)return;let o=hit.object;while(!o.userData.bid&&!o.userData.era)o=o.parent;
 const s=cur();if(s.v!=="village")return;if(o.userData.era){s.era=o.userData.era}else{s.sel=o.userData.bid;s.era=null}try{sfx("next")}catch(x){}s.keepScroll=true;render();s.keepScroll=false;
 const p=document.querySelector(".vpanel");if(p&&innerWidth<1100)p.scrollIntoView({behavior:"smooth",block:"nearest"})}
function v3build(sel){const sea=v3sea(),esig=vScene();
 if(V3.esig!==esig){V3.erasig=null;if(V3.env)V3.sc.remove(V3.env);if(V3.pt)V3.sc.remove(V3.pt);V3.env=v3env();V3.sc.add(V3.env);V3.pt=v3particles();if(V3.pt)V3.sc.add(V3.pt);V3.esig=esig;
  V3.sc.fog=new T.Fog(sea.fog,90,sea.night?300:420);V3.hemi.color.set(sea.hemi[0]);V3.hemi.groundColor.set(sea.hemi[1]);V3.hemi.intensity=sea.hemi[2];V3.sun.color.set(sea.sun[0]);V3.sun.intensity=sea.sun[1];
  if(sea.night)V3.sun.position.set(-60,90,-70);else if(V3.env.userData.sunv)V3.sun.position.copy(V3.env.userData.sunv).multiplyScalar(120);else V3.sun.position.set(-50,80,45);
  V3.r.toneMappingExposure=sea.exp*(V3.env.userData.sky?.55:1);
  if(V3.envRT){V3.envRT.dispose();V3.envRT=null}V3.sc.environment=null;
  if(V3.env.userData.sky){const ps=new T.PMREMGenerator(V3.r),tmp=new T.Scene(),sk=V3.env.userData.sky.clone();tmp.add(sk);V3.envRT=ps.fromScene(tmp,0,1,2000);ps.dispose();V3.sc.environment=V3.envRT.texture;V3.sc.environmentIntensity=.55;V3.hemi.intensity=sea.hemi[2]*.45}
  V3.sig=""}
 const esig2=esig+Object.keys((S.voy&&S.voy.st)||{}).sort().join("");if(V3.erasig!==esig2){if(V3.era)V3.sc.remove(V3.era);V3.era=v3era();V3.sc.add(V3.era);V3.erasig=esig2}
 const now=Date.now(),sig=esig+"|"+Object.keys(BLD).map(id=>{const x=vil().b[id];return id+bLv(id)+(bBusy(id)?"b"+(x&&x.lv):"")+(typeof bldLocked==="function"&&bldLocked(id)?"L":"")+(id==="market"&&bLv(id)&&!bBusy(id)&&mktStock()>0?"c":"")}).join(",");
 if(V3.sig!==sig){if(V3.vil){V3.sc.remove(V3.vil);V3.vil.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose()})}const G=new T.Group(),lights=[];
  for(const id of Object.keys(BLD)){const [x,z,ry]=V3POS[id],lv=bLv(id),busy=bBusy(id),xx=vil().b[id],B=new T.Group();B.userData.bid=id;B.position.set(x,0,z);B.rotation.y=ry;
   if(lv||busy){const m=v3model(id,Math.max(1,busy?xx.lv:lv),lights);B.add(m);if(busy){const sp=mat("scaf",()=>M(0xb08850));const bb=new T.Box3().setFromObject(m),sz=bb.getSize(new T.Vector3());
     for(const sx of [-1,1])for(const sz2 of [-1,1])B.add(box(.12,sz.y+1,.12,sp,sx*(sz.x/2+.4),(sz.y+1)/2,sz2*(sz.z/2+.4)));for(const h of [1.4,3,4.6])if(h<sz.y+1){B.add(box(sz.x+1,.1,.1,sp,0,h,sz.z/2+.4));B.add(box(sz.x+1,.1,.1,sp,0,h,-sz.z/2-.4))}
     const l=label("🔨 "+fmtLeft(xx.until-now),BLD[id][0],"#e0b93f");l.position.set(0,sz.y+3,0);B.add(l)}}
   else{const ring=mesh(new T.RingGeometry(3.2,3.6,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,side:T.DoubleSide}),false,false);ring.rotation.x=-Math.PI/2;ring.position.y=.06;B.add(ring);
    const pad=mesh(new T.CircleGeometry(3.2,40),new T.MeshStandardMaterial({color:0x8a6a44,transparent:true,opacity:.35}),false,true);pad.rotation.x=-Math.PI/2;pad.position.y=.05;B.add(pad);
    const locked=typeof bldLocked==="function"&&bldLocked(id),l=label(locked?"🔒 "+BLD[id][0]:"＋ "+BLD[id][0],BLD[id][1],locked?"#8a8f99":"#2e8b57");l.position.set(0,2.4,0);B.add(l)}
   if(id==="market"&&lv&&!busy&&mktStock()>0){const coin=cyl(.9,.9,.2,mat("gold",()=>M(0xf2c14e,{metalness:.8,roughness:.3,emissive:0x553300})),0,7,0,24);coin.rotation.x=Math.PI/2;coin.userData.spin=1;B.add(coin)}
   G.add(B)}
  lights.slice(0,8).forEach(([x,y,z,o])=>{const L=new T.PointLight(0xffa64d,10,16,2);o.updateMatrixWorld(true);L.position.set(x,y,z);o.add(L)});
  if(sea.night)[[-3,24],[3,24],[-3,10],[3,10]].forEach(([x,z])=>{const g=new T.Group();g.add(cyl(.08,.08,2.6,mat("wood",()=>M(0x6b4426)),0,1.3,0,6));lanternM(0,2.9,0,g,null);const L=new T.PointLight(0xffa64d,8,14,2);L.position.set(0,2.9,0);g.add(L);g.position.set(x,0,z);G.add(g)});
  V3.vil=G;V3.sc.add(G);V3.sig=sig;V3.selId=null}
 if(V3.selId!==sel){if(V3.sel&&V3.sel.parent)V3.sel.parent.remove(V3.sel);const B=V3.vil.children.find(b=>b.userData.bid===sel);
  if(B){const r=mesh(new T.RingGeometry(4.6,5.1,48),new T.MeshBasicMaterial({color:0xffd33d,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}),false,false);r.rotation.x=-Math.PI/2;r.position.y=.08;r.userData.pulse=1;B.add(r);V3.sel=r;
   V3.goal=new T.Vector3(B.position.x*.6,1,B.position.z*.6+2)}V3.selId=sel}}
function v3focusEra(id){if(!V3||!ERA3[id])return;const [x,z]=ERA3[id];V3.goal=new T.Vector3(x*.85,1,z*.85);V3.rad=Math.min(V3.rad,70);V3.idle=0;V3.th=Math.atan2(x,z)}
function v3loop(){if(!V3||!V3.r.domElement.isConnected){V3&&(V3.running=false);return}requestAnimationFrame(v3loop);if(V3.env&&V3.env.userData.sky&&V3.env.userData.sky.material.uniforms.time)V3.env.userData.sky.material.uniforms.time.value=performance.now()/1000;const nowp=performance.now(),dt=Math.min(.05,(nowp-V3.tl)/1000),t=(nowp-V3.t0)/1000;V3.tl=nowp;V3.idle+=dt;
 if(V3.goal){V3.tgt.lerp(V3.goal,.04);if(V3.tgt.distanceTo(V3.goal)<.05)V3.goal=null}
 if(V3.idle>6&&!V3.ptr.size)V3.th+=dt*.03; // rotation lente quand on ne touche à rien
 const c=V3.cam,sp=Math.sin(V3.ph);c.position.set(V3.tgt.x+V3.rad*sp*Math.sin(V3.th),V3.tgt.y+V3.rad*Math.cos(V3.ph),V3.tgt.z+V3.rad*sp*Math.cos(V3.th));c.lookAt(V3.tgt);
 if(V3.vil)V3.vil.traverse(o=>{const u=o.userData;if(u.koi){const [a,b,p]=u.koi,ang=t*.5+p;o.position.x=Math.cos(ang)*a;o.position.z=Math.sin(ang)*b;o.rotation.y=-ang}
  else if(u.spin){o.rotation.z=t*2;o.position.y=7+Math.sin(t*2)*.3}else if(u.pulse){o.material.opacity=.55+Math.sin(t*4)*.35}else if(u.flag){o.rotation.y=Math.sin(t*3+o.position.x)*.25}});
 if(V3.era)V3.era.traverse(o=>{if(o.userData.bob){o.position.y=-.2+Math.sin(t*1.3)*.12;o.rotation.z=Math.sin(t)*.03}});
 if(V3.pt){const p=V3.pt.geometry.attributes.position,v=V3.pt.userData.v;for(let i=0;i<p.count;i++){let y=p.getY(i)-v[i]*dt*(v3sea().snow?2.2:1.4);if(y<0)y=40;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t+i)*dt*.6)}p.needsUpdate=true}
 V3.r.render(V3.sc,c)}
function v3dMount(el,sel){if(!el)return;
 if(!V3load)V3load=Promise.all([import("./lib/three.module.js"),import("./lib/Sky.js").catch(()=>null)]).then(([m,k])=>{T=m;SKY=k&&k.Sky;v3init()}).catch(err=>{console.warn(err);V3FAIL=true;try{render()}catch(e){}});
 V3load.then(()=>{if(!V3||!el.isConnected)return;const w=el.querySelector(".v3dload");if(w)w.remove();
  if(!el.querySelector(".v3ui")){el.insertAdjacentHTML("beforeend",`<div class="v3ui"><button data-v3z="-1" aria-label="Zoomer">＋</button><button data-v3z="1" aria-label="Dézoomer">－</button><button data-v3z="0" aria-label="Recentrer">⟲</button></div>`)}if(V3.r.domElement.parentElement!==el){el.appendChild(V3.r.domElement);V3.ro.disconnect();V3.ro.observe(el)}v3size();
  try{v3build(sel);const s=cur();if(s.era&&s.era!==V3.focused){v3focusEra(s.era);V3.focused=s.era}else if(!s.era)V3.focused=null}catch(e){console.error(e);V3FAIL=true;render();return}if(!V3.running){V3.running=true;V3.tl=performance.now();v3loop()}})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3d]");if(!b)return;e.stopPropagation();S.cfg.v2d=b.dataset.v3d==="0";save();const s=cur();s.keepScroll=true;render();s.keepScroll=false},true);

function eraPanel(s){if(!v3dOn())return "";const ids=Object.keys(ERA3),chips=ids.map(id=>{const [,,,ko]=ERA3[id],on=typeof hasStamp==="function"&&hasStamp(id);return `<button class="chip" aria-pressed="${s.era===id}" data-era="${id}">${on?"":"🔒 "}${ko}</button>`}).join("");
 let box="";if(s.era&&ERA3[s.era]){const id=s.era,[,,,ko,fr]=ERA3[id],st=typeof VOY!=="undefined"?VOY.find(v=>v.id===id):null,on=hasStamp(id);
  box=`<section class="vpanel"><div class="vph"><b class="ko">${ko}</b><span>${fr}</span></div>${st?`<p class="count">${st.era}</p>`:""}${on&&st?st.t.slice(0,3).map(([k,f])=>`<p><span class="ko">${k}</span><br><small class="count">${f}</small></p>`).join(""):`<p class="count">🔒 Gagne le tampon de <b class="ko">${st?st.ko:""}</b> dans le voyage pour faire apparaître ce quartier.</p>`}<div class="actions"><button class="btn ghost" data-act="voyage">🧭 여행 · ${on?"Revoir l'étape":"Aller au voyage"}</button><button class="btn ghost" data-era="">✕ Fermer</button></div></section>`}
 return `<section><h2><span class="ko">시대</span> · Les époques autour du village</h2><div class="chips">${chips}</div><p class="count">Chaque tampon du voyage fait apparaître un quartier d'une époque de l'histoire coréenne autour des remparts. Touche-le dans la 3D ou ici.</p></section>${box}`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-v3z]");if(!b||!V3)return;e.stopPropagation();const z=+b.dataset.v3z;V3.idle=0;
 if(z===0){V3.goal=new T.Vector3(0,1,4);V3.rad=innerWidth<700?135:110;V3.ph=.98;const s=cur();s.era=null}else V3.rad=Math.min(175,Math.max(22,V3.rad*(z>0?1.25:.8)))},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-era]");if(!b)return;e.stopPropagation();const s=cur();s.era=b.dataset.era||null;if(!s.era&&V3){V3.goal=new T.Vector3(0,1,4)}s.keepScroll=true;render();s.keepScroll=false},true);
window.eraPanel=eraPanel;window.v3dOn=v3dOn;window.v3dMount=v3dMount;window.webglOK=webglOK;window.v3dState=()=>V3;
})();
