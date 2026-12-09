/* ---------- 까치의 방 · monnaie 엽전, boutique, garde-robe, quêtes, succès, niveau ----------
   Les 엽전 (pièces anciennes) gagnés sont recalculés à partir du journal S.log, des lectures et des succès :
   rien à synchroniser en plus, et impossible d'en perdre en changeant d'appareil. Les achats sont dans S.shop. */
const COIN="🪙";
function shop(){S.shop=S.shop||{};const o=S.shop;o.own=o.own||{};o.wear=o.wear||{};o.fz=o.fz||{};o.fzb=o.fzb||0;return o}
function mergeShop(a,b){a=a||{};b=b||{};const o={own:Object.assign({},b.own||{},a.own||{}),fz:Object.assign({},b.fz||{},a.fz||{}),fzb:Math.max(a.fzb||0,b.fzb||0)};
  const A=(a.wu||0)>=(b.wu||0)?a:b;o.wear=Object.assign({},A.wear||{});o.wu=A.wu||0;return o}

/* ---- catalogue : [id, emplacement, coréen, français, prix, condition] ---- */
const SLOTS={head:["머리","Tête"],eyes:["눈","Yeux"],neck:["목","Cou"],body:["몸","Corps"],hand:["손","Dans la main"],bg:["배경","Décor de l'accueil"],item:["아이템","Objets"]};
const SHOP=[
 ["meori","head","머리띠","Bandeau rouge",100,{sk:7}],
 ["beanie","head","비니","Bonnet d'hiver",150,null],
 ["hardhat","head","안전모","Casque de chantier",300,null],
 ["gat","head","갓","Gat, le chapeau des lettrés",450,{sk:14}],
 ["grad","head","학사모","Toque de diplômé",600,{ach:"cards100"}],
 ["crown","head","왕관","Couronne",1500,{sk:30}],
 ["glasses","eyes","안경","Lunettes rondes",150,null],
 ["shades","eyes","선글라스","Lunettes de soleil",250,null],
 ["scarf","neck","목도리","Écharpe",120,null],
 ["bowtie","neck","나비넥타이","Nœud papillon",200,null],
 ["medal","neck","메달","Médaille d'or",400,{sk:30}],
 ["belt","body","태권도 띠","Ceinture de taekwondo",300,{ach:"combo25"}],
 ["hanbok","body","한복","Hanbok",800,{sk:30}],
 ["flag","hand","태극기","Petit drapeau coréen",100,null],
 ["book","hand","책","Livre de coréen",200,{ach:"read5"}],
 ["coffee","hand","커피","Café à emporter",180,null],
 ["mic","hand","마이크","Micro",250,{ach:"talk50"}],
 ["bg-snow","bg","눈","Neige",400,null],
 ["bg-sakura","bg","벚꽃","Pétales de cerisier",600,null],
 ["bg-fireflies","bg","반딧불","Lucioles",700,{sk:7}],
 ["bg-stars","bg","별","Nuit étoilée",900,{sk:14}],
 ["freeze","item","얼음","Joker de série",150,null]];
const ITEM=Object.fromEntries(SHOP.map(x=>[x[0],x]));
const FZ_MAX=2;
const ART={
 meori:`<path d="M52 33 Q72 19 92 33" stroke="#d23a55" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M53 33 l-9 7 M53 33 l-10 -1" stroke="#d23a55" stroke-width="4" stroke-linecap="round"/>`,
 beanie:`<path d="M51 34 Q51 12 72 12 Q93 12 93 34 Z" fill="#2c4f9e"/><rect x="49" y="29" width="46" height="9" rx="4.5" fill="#e9a20f"/><circle cx="72" cy="9" r="5.5" fill="#fff"/>`,
 hardhat:`<path d="M53 31 Q53 12 72 12 Q91 12 91 31 Z" fill="#f2b33d"/><rect x="46" y="28" width="54" height="7" rx="3.5" fill="#d98e0b"/><rect x="69" y="12" width="6" height="17" rx="2" fill="#ffd36b"/>`,
 gat:`<ellipse cx="72" cy="24" rx="33" ry="6.5" fill="#1a1a1a" opacity=".82"/><path d="M61 24 L63 5 Q72 1 81 5 L83 24 Z" fill="#1a1a1a" opacity=".88"/><path d="M57 27 Q60 48 70 59" stroke="#1a1a1a" stroke-width="1.3" fill="none"/>`,
 grad:`<rect x="60" y="15" width="24" height="12" fill="#1b1b1b"/><polygon points="72,4 102,15 72,26 42,15" fill="#222"/><path d="M102 15 v15" stroke="#e9a20f" stroke-width="2"/><circle cx="102" cy="31" r="3" fill="#e9a20f"/>`,
 crown:`<polygon points="55,27 57,7 66,18 72,3 78,18 87,7 89,27" fill="#f6c84c" stroke="#c99318" stroke-width="1.5" stroke-linejoin="round"/><circle cx="72" cy="12" r="2.6" fill="#d23a55"/><circle cx="61" cy="22" r="1.8" fill="#2c4f9e"/><circle cx="83" cy="22" r="1.8" fill="#2c4f9e"/>`,
 glasses:`<circle cx="79" cy="37" r="8.5" fill="rgba(255,255,255,.12)" stroke="#3a2a1a" stroke-width="2.4"/><path d="M70.5 36 L57 33" stroke="#3a2a1a" stroke-width="2.2"/><path d="M87.5 36 Q92 35 93 38" stroke="#3a2a1a" stroke-width="2.2" fill="none"/>`,
 shades:`<path d="M69 31 h21 q2 0 1.5 3 l-2 6 q-1 4 -5 4 h-7 q-4 0 -6 -4 l-3 -6 q-1 -3 .5 -3 z" fill="#101318"/><path d="M69 32 L56 29" stroke="#101318" stroke-width="2.6"/><path d="M74 34 l5 -1" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>`,
 scarf:`<path d="M53 55 Q72 66 91 55 L91 63 Q72 74 53 63 Z" fill="#d23a55"/><path d="M59 62 l-5 19 l9 -2 l2 -16 Z" fill="#b52a44"/><path d="M55 77 h8" stroke="#fff" stroke-width="1.5" opacity=".6"/>`,
 bowtie:`<path d="M75 62 l-11 -7 v14 z M75 62 l11 -7 v14 z" fill="#d23a55"/><circle cx="75" cy="62" r="3" fill="#a3203a"/>`,
 medal:`<path d="M63 55 L72 70 L81 55" stroke="#2c4f9e" stroke-width="4.5" fill="none"/><circle cx="72" cy="75" r="8" fill="#f6c84c" stroke="#c99318" stroke-width="1.6"/><path d="M72 70 l1.6 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4z" fill="#fff6d6"/>`,
 belt:`<path d="M31 79 Q62 92 92 79 L92 86 Q62 99 31 86 Z" fill="#111"/><path d="M62 91 l-5 11 M66 91 l5 11" stroke="#111" stroke-width="3.2" stroke-linecap="round"/>`,
 hanbok:`<path d="M42 58 Q60 50 86 57 Q94 72 89 90 Q70 100 49 93 Q38 80 42 58 Z" fill="#2e8b6e"/><path d="M42 58 Q50 70 46 92" stroke="#d23a55" stroke-width="5" fill="none"/><path d="M60 55 L74 80 L88 59" stroke="#fff" stroke-width="4.2" fill="none" stroke-linejoin="round"/><path d="M74 80 q-7 10 -3 19 M74 80 q5 12 11 15" stroke="#d23a55" stroke-width="3.2" fill="none" stroke-linecap="round" class="kw-sway"/>`,
 flag:`<path d="M41 88 L29 46" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><g class="kw-wave"><rect x="5" y="38" width="25" height="17" rx="1.5" fill="#fff" stroke="#d8d8d8" stroke-width=".8"/><path d="M13.5 46.5 a4 4 0 0 1 8 0 z" fill="#cd2e3a"/><path d="M13.5 46.5 a4 4 0 0 0 8 0 z" fill="#0047a0"/><path d="M8 41 l3 2 M24 41 l3 -2 M8 52 l3 -2 M24 52 l3 2" stroke="#111" stroke-width="1.2"/></g>`,
 book:`<g transform="rotate(-14 32 90)"><rect x="20" y="81" width="24" height="17" rx="2" fill="#d23a55"/><rect x="22.5" y="83" width="19" height="13" rx="1" fill="#fff8ec"/><text x="32" y="93" font-size="9" text-anchor="middle" fill="#d23a55" font-weight="700">한</text></g>`,
 coffee:`<path d="M27 73 h15 l-2 21 h-11 z" fill="#f4efe6" stroke="#8a5a2b" stroke-width="1.2"/><rect x="25.5" y="70" width="18" height="5" rx="2" fill="#6b4226"/><rect x="28" y="80" width="13" height="7" fill="#2e8b6e"/><path d="M31 66 q2.5 -4 0 -8 M37 66 q2.5 -4 0 -8" stroke="#c9c9c9" stroke-width="1.4" fill="none" class="kw-steam"/>`,
 mic:`<rect x="96.5" y="58" width="6" height="18" rx="2.5" fill="#2b2f3a"/><circle cx="99.5" cy="55" r="6.5" fill="#9aa3b2"/><path d="M95 53 h9 M95 56 h9" stroke="#6d7585" stroke-width="1"/>`};
function kkWearNow(){return (S.shop&&S.shop.wear)||{}}
function kkW(W,slot){const id=W&&W[slot];return id&&ART[id]?`<g class="kw kw-${id}">${ART[id]}</g>`:""}

/* ---- décors animés de la carte d'accueil ---- */
function heroBg(){const id=(kkWearNow().bg||"").replace("bg-","");if(!id)return "";let h="";const n=id==="stars"?26:18;
  for(let i=0;i<n;i++){const r=(k)=>((Math.sin((i+1)*k)*10000)%1+1)%1;
    h+=`<i style="left:${(r(12.9898)*100).toFixed(1)}%;top:${id==="stars"||id==="fireflies"?(r(78.233)*92).toFixed(1)+"%":"-6%"};--d:${(6+r(4.1)*7).toFixed(2)}s;--l:${(-r(9.7)*12).toFixed(2)}s;--z:${(.6+r(3.3)*.9).toFixed(2)}"></i>`}
  return `<div class="bgfx bg-${id}" aria-hidden="true">${h}</div>`}

/* ---- quêtes du jour (3, tirées selon la date) ---- */
const QPOOL=[
 {id:"good",ic:"✅",t:n=>`Réponds juste à ${n} cartes`,n:[20,30,40],r:[10,15,20],v:L=>Math.max(0,(L[0]||0)-(L[1]||0))},
 {id:"combo",ic:"⚡",t:n=>`Fais un combo de ${n} bonnes réponses`,n:[5,8,12],r:[10,15,25],v:L=>L[9]||0},
 {id:"talk",ic:"🗣️",t:n=>`Dis ${n} phrases à voix haute`,n:[6,10],r:[10,20],v:L=>L[7]||0},
 {id:"read",ic:"📖",t:n=>`Lis ou écoute ${n} minutes`,n:[3,5],r:[10,15],v:L=>Math.floor((L[5]||0)/6e4)},
 {id:"new",ic:"🌱",t:n=>`Découvre ${n} nouveaux mots`,n:[3,5],r:[10,15],v:L=>L[3]||0},
 {id:"ses",ic:"🏁",t:()=>"Termine ta séance du jour",n:[1],r:[20],v:L=>L[8]?1:0},
 {id:"jr",ic:"✍️",t:n=>`Écris ${n} phrases dans ton journal`,n:[2,3],r:[15,20],v:(L,d)=>{const e=(S.jr||{})[d];return e&&!e.del?e.s.filter(r=>r.m||r.c).length:0}}];
const QCACHE={};
function questsFor(d){if(QCACHE[d])return QCACHE[d];let h=2166136261;for(const ch of d){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const pool=QPOOL.slice(),out=[];while(out.length<3){const q=pool.splice(h%pool.length,1)[0];h=Math.imul(h^(h>>>13),2246822507)>>>0;const j=h%q.n.length;h=Math.imul(h^(h>>>16),3266489909)>>>0;out.push({id:q.id,ic:q.ic,txt:q.t(q.n[j]),goal:q.n[j],r:q.r[j],v:q.v})}
  return QCACHE[d]=out}
const qVal=(q,d)=>q.v(S.log[d]||[],d);

/* ---- succès ---- */
const sumLog=i=>Object.values(S.log).reduce((x,L)=>x+(L[i]||0),0);
const maxLog=i=>Object.values(S.log).reduce((x,L)=>Math.max(x,L[i]||0),0);
const matureN=()=>{let n=0;for(const k in S.c)if(S.c[k][1]>=21)n++;return n};
const ACH=[
 {id:"first",ic:"🎯",ko:"첫 세션",fr:"Première séance complète",cur:()=>Object.values(S.log).filter(L=>L[8]).length,goal:1},
 {id:"sk3",ic:"🔥",ko:"3일 연속",fr:"3 jours d'affilée",cur:()=>bestStreak(),goal:3},
 {id:"sk7",ic:"🔥",ko:"7일 연속",fr:"Une semaine d'affilée",cur:()=>bestStreak(),goal:7},
 {id:"sk30",ic:"🌋",ko:"30일 연속",fr:"Un mois d'affilée",cur:()=>bestStreak(),goal:30},
 {id:"sk100",ic:"☄️",ko:"100일 연속",fr:"100 jours d'affilée",cur:()=>bestStreak(),goal:100},
 {id:"cards10",ic:"🌱",ko:"카드 10장",fr:"10 cartes bien ancrées (≥ 21 j)",cur:matureN,goal:10},
 {id:"cards100",ic:"🌳",ko:"카드 100장",fr:"100 cartes bien ancrées",cur:matureN,goal:100},
 {id:"cards500",ic:"🏔️",ko:"카드 500장",fr:"500 cartes bien ancrées",cur:matureN,goal:500},
 {id:"combo10",ic:"⚡",ko:"10 연속",fr:"Combo de 10",cur:()=>maxLog(9),goal:10},
 {id:"combo25",ic:"🌩️",ko:"25 연속",fr:"Combo de 25",cur:()=>maxLog(9),goal:25},
 {id:"talk50",ic:"🎤",ko:"50 문장",fr:"50 phrases dites à voix haute",cur:()=>sumLog(7),goal:50},
 {id:"talk200",ic:"📣",ko:"200 문장",fr:"200 phrases dites",cur:()=>sumLog(7),goal:200},
 {id:"read5",ic:"📖",ko:"이야기 5편",fr:"5 histoires lues",cur:()=>Object.keys(S.read||{}).length,goal:5},
 {id:"readall",ic:"📚",ko:"모든 이야기",fr:"Toutes les histoires lues",cur:()=>Object.keys(S.read||{}).length,goal:STORIES.length},
 {id:"pod3",ic:"🎧",ko:"방송 3편",fr:"3 émissions écoutées",cur:()=>Object.keys(S.heard||{}).length,goal:3},
 {id:"hours10",ic:"⏳",ko:"10시간",fr:"10 heures de coréen sur le site",cur:()=>Math.floor((sumLog(2)+sumLog(5)+sumLog(6))/36e5),goal:10}];
const achDone=a=>a.cur()>=a.goal;

/* ---- gains ---- */
const EARN=[["Bonne réponse",1],["Phrase dite à voix haute",2],["Étape de la séance finie",5],["Séance complète",15],["Histoire lue ou émission écoutée",5],["Quête du jour","10 à 25"],["Succès débloqué",25],["Palier de série (3, 7, 14, 30… jours)","× 3 le nombre de jours"]];
function earned(){let n=0;const g=preset();
  for(const d in S.log){const L=S.log[d];n+=Math.max(0,(L[0]||0)-(L[1]||0))+2*(L[7]||0);
    if((L[2]||0)>=g[0]*6e4)n+=5;if((L[5]||0)>=g[1]*6e4)n+=5;if((L[6]||0)>=g[2]*6e4||(L[7]||0)>=SP_N)n+=5;if(L[8])n+=15;
    for(const q of questsFor(d))if(qVal(q,d)>=q.goal)n+=q.r}
  n+=5*(Object.keys(S.read||{}).length+Object.keys(S.heard||{}).length);
  n+=25*ACH.filter(achDone).length;const b=bestStreak();n+=MILES.filter(m=>b>=m).reduce((x,m)=>x+3*m,0);return n}
function spent(){const o=shop();return Object.keys(o.own).reduce((x,id)=>x+(ITEM[id]?ITEM[id][4]:0),0)+o.fzb*ITEM.freeze[4]}
const balance=()=>Math.max(0,earned()-spent());
function level(){const xp=earned(),lv=Math.floor(Math.sqrt(xp/50))+1,a=50*(lv-1)**2,b=50*lv**2;return {lv,xp,p:(xp-a)/(b-a),next:b-xp}}

/* ---- joker de série 🧊 : couvre automatiquement les jours manqués (au plus 2 en réserve) ---- */
const fzLeft=()=>{const o=shop();return o.fzb-Object.keys(o.fz).length};
function applyFreeze(){const o=shop();let left=fzLeft();if(left<=0)return;const t=today();
  const gap=[];let d=t-1;while(gap.length<=left&&!activeDay(S.log[dstr(d)])&&!o.fz[dstr(d)]){gap.push(dstr(d));d--}
  if(!gap.length||gap.length>left)return;if(!activeDay(S.log[dstr(d)])&&!o.fz[dstr(d)])return; // rien à sauver avant le trou
  gap.forEach(x=>o.fz[x]=1);save();setTimeout(()=>{syToast(`🧊 Joker utilisé : ta série est sauvée (${gap.length} jour${gap.length>1?"s":""})`);sfx("streak")},800)}

/* ---- condition d'achat ---- */
function lockOf(it){const c=it[5];if(!c)return null;
  if(c.sk&&bestStreak()<c.sk)return `🔒 série de ${c.sk} jours (record : ${bestStreak()})`;
  if(c.ach){const a=ACH.find(x=>x.id===c.ach);if(a&&!achDone(a))return `🔒 succès « ${a.fr} » (${Math.min(a.cur(),a.goal)} / ${a.goal})`}
  return null}

/* ---- accueil : pastilles pièces + niveau, quêtes ---- */
function coinChip(){const L=level();return `<button class="coinchip" data-act="room" id="coinchip"><span class="cn">${COIN}</span><b>${balance()}</b><small>Nv ${L.lv}</small></button>`}
function questsHTML(){const d=dstr(today()),qs=questsFor(d);
  return `<section class="quests"><h2><span class="ko">오늘의 퀘스트</span> · Quêtes du jour <button class="mini" data-act="room" data-tabr="shop">🛍️ 상점 · Boutique</button></h2>
  ${qs.map(q=>{const v=Math.min(qVal(q,d),q.goal),ok=v>=q.goal;return `<div class="qrow${ok?" ok":""}"><span class="qi">${ok?"✓":q.ic}</span><span class="qt">${q.txt}<span class="pb"><i style="width:${100*v/q.goal}%"></i></span></span><span class="qr">${ok?"":v+"/"+q.goal+" · "}+${q.r} ${COIN}</span></div>`}).join("")}</section>`}

/* ---- 까치의 방 ---- */
function vRoom(s){s.tabr=s.tabr||"shop";const o=shop(),L=level(),bal=balance(),W=o.wear,prev=s.try?Object.assign({},W,{[ITEM[s.try][1]]:s.try}):W;
  const tab=(k,ko,fr)=>`<button class="chip" aria-pressed="${s.tabr===k}" data-tabr="${k}">${ko} · ${fr}</button>`;
  let body="";
  if(s.tabr==="shop"){
    body=Object.keys(SLOTS).map(sl=>{const its=SHOP.filter(x=>x[1]===sl);return `<section><h2><span class="ko">${SLOTS[sl][0]}</span> · ${SLOTS[sl][1]}</h2><div class="shopg">${its.map(it=>{
      const [id,,ko,fr,price]=it,own=!!o.own[id],lk=lockOf(it),fz=id==="freeze",fzl=fzLeft(),full=fz&&fzl>=FZ_MAX,afford=bal>=price,conf=s.confirm===id;
      const pv=sl==="bg"?`<span class="bgprev bgp-${id.slice(3)}">${heroBgMini(id)}</span>`:fz?`<span class="bigemo">🧊</span>`:kkachi("idle",76,{[sl]:id});
      const btn=fz?(full?`<span class="tagok">${fzl} / ${FZ_MAX} en réserve</span>`:`<button class="btn${afford?"":" ghost"}" data-buy="${id}" ${afford?"":"disabled"}>${conf?`Confirmer ? ${price} ${COIN}`:`${price} ${COIN}`}</button>`)
        :own?(W[sl]===id?`<button class="btn ghost" data-wear="${id}">✓ 착용 중 · Porté</button>`:`<button class="btn ghost" data-wear="${id}">입기 · Porter</button>`)
        :lk?`<span class="lock">${lk}</span>`:`<button class="btn${afford?"":" ghost"}" data-buy="${id}" ${afford?"":"disabled"}>${conf?`Confirmer ? ${price} ${COIN}`:`${price} ${COIN}`}</button>${afford?"":`<small class="miss">il manque ${price-bal} ${COIN}</small>`}`;
      return `<div class="sitem${own?" own":""}${lk&&!own?" locked":""}${conf?" conf":""}"><button class="pvw" data-try="${fz||sl==="bg"?"":id}" aria-label="Essayer">${pv}</button><b class="ko">${ko}</b><span class="fr">${fr}${fz?` · sauve ta série si tu oublies un jour (${fzl} en réserve)`:""}</span>${btn}</div>`}).join("")}</div></section>`}).join("");
  }else if(s.tabr==="wear"){
    const mine=SHOP.filter(x=>o.own[x[0]]);
    body=mine.length?Object.keys(SLOTS).filter(sl=>mine.some(x=>x[1]===sl)).map(sl=>`<section><h2><span class="ko">${SLOTS[sl][0]}</span> · ${SLOTS[sl][1]}</h2><div class="wearg">${mine.filter(x=>x[1]===sl).map(it=>`<button class="witem${W[sl]===it[0]?" on":""}" data-wear="${it[0]}">${sl==="bg"?`<span class="bgprev bgp-${it[0].slice(3)}">${heroBgMini(it[0])}</span>`:kkachi("idle",64,{[sl]:it[0]})}<span class="ko">${it[2]}</span></button>`).join("")}</div></section>`).join(""):`<p class="intro">Ta garde-robe est vide. Gagne des ${COIN} 엽전 en révisant, puis passe à la boutique.</p>`;
  }else if(s.tabr==="quests"){
    const d=dstr(today()),tm=dstr(today()+1);
    body=`<section><h2><span class="ko">오늘</span> · Aujourd'hui</h2>${questsFor(d).map(q=>{const v=Math.min(qVal(q,d),q.goal),ok=v>=q.goal;return `<div class="qrow${ok?" ok":""}"><span class="qi">${ok?"✓":q.ic}</span><span class="qt">${q.txt}<span class="pb"><i style="width:${100*v/q.goal}%"></i></span></span><span class="qr">${v}/${q.goal} · +${q.r} ${COIN}</span></div>`}).join("")}</section>
    <section><h2><span class="ko">내일</span> · Demain</h2>${questsFor(tm).map(q=>`<div class="qrow later"><span class="qi">${q.ic}</span><span class="qt">${q.txt}</span><span class="qr">+${q.r} ${COIN}</span></div>`).join("")}</section>
    <section><h2><span class="ko">엽전 벌기</span> · Gagner des ${COIN}</h2><div class="panel"><table class="f">${EARN.map(([a,b])=>`<tr><td>${a}</td><td class="k">+${b}</td></tr>`).join("")}</table></div></section>`;
  }else{
    body=`<div class="achg">${ACH.map(a=>{const c=Math.min(a.cur(),a.goal),ok=c>=a.goal;return `<div class="ach${ok?" ok":""}"><span class="ai">${ok?a.ic:"🔒"}</span><b class="ko">${a.ko}</b><span>${a.fr}</span><span class="pb"><i style="width:${100*c/a.goal}%"></i></span><small>${ok?`+25 ${COIN}`:`${c} / ${a.goal}`}</small></div>`}).join("")}</div>`;
  }
  $("#view").innerHTML=`${backBtn()}<div class="room">
   <div class="stage">${heroBgFor(prev.bg)}${kkachi(s.cheer?"cheer":"idle",170,prev)}${s.try?`<p class="trying">Essai : ${ITEM[s.try][2]} · <button class="mini" data-try="">Enlever</button></p>`:""}</div>
   <h1 style="word-break:keep-all">까치의 방<small>La chambre de 까치 · Tes ${COIN} 엽전 (pièces anciennes) s'achètent en révisant. Touche un objet pour l'essayer.</small></h1>
   <div class="roomstats"><div><b>${COIN} ${bal}</b><span>엽전 · pièces</span></div><div><b>Nv ${L.lv}</b><span class="pb"><i style="width:${Math.round(L.p*100)}%"></i></span><small>encore ${L.next} ${COIN} gagnés pour le niveau ${L.lv+1}</small></div><div><b>🔥 ${streak()}</b><span>série · record ${bestStreak()}${fzLeft()>0?` · 🧊 ${fzLeft()}`:""}</span></div></div>
   <div class="chips rtabs">${tab("shop","상점","Boutique")}${tab("wear","옷장","Garde-robe")}${tab("quests","퀘스트","Quêtes")}${tab("ach","업적","Succès")}</div>
   ${body}</div>`;
  s.cheer=0}
function heroBgFor(id){if(!id)return "";const W0=S.shop.wear;S.shop.wear=Object.assign({},W0,{bg:id});const h=heroBg();S.shop.wear=W0;return h}
function heroBgMini(id){return heroBgFor(id)}

/* ---- clics ---- */
document.addEventListener("click",e=>{const t=e.target,s=cur();
  const rm=t.closest('[data-act="room"]');if(rm){e.stopPropagation();go({v:"room",tabr:rm.dataset.tabr||"shop"});return}
  if(s.v!=="room")return;
  const tb=t.closest("[data-tabr]");if(tb){e.stopPropagation();s.tabr=tb.dataset.tabr;s.confirm=null;render();return}
  const tr=t.closest("[data-try]");if(tr){e.stopPropagation();s.try=tr.dataset.try||null;s.keepScroll=true;render();s.keepScroll=false;$("#main").scrollTo({top:0,behavior:"smooth"});return}
  const by=t.closest("[data-buy]");if(by){e.stopPropagation();const id=by.dataset.buy,it=ITEM[id],o=shop();
    if(s.confirm!==id){s.confirm=id;s.keepScroll=true;render();s.keepScroll=false;return}
    if(balance()<it[4]||lockOf(it))return;
    if(id==="freeze"){if(fzLeft()>=FZ_MAX)return;o.fzb++}else{o.own[id]=Date.now();o.wear[it[1]]=id;o.wu=Date.now()}
    save();s.confirm=null;s.try=null;s.cheer=1;sfx("buy");confetti(70);LASTB=balance();s.keepScroll=true;render();s.keepScroll=false;
    syToast(id==="freeze"?"🧊 Joker en réserve : il sauvera ta série si tu oublies un jour":`${it[2]} · ${it[3]} : à toi !`);$("#main").scrollTo({top:0,behavior:"smooth"});return}
  const wr=t.closest("[data-wear]");if(wr){e.stopPropagation();const id=wr.dataset.wear,sl=ITEM[id][1],o=shop();if(o.wear[sl]===id)delete o.wear[sl];else o.wear[sl]=id;o.wu=Date.now();save();sfx("next");s.cheer=1;s.keepScroll=true;render();s.keepScroll=false;return}
},true);

/* ---- pièces gagnées en direct : +N 🪙 qui s'envole, quête accomplie ---- */
let LASTB=null,QDONE=null;
function coinTick(){if(!S||!S.log)return;const b=balance(),d=dstr(today()),qd=questsFor(d).filter(q=>qVal(q,d)>=q.goal).map(q=>q.id).join();
  if(QDONE!=null&&qd!==QDONE&&qd.length>QDONE.length){const q=questsFor(d).find(q=>qVal(q,d)>=q.goal&&!QDONE.split(",").includes(q.id));if(q){syToast(`📜 Quête accomplie : ${q.txt} · +${q.r} ${COIN}`);confetti(40)}}
  QDONE=qd;
  if(LASTB!=null&&b>LASTB){const x=document.createElement("div");x.className="coinfly";x.textContent=`+${b-LASTB} ${COIN}`;document.body.appendChild(x);setTimeout(()=>x.remove(),1300);sfx("coin");
    const c=$("#coinchip");if(c){c.querySelector("b").textContent=b;c.classList.remove("bumpit");void c.offsetWidth;c.classList.add("bumpit")}}
  LASTB=b}
setInterval(coinTick,1200);
shop();applyFreeze();
