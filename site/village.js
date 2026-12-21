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

// Une ligne par bâtiment, avec son bouton : tout se fait sans toucher la carte.
function vRow(id,bal,free){const b=BLD[id],lv=bLv(id),x=vil().b[id],busy=bBusy(id);let btn,info;
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);info=`🔨 niveau ${x.lv} dans ${fmtLeft(left)}`;btn=`<button class="mini" data-vact="rush" data-id="${id}" ${bal>=rc?"":"disabled"}>⚡ ${rc} ${COIN}</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(id)){const st=BLDNEED[id];info=`🔒 tampon de ${st.ko} (${st.fr})`;btn=`<button class="mini" data-act="voyage">🧭 Voyage</button>`}
  else if(lv<3){const c=b[3][lv];info=lv?`niveau ${lv}/3 · améliorer : ${c} ${COIN}`:`à construire : ${c} ${COIN} · ${fmtLeft(b[4][lv]*6e4)}`;btn=`<button class="mini${bal>=c&&free>0?" on":""}" data-vact="up" data-id="${id}" ${bal>=c&&free>0?"":"disabled"}>${lv?"⬆ Améliorer":"🏗 Construire"}</button>`}
  else{info="niveau 3/3 ✓";btn=""}
  if(id==="market"&&lv&&!busy&&mktStock())btn=`<button class="mini on" data-vact="collect" data-id="market">🪙 Récolter ${mktStock()}</button>`+btn;
  return `<div class="setrow"><span><b class="ko">${b[0]}</b> · ${b[1]}<small>${info}</small></span><span class="stepper"><button class="mini" data-vb="${id}" aria-label="Voir sur la carte">👁</button>${btn}</span></div>`}
/* ---- dessins des bâtiments (base au point 0,0) ---- */
const ROOF=(w,y,c)=>`<path d="M${-w} ${y} Q0 ${y-14} ${w} ${y} L${w-6} ${y-9} Q0 ${y-24} ${-w+6} ${y-9} Z" fill="${c||"#3a3f4a"}"/><path d="M${-w-3} ${y+1} q4 -2 6 -6 M${w+3} ${y+1} q-4 -2 -6 -6" stroke="${c||"#3a3f4a"}" stroke-width="3" fill="none"/>`;
function bldArt(id,lv){const L=Math.max(1,lv);
  switch(id){
  case "hanok":return `<rect x="-32" y="-7" width="64" height="9" fill="#9aa0a8"/><rect x="-27" y="-32" width="54" height="26" fill="#f4efe6"/><path d="M-27 -32 h54 M-27 -20 h54 M-14 -32 v26 M14 -32 v26" stroke="#7a4a24" stroke-width="2.4"/><rect x="-6" y="-24" width="12" height="18" fill="#c9a46b"/>${ROOF(38,-30)}${L>=2?`<rect x="-16" y="-56" width="32" height="16" fill="#f4efe6"/><path d="M-16 -56 h32 M0 -56 v16" stroke="#7a4a24" stroke-width="2"/>${ROOF(24,-54)}`:""}${L>=3?`<circle cx="-30" cy="-20" r="4" fill="#e0242f"/><circle cx="30" cy="-20" r="4" fill="#e0242f"/><path d="M-30 -24 v-4 M30 -24 v-4" stroke="#555"/>`:""}`;
  case "market":return `${Array.from({length:L+1},(_,i)=>{const x=(i-L/2)*26;return `<rect x="${x-11}" y="-22" width="22" height="20" fill="#c9a46b"/><path d="M${x-13} -22 h26 l-3 -9 h-20z" fill="${i%2?"#d23a55":"#2c62b0"}"/><path d="M${x-9} -31 v9 M${x} -31 v9 M${x+9} -31 v9" stroke="#fff" stroke-width="2.4" opacity=".7"/>${[[-6,"#e0452f"],[0,"#f2b33d"],[6,"#3f9b5a"]].map(([dx,c])=>`<circle cx="${x+dx}" cy="-14" r="3.2" fill="${c}"/>`).join("")}`}).join("")}<text x="0" y="-36" font-size="9" text-anchor="middle" fill="#7a4a24" font-weight="800">시장</text>`;
  case "seodang":return `<rect x="-30" y="-7" width="60" height="9" fill="#9aa0a8"/><rect x="-25" y="-30" width="50" height="24" fill="#fff8ec"/><path d="M-25 -30 h50 M-8 -30 v24 M8 -30 v24" stroke="#7a4a24" stroke-width="2.2"/><rect x="-9" y="-40" width="18" height="8" fill="#2b2f3a"/><text x="0" y="-34" font-size="6" text-anchor="middle" fill="#f6c84c">書堂</text>${ROOF(35,-28,"#4a4f5a")}${L>=2?`<circle cx="44" cy="-30" r="13" fill="#3f9b5a"/><rect x="42" y="-18" width="4" height="16" fill="#7a4a24"/>`:""}${L>=3?`<circle cx="-46" cy="-26" r="11" fill="#e8642c"/><rect x="-48" y="-16" width="4" height="14" fill="#7a4a24"/>`:""}`;
  case "jeongja":return `<path d="M-30 -4 h60 v6 h-60z" fill="#9aa0a8"/><rect x="-26" y="-12" width="52" height="7" fill="#c9a46b"/>${[-22,-8,8,22].map(x=>`<rect x="${x-2}" y="-34" width="4" height="23" fill="#b3122f"/>`).join("")}${ROOF(36,-32,"#2e5f4a")}${L>=2?`<path d="M-20 -16 h40" stroke="#7a4a24" stroke-width="2"/>`:""}${L>=3?`${[-30,30].map(x=>`<circle cx="${x}" cy="-28" r="4" fill="#f6c84c" opacity=".9"/>`).join("")}`:""}`;
  case "pagoda":{const n=1+2*L;let g=`<rect x="-16" y="-6" width="32" height="8" fill="#8a8f98"/>`;for(let i=0;i<n;i++){const w=14-i*1.1,y=-8-i*11;g+=`<rect x="${-w+3}" y="${y-8}" width="${2*w-6}" height="8" fill="#b9bec6"/><path d="M${-w-4} ${y-8} h${2*w+8} l-3 -3 h${-2*w-2}z" fill="#8a8f98"/>`}return g+`<path d="M0 ${-8-n*11} v-10" stroke="#c99318" stroke-width="2.4"/><circle cx="0" cy="${-20-n*11}" r="2.6" fill="#f6c84c"/>`}
  case "pond":return `<ellipse cx="0" cy="-8" rx="${30+L*6}" ry="${12+L*2}" fill="#4f9fd8" stroke="#8a8f98" stroke-width="3"/><g class="koi"><ellipse cx="-10" cy="-8" rx="5" ry="2.2" fill="#f2793a"/><ellipse cx="10" cy="-6" rx="4.4" ry="2" fill="#fff" stroke="#e0242f" stroke-width=".8"/></g>${L>=2?`<circle cx="18" cy="-13" r="4" fill="#3f9b5a"/><circle cx="17" cy="-14" r="2" fill="#ffb3cb"/>`:""}${L>=3?`<path d="M-26 -10 Q0 -30 26 -10" stroke="#b3122f" stroke-width="4" fill="none"/><path d="M-20 -14 v6 M0 -21 v8 M20 -14 v6" stroke="#b3122f" stroke-width="2"/>`:""}`;
  case "jangdok":return `<path d="M-30 -2 h60 v5 h-60z" fill="#9aa0a8"/>${Array.from({length:2+L*2},(_,i)=>{const x=-22+(i%5)*11,y=-6-Math.floor(i/5)*10,s=i%3===0?1.2:1;return `<ellipse cx="${x}" cy="${y-6*s}" rx="${5.5*s}" ry="${7*s}" fill="#6b3d1f"/><ellipse cx="${x}" cy="${y-12*s}" rx="${3.5*s}" ry="1.6" fill="#4a2810"/>`}).join("")}`;
  case "gate":return `<rect x="-36" y="-26" width="72" height="27" fill="#a8adb5"/><path d="M-10 1 v-14 q10 -12 20 0 v14z" fill="#3a3f4a"/><rect x="-28" y="-40" width="56" height="14" fill="#b3122f"/>${ROOF(40,-38)}${L>=2?`<rect x="-20" y="-58" width="40" height="10" fill="#b3122f"/>${ROOF(28,-56)}`:""}${L>=3?`${[-34,34].map(x=>`<path d="M${x} -26 v-26" stroke="#555" stroke-width="1.6"/><path d="M${x} -52 l${x<0?-10:10} 4 l${x<0?10:-10} 4z" fill="${x<0?"#cd2e3a":"#0047a0"}"/>`).join("")}`:""}`;}
  return ""}
const SCENES={spring:["봄","Printemps","#9bd07a","#6fb24f"],winter:["겨울","Hiver","#eef4fb","#c9d8ea"],autumn:["가을","Automne","#e3b25a","#c98a3e"],night:["밤","Nuit aux lanternes","#2c4a3a","#1f3a2c"],cherry:["벚꽃","Cerisiers en fleur","#a8d58a","#7fb862"]};
function vScene(){const v=vil();return v.sc&&(v.sc==="spring"||(S.shop&&S.shop.own["vs-"+v.sc]))?v.sc:"spring"}
function villageSVG(sel){const sc=vScene(),S0=SCENES[sc],now=Date.now();
  const trees=[[24,70],[380,60],[16,220],[384,230],[200,52],[150,286],[260,290]].map(([x,y],i)=>sc==="cherry"?`<circle cx="${x}" cy="${y}" r="16" fill="#ffc0d6"/><circle cx="${x+8}" cy="${y-6}" r="10" fill="#ffd6e4"/><rect x="${x-2}" y="${y+10}" width="4" height="12" fill="#7a4a24"/>`:sc==="winter"?`<path d="M${x} ${y-22} l14 30 h-28z" fill="#3f7f5a"/><path d="M${x} ${y-22} l7 14 h-14z" fill="#fff"/><rect x="${x-2}" y="${y+8}" width="4" height="8" fill="#7a4a24"/>`:`<circle cx="${x}" cy="${y}" r="14" fill="${sc==="autumn"?["#e8642c","#f2a33a","#c8102e"][i%3]:sc==="night"?"#244a36":"#3f9b5a"}"/><rect x="${x-2}" y="${y+10}" width="4" height="12" fill="#7a4a24"/>`).join("");
  const parts=Object.keys(BLD).sort((a,b)=>BLD[a][5][1]-BLD[b][5][1]).map(id=>{const [x,y]=BLD[id][5],lv=bLv(id),busy=bBusy(id),s=.85+.12*Math.max(0,lv-1),xx=vil().b[id];
    const inner=lv||busy?bldArt(id,Math.max(1,busy?xx.lv:lv)):`<path d="M-26 0 l26 -12 l26 12 l-26 12z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/><text x="0" y="4" font-size="16" text-anchor="middle" fill="#fff" font-weight="800">+</text>`;
    const scaffold=busy?`<g class="scaf" opacity=".9"><path d="M-30 0 v-50 M30 0 v-50 M-30 -16 h60 M-30 -34 h60 M-30 0 l60 -34 M-30 -34 l60 34" stroke="#c9a46b" stroke-width="2.4"/><text x="0" y="-58" font-size="15" text-anchor="middle" class="hammer">🔨</text></g><rect x="-26" y="10" width="52" height="7" rx="3.5" fill="rgba(0,0,0,.45)"/><rect x="-25" y="11" width="${50*Math.min(1,(now-(xx.t0||now))/Math.max(1,(xx.until-(xx.t0||now))))}" height="5" rx="2.5" fill="#f6c84c"/>`:"";
    const ready=id==="market"&&lv&&!busy&&mktStock()>0?`<g class="mready"><circle cx="24" cy="-48" r="12" fill="#fff" stroke="#e0b93f" stroke-width="2"/><text x="24" y="-43" font-size="13" text-anchor="middle">🪙</text></g>`:"";
    return `<g class="vb${sel===id?" sel":""}" data-vb="${id}" transform="translate(${x} ${y}) scale(${s})" style="cursor:pointer">${sel===id?`<ellipse cx="0" cy="2" rx="40" ry="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>`:""}${inner}${scaffold}${ready}${lv?`<text x="${-30}" y="14" font-size="9" fill="#fff" font-weight="800" stroke="rgba(0,0,0,.5)" stroke-width="2.5" paint-order="stroke">Nv ${lv}</text>`:""}</g>`}).join("");
  const night=sc==="night"?`<rect width="400" height="300" fill="rgba(10,20,50,.35)"/>`:"";
  return `<svg class="vmap" viewBox="0 0 400 300" role="img" aria-label="Le village de 까치">
   <defs><linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc==="night"?"#0d1b3a":"#bfe3fb"}"/><stop offset="1" stop-color="${sc==="night"?"#1d3260":"#e6f4fd"}"/></linearGradient></defs>
   <rect width="400" height="300" fill="url(#vsky)"/>
   <path d="M200 40 L396 150 L200 296 L4 150Z" fill="${S0[2]}" stroke="${S0[3]}" stroke-width="4"/>
   <path d="M250 296 Q300 230 396 210" stroke="#7fb8ff" stroke-width="12" fill="none" opacity=".75"/>
   <path d="M200 150 L44 140 M200 150 L360 140 M200 150 L204 232 M200 150 L96 176 M200 150 L306 176" stroke="${sc==="winter"?"#d6c7b0":"#d8c39a"}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
   ${trees}${night}${parts}
   ${sc==="winter"?Array.from({length:30},(_,i)=>`<circle cx="${(i*53)%400}" cy="${(i*37)%300}" r="2" fill="#fff" class="vsnow" style="animation-delay:${(i%7)*.6}s"/>`).join(""):""}
   ${sc==="cherry"?Array.from({length:18},(_,i)=>`<ellipse cx="${(i*67)%400}" cy="${(i*29)%200}" rx="3" ry="2" fill="#ffb3cb" class="vsnow" style="animation-delay:${(i%6)*.7}s"/>`).join(""):""}
   ${sc==="night"?[[96,150],[306,150],[200,110],[360,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="rgba(255,200,100,.35)"/><circle cx="${x}" cy="${y}" r="3.5" fill="#ffd36b"/>`).join(""):""}
  </svg>`}

/* ---- vue ---- */
function vVillage(s){const v=vil(),sel=s.sel||"hanok",b=BLD[sel],lv=bLv(sel),x=v.b[sel],busy=bBusy(sel),bal=balance(),free=v.bu-buildersBusy();
  let act="";
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);act=`<p class="count">🔨 Chantier vers le niveau ${x.lv} : encore ${fmtLeft(left)}.</p><button class="btn${bal>=rc?"":" ghost"}" data-vact="rush" ${bal>=rc?"":"disabled"}>⚡ 지금 완료 · Finir maintenant (${rc} ${COIN})</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(sel)){const st=BLDNEED[sel];act=`<p class="count">🔒 Gagne le tampon de <b class="ko">${st.ko}</b> (${st.fr}) dans le voyage pour le construire.</p><button class="btn ghost" data-act="voyage">🧭 여행 · Voir le voyage</button>`}
  else if(lv<3){const c=b[3][lv],d=b[4][lv];act=`<button class="btn big${bal>=c&&free>0?"":" ghost"}" data-vact="up" ${bal>=c&&free>0?"":"disabled"}>${lv?`⬆ 레벨 ${lv+1} · Améliorer`:"🏗 짓기 · Construire"} — ${c} ${COIN} · ${fmtLeft(d*6e4)}</button>${free<=0?`<p class="count">Tous tes ouvriers sont occupés.</p>`:bal<c?`<p class="count">Il te manque ${c-bal} ${COIN}.</p>`:""}`}
  else act=`<p class="tagok">✓ Niveau maximum</p>`;
  const mk=sel==="market"&&lv?`<div class="mkbox"><b>🪙 ${mktStock()} en stock</b><small>+${MKT_RATE[lv]} par jour travaillé · réserve max ${MKT_RATE[lv]*MKT_CAP}</small><button class="btn" data-vact="collect" ${mktStock()?"":"disabled"}>수확 · Récolter</button></div>`:"";
  const scenes=Object.keys(SCENES).map(k=>{const own=k==="spring"||(S.shop&&S.shop.own["vs-"+k]);return own?`<button class="chip" aria-pressed="${vScene()===k}" data-vsc="${k}">${SCENES[k][0]} · ${SCENES[k][1]}</button>`:""}).join("");
  $("#view").innerHTML=`${backBtn()}<h1>까치 마을<small>Le village de 까치 : construis et améliore avec tes 엽전. Les chantiers prennent du vrai temps, comme dans Clash of Clans.</small></h1>
  <div class="vstats"><span>🏯 마을 Nv ${villageLv()}</span><span>👷 ${free}/${v.bu} libre${free>1?"s":""}</span><span>${COIN} ${bal}</span></div>
  <div class="vwrap">${villageSVG(sel)}</div>
  <section class="vpanel"><div class="vph"><b class="ko">${b[0]}</b><span>${b[1]} · ${lv?`niveau ${lv}/3`:"pas encore construit"}</span></div><p class="count">${b[2]}</p>${mk}${act}</section>
  ${v.bu<2?`<section class="vpanel"><b>👷 두 번째 일꾼 · 2e ouvrier</b><p class="count">Deux chantiers en même temps.</p><button class="btn${bal>=BUILDER2?"":" ghost"}" data-vact="builder" ${bal>=BUILDER2?"":"disabled"}>${s.cb?"Confirmer ? ":""}${BUILDER2} ${COIN}</button></section>`:""}
  <section class="vlist"><h2><span class="ko">건물</span> · Tous les bâtiments</h2>${Object.keys(BLD).map(id=>vRow(id,bal,free)).join("")}</section>
  <section><h2><span class="ko">마을 풍경</span> · Décor du village</h2><div class="chips">${scenes}</div><p class="count">D'autres décors (hiver, automne, nuit aux lanternes, cerisiers) sont dans la boutique, catégorie « 마을 ».</p></section>`;
  clearTimeout(s.tm);if(Object.keys(BLD).some(bBusy))s.tm=setTimeout(()=>{if(cur()===s){s.keepScroll=true;render();s.keepScroll=false}},20000)}
document.addEventListener("click",e=>{const s=cur();if(s.v!=="village")return;const t=e.target;
  const g=t.closest("[data-vb]");if(g){e.stopPropagation();s.sel=g.dataset.vb;sfx("next");s.keepScroll=true;render();s.keepScroll=false;return}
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
