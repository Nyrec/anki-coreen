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
// 24 déc. : bâtiments utiles (dans les remparts) et maisons des villageois (autour du village), à construire sans tampon du voyage
Object.assign(BLD,{
 library:["도서관","Bibliothèque","Chaque histoire lue ou émission écoutée rapporte des 엽전 en plus : +3, puis +6, puis +10 (selon le niveau).",[300,700,1400],[10,90,360],null],
 inn:["주막","Auberge","La 주모 te garde un joker de série 🧊 : un tous les 7 jours, puis tous les 5, puis tous les 3 (2 au plus d'avance).",[350,800,1600],[10,120,420],null],
 hall:["마을회관","Maison commune","On y bavarde : chaque phrase dite à voix haute rapporte des 엽전 en plus : +1, puis +2, puis +3.",[250,600,1200],[10,60,300],null],
 well:["우물","Puits","Des relances de quête gratuites chaque jour : 1, puis 2, puis 3.",[150,400,900],[5,45,240],null],
 cottage:["초가집","Maison au toit de chaume","순자 할머니 s'y installe et te dit chaque jour une phrase de la vie de tous les jours.",[120,300,700],[5,30,180],null],
 manor:["기와집","Maison à toits de tuiles","김 선비, un lettré, s'y installe : chaque jour une phrase polie ou soutenue.",[250,600,1300],[10,90,360],null],
 farm:["농가","Ferme","박 농부 s'y installe : chaque jour une phrase sur le temps, les saisons et la ferme.",[200,500,1100],[10,60,300],null],
 mill:["방앗간","Moulin à eau","이 씨, le meunier, s'y installe : chaque jour une phrase sur le riz et la cuisine.",[250,600,1200],[10,90,360],null],
 forge:["대장간","Forge","최 대장장이 s'y installe : un ouvrier de plus, puis des chantiers plus courts (−15 %, puis −30 %).",[400,900,1800],[15,120,480],null]});
// 27 déc. : la vue dessinée montre aussi ces bâtiments (avant, seule la 3D les montrait)
Object.entries({library:[128,126],hall:[256,120],well:[152,198],inn:[248,200],cottage:[38,262],manor:[102,266],farm:[170,280],mill:[322,238],forge:[238,278]}).forEach(([id,p])=>{BLD[id][5]=p});
const B2D={library:.8,hall:.8,inn:.82,cottage:.8,manor:.8,farm:.8,mill:.82,forge:.82}; // un peu plus petits que les grands bâtiments du centre
const MKT_RATE=[0,15,30,50],MKT_CAP=3,BUILDER2=800;
const BEMO={hanok:"🏡",market:"🪙",seodang:"📜",jeongja:"📖",pagoda:"☸️",pond:"🐟",jangdok:"🏺",gate:"🏯",library:"📚",inn:"🍶",hall:"🗣️",well:"🪣",cottage:"🛖",manor:"🏠",farm:"🐄",mill:"🌾",forge:"⚒️"};
const BGRP=id=>({library:1,inn:1,hall:1,well:1}[id]?"u":{cottage:1,manor:1,farm:1,mill:1,forge:1}[id]?"m":"v");
const BGRPN={v:["건물","Les bâtiments du village"],u:["쓸모 있는 건물","Les bâtiments utiles"],m:["주민의 집","Les maisons des villageois"]};
function vil(){S.vil=S.vil||{};const v=S.vil;v.b=v.b||{};v.bu=v.bu||1;v.coll=v.coll||{};v.hi=v.hi||{};return v}
function mergeVil(a,b){a=a||{};b=b||{};const o={b:{},bu:Math.max(a.bu||1,b.bu||1),coll:Object.assign({},b.coll||{},a.coll||{}),sc:(a.scu||0)>=(b.scu||0)?a.sc:b.sc,scu:Math.max(a.scu||0,b.scu||0),hi:{}};
  for(const src of [b.hi||{},a.hi||{}])for(const d in src)o.hi[d]=Object.assign({},o.hi[d]||{},src[d]);
  for(const id of new Set([...Object.keys(a.b||{}),...Object.keys(b.b||{})])){const x=(a.b||{})[id],y=(b.b||{})[id];
    if(!x||!y){o.b[id]=Object.assign({},x||y);continue}
    const w=x.lv!==y.lv?(x.lv>y.lv?x:y):((x.until||0)<=(y.until||0)?x:y);o.b[id]=Object.assign({},w,{r:Math.max(x.r||0,y.r||0),t0:Math.min(x.t0||Infinity,y.t0||Infinity)})}
  return o}
const bLv=id=>{const x=vil().b[id];if(!x)return 0;return x.until>Date.now()?x.lv-1:x.lv};
const bBusy=id=>{const x=vil().b[id];return !!(x&&x.until>Date.now())};
const buildersBusy=()=>Object.keys(BLD).filter(bBusy).length;
const vBu=()=>vil().bu+(bLv("forge")>=1?1:0); // la forge fournit un ouvrier de plus
const bMin=(id,lv)=>Math.max(1,Math.round(BLD[id][4][lv]*[1,1,.85,.7][bLv("forge")])); // durée d'un chantier (minutes), raccourcie par la forge
const dayOf=ts=>Math.floor((ts-new Date().getTimezoneOffset()*6e4)/DAY);
// niveau qu'avait un bâtiment tel jour (dates de fin de chaque niveau dans x.at)
function lvOnDay(id,d){const x=vil().b[id];if(!x)return 0;const at=x.at||{};let n=0;for(let l=1;l<=x.lv;l++){const t=at[l]!=null?at[l]:(l===x.lv?x.until:(x.done||x.t0));if(t!=null&&dayOf(t)<=d)n=l}return n}
const keyDay=k=>Math.round(Date.parse(k)/DAY);
/* ---- effets des bâtiments utiles (comptés dans les 엽전 gagnés, la réserve de jokers, les relances) ---- */
function libBonus(){if(!vil().b.library)return 0;const R=[0,3,6,10];let n=0;for(const o of [S.read||{},S.heard||{}])for(const k in o)n+=R[lvOnDay("library",+o[k])];return n}
function hallBonus(){if(!vil().b.hall)return 0;const R=[0,1,2,3];let n=0;for(const k in S.log){const c=S.log[k][7]||0;if(c)n+=R[lvOnDay("hall",keyDay(k))]*c}return n}
const wellFree=k=>vil().b.well?lvOnDay("well",keyDay(k)):0;
function wellLeft(){if(!vil().b.well)return 0;const k=dstr(today()),o=shop();return Math.max(0,wellFree(k)-(o.rr[k]||0))}
// jokers offerts par l'auberge : un tous les 7 / 5 / 3 jours, 2 au plus d'avance ; un joker utilisé puise d'abord dans ceux-là
function innFree(){const x=vil().b.inn;if(!x||!x.at||x.at[1]==null)return {free:0,used:0};const t=today(),d1=dayOf(x.at[1]);if(d1>t)return {free:0,used:0};
  const used=new Set(Object.keys((S.shop&&S.shop.fz)||{}).map(keyDay));let f=0,u=0,next=d1;
  for(let d=d1;d<=t;d++){const L=lvOnDay("inn",d);if(!L){next=d+1;continue}if(d>=next){f=Math.min(2,f+1);next=d+[0,7,5,3][L]}if(used.has(d)&&f>0){f--;u++}}return {free:f,used:u}}
// salut quotidien aux villageois : +3 엽전 chacun
const vilHiCoins=()=>{const h=vil().hi||{};let n=0;for(const d in h)n+=Object.keys(h[d]).length;return 3*n};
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
  const row=id=>{const b=BLD[id],st=bState(id);return `<button class="v3drow ${st.c}" data-v3go="${id}"><i>${BEMO[id]}</i><span><b><span class="ko">${b[0]}</span> · ${b[1]}</b><small>${b[2]}</small><em>${st.t}</em></span><span class="go">›</span></button>`};
  const rows=["v","u","m"].map(g=>`${g==="v"?"":`<h3><span class="ko">${BGRPN[g][0]}</span> · ${BGRPN[g][1]}</h3>`}${Object.keys(BLD).filter(id=>BGRP(id)===g).map(row).join("")}`).join("");
  const er=eras.map(e=>`<button class="v3drow${e.on?"":" lock"}" data-v3go="era:${e.id}"><i>${e.on?e.ic:"🔒"}</i><span><b><span class="ko">${e.ko}</span> · ${e.fr}</b><small>${e.on?e.era:`Apparaît avec le tampon de ${e.st} (voyage).`}</small></span><span class="go">›</span></button>`).join("");
  return `<div class="v3sheet${k||""}" role="dialog" aria-label="Les bâtiments du village"><div class="v3sh"><b>🏛 <span class="ko">건물</span> · Les bâtiments</b><button class="v3x" data-v3dir="0" aria-label="Fermer">✕</button></div><div class="v3sb"><p class="count">Touche un bâtiment : la caméra y va et sa fiche s'ouvre.</p>${rows}${er?`<h3><span class="ko">시대</span> · Les quartiers d'époque</h3>${er}`:""}<p class="count">🏠 Les maisons qui ne sont pas dans cette liste font partie du décor.</p></div></div>`}

// Une ligne par bâtiment, avec son bouton : tout se fait sans toucher la carte.
function vRow(id,bal,free){const b=BLD[id],lv=bLv(id),x=vil().b[id],busy=bBusy(id);let btn,info;
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);info=`🔨 niveau ${x.lv} dans ${fmtLeft(left)}`;btn=`<button class="mini" data-vact="rush" data-id="${id}" ${bal>=rc?"":"disabled"}>⚡ ${rc} ${COIN}</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(id)){const st=BLDNEED[id];info=`🔒 tampon de ${st.ko} (${st.fr})`;btn=`<button class="mini" data-act="voyage">🧭 Voyage</button>`}
  else if(lv<3){const c=b[3][lv];info=lv?`niveau ${lv}/3 · améliorer : ${c} ${COIN} · ${fmtLeft(bMin(id,lv)*6e4)}`:`à construire : ${c} ${COIN} · ${fmtLeft(bMin(id,lv)*6e4)}`;btn=`<button class="mini${bal>=c&&free>0?" on":""}" data-vact="up" data-id="${id}" ${bal>=c&&free>0?"":"disabled"}>${lv?"⬆ Améliorer":"🏗 Construire"}</button>`}
  else{info="niveau 3/3 ✓";btn=""}
  if(id==="market"&&lv&&!busy&&mktStock())btn=`<button class="mini on" data-vact="collect" data-id="market">🪙 Récolter ${mktStock()}</button>`+btn;
  return `<div class="setrow"><span>${BEMO[id]} <b class="ko">${b[0]}</b> · ${b[1]}<small>${info}</small></span><span class="stepper"><button class="mini" data-vb="${id}" aria-label="Voir sur la carte">👁</button>${btn}</span></div>`}
/* ---- les villageois : chacun arrive quand sa maison est construite et dit une phrase par jour ----
   phrase : [coréen, français, anglais, mot clé (forme du dictionnaire), sens en français, sens en anglais] */
const VILL={
 cottage:{n:"순자 할머니",fr:"Grand-mère Sunja",ic:"👵",p:[
  ["밥 먹었어요?","Tu as mangé ? (une façon de dire bonjour)","Have you eaten? (a way to say hello)","먹다","manger","to eat"],
  ["오늘 김치를 담가요.","Aujourd'hui, je fais du kimchi.","Today I'm making kimchi.","담그다","préparer (kimchi, conserves)","to make (kimchi), to pickle"],
  ["손주가 다음 주에 와요.","Mon petit-enfant vient la semaine prochaine.","My grandchild is coming next week.","오다","venir","to come"],
  ["날씨가 추우니까 따뜻하게 입어요.","Il fait froid, alors couvre-toi bien.","It's cold, so dress warmly.","입다","porter (un vêtement)","to wear"],
  ["된장찌개 끓여 줄게요.","Je vais te faire un ragoût au doenjang.","I'll make you some doenjang stew.","끓이다","faire bouillir, cuisiner","to boil, to cook"],
  ["천천히 많이 드세요.","Mange tranquillement, et beaucoup.","Eat slowly, and plenty.","드시다","manger (honorifique de 먹다)","to eat (honorific)"],
  ["시장에서 고등어를 샀어요.","J'ai acheté du maquereau au marché.","I bought mackerel at the market.","사다","acheter","to buy"],
  ["건강이 제일 중요해요.","La santé, c'est le plus important.","Health is the most important thing.","중요하다","important","to be important"]]},
 manor:{n:"김 선비",fr:"Kim, le lettré",ic:"🧑‍🏫",p:[
  ["처음 뵙겠습니다.","Enchanté (très poli).","Nice to meet you (formal).","뵙다","voir, rencontrer (humble)","to see, to meet (humble)"],
  ["책을 읽으면 마음이 편해집니다.","Quand je lis, mon esprit s'apaise.","Reading calms my mind.","편해지다","devenir paisible","to become at ease"],
  ["천천히 말씀해 주시겠어요?","Pourriez-vous parler lentement ?","Could you speak slowly?","말씀하다","parler (honorifique)","to speak (honorific)"],
  ["배움에는 끝이 없습니다.","Apprendre n'a pas de fin.","There is no end to learning.","배우다","apprendre (배움 : l'apprentissage)","to learn"],
  ["오늘도 수고하셨습니다.","Merci pour vos efforts aujourd'hui.","Thank you for your hard work today.","수고하다","se donner de la peine","to work hard"],
  ["실례지만 성함이 어떻게 되세요?","Excusez-moi, quel est votre nom ?","Excuse me, may I ask your name?","성함","nom (honorifique de 이름)","name (honorific)"],
  ["조금만 기다려 주십시오.","Veuillez patienter un instant.","Please wait a moment.","기다리다","attendre","to wait"],
  ["좋은 하루 보내십시오.","Passez une bonne journée.","Have a good day.","보내다","passer (du temps), envoyer","to spend (time), to send"]]},
 farm:{n:"박 농부",fr:"Park, le fermier",ic:"👨‍🌾",p:[
  ["오늘 날씨가 참 맑네요.","Il fait vraiment beau aujourd'hui.","The sky is really clear today.","맑다","clair, dégagé","to be clear"],
  ["비가 와서 논에 물이 많아요.","Il a plu : il y a beaucoup d'eau dans la rizière.","It rained, so the rice paddy is full of water.","오다","venir (비가 오다 : pleuvoir)","to come (to rain)"],
  ["봄에는 모를 심어요.","Au printemps, on repique les plants de riz.","In spring we plant rice seedlings.","심다","planter","to plant"],
  ["가을이 되면 벼가 노랗게 익어요.","En automne, le riz mûrit et devient jaune.","In autumn the rice ripens golden.","익다","mûrir","to ripen"],
  ["아침 일찍 소에게 먹이를 줘요.","Tôt le matin, je donne à manger à la vache.","Early in the morning I feed the cow.","주다","donner","to give"],
  ["올해 고추 농사가 잘됐어요.","Cette année, les piments ont bien donné.","This year's pepper crop went well.","잘되다","bien marcher, réussir","to go well"],
  ["바람이 많이 불어서 추워요.","Le vent souffle fort, il fait froid.","The wind is blowing hard, so it's cold.","불다","souffler","to blow"],
  ["내일은 눈이 올 것 같아요.","Je crois qu'il va neiger demain.","I think it will snow tomorrow.","오다","venir (눈이 오다 : neiger)","to come (to snow)"]]},
 mill:{n:"이 씨 아저씨",fr:"M. Lee, le meunier",ic:"🧔",p:[
  ["갓 찧은 쌀이 제일 맛있어요.","Le riz tout juste décortiqué est le meilleur.","Freshly milled rice tastes best.","찧다","piler, décortiquer","to pound, to mill"],
  ["떡을 만들려면 찹쌀이 필요해요.","Pour faire du tteok, il faut du riz gluant.","To make rice cakes you need glutinous rice.","필요하다","nécessaire","to be necessary"],
  ["밥을 지을 때 물을 조금 더 넣으세요.","Quand tu cuis le riz, mets un peu plus d'eau.","When you cook rice, add a little more water.","짓다","faire (밥을 짓다 : cuire le riz), construire","to make (to cook rice), to build"],
  ["물레방아가 하루 종일 돌아가요.","La roue du moulin tourne toute la journée.","The water wheel turns all day long.","돌아가다","tourner","to turn"],
  ["쌀 한 가마니는 무거워요.","Un sac de riz, c'est lourd.","A sack of rice is heavy.","무겁다","lourd","to be heavy"],
  ["추석에는 송편을 빚어요.","À Chuseok, on façonne des songpyeon.","At Chuseok we shape songpyeon.","빚다","façonner (des boulettes)","to shape (dumplings)"],
  ["배고프면 누룽지 좀 드세요.","Si tu as faim, prends un peu de nurungji.","If you're hungry, have some scorched rice.","배고프다","avoir faim","to be hungry"],
  ["맛있게 드세요!","Bon appétit !","Enjoy your meal!","맛있다","délicieux","to be delicious"]]},
 forge:{n:"최 대장장이",fr:"Choi, le forgeron",ic:"👷",p:[
  ["망치로 쇠를 두드려요.","Je bats le fer au marteau.","I hammer the iron.","두드리다","frapper, battre","to hit, to hammer"],
  ["낫 두 자루를 만들었어요.","J'ai fait deux faucilles.","I made two sickles.","만들다","faire, fabriquer","to make"],
  ["불이 뜨거우니까 조심하세요.","Le feu est brûlant, faites attention.","The fire is hot, so be careful.","조심하다","faire attention","to be careful"],
  ["이 호미는 삼천 원이에요.","Cette petite houe coûte trois mille wons.","This hoe is three thousand won.","이다","être","to be"],
  ["하루에 열 시간 일해요.","Je travaille dix heures par jour.","I work ten hours a day.","일하다","travailler","to work"],
  ["칼이 무뎌져서 갈아야 해요.","Le couteau s'est émoussé, il faut l'aiguiser.","The knife has gone dull, I need to sharpen it.","갈다","aiguiser, moudre","to sharpen, to grind"],
  ["쇠는 뜨거울 때 두드려야 해요.","Il faut battre le fer pendant qu'il est chaud.","You must strike the iron while it's hot.","뜨겁다","brûlant","to be hot"],
  ["내일까지 다 고쳐 드릴게요.","Je vous répare tout d'ici demain.","I'll fix everything for you by tomorrow.","고치다","réparer","to fix"]]},
 inn:{n:"주모",fr:"l'aubergiste",ic:"👩‍🍳",p:[
  ["어서 오세요! 국밥 한 그릇 드릴까요?","Bienvenue ! Je vous sers un bol de gukbap ?","Welcome! Shall I bring you a bowl of gukbap?","드리다","donner (honorifique de 주다)","to give (honorific)"],
  ["먼 길 오느라 피곤하시죠?","Vous devez être fatigué par la route ?","You must be tired from the long road?","피곤하다","fatigué","to be tired"],
  ["막걸리 한 잔 하실래요?","Un verre de makgeolli ?","Would you like a glass of makgeolli?","하다","faire (한 잔 하다 : boire un verre)","to do (to have a drink)"],
  ["방이 하나 남았어요.","Il reste une chambre.","There's one room left.","남다","rester","to remain"],
  ["여기서 하룻밤 쉬어 가세요.","Reposez-vous ici pour la nuit.","Rest here for the night.","쉬다","se reposer","to rest"],
  ["계산은 나갈 때 하시면 돼요.","Vous pouvez payer en partant.","You can pay when you leave.","계산하다","payer, calculer","to pay, to calculate"],
  ["내일 아침은 몇 시에 드릴까요?","À quelle heure je vous sers le petit-déjeuner ?","What time shall I serve breakfast?","드리다","donner (honorifique)","to give (honorific)"],
  ["조심히 가세요. 또 오세요!","Bonne route, et revenez !","Take care, and come again!","가다","aller","to go"]]},
 library:{n:"민지 사서",fr:"Minji, la bibliothécaire",ic:"👩‍💼",p:[
  ["책은 2주 동안 빌릴 수 있어요.","On peut emprunter les livres pendant deux semaines.","You can borrow books for two weeks.","빌리다","emprunter","to borrow"],
  ["도서관에서는 조용히 해 주세요.","Merci de faire silence à la bibliothèque.","Please be quiet in the library.","조용하다","calme, silencieux","to be quiet"],
  ["이 소설 읽어 봤어요?","Tu as déjà lu ce roman ?","Have you read this novel?","읽다","lire","to read"],
  ["반납은 저쪽에서 하세요.","Les retours, c'est par là.","Returns are over there.","반납하다","rendre (un emprunt)","to return (a loan)"],
  ["요즘 무슨 책을 읽어요?","Qu'est-ce que tu lis en ce moment ?","What are you reading these days?","요즘","ces temps-ci","these days"],
  ["모르는 단어는 사전에서 찾아요.","Les mots inconnus, je les cherche dans le dictionnaire.","I look up unknown words in the dictionary.","찾다","chercher","to look for"]]},
 hall:{n:"이장님",fr:"le chef du village",ic:"🧓",p:[
  ["마을 회의는 저녁 일곱 시에 해요.","La réunion du village est à sept heures du soir.","The village meeting is at seven in the evening.","회의","réunion","meeting"],
  ["새로 이사 오셨어요? 반가워요.","Vous venez d'emménager ? Enchanté.","Did you just move in? Nice to meet you.","이사 오다","emménager","to move in"],
  ["다 같이 이야기해 봐요.","Parlons-en tous ensemble.","Let's all talk about it together.","이야기하다","parler, discuter","to talk"],
  ["내일 마을 잔치가 있어요.","Demain, il y a une fête au village.","There's a village feast tomorrow.","있다","il y a, avoir","to exist, to have"],
  ["의견이 있으면 말해 주세요.","Si vous avez un avis, dites-le.","If you have an opinion, please say it.","말하다","dire, parler","to say, to speak"],
  ["우리 마을이 점점 커지고 있어요.","Notre village grandit peu à peu.","Our village is getting bigger and bigger.","커지다","grandir","to grow bigger"]]}};
const vilPhrase=id=>{const V=VILL[id];if(!V)return null;let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%997;return V.p[(today()+h)%V.p.length]};
const vilHere=()=>Object.keys(VILL).filter(id=>bLv(id)>=1);
// carte d'un villageois : phrase du jour, mot clé (forme du dictionnaire + sens), écoute et salut (+3 엽전 par jour)
function vilCard(id){const V=VILL[id],ph=vilPhrase(id),hi=!!((vil().hi[today()]||{})[id]);if(!V||!ph)return "";
  return `<div class="vilc"><div class="vilh"><span class="vilic">${V.ic}</span><b class="ko">${V.n}</b><small>${V.fr} · ${BEMO[id]} <span class="ko">${BLD[id][0]}</span></small></div>
  <p class="vilko"><button class="mini" data-say="${ph[0].replace(/"/g,"&quot;")}" aria-label="Écouter">🔊</button> <span class="ko">${ph[0]}</span></p><p class="count">${ph[1]}<br><i>${ph[2]}</i></p>
  <p class="vilkw"><b class="ko">${ph[3]}</b> · ${ph[4]} · <i>${ph[5]}</i></p>
  ${hi?`<span class="tagok">✓ Salué aujourd'hui</span>`:`<button class="btn" data-vhi="${id}">인사하기 · Saluer (+3 ${COIN})</button>`}</div>`}
/* ---- dessins des bâtiments (base au point 0,0) ---- */
/* ---- dessins des bâtiments, style village hanok réaliste (21 déc.) : base au point 0,0 ---- */
let VSC="spring";
const VNIGHT=()=>VSC==="night",VSNOW=()=>VSC==="winter";
// Toit de chaume (초가) arrondi, avec ses cordes
const choga=(w,y,h)=>`<path d="M${-w-5} ${y} Q${-w-3} ${y-h} 0 ${y-h-2} Q${w+3} ${y-h} ${w+5} ${y}Z" fill="${VSNOW()?"#f4f8fc":"#c8a565"}" stroke="${VSNOW()?"#c9d6e2":"#9c7d43"}" stroke-width="1"/>${VSNOW()?"":`<path d="M${-w*.5} ${y-h*.8} Q0 ${y-h*.2} ${w*.5} ${y-h*.8} M${-w-2} ${y-h*.35} Q0 ${y-h*.55} ${w+2} ${y-h*.35}" stroke="#8a6c38" stroke-width=".7" fill="none"/>`}`;
const mudWall=(w,y0,h)=>`<rect x="${-w}" y="${y0-h}" width="${2*w}" height="${h}" fill="#d9c39a"/><rect x="${-w*.25}" y="${y0-h*.8}" width="${w*.5}" height="${h*.8}" fill="#4a3826"/><rect x="${w*.45}" y="${y0-h*.7}" width="${w*.35}" height="${h*.35}" fill="${VNIGHT()?"#ffd77a":"#efe4cc"}" stroke="#6b4426" stroke-width=".8"/>`;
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
  case "library":return `${gidan(26,5)}${facade(22,-5,16,3)}${giwa(29,-21,13)}<rect x="-7" y="-26" width="14" height="5" fill="#2b2a28" stroke="#b08a3e" stroke-width=".6"/>${L>=2?`<g transform="translate(30 0)"><path d="M0 0 v-10" stroke="#6b4a2e" stroke-width="2"/><circle cx="0" cy="-15" r="8" fill="${VSC==="autumn"?"#e0b23a":VSNOW()?"#e9eef3":"#7aa640"}"/></g>`:""}`;
  case "hall":return `${gidan(30,5)}${facade(26,-5,15,4)}${giwa(33,-20,13)}${L>=2?`<path d="M-38 0 h-8 v-6 h8z" fill="#8a5a35"/>`:""}${L>=3?lantern(-30,-14)+lantern(30,-14):""}`;
  case "well":return `<ellipse cx="0" cy="-3" rx="11" ry="4.5" fill="url(#vWall)" stroke="#6d6a64" stroke-width=".6"/><ellipse cx="0" cy="-4" rx="7.5" ry="2.6" fill="${VSNOW()?"#dfe9f2":"#22343c"}"/><path d="M-9 -3 v-16 M9 -3 v-16 M-11 -19 h22" stroke="#6b4426" stroke-width="2"/>${L>=2?`<path d="M-12 -21 L0 -27 L12 -21z" fill="#3a3d44"/>`:""}<path d="M3 -19 v6" stroke="#555" stroke-width=".6"/><rect x="1" y="-13" width="4" height="4" fill="#8a5a35"/>`;
  case "inn":return `${mudWall(24,0,14)}${choga(26,-14,12)}${lantern(-20,-16)}${L>=2?`<rect x="30" y="-6" width="16" height="4" fill="#8a5a35"/><path d="M32 -2 v4 M44 -2 v4" stroke="#6b4426" stroke-width="1.4"/>`:""}${L>=3?`<g transform="translate(-36 0)">${onggi(0,0,.7)}</g>`:""}`;
  case "cottage":return `${mudWall(20,0,12)}${choga(22,-12,11)}${L>=2?`<g transform="translate(-28 0)">${onggi(0,0,.6)}</g>`:""}${L>=3?`<path d="M26 0 v-8 M34 0 v-8 M24 -5 h12" stroke="#8a6a44" stroke-width="1.2"/>`:""}`;
  case "manor":return `${gidan(28,5)}${facade(24,-5,14,3)}${giwa(31,-19,13)}${L>=2?doldam(-40,-30,0):""}${L>=3?`<g transform="translate(34 0) scale(.6)">${gidan(20,4)}${facade(17,-4,12,2)}${giwa(22,-16,10)}</g>`:""}`;
  case "farm":return `${mudWall(20,0,12)}${choga(22,-12,11)}<path d="M26 0 v-7 M34 0 v-7 M42 0 v-7 M24 -4 h20" stroke="#8a6a44" stroke-width="1.2"/>${L>=2?`<text x="35" y="-1" font-size="9" text-anchor="middle">🐄</text>`:""}${L>=3?`<rect x="-44" y="-9" width="14" height="9" fill="${VSC==="autumn"?"#d9b043":"#7ea64a"}" opacity=".9"/>`:""}`;
  case "mill":{const sp=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return `<path d="M0 0 L${(Math.cos(a)*10).toFixed(1)} ${(Math.sin(a)*10).toFixed(1)}" stroke="#5b3a22" stroke-width="1.2"/>`}).join("");
    return `${mudWall(20,0,12)}${choga(22,-12,11)}<g transform="translate(29 -10)" class="mwheel"><circle r="11" fill="none" stroke="#5b3a22" stroke-width="2"/>${sp}</g><path d="M22 -24 h16 v3 h-16z" fill="#8a5a35"/>${L>=2?`<g transform="translate(-30 0)"><ellipse cx="0" cy="-2" rx="7" ry="3" fill="url(#vGranite)"/><ellipse cx="0" cy="-5" rx="5.5" ry="2.4" fill="#b3afa6"/></g>`:""}`}
  case "forge":return `<path d="M-22 0 v-14 M22 0 v-14" stroke="#6b4426" stroke-width="2.2"/>${choga(25,-14,9)}<rect x="-16" y="-10" width="10" height="10" fill="url(#vStone)"/><ellipse cx="-11" cy="-11" rx="4" ry="2" fill="#ff8a3a"/>${VNIGHT()?`<circle cx="-11" cy="-10" r="9" fill="rgba(255,140,60,.35)"/>`:""}<rect x="4" y="-6" width="10" height="3" fill="#3a3c40"/><rect x="7" y="-3" width="4" height="3" fill="#4a3826"/>${L>=3?doldam(-40,-26,0)+doldam(26,40,0):""}`;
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
  const parts=Object.keys(BLD).filter(id=>BLD[id][5]).sort((a,b)=>BLD[a][5][1]-BLD[b][5][1]).map(id=>{const [x,y]=BLD[id][5],lv=bLv(id),busy=bBusy(id),s=+((.9+.1*Math.max(0,lv-1))*(B2D[id]||1)).toFixed(3),xx=vil().b[id];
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
function vVillagers(){const L=vilHere();if(!L.length)return `<section class="vpanel"><b>🧑‍🤝‍🧑 <span class="ko">주민</span> · Les villageois</b><p class="count">Construis une maison (초가집, 기와집, ferme, moulin, forge) ou l'auberge, la bibliothèque, la maison commune : quelqu'un viendra s'y installer et te dira chaque jour une phrase coréenne. Salue-le : +3 ${COIN}.</p></section>`;
  const todo=L.filter(id=>!(vil().hi[today()]||{})[id]).length;
  return `<section><h2><span class="ko">주민</span> · Les villageois du jour${todo?` <small class="count">· ${todo} à saluer</small>`:""}</h2><div class="vilg">${L.map(vilCard).join("")}</div></section>`}
function vVillage(s){const is3d=typeof v3dOn==="function"&&v3dOn(),v=vil(),sel=s.sel||"hanok",b=BLD[sel],lv=bLv(sel),x=v.b[sel],busy=bBusy(sel),bal=balance(),free=vBu()-buildersBusy();
  let act="";
  if(busy){const left=x.until-Date.now(),rc=rushCost(left);act=`<p class="count">🔨 Chantier vers le niveau ${x.lv} : encore ${fmtLeft(left)}.</p><button class="btn${bal>=rc?"":" ghost"}" data-vact="rush" ${bal>=rc?"":"disabled"}>⚡ 지금 완료 · Finir maintenant (${rc} ${COIN})</button>`}
  else if(lv<3&&typeof bldLocked==="function"&&bldLocked(sel)){const st=BLDNEED[sel];act=`<p class="count">🔒 Gagne le tampon de <b class="ko">${st.ko}</b> (${st.fr}) dans le voyage pour le construire.</p><button class="btn ghost" data-act="voyage">🧭 여행 · Voir le voyage</button>`}
  else if(lv<3){const c=b[3][lv],d=bMin(sel,lv);act=`<button class="btn big${bal>=c&&free>0?"":" ghost"}" data-vact="up" ${bal>=c&&free>0?"":"disabled"}>${lv?`⬆ 레벨 ${lv+1} · Améliorer`:"🏗 짓기 · Construire"} — ${c} ${COIN} · ${fmtLeft(d*6e4)}</button>${free<=0?`<p class="count">Tous tes ouvriers sont occupés.</p>`:bal<c?`<p class="count">Il te manque ${c-bal} ${COIN}.</p>`:""}`}
  else act=`<p class="tagok">✓ Niveau maximum</p>`;
  const mk=sel==="market"&&lv?`<div class="mkbox"><b>🪙 ${mktStock()} en stock</b><small>+${MKT_RATE[lv]} par jour travaillé · réserve max ${MKT_RATE[lv]*MKT_CAP}</small><button class="btn" data-vact="collect" ${mktStock()?"":"disabled"}>수확 · Récolter</button></div>`:"";
  const ovid=s.v3dir?"dir":s.card?(s.era?"e:"+s.era:"b:"+sel):"",ovk=ovid&&ovid===s.ovid?" still":"";s.ovid=ovid;
  const keep=[".v3sb",".v3card"].map(q=>{const e=document.querySelector(q);return e?e.scrollTop:0});
  const scenes=Object.keys(SCENES).map(k=>{const own=k==="spring"||(S.shop&&S.shop.own["vs-"+k]);return own?`<button class="chip" aria-pressed="${vScene()===k}" data-vsc="${k}">${SCENES[k][0]} · ${SCENES[k][1]}</button>`:""}).join("");
  $("#view").innerHTML=`${backBtn()}<h1>까치 마을<small>Le village de 까치 : construis et améliore avec tes 엽전. Les chantiers prennent du vrai temps, comme dans Clash of Clans.</small></h1>
  <div class="vstats"><span>🏯 마을 Nv ${villageLv()}</span><span>👷 ${free}/${vBu()} libre${free>1?"s":""}</span>${vilHere().length?`<span>🧑‍🤝‍🧑 ${vilHere().length} villageois</span>`:""}<span>${COIN} ${bal}</span></div>
  <div class="vwrap${is3d?" is3d":""}${is3d&&s.v3full?" v3full":""}">${is3d?`<div class="v3d" id="v3d">${typeof v3dReady==="function"&&v3dReady()?"":`<p class="v3dload">🏯 마을을 짓는 중… · Chargement du village en 3D…</p>`}${s.v3dir?v3Dir(ovk):s.card?(s.era&&typeof v3dEraCard==="function"?`<div class="v3card${ovk}">${v3dEraCard(s.era)}</div>`:`<div class="v3card${ovk}"><button class="v3x" data-v3card="0" aria-label="Fermer">✕</button><div class="vph"><b class="ko">${BEMO[sel]} ${b[0]}</b><span>${b[1]} · ${lv?`niveau ${lv}/3`:"pas encore construit"}</span></div><p class="count">${b[2]}</p>${lv&&VILL[sel]?vilCard(sel):""}${mk}${act}</div>`):""}</div>`:villageSVG(sel)}</div>
  ${typeof webglOK==="function"&&webglOK()?`<div class="v3dbar"><button class="chip" data-v3d="${is3d?0:1}">${is3d?"🗺 Vue dessinée":"🧊 Vue 3D"}</button>${is3d?`<button class="chip" data-v3dir="1">🏛 Bâtiments</button><button class="chip" data-v3f="1">⛶ Plein écran</button>`:""}<span class="count">${is3d?(matchMedia("(pointer:fine)").matches?"Glisse pour te promener · clic droit (ou Maj) + glisser pour tourner · molette pour zoomer · ZQSD ou flèches · touche un nom pour voir le bâtiment.":"Glisse un doigt pour te promener · pince pour zoomer · tourne ou incline à deux doigts · touche un nom pour voir le bâtiment."):"Le village existe aussi en 3D."}</span></div>`:""}
  ${typeof eraPanel==="function"?eraPanel(s):""}
  ${vVillagers()}
  <section class="vpanel"><div class="vph"><b class="ko">${BEMO[sel]} ${b[0]}</b><span>${b[1]} · ${lv?`niveau ${lv}/3`:"pas encore construit"}</span></div><p class="count">${b[2]}</p>${mk}${act}</section>
  ${v.bu<2?`<section class="vpanel"><b>👷 두 번째 일꾼 · 2e ouvrier</b><p class="count">Deux chantiers en même temps.</p><button class="btn${bal>=BUILDER2?"":" ghost"}" data-vact="builder" ${bal>=BUILDER2?"":"disabled"}>${s.cb?"Confirmer ? ":""}${BUILDER2} ${COIN}</button></section>`:""}
  ${["v","u","m"].map(g=>`<section class="vlist"><h2><span class="ko">${BGRPN[g][0]}</span> · ${BGRPN[g][1]}</h2>${g==="u"?`<p class="count">Ils t'aident vraiment à apprendre : plus de 엽전 pour lire, écouter et parler, des jokers de série, des relances de quête.</p>`:g==="m"?`<p class="count">Chaque maison construite fait venir un villageois qui te dit une phrase coréenne par jour.</p>`:""}${Object.keys(BLD).filter(id=>BGRP(id)===g).map(id=>vRow(id,bal,free)).join("")}</section>`).join("")}
  <section><h2><span class="ko">마을 풍경</span> · Décor du village</h2><div class="chips">${scenes}</div><p class="count">D'autres décors (hiver, automne, nuit aux lanternes, cerisiers) sont dans la boutique, catégorie « 마을 ».</p></section>`;
  [".v3sb",".v3card"].forEach((q,i)=>{const e=keep[i]&&ovk&&document.querySelector(q);if(e)e.scrollTop=keep[i]});
  if(typeof v3dOn==="function"&&v3dOn())v3dMount(document.getElementById("v3d"),sel);
  clearTimeout(s.tm);if(Object.keys(BLD).some(bBusy))s.tm=setTimeout(()=>{if(cur()===s){s.keepScroll=true;render();s.keepScroll=false}},20000)}
document.addEventListener("click",e=>{const s=cur();if(s.v!=="village")return;const t=e.target;
  const g=t.closest("[data-vb]");if(g){e.stopPropagation();const same=s.sel===g.dataset.vb;s.sel=g.dataset.vb;s.era=null;s.card=1;s.v3dir=false;sfx("next");s.keepScroll=true;render();s.keepScroll=false;
    const d=document.getElementById("v3d");if(d){if(same&&typeof v3dFly==="function")v3dFly(s.sel);d.scrollIntoView({behavior:"smooth",block:"center"})}return}
  const hi=t.closest("[data-vhi]");if(hi){e.stopPropagation();const v=vil(),d=today(),id=hi.dataset.vhi;if(bLv(id)<1)return;v.hi[d]=v.hi[d]||{};if(v.hi[d][id])return;v.hi[d][id]=1;save();sfx("coin");confetti(25);syToast(`${VILL[id].ic} ${VILL[id].n} : 반가워요! · +3 ${COIN}`);s.keepScroll=true;render();s.keepScroll=false;return}
  const sc=t.closest("[data-vsc]");if(sc){e.stopPropagation();const v=vil();v.sc=sc.dataset.vsc;v.scu=Date.now();save();s.keepScroll=true;render();s.keepScroll=false;return}
  const a=t.closest("[data-vact]");if(!a)return;e.stopPropagation();const v=vil(),id=a.dataset.id||s.sel||"hanok",k=a.dataset.vact,bal=balance();s.sel=id;
  if(k==="up"){const lv=bLv(id);if(typeof bldLocked==="function"&&bldLocked(id))return;if(lv>=3||bBusy(id)||vBu()-buildersBusy()<=0)return;const c=BLD[id][3][lv];if(bal<c)return;
    const x=v.b[id]||(v.b[id]={lv:0,r:0});x.lv=lv+1;x.t0=Date.now();x.until=Date.now()+bMin(id,lv)*6e4;x.at=Object.assign({},x.at,{[x.lv]:x.until});if(id==="market"&&lv===0)x.done=x.until;save();sfx("buy");confetti(30);syToast(`🔨 Chantier lancé : ${BLD[id][0]} niveau ${x.lv}, prêt dans ${fmtLeft(x.until-Date.now())}`)}
  else if(k==="rush"){const x=v.b[id];if(!x||!bBusy(id))return;const rc=rushCost(x.until-Date.now());if(bal<rc)return;x.r=(x.r||0)+rc;x.until=Date.now()-1;x.at=Object.assign({},x.at,{[x.lv]:x.until});if(id==="market"&&x.lv===1)x.done=Date.now();save();sfx("fanfare");confetti(90);syToast(`✨ ${BLD[id][0]} niveau ${x.lv} terminé !`)}
  else if(k==="collect"){const n=mktStock();if(!n)return;v.coll[Date.now()]=n;save();sfx("coin");confetti(40);syToast(`🪙 Récolte du marché : +${n} ${COIN}`)}
  else if(k==="builder"){if(v.bu>=2||bal<BUILDER2)return;if(!s.cb){s.cb=1}else{v.bu=2;s.cb=0;save();sfx("buy");confetti(60);syToast("👷 Un 2e ouvrier rejoint le village !")}}
  s.keepScroll=true;render();s.keepScroll=false},true);
// Chantier terminé pendant que tu étais ailleurs : petite fête au retour (une fois par chantier).
let VDONE=null;setInterval(()=>{if(!S||!S.vil)return;const k=Object.keys(BLD).filter(id=>{const x=S.vil.b[id];return x&&x.until&&x.until<=Date.now()}).map(id=>id+S.vil.b[id].lv).join();
  if(VDONE!=null&&k!==VDONE){const nw=k.split(",").filter(x=>x&&!VDONE.split(",").includes(x));if(nw.length&&!BUSY.includes(cur().v)){const id=nw[0].replace(/\d+$/,"");syToast(`🏗 ${BLD[id][0]} · ${BLD[id][1]} : niveau ${S.vil.b[id].lv} terminé !`);sfx("step");confetti(50)}}VDONE=k},2500);
document.addEventListener("click",e=>{const a=e.target.closest('[data-act="village"]');if(!a)return;e.stopPropagation();go({v:"village",sel:"hanok"})},true);
