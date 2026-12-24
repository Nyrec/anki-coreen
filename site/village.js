/* ---------- 까치 마을 · le village de 까치 (façon Clash of Clans) ----------
   Bâtiments à construire puis améliorer (3 niveaux) avec des 엽전 ; chaque chantier prend un vrai temps
   et occupe un ouvrier (1 au départ, un 2e s'achète). « Finir maintenant » coûte des 엽전.
   Le marché (시장) produit des 엽전 pour chaque jour où tu travailles ton coréen ; on les récolte d'un geste.
   État : S.vil = {b:{id:{lv,until,t0,r}}, bu:nb ouvriers, coll:{horodatage:montant}, sc:décor}. */
const BLD={
 hanok:["한옥","Maison hanok","Là où vit 까치 : poutres de bois, murs blancs et toit de tuiles 기와.",[150,400,900],[5,60,360],[200,140]],
 market:["시장","Marché","Rapporte des 엽전 chaque jour où tu travailles ton coréen : récolte-les ici.",[300,700,1500],[10,120,480],[96,176]],
 seodang:["서당","École du village","Les enfants du village y récitent le 천자문, comme toi tes cartes.",[250,600,1200],[10,90,360],[306,176]],
 jeongja:["정자","Pavillon","Un pavillon ouvert pour lire au frais, au bord de l'eau.",[200,500,1000],[5,60,240],[104,98]],
 pagoda:["탑","Pagode de pierre","Une pagode comme au temple Bulguksa : un étage de plus à chaque niveau.",[400,900,1800],[15,180,600],[300,92]],
 pond:["연못","Étang aux carpes","Des carpes koï, des lotus, puis un petit pont.",[150,350,800],[5,45,240],[204,232]],
 jangdok:["장독대","Terrasse aux jarres","Kimchi, doenjang et gochujang y mûrissent au soleil.",[100,250,600],[5,30,180],[44,140]],
 gate:["성문","Porte de la ville","Une grande porte comme 숭례문 à Séoul, l'entrée du village.",[500,1200,2500],[20,240,720],[360,140]]};
const MKT_RATE=[0,15,30,50],MKT_CAP=3,BUILDER2=800;
const BEMO={hanok:"🏡",market:"🪙",seodang:"📜",jeongja:"📖",pagoda:"☸️",pond:"🐟",jangdok:"🏺",gate:"🏯"};
function vil(){S.vil=S.vil||{};const v=S.vil;v.b=v.b||{};v.bu=v.bu||1;v.coll=v.coll||{};return v}
function mergeVil(a,b){a=a||{};b=b||{};const o={b:{},bu:Math.max(a.bu||1,b.bu||1),coll:Object.assign({},b.coll||{},a.coll||{}),sc:(a.scu||0)>=(b.scu||0)?a.sc:b.sc,scu:Math.max(a.scu||0,b.scu||0)};
  for(const id of new Set([...Object.keys(a.b||{}),...Object.keys(b.b||{})])){const x=(a.b||{})[id],y=(b.b||{})[id];
    if(!x||!y){o.b[id]=Object.assign({},x||y);continue}
    const w=x.lv!==y.lv?(x.lv>y.lv?x:y):((x.until||0)<=(y.until||0)?x:y);o.b[id]=Object.assign({},w,{r:Math.max(x.r||0,y.r||0),t0:Math.min(x.t0||Infinity,y.t0||Infinity)})}
  return o}
const bLv=id=>{const x=vil().b[id];if(!x)return 0;return x.until>Date.now()?x.lv-1:x.lv};
const bBusy=id=>{const x=vil().b[id];return !!(x&&x.until>Date.now())};
const buildersBusy=()=>Object.keys(BLD).filter(bBusy).length;
const villageLv=()=>Object.keys(BLD).reduce((s,id)=>s+bLv(id),0);
function vilSpent(){const v=vil();let n=0;for(const id in v.b){const x=v.b[id];for(let l=0;l<x.lv;l++)n+=BLD[id]?BLD[id][3][l]:0;n+=x.r||0}return n+(v.bu-1)*BUILDER2}
const vilCollected=()=>Object.values(vil().coll).reduce((x,n)=>x+n,0);
// Production du marché : pour chaque jour travaillé depuis sa construction, selon son niveau actuel ; plafond de 3 jours en stock.
function mktStock(){const x=vil().b.market;if(!x||!bLv("market"))return 0;const lv=bLv("market"),from=Math.floor((x.done||x.until||x.t0||Date.now())/DAY)+1;let n=0;
  for(let d=from;d<=today();d++)if(dayOn(dstr(d)))n+=MKT_RATE[lv];
  return Math.max(0,Math.min(n-vilCollected(),MKT_RATE[lv]*MKT_CAP))}
const fmtLeft=ms=>{const m=Math.ceil(ms/6e4);return m>=60?Math.floor(m/60)+" h "+(m%60?String(m%60).padStart(2,"0"):""):m+" min"};
const rushCost=ms=>Math.max(5,Math.ceil(ms/6e4/3));
// État court d'un bâtiment (étiquettes de la 3D, liste des bâtiments)
function bState(id){const lv=bLv(id),x=vil().b[id];
  if(bBusy(id))return {t:`🔨 niveau ${x.lv} · ${fmtLeft(x.until-Date.now())}`,c:"busy"};
  if(lv<3&&typeof bldLocked==="function"&&bldLocked(id))return {t:"🔒 tampon du voyage",c:"lock"};
  if(!lv)return {t:"🏗 à construire",c:"new"};
  if(id==="market"&&mktStock())return {t:`🪙 ${mktStock()} à récolter`,c:"gold"};
  return {t:`niveau ${lv}/3`,c:""}}
// Dans la 3D : la fiche du bâtiment choisi, ou la liste de tous les bâtiments
function v3Dir(k){const eras=typeof v3dEras==="function"?v3dEras():[];
  const rows=Object.keys(BLD).map(id=>{const b=BLD[id],st=bState(id);return `<button class="v3drow ${st.c}" data-v3go="${id}"><i>${BEMO[id]}</i><span><b><span class="ko">${b[0]}</span> · ${b[1]}</b><small>${b[2]}</small><em>${st.t}</em></span><span class="go">›</span></button>`}).join("");
  const er=eras.map(e=>`<button class="v3drow${e.on?"":" lock"}" data-v3go="era:${e.id}"><i>${e.on?e.ic:"🔒"}</i><span><b><span class="ko">${e.ko}</span> · ${e.fr}</b><small>${e.on?e.era:`Apparaît avec le tampon de ${e.st} (voyage).`}</small></span><span class="go">›</span></button>`).join("");
  return `<div class="v3sheet${k||""}" role="dialog" aria-label="Les bâtiments du village"><div class="v3sh"><b>🏛 <span class="ko">건물</span> · Les bâtiments</b><button class="v3x" data-v3dir="0" aria-label="Fermer">✕</button></div><div class="v3sb"><p class="count">Touche un bâtiment : la caméra y va et sa fiche s'ouvre.</p>${rows}${er?`<h3><span class="ko">시대</span> · Les quartiers d'époque</h3>${er}`:""}<p class="count">🏠 Les autres maisons sont celles des villageois : elles font partie du décor.</p></div></div>`}

// Une ligne par bâtiment, avec son bouton : tout se fait sans toucher la carte.
function vRow(id,bal,free){const b=BLD[id],lv=bLv(id),x=vil().b[id],busy=bBusy(id);let btn,info;
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);info=`🔨 niveau ${x.lv} dans ${fmtLeft(left)}`;btn=`<button class="mini" data-vact="rush" data-id="${id}" ${bal>=rc?"":"disabled"}>⚡ ${rc} ${COIN}</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(id)){const st=BLDNEED[id];info=`🔒 tampon de ${st.ko} (${st.fr})`;btn=`<button class="mini" data-act="voyage">🧭 Voyage</button>`}
  else if(lv<3){const c=b[3][lv];info=lv?`niveau ${lv}/3 · améliorer : ${c} ${COIN}`:`à construire : ${c} ${COIN} · ${fmtLeft(b[4][lv]*6e4)}`;btn=`<button class="mini${bal>=c&&free>0?" on":""}" data-vact="up" data-id="${id}" ${bal>=c&&free>0?"":"disabled"}>${lv?"⬆ Améliorer":"🏗 Construire"}</button>`}
  else{info="niveau 3/3 ✓";btn=""}
  if(id==="market"&&lv&&!busy&&mktStock())btn=`<button class="mini on" data-vact="collect" data-id="market">🪙 Récolter ${mktStock()}</button>`+btn;
  return `<div class="setrow"><span>${BEMO[id]} <b class="ko">${b[0]}</b> · ${b[1]}<small>${info}</small></span><span class="stepper"><button class="mini" data-vb="${id}" aria-label="Voir sur la carte">👁</button>${btn}</span></div>`}
/* ---- dessins des bâtiments (base au point 0,0) ---- */
/* ---- dessins des bâtiments, style village hanok réaliste (21 déc.) : base au point 0,0 ---- */
let VSC="spring";
const VNIGHT=()=>VSC==="night",VSNOW=()=>VSC==="winter";
// Toit de tuiles 기와 en croupe (팔작지붕) : avant-toit courbe aux coins relevés, faîtage, ombre sous l'avant-toit.
function giwa(w,y,h,o){o=o||{};const c=o.c||"url(#vTile)",ed=o.edge||"#2c2f36";
  const p=`M${-w-7} ${y-6} Q${-w*.55} ${y+3} 0 ${y+3} Q${w*.55} ${y+3} ${w+7} ${y-6} Q${w*.8} ${y-h*.45} ${w*.58} ${y-h} L${-w*.58} ${y-h} Q${-w*.8} ${y-h*.45} ${-w-7} ${y-6}Z`;
  return `<path d="M${-w+3} ${y+2} Q0 ${y+7} ${w-3} ${y+2} L${w-3} ${y+6} Q0 ${y+11} ${-w+3} ${y+6}Z" fill="rgba(0,0,0,.28)"/>`
   +(o.dc?`<path d="M${-w+4} ${y+3} Q0 ${y+7} ${w-4} ${y+3} L${w-4} ${y+6} Q0 ${y+10} ${-w+4} ${y+6}Z" fill="url(#vDan)"/>`:"")
   +`<path d="${p}" fill="${c}" stroke="${ed}" stroke-width="1.2"/><path d="${p}" fill="url(#vRoofSh)"/>`
   +`<path d="M${-w-7} ${y-6} Q${-w*.55} ${y+3} 0 ${y+3} Q${w*.55} ${y+3} ${w+7} ${y-6}" stroke="#1d2026" stroke-width="2.2" fill="none"/>`
   +`<path d="M${-w*.62-4} ${y-h-4} Q${-w*.6} ${y-h+1} ${-w*.5} ${y-h} L${w*.5} ${y-h} Q${w*.6} ${y-h+1} ${w*.62+4} ${y-h-4}" stroke="#23262c" stroke-width="4" fill="none" stroke-linecap="round"/>`
   +(VSNOW()?`<path d="M${-w*.56} ${y-h+1} L${w*.56} ${y-h+1} Q${w*.75} ${y-h*.5} ${w+4} ${y-7} Q${w*.5} ${y-1} 0 ${y-1} Q${-w*.5} ${y-1} ${-w-4} ${y-7} Q${-w*.75} ${y-h*.5} ${-w*.56} ${y-h+1}Z" fill="#f7fbff" opacity=".92"/>`:"")}
// Socle de pierre (기단)
const gidan=(w,h)=>`<rect x="${-w}" y="${-h}" width="${2*w}" height="${h+2}" fill="url(#vStone)" stroke="#6d6a64" stroke-width=".8"/><path d="M${-w} ${-h} h${2*w}" stroke="#a9a59c" stroke-width="1.2"/>`;
// Façade : murs blanchis, poteaux de bois, fenêtres à croisillons 창호 (allumées la nuit)
function facade(w,y0,h,bays){const bw=2*w/bays,win=VNIGHT()?"#ffd77a":"#efe4cc";let g=`<rect x="${-w}" y="${y0-h}" width="${2*w}" height="${h}" fill="#f1ebdf"/>`;
  for(let i=0;i<bays;i++){const x=-w+i*bw;g+=`<rect x="${x+bw*.18}" y="${y0-h*.82}" width="${bw*.64}" height="${h*.62}" fill="${win}" stroke="#5b3a20" stroke-width="1"/><path d="M${x+bw*.5} ${y0-h*.82} v${h*.62} M${x+bw*.18} ${y0-h*.51} h${bw*.64}" stroke="#7a5533" stroke-width=".7"/>`}
  for(let i=0;i<=bays;i++)g+=`<rect x="${-w+i*bw-1.6}" y="${y0-h}" width="3.2" height="${h}" fill="#6b4426"/>`;
  return g+`<rect x="${-w}" y="${y0-h}" width="${2*w}" height="2.6" fill="#6b4426"/>`+(VNIGHT()?`<rect x="${-w}" y="${y0-h}" width="${2*w}" height="${h}" fill="rgba(255,200,90,.08)"/>`:"")}
// Muret de pierres sèches (돌담) avec chaperon de tuiles
const doldam=(x1,x2,y)=>`<rect x="${x1}" y="${y-9}" width="${x2-x1}" height="9" fill="url(#vWall)"/><path d="M${x1-2} ${y-9} h${x2-x1+4} l-2 -3 h${-(x2-x1)}z" fill="#3a3d44"/>`;
const onggi=(x,y,s)=>`<ellipse cx="${x}" cy="${y+1}" rx="${7*s}" ry="${2*s}" fill="rgba(0,0,0,.25)"/><path d="M${x-4*s} ${y} Q${x-8*s} ${y-7*s} ${x-5*s} ${y-12*s} L${x+5*s} ${y-12*s} Q${x+8*s} ${y-7*s} ${x+4*s} ${y}Z" fill="url(#vOnggi)"/><ellipse cx="${x}" cy="${y-12.5*s}" rx="${5.4*s}" ry="${1.8*s}" fill="#3b2213"/><ellipse cx="${x-2*s}" cy="${y-8*s}" rx="${1.2*s}" ry="${2.6*s}" fill="rgba(255,255,255,.35)"/>${VSNOW()?`<ellipse cx="${x}" cy="${y-13.2*s}" rx="${5*s}" ry="${1.6*s}" fill="#fff"/>`:""}`;
const lantern=(x,y)=>`<path d="M${x} ${y-8} v3" stroke="#333" stroke-width=".8"/><ellipse cx="${x}" cy="${y}" rx="3.4" ry="4.6" fill="${VNIGHT()?"#ffcc66":"#d8432e"}"/>${VNIGHT()?`<circle cx="${x}" cy="${y}" r="9" fill="rgba(255,190,90,.35)"/>`:""}`;
function bldArt(id,lv){const L=Math.max(1,lv);
  switch(id){
  case "hanok":return `${L>=2?`<g transform="translate(26 -8) scale(.62)">${gidan(28,6)}${facade(24,-6,20,2)}${giwa(30,-26,16)}</g>`:""}${gidan(34,7)}${facade(29,-7,25,3)}${giwa(37,-32,20)}${L>=3?`${doldam(-46,-26,8)}${doldam(26,46,8)}${lantern(-31,-26)}${lantern(31,-26)}`:""}`;
  case "market":{const cols=["#2f4a7a","#b5803a","#7a3b2e","#4d6b4a"];return Array.from({length:L+1},(_,i)=>{const x=(i-L/2)*27;return `<g transform="translate(${x} 0)"><path d="M-11 0 v-18 M11 0 v-18" stroke="#6b4426" stroke-width="2.2"/><path d="M-14 -17 Q0 -21 14 -17 L12 -26 Q0 -28 -12 -26Z" fill="${cols[i%4]}"/><path d="M-14 -17 Q0 -21 14 -17" stroke="rgba(0,0,0,.3)" fill="none"/><rect x="-11" y="-9" width="22" height="3" fill="#8a5a33"/>${onggi(-6,-9,.45)}<ellipse cx="4" cy="-10" rx="5" ry="2.2" fill="#c8a66a"/>${[[1,"#d9542b"],[4,"#e7a33a"],[7,"#5f8f3e"]].map(([dx,c])=>`<circle cx="${dx}" cy="-12" r="1.8" fill="${c}"/>`).join("")}</g>`}).join("")}
  case "seodang":return `${gidan(30,6)}<rect x="-26" y="-12" width="52" height="5" fill="#b8875a"/>${facade(26,-12,18,3).replace(/<rect x="-8\.6[^>]*>/,"")}<rect x="-8" y="-42" width="16" height="7" fill="#2b2a28" stroke="#b08a3e" stroke-width=".8"/><text x="0" y="-36.8" font-size="5" text-anchor="middle" fill="#e6c36a" font-family="serif">書堂</text>${giwa(33,-30,17)}${L>=2?pine(46,-2,.8):""}${L>=3?persimmon(-46,-2,.75):""}`;
  case "jeongja":return `${gidan(26,5)}<rect x="-24" y="-13" width="48" height="5" fill="#9b6b45"/>${[-20,-7,7,20].map(x=>`<rect x="${x-1.8}" y="-34" width="3.6" height="22" fill="#7d2e22"/>`).join("")}<path d="M-24 -16 h48" stroke="#7d2e22" stroke-width="1.6"/>${L>=2?`<path d="M-24 -19 h48" stroke="#5a3a20" stroke-width="1"/>${[-16,-10,10,16].map(x=>`<path d="M${x} -13 v-6" stroke="#5a3a20"/>`).join("")}`:""}${giwa(30,-33,16,{dc:1})}${L>=3?`${lantern(-27,-24)}${lantern(27,-24)}`:""}`;
  case "pagoda":{const n=1+2*L;let g=`<rect x="-19" y="-5" width="38" height="7" fill="url(#vGranite)" stroke="#7d7a73" stroke-width=".6"/><rect x="-15" y="-11" width="30" height="6" fill="url(#vGranite)" stroke="#7d7a73" stroke-width=".6"/>`;let y=-11;
    for(let i=0;i<n;i++){const w=11.5-i*(6/n),bh=i===0?11:5.5;g+=`<rect x="${-w}" y="${y-bh}" width="${2*w}" height="${bh}" fill="url(#vGranite)" stroke="#7d7a73" stroke-width=".5"/><path d="M${-w} ${y-bh} v${bh} M${w} ${y-bh} v${bh}" stroke="#8d8a82" stroke-width="1.2"/>`;y-=bh;
      g+=`<path d="M${-w-5} ${y+.5} Q0 ${y-1} ${w+5} ${y+.5} L${w+5.5} ${y-1.5} L${w+1} ${y-3.5} L${-w-1} ${y-3.5} L${-w-5.5} ${y-1.5}Z" fill="#b7b3aa" stroke="#7d7a73" stroke-width=".5"/>${VSNOW()?`<path d="M${-w-1} ${y-3.5} h${2*w+2}" stroke="#fff" stroke-width="1.6"/>`:""}`;y-=3.5}
    return g+`<path d="M0 ${y} v-9" stroke="#8d8a82" stroke-width="2.2"/><circle cx="0" cy="${y-10}" r="2" fill="#a29e95"/>`}
  case "pond":{const rx=30+L*6,ry=11+L*2;let g=`<ellipse cx="0" cy="-6" rx="${rx+4}" ry="${ry+4}" fill="url(#vWall)"/><ellipse cx="0" cy="-6" rx="${rx}" ry="${ry}" fill="${VSNOW()?"#cfe3ef":"url(#vWater)"}"/>`;
    g+=`<g class="koi"><ellipse cx="-10" cy="-6" rx="4.5" ry="1.8" fill="#f2793a"/><ellipse cx="9" cy="-4" rx="4" ry="1.6" fill="#fff6ee"/><circle cx="10" cy="-4" r="1" fill="#e0242f"/></g>`;
    if(L>=2)g+=[[-rx*.6,-9],[rx*.55,-3],[rx*.3,-12]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.2" fill="#4f7d3a"/><circle cx="${x+1}" cy="${y-1.6}" r="1.8" fill="#f3b2c8"/>`).join("");
    if(L>=3)g+=`<path d="M${-rx*.35} -6 h${rx*.7}" stroke="#a9a59c" stroke-width="6"/><path d="M${-rx*.35} -9 h${rx*.7}" stroke="#d2cec5" stroke-width="1.2"/>`;
    return g}
  case "jangdok":{let g=gidan(32,4);for(let i=0;i<2+L*2;i++){const x=-24+(i%5)*12,y=-4-Math.floor(i/5)*7,s=i%3===0?1.15:.9;g+=onggi(x,y,s)}return g}
  case "gate":return `<rect x="-38" y="-28" width="76" height="29" fill="url(#vGranite)" stroke="#7d7a73" stroke-width=".8"/><path d="M-11 1 v-15 q11 -13 22 0 v15z" fill="#2d2a26"/><path d="M-11 -14 q11 -13 22 0" stroke="#d2cec5" stroke-width="2" fill="none"/>${[-28,-14,0,14,28].map(x=>`<rect x="${x-1.6}" y="-44" width="3.2" height="16" fill="#8b2b20"/>`).join("")}<rect x="-30" y="-31" width="60" height="3" fill="#6b4426"/>${giwa(41,-43,16,{dc:1})}${L>=2?`${[-16,0,16].map(x=>`<rect x="${x-1.4}" y="-66" width="2.8" height="12" fill="#8b2b20"/>`).join("")}${giwa(29,-64,13,{dc:1})}`:""}${L>=3?`${[-42,42].map(x=>`<path d="M${x} -28 v-28" stroke="#5a5a5a" stroke-width="1.4"/><path d="M${x} -56 l${x<0?-11:11} 3 l${x<0?11:-11} 4z" fill="${x<0?"#c8102e":"#1f4e9c"}"/>`).join("")}`:""}`;}
  return ""}
function pine(x,y,s){s=s||1;const c=VSNOW()?"#2e5a43":VNIGHT()?"#1c3a2c":"#2f6a45";return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-3 -12 2 -22 Q5 -30 1 -38" stroke="#7a4a2e" stroke-width="3.2" fill="none"/><ellipse cx="-6" cy="-24" rx="11" ry="4.5" fill="${c}"/><ellipse cx="6" cy="-31" rx="12" ry="4.8" fill="${c}"/><ellipse cx="-2" cy="-39" rx="10" ry="4.2" fill="${c}"/>${VSNOW()?`<ellipse cx="6" cy="-33" rx="10" ry="2.2" fill="#fff"/><ellipse cx="-2" cy="-41" rx="8" ry="2" fill="#fff"/><ellipse cx="-6" cy="-26" rx="9" ry="2" fill="#fff"/>`:""}</g>`}
function persimmon(x,y,s){s=s||1;const leaf=VSC==="autumn"?"#c9772e":VSNOW()?"none":VNIGHT()?"#22402e":"#4d8a3e",fruit=VSC==="autumn"||VSNOW();return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 v-16 M0 -14 l-7 -8 M0 -16 l6 -9" stroke="#5e3d27" stroke-width="2.4" fill="none"/>${leaf!=="none"?`<circle cx="-3" cy="-26" r="10" fill="${leaf}"/><circle cx="6" cy="-24" r="8" fill="${leaf}"/>`:""}${fruit?[[-6,-24],[2,-29],[7,-21],[-1,-19]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2" fill="#f07c1f"/>`).join(""):""}</g>`}
function cherryT(x,y,s){s=s||1;return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 v-14 l-6 -8 M0 -14 l7 -9" stroke="#5e3d27" stroke-width="2.4" fill="none"/><circle cx="-4" cy="-24" r="10" fill="#f6bfd3"/><circle cx="6" cy="-25" r="9" fill="#fad5e3"/><circle cx="1" cy="-31" r="8" fill="#f3b0c8"/></g>`}
const SCENES={spring:["봄","Printemps","#9bd07a","#6fb24f"],winter:["겨울","Hiver","#eef4fb","#c9d8ea"],autumn:["가을","Automne","#e3b25a","#c98a3e"],night:["밤","Nuit aux lanternes","#2c4a3a","#1f3a2c"],cherry:["벚꽃","Cerisiers en fleur","#a8d58a","#7fb862"]};
function vScene(){const v=vil();return v.sc&&(v.sc==="spring"||(S.shop&&S.shop.own["vs-"+v.sc]))?v.sc:"spring"}
const VPAL={spring:{sky:["#a9d4f2","#e9f4fb"],m:["#9db8c9","#7f9fa0","#5d8466"],g:["#8fb26a","#6f9550"],path:"#cdb991"},
 autumn:{sky:["#b7d3ea","#f5ecdc"],m:["#b4b8c4","#a38a6a","#8a6a3e"],g:["#b39a5a","#8c7440"],path:"#d3bf98"},
 winter:{sky:["#c9d8e6","#f2f6fa"],m:["#e6eef5","#cdd9e3","#b5c4cf"],g:["#eef3f8","#d5e0ea"],path:"#c7c0b2"},
 night:{sky:["#0b1530","#24345e"],m:["#1f2b48","#1c2a3a","#18281f"],g:["#2b3f2e","#203226"],path:"#4b4636"},
 cherry:{sky:["#bcdcf3","#f6eef3"],m:["#a9bccb","#8fa8a2","#6d9270"],g:["#9cc276","#7aa35a"],path:"#d4c19b"}};
function villageSVG(sel){const sc=vScene();VSC=sc;const P=VPAL[sc],now=Date.now();
  const tree=(x,y,i)=>sc==="cherry"&&i%2===0?cherryT(x,y,.9):(i%3===1?persimmon(x,y,.85):pine(x,y,.9));
  const trees=[[22,120],[384,112],[18,232],[386,236],[160,62],[248,60],[140,278],[268,282],[60,74],[344,72]].map(([x,y],i)=>tree(x,y,i)).join("");
  const parts=Object.keys(BLD).sort((a,b)=>BLD[a][5][1]-BLD[b][5][1]).map(id=>{const [x,y]=BLD[id][5],lv=bLv(id),busy=bBusy(id),s=.9+.1*Math.max(0,lv-1),xx=vil().b[id];
    const inner=lv||busy?bldArt(id,Math.max(1,busy?xx.lv:lv)):`<path d="M-26 0 l26 -11 l26 11 l-26 11z" fill="rgba(120,90,50,.25)" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3"/><text x="0" y="4" font-size="14" text-anchor="middle" fill="#fff" font-weight="800" stroke="rgba(0,0,0,.35)" stroke-width="2" paint-order="stroke">+</text>`;
    const scaffold=busy?`<g class="scaf" opacity=".95"><path d="M-30 0 v-50 M30 0 v-50 M-30 -16 h60 M-30 -34 h60 M-30 0 l60 -34 M-30 -34 l60 34" stroke="#a07a4a" stroke-width="2.2"/><text x="0" y="-58" font-size="15" text-anchor="middle" class="hammer">🔨</text></g><rect x="-26" y="10" width="52" height="7" rx="3.5" fill="rgba(0,0,0,.45)"/><rect x="-25" y="11" width="${50*Math.min(1,(now-(xx.t0||now))/Math.max(1,(xx.until-(xx.t0||now))))}" height="5" rx="2.5" fill="#f6c84c"/>`:"";
    const ready=id==="market"&&lv&&!busy&&mktStock()>0?`<g class="mready"><circle cx="24" cy="-48" r="12" fill="#fff" stroke="#e0b93f" stroke-width="2"/><text x="24" y="-43" font-size="13" text-anchor="middle">🪙</text></g>`:"";
    return `<g class="vb${sel===id?" sel":""}" data-vb="${id}" transform="translate(${x} ${y}) scale(${s})" style="cursor:pointer"><ellipse cx="0" cy="3" rx="36" ry="7" fill="rgba(40,30,20,.18)"/>${sel===id?`<ellipse cx="0" cy="3" rx="42" ry="11" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 4"/>`:""}${inner}${scaffold}${ready}${lv?`<text x="-32" y="15" font-size="8.5" fill="#fff" font-weight="800" stroke="rgba(0,0,0,.55)" stroke-width="2.5" paint-order="stroke">Nv ${lv}</text>`:""}</g>`}).join("");
  return `<svg class="vmap" viewBox="0 0 400 300" role="img" aria-label="Le village de 까치">
   <defs>
    <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient>
    <linearGradient id="vGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.g[0]}"/><stop offset="1" stop-color="${P.g[1]}"/></linearGradient>
    <linearGradient id="vMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[1]}" stop-opacity="0"/><stop offset="1" stop-color="${P.sky[1]}" stop-opacity="${sc==="night"?".15":".75"}"/></linearGradient>
    <pattern id="vTile" width="3.4" height="6" patternUnits="userSpaceOnUse"><rect width="3.4" height="6" fill="#4a4f58"/><rect width="1.5" height="6" fill="#3a3e46"/></pattern>
    <linearGradient id="vRoofSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <pattern id="vDan" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="#2f7d6b"/><rect width="2" height="4" fill="#c8402e"/><rect x="3" width="1.2" height="4" fill="#e9d38a"/></pattern>
    <pattern id="vStone" width="12" height="6" patternUnits="userSpaceOnUse"><rect width="12" height="6" fill="#b9b4aa"/><path d="M0 3 h12 M6 0 v3 M2 3 v3" stroke="#958f84" stroke-width=".6"/></pattern>
    <pattern id="vWall" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="5" fill="#a89c88"/><ellipse cx="2.5" cy="2.5" rx="2.4" ry="1.8" fill="#c2b7a3"/><ellipse cx="6.5" cy="1.6" rx="1.8" ry="1.3" fill="#93887a"/></pattern>
    <linearGradient id="vGranite" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9c5bc"/><stop offset=".6" stop-color="#b3afa6"/><stop offset="1" stop-color="#97938b"/></linearGradient>
    <radialGradient id="vOnggi" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#3b2213"/></radialGradient>
    <linearGradient id="vWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc==="night"?"#1d3550":"#5b98b8"}"/><stop offset="1" stop-color="${sc==="night"?"#14263a":"#3e7a96"}"/></linearGradient>
   </defs>
   <rect width="400" height="300" fill="url(#vsky)"/>
   ${sc==="night"?`<circle cx="330" cy="38" r="13" fill="#f3ecd2"/><circle cx="336" cy="34" r="12" fill="#24345e" opacity=".0"/>`+Array.from({length:24},(_,i)=>`<circle cx="${(i*71)%400}" cy="${(i*23)%70+4}" r="${i%4?0.8:1.3}" fill="#fff" opacity=".8"/>`).join(""):`<circle cx="330" cy="40" r="14" fill="#fff6d8" opacity=".85"/>`}
   <path d="M0 92 L40 70 L78 82 L120 52 L168 78 L214 46 L262 74 L300 56 L348 80 L400 60 V140 H0Z" fill="${P.m[0]}"/>
   <path d="M0 112 L52 88 L96 104 L150 80 L206 100 L250 84 L312 104 L360 90 L400 100 V150 H0Z" fill="${P.m[1]}"/>
   <rect y="80" width="400" height="60" fill="url(#vMist)"/>
   <path d="M0 132 Q60 112 120 122 Q200 104 280 120 Q340 110 400 124 V300 H0Z" fill="${P.m[2]}"/>
   <path d="M0 146 Q100 130 200 138 Q300 130 400 142 V300 H0Z" fill="url(#vGround)"/>
   <path d="M200 300 Q196 250 200 150 M200 150 Q120 150 44 142 M200 150 Q290 150 360 142 M200 168 Q150 176 96 178 M200 168 Q250 176 306 178 M150 150 Q130 120 104 100 M250 150 Q270 120 300 96" stroke="${P.path}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>
   <path d="M262 300 Q300 262 400 248 V300Z" fill="${sc==="winter"?"#cfe3ef":"url(#vWater)"}"/><path d="M262 300 Q300 262 400 248" stroke="url(#vWall)" stroke-width="5" fill="none"/>
   ${doldam(6,90,206)}${doldam(312,394,206)}
   ${trees}${parts}
   ${sc==="night"?[[150,150],[250,150],[200,186],[70,170],[330,170]].map(([x,y])=>lantern(x,y)).join("")+`<rect width="400" height="300" fill="rgba(10,20,50,.18)"/>`:""}
   ${sc==="winter"?Array.from({length:34},(_,i)=>`<circle cx="${(i*53)%400}" cy="${(i*37)%300}" r="1.8" fill="#fff" class="vsnow" style="animation-delay:${(i%7)*.6}s"/>`).join(""):""}
   ${sc==="cherry"?Array.from({length:20},(_,i)=>`<ellipse cx="${(i*67)%400}" cy="${(i*29)%200}" rx="2.6" ry="1.7" fill="#f7b8cf" class="vsnow" style="animation-delay:${(i%6)*.7}s"/>`).join(""):""}
   ${sc==="autumn"?Array.from({length:14},(_,i)=>`<ellipse cx="${(i*83)%400}" cy="${(i*31)%220}" rx="2.4" ry="1.5" fill="${["#d9642b","#e7a33a","#b8402a"][i%3]}" class="vsnow" style="animation-delay:${(i%5)*.8}s"/>`).join(""):""}
  </svg>`}

/* ---- vue ---- */
function vVillage(s){const is3d=typeof v3dOn==="function"&&v3dOn(),v=vil(),sel=s.sel||"hanok",b=BLD[sel],lv=bLv(sel),x=v.b[sel],busy=bBusy(sel),bal=balance(),free=v.bu-buildersBusy();
  let act="";
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);act=`<p class="count">🔨 Chantier vers le niveau ${x.lv} : encore ${fmtLeft(left)}.</p><button class="btn${bal>=rc?"":" ghost"}" data-vact="rush" ${bal>=rc?"":"disabled"}>⚡ 지금 완료 · Finir maintenant (${rc} ${COIN})</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(sel)){const st=BLDNEED[sel];act=`<p class="count">🔒 Gagne le tampon de <b class="ko">${st.ko}</b> (${st.fr}) dans le voyage pour le construire.</p><button class="btn ghost" data-act="voyage">🧭 여행 · Voir le voyage</button>`}
  else if(lv<3){const c=b[3][lv],d=b[4][lv];act=`<button class="btn big${bal>=c&&free>0?"":" ghost"}" data-vact="up" ${bal>=c&&free>0?"":"disabled"}>${lv?`⬆ 레벨 ${lv+1} · Améliorer`:"🏗 짓기 · Construire"} — ${c} ${COIN} · ${fmtLeft(d*6e4)}</button>${free<=0?`<p class="count">Tous tes ouvriers sont occupés.</p>`:bal<c?`<p class="count">Il te manque ${c-bal} ${COIN}.</p>`:""}`}
  else act=`<p class="tagok">✓ Niveau maximum</p>`;
  const mk=sel==="market"&&lv?`<div class="mkbox"><b>🪙 ${mktStock()} en stock</b><small>+${MKT_RATE[lv]} par jour travaillé · réserve max ${MKT_RATE[lv]*MKT_CAP}</small><button class="btn" data-vact="collect" ${mktStock()?"":"disabled"}>수확 · Récolter</button></div>`:"";
  const ovid=s.v3dir?"dir":s.card?(s.era?"e:"+s.era:"b:"+sel):"",ovk=ovid&&ovid===s.ovid?" still":"";s.ovid=ovid;
  const keep=[".v3sb",".v3card"].map(q=>{const e=document.querySelector(q);return e?e.scrollTop:0});
  const scenes=Object.keys(SCENES).map(k=>{const own=k==="spring"||(S.shop&&S.shop.own["vs-"+k]);return own?`<button class="chip" aria-pressed="${vScene()===k}" data-vsc="${k}">${SCENES[k][0]} · ${SCENES[k][1]}</button>`:""}).join("");
  $("#view").innerHTML=`${backBtn()}<h1>까치 마을<small>Le village de 까치 : construis et améliore avec tes 엽전. Les chantiers prennent du vrai temps, comme dans Clash of Clans.</small></h1>
  <div class="vstats"><span>🏯 마을 Nv ${villageLv()}</span><span>👷 ${free}/${v.bu} libre${free>1?"s":""}</span><span>${COIN} ${bal}</span></div>
  <div class="vwrap${is3d?" is3d":""}${is3d&&s.v3full?" v3full":""}">${is3d?`<div class="v3d" id="v3d">${typeof v3dReady==="function"&&v3dReady()?"":`<p class="v3dload">🏯 마을을 짓는 중… · Chargement du village en 3D…</p>`}${s.v3dir?v3Dir(ovk):s.card?(s.era&&typeof v3dEraCard==="function"?`<div class="v3card${ovk}">${v3dEraCard(s.era)}</div>`:`<div class="v3card${ovk}"><button class="v3x" data-v3card="0" aria-label="Fermer">✕</button><div class="vph"><b class="ko">${BEMO[sel]} ${b[0]}</b><span>${b[1]} · ${lv?`niveau ${lv}/3`:"pas encore construit"}</span></div><p class="count">${b[2]}</p>${mk}${act}</div>`):""}</div>`:villageSVG(sel)}</div>
  ${typeof webglOK==="function"&&webglOK()?`<div class="v3dbar"><button class="chip" data-v3d="${is3d?0:1}">${is3d?"🗺 Vue dessinée":"🧊 Vue 3D"}</button>${is3d?`<button class="chip" data-v3dir="1">🏛 Bâtiments</button><button class="chip" data-v3f="1">⛶ Plein écran</button>`:""}<span class="count">${is3d?(matchMedia("(pointer:fine)").matches?"Glisse pour te promener · clic droit (ou Maj) + glisser pour tourner · molette pour zoomer · ZQSD ou flèches · touche un nom pour voir le bâtiment.":"Glisse un doigt pour te promener · pince pour zoomer · tourne ou incline à deux doigts · touche un nom pour voir le bâtiment."):"Le village existe aussi en 3D."}</span></div>`:""}
  ${typeof eraPanel==="function"?eraPanel(s):""}
  <section class="vpanel"><div class="vph"><b class="ko">${b[0]}</b><span>${b[1]} · ${lv?`niveau ${lv}/3`:"pas encore construit"}</span></div><p class="count">${b[2]}</p>${mk}${act}</section>
  ${v.bu<2?`<section class="vpanel"><b>👷 두 번째 일꾼 · 2e ouvrier</b><p class="count">Deux chantiers en même temps.</p><button class="btn${bal>=BUILDER2?"":" ghost"}" data-vact="builder" ${bal>=BUILDER2?"":"disabled"}>${s.cb?"Confirmer ? ":""}${BUILDER2} ${COIN}</button></section>`:""}
  <section class="vlist"><h2><span class="ko">건물</span> · Tous les bâtiments</h2>${Object.keys(BLD).map(id=>vRow(id,bal,free)).join("")}</section>
  <section><h2><span class="ko">마을 풍경</span> · Décor du village</h2><div class="chips">${scenes}</div><p class="count">D'autres décors (hiver, automne, nuit aux lanternes, cerisiers) sont dans la boutique, catégorie « 마을 ».</p></section>`;
  [".v3sb",".v3card"].forEach((q,i)=>{const e=keep[i]&&ovk&&document.querySelector(q);if(e)e.scrollTop=keep[i]});
  if(typeof v3dOn==="function"&&v3dOn())v3dMount(document.getElementById("v3d"),sel);
  clearTimeout(s.tm);if(Object.keys(BLD).some(bBusy))s.tm=setTimeout(()=>{if(cur()===s){s.keepScroll=true;render();s.keepScroll=false}},20000)}
document.addEventListener("click",e=>{const s=cur();if(s.v!=="village")return;const t=e.target;
  const g=t.closest("[data-vb]");if(g){e.stopPropagation();const same=s.sel===g.dataset.vb;s.sel=g.dataset.vb;s.era=null;s.card=1;s.v3dir=false;sfx("next");s.keepScroll=true;render();s.keepScroll=false;
    const d=document.getElementById("v3d");if(d){if(same&&typeof v3dFly==="function")v3dFly(s.sel);d.scrollIntoView({behavior:"smooth",block:"center"})}return}
  const sc=t.closest("[data-vsc]");if(sc){e.stopPropagation();const v=vil();v.sc=sc.dataset.vsc;v.scu=Date.now();save();s.keepScroll=true;render();s.keepScroll=false;return}
  const a=t.closest("[data-vact]");if(!a)return;e.stopPropagation();const v=vil(),id=a.dataset.id||s.sel||"hanok",k=a.dataset.vact,bal=balance();s.sel=id;
  if(k==="up"){const lv=bLv(id);if(typeof bldLocked==="function"&&bldLocked(id))return;if(lv>=3||bBusy(id)||v.bu-buildersBusy()<=0)return;const c=BLD[id][3][lv];if(bal<c)return;
    const x=v.b[id]||(v.b[id]={lv:0,r:0});x.lv=lv+1;x.t0=Date.now();x.until=Date.now()+BLD[id][4][lv]*6e4;if(id==="market"&&lv===0)x.done=x.until;save();sfx("buy");confetti(30);syToast(`🔨 Chantier lancé : ${BLD[id][0]} niveau ${x.lv}, prêt dans ${fmtLeft(x.until-Date.now())}`)}
  else if(k==="rush"){const x=v.b[id];if(!x||!bBusy(id))return;const rc=rushCost(x.until-Date.now());if(bal<rc)return;x.r=(x.r||0)+rc;x.until=Date.now()-1;if(id==="market"&&x.lv===1)x.done=Date.now();save();sfx("fanfare");confetti(90);syToast(`✨ ${BLD[id][0]} niveau ${x.lv} terminé !`)}
  else if(k==="collect"){const n=mktStock();if(!n)return;v.coll[Date.now()]=n;save();sfx("coin");confetti(40);syToast(`🪙 Récolte du marché : +${n} ${COIN}`)}
  else if(k==="builder"){if(v.bu>=2||bal<BUILDER2)return;if(!s.cb){s.cb=1}else{v.bu=2;s.cb=0;save();sfx("buy");confetti(60);syToast("👷 Un 2e ouvrier rejoint le village !")}}
  s.keepScroll=true;render();s.keepScroll=false},true);
// Chantier terminé pendant que tu étais ailleurs : petite fête au retour (une fois par chantier).
let VDONE=null;setInterval(()=>{if(!S||!S.vil)return;const k=Object.keys(BLD).filter(id=>{const x=S.vil.b[id];return x&&x.until&&x.until<=Date.now()}).map(id=>id+S.vil.b[id].lv).join();
  if(VDONE!=null&&k!==VDONE){const nw=k.split(",").filter(x=>x&&!VDONE.split(",").includes(x));if(nw.length&&!BUSY.includes(cur().v)){const id=nw[0].replace(/\d+$/,"");syToast(`🏗 ${BLD[id][0]} · ${BLD[id][1]} : niveau ${S.vil.b[id].lv} terminé !`);sfx("step");confetti(50)}}VDONE=k},2500);
document.addEventListener("click",e=>{const a=e.target.closest('[data-act="village"]');if(!a)return;e.stopPropagation();go({v:"village",sel:"hanok"})},true);
