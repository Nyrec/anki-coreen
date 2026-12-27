/* ---------- 여행 · Le voyage de 까치 : la Corée dans l'espace et dans le temps ----------
   Chaque jour de coréen fait avancer 까치 (séance complète = 3 pas, jour actif = 1 pas).
   Chaque étape : une ville, une époque, un petit texte facile, 5 mots, un quiz de 3 questions.
   Pendant le quiz, le texte et la liste de mots sont cachés (sinon on lit les réponses) ; les 3 questions changent de sens :
   coréen → français, français → coréen, et à l'oreille (on entend le mot sans le voir).
   Quiz réussi (2/3) → tampon dans le passeport (+30 엽전) et un bâtiment du village débloqué.
   État : S.voy = {st:{id:jour du tampon}}. Tout est accessible par des boutons, sans toucher la carte. */
const VOY=[
 {id:"ganghwa",ko:"강화도",fr:"Île de Ganghwa",ic:"🪨",era:"청동기 시대 · Âge du bronze, puis Goryeo (XIIIe s.)",need:0,bld:"jangdok",
  t:[["강화도는 서울 서쪽에 있는 섬이에요.","Ganghwa est une île à l'ouest de Séoul."],
     ["이 섬에는 아주 오래된 고인돌이 있어요.","Sur cette île, il y a de très vieux dolmens."],
     ["고인돌은 큰 돌로 만든 옛날 무덤이에요.","Un dolmen est une tombe ancienne faite de grosses pierres."],
     ["고려 시대에 몽골이 쳐들어와서 왕이 강화도로 피난했어요.","À l'époque Goryeo, les Mongols ont envahi le pays et le roi s'est réfugié à Ganghwa."]],
  w:[["섬","île","island"],["고인돌","dolmen","dolmen"],["무덤","tombe","tomb"],["돌","pierre","stone"],["피난하다","se réfugier","to take refuge"]]},
 {id:"seoul",ko:"서울",fr:"Séoul",ic:"🏯",era:"조선 · Joseon (1392-1897)",need:2,bld:"seodang",
  t:[["서울은 조선의 수도였어요.","Séoul était la capitale de Joseon."],
     ["경복궁은 1395년에 지은 궁궐이에요.","Gyeongbokgung est un palais construit en 1395."],
     ["세종대왕은 백성을 위해 한글을 만들었어요.","Le roi Sejong a créé le hangeul pour le peuple."],
     ["한글은 1446년에 발표됐어요.","Le hangeul a été promulgué en 1446."]],
  w:[["수도","capitale","capital"],["궁궐","palais royal","royal palace"],["왕","roi","king"],["백성","peuple","the people"],["만들다","créer, fabriquer","to make"]]},
 {id:"suwon",ko:"수원",fr:"Suwon",ic:"🏰",era:"조선 후기 · Fin de Joseon (XVIIIe s.)",need:5,bld:"gate",
  t:[["수원에는 화성이라는 성이 있어요.","À Suwon, il y a une forteresse appelée Hwaseong."],
     ["정조 임금이 18세기 말에 지었어요.","Le roi Jeongjo l'a fait construire à la fin du XVIIIe siècle."],
     ["학자 정약용은 거중기라는 기계를 만들었어요.","Le savant Jeong Yak-yong a conçu une machine appelée geojunggi (une grue)."],
     ["이 기계로 무거운 돌을 쉽게 들었어요.","Avec cette machine, on soulevait facilement les pierres lourdes."]],
  w:[["성","forteresse","fortress"],["학자","savant, lettré","scholar"],["기계","machine","machine"],["무겁다","être lourd","to be heavy"],["들다","soulever","to lift"]]},
 {id:"daejeon",ko:"대전",fr:"Daejeon",ic:"🔬",era:"현대 · Corée moderne",need:9,bld:"market",
  t:[["대전은 과학의 도시예요.","Daejeon est la ville de la science."],
     ["1993년에 대전에서 세계 박람회가 열렸어요.","En 1993, une exposition universelle a eu lieu à Daejeon."],
     ["대덕연구단지에는 연구소가 많아요.","Dans le complexe de recherche de Daedeok, il y a beaucoup d'instituts de recherche."],
     ["카이스트도 대전에 있어요.","Le KAIST se trouve aussi à Daejeon."]],
  w:[["과학","science","science"],["도시","ville","city"],["박람회","exposition, foire","exhibition, expo"],["열리다","avoir lieu, s'ouvrir","to be held"],["연구소","institut de recherche","research institute"]]},
 {id:"gongju",ko:"공주",fr:"Gongju",ic:"👑",era:"백제 · Baekje (capitale de 475 à 538)",need:14,bld:"jeongja",
  t:[["공주는 백제의 수도였어요.","Gongju était la capitale de Baekje."],
     ["1971년에 무령왕의 무덤이 발견됐어요.","En 1971, on a découvert la tombe du roi Muryeong."],
     ["무덤은 옛날 모습 그대로 남아 있었어요.","La tombe était restée intacte, telle qu'autrefois."],
     ["안에는 금으로 만든 보물이 많았어요.","À l'intérieur, il y avait beaucoup de trésors en or."]],
  w:[["발견되다","être découvert","to be discovered"],["금","or","gold"],["보물","trésor","treasure"],["그대로","tel quel","as it is"],["남다","rester","to remain"]]},
 {id:"gyeongju",ko:"경주",fr:"Gyeongju",ic:"🔭",era:"신라 · Silla (57 av. J.-C. - 935)",need:20,bld:"pagoda",
  t:[["경주는 천 년 가까이 신라의 수도였어요.","Gyeongju a été la capitale de Silla pendant près de mille ans."],
     ["첨성대는 7세기에 지은 천문대로 알려져 있어요.","Cheomseongdae est connu comme un observatoire astronomique construit au VIIe siècle."],
     ["옛날 사람들은 하늘의 별을 관찰했어요.","Les gens d'autrefois observaient les étoiles du ciel."],
     ["불국사와 석굴암도 아주 유명해요.","Le temple Bulguksa et la grotte Seokguram sont aussi très célèbres."]],
  w:[["천문대","observatoire","observatory"],["별","étoile","star"],["하늘","ciel","sky"],["관찰하다","observer","to observe"],["유명하다","être célèbre","to be famous"]]},
 {id:"busan",ko:"부산",fr:"Busan",ic:"⚓",era:"임진왜란 · Guerre d'Imjin (1592-1598)",need:27,bld:"pond",
  t:[["1592년에 임진왜란이 부산에서 시작됐어요.","En 1592, la guerre d'Imjin a commencé à Busan."],
     ["이순신 장군은 거북선으로 바다에서 싸웠어요.","L'amiral Yi Sun-sin a combattu en mer avec les bateaux-tortues."],
     ["지금 부산은 한국에서 가장 큰 항구 도시예요.","Aujourd'hui, Busan est la plus grande ville portuaire de Corée."]],
  w:[["장군","général, amiral","general"],["바다","mer","sea"],["싸우다","combattre, se battre","to fight"],["항구","port","port, harbor"],["시작되다","commencer","to begin"]]},
 {id:"jeju",ko:"제주도",fr:"Île de Jeju",ic:"🌊",era:"탐라 · Royaume de Tamna, puis aujourd'hui",need:35,bld:null,
  t:[["제주도는 옛날에 탐라라는 나라였어요.","Jeju était autrefois un royaume appelé Tamna."],
     ["한라산은 남한에서 가장 높은 산이에요.","Le mont Hallasan est la plus haute montagne de Corée du Sud."],
     ["해녀는 숨을 참고 바다에 들어가요.","Les haenyeo retiennent leur souffle et plongent dans la mer."],
     ["그리고 해산물을 따요.","Et elles récoltent des fruits de mer."]],
  w:[["산","montagne","mountain"],["높다","être haut","to be high"],["숨","souffle","breath"],["참다","retenir, supporter","to hold back"],["해산물","fruits de mer","seafood"]]}];
const VOY_COIN=30;
function voy(){S.voy=S.voy||{};S.voy.st=S.voy.st||{};return S.voy}
const hasStamp=id=>!!voy().st[id];
function voyPts(){let n=0;for(const d in S.log){const L=S.log[d];n+=L&&L[8]?3:(typeof activeDay==="function"&&activeDay(L)?1:0)}return n}
const voyOpen=st=>voyPts()>=st.need;
const voyCoins=()=>VOY_COIN*Object.keys(voy().st).length;
// Bâtiment du village → étape qui le débloque (le hanok est libre). Un bâtiment déjà construit reste toujours utilisable.
const BLDNEED={};VOY.forEach(s=>{if(s.bld)BLDNEED[s.bld]=s});
const bldLocked=id=>{const st=BLDNEED[id];return !!st&&!hasStamp(st.id)&&!(S.vil&&S.vil.b&&S.vil.b[id]&&S.vil.b[id].lv)};

// quartier d'époque qui apparaît dans le village 3D avec le tampon
const voyEra=st=>{try{return typeof v3dEras==="function"?v3dEras().find(e=>e.id===st.id)||null:null}catch(e){return null}};
function voyRow(st,i){const open=voyOpen(st),done=hasStamp(st.id),pts=voyPts(),er=voyEra(st);
  return `<div class="vyrow${done?" done":open?" open":""}"><span class="vydot">${done?"✓":open?st.ic:"🔒"}</span>
  <div class="vyinfo"><b class="ko">${st.ko}</b> · ${st.fr}<small>${st.era}</small>${st.bld||er?`<small>Débloque au village : ${[st.bld?`${BLD[st.bld][0]} · ${BLD[st.bld][1]}`:"",er?`le quartier d'époque ${er.ko} (vue 3D)`:""].filter(Boolean).join(" et ")}</small>`:""}</div>
  ${open?`<button class="mini${done?"":" on"}" data-voy="${st.id}">${done?"다시 보기 · Revoir":"가기 · Visiter"}</button>`:`<span class="count">encore ${st.need-pts} pas</span>`}</div>`}
function vVoyage(s){
  if(s.id)return vVoyStop(s);
  const pts=voyPts(),n=Object.keys(voy().st).length,nx=VOY.find(x=>!voyOpen(x));
  $("#view").innerHTML=`${backBtn()}<h1>까치의 여행<small>Le voyage de 까치 : la Corée d'île en ville et d'époque en époque. Chaque jour de coréen te fait avancer.</small></h1>
  <div class="vstats"><span>👣 ${pts} pas</span><span>🛂 ${n}/${VOY.length} tampons</span><span>${COIN} +${VOY_COIN} par tampon</span></div>
  <p class="count">Séance complète = 3 pas · jour où tu as fait du coréen = 1 pas.${nx?` Prochaine étape, ${nx.ko}, dans ${nx.need-pts} pas.`:" Toutes les étapes sont ouvertes !"}</p>
  <div class="vyline">${VOY.map(voyRow).join("")}</div>
  <section class="vpanel"><b>🛂 여권 · Passeport</b><div class="vypass">${VOY.map(st=>`<span class="${hasStamp(st.id)?"on":""}" title="${st.fr}">${hasStamp(st.id)?st.ic:"·"}<small class="ko">${st.ko}</small></span>`).join("")}</div></section>`}
// bonne réponse attendue pour la question en cours (le mot coréen si on part du français)
const voyAns=q=>q.items[q.i][q.types[q.i]==="fr"?0:1];
function vVoyStop(s){const st=VOY.find(x=>x.id===s.id);if(!st||!voyOpen(st)){s.id=null;return vVoyage(s)}
  const q=s.q,done=hasStamp(st.id),inQuiz=!!(q&&q.i<q.items.length);
  let quiz="";
  if(inQuiz){const it=q.items[q.i],ty=q.types[q.i],ans=voyAns(q),shown=q.pick!=null||q.seen,qa=o=>o.replace(/"/g,"&quot;");
    const ask=ty==="fr"?`Comment dit-on « ${it[1]} » en coréen ?`:ty==="ear"?`🎧 Écoute : que veut dire ce mot ?`:`Que veut dire <span class="ko">${it[0]}</span> ?`;
    const ear=ty==="ear"?`<div class="vyear"><button class="btn" data-say="${qa(it[0])}">🔊 다시 듣기 · Réécouter</button>${shown?`<span class="ko big">${it[0]}</span>`:`<button class="mini" data-voyseen="1">Je ne peux pas écouter : afficher le mot</button>`}</div>`:"";
    quiz=`<section class="vpanel vyquiz"><b>퀴즈 ${q.i+1}/3 · ${ask}</b>${ear}<div class="vyq">${q.opts[q.i].map(o=>`<button class="btn ghost${ty==="fr"?" ko":""}${q.pick!=null?(o===ans?" good":o===q.pick?" bad":""):""}" data-voyq="${qa(o)}" ${q.pick!=null?"disabled":""}>${o}</button>`).join("")}</div>
    ${q.pick!=null?`${q.pick!==ans?`<p class="count">Réponse : <b class="ko">${it[0]}</b> · ${it[1]}</p>`:""}<button class="btn" data-voyn="1">${q.i<2?"다음 · Suivant":"결과 · Voir le résultat"}</button>`:`<p class="count">Le texte et les mots sont cachés pendant le quiz.</p>`}
    <button class="mini" data-voyquit="1">✕ 그만 · Arrêter le quiz</button></section>`}
  else if(q){const ok=q.ok>=2;quiz=`<section class="vpanel"><b>${ok?"🛂 도장 쾅! · Tampon obtenu":"아쉬워요 · Presque"}</b><p class="count">${q.ok}/3 bonnes réponses.${ok&&q.fresh?` +${VOY_COIN} ${COIN}${st.bld?` · ${BLD[st.bld][0]} débloqué au village`:""}${voyEra(st)?` · quartier ${voyEra(st).ko} visible dans le village 3D`:""}`:ok?"":" Il en faut 2 sur 3 : relis les mots et réessaie."}</p><div class="actions">${ok?"":`<button class="btn" data-voyst="1">다시 · Réessayer</button>`}${ok&&st.bld?`<button class="btn ghost" data-act="village">🏯 마을 · Aller au village</button>`:""}<button class="btn ghost" data-voyback="1">← 여행 · Le voyage</button></div></section>`}
  $("#view").innerHTML=`${backBtn()}<h1><span class="ko">${st.ic} ${st.ko}</span> · ${st.fr}<small>${st.era}</small></h1>
  ${inQuiz?quiz:`${quiz}<section class="vpanel vytext">${st.t.map(([k,f],i)=>`<p><button class="mini" data-say="${k.replace(/"/g,"&quot;")}" aria-label="Écouter">🔊</button> <span class="ko">${k}</span>${s.fr?`<small>${f}</small>`:""}</p>`).join("")}
  <div class="actions"><button class="btn ghost" data-voytr="1">${s.fr?"번역 숨기기 · Cacher le français":"번역 보기 · Voir le français"}</button><button class="btn ghost" data-voyall="1">${VOYP&&VOYP.id===st.id?"■ 멈추기 · Arrêter":"🔊 전체 듣기 · Tout écouter"}</button></div></section>
  <section class="vpanel"><b>단어 · 5 mots de l'étape</b>${st.w.map(w=>`<div class="setrow"><span><button class="mini" data-say="${w[0]}">🔊</button> <b class="ko">${w[0]}</b> · ${w[1]} <small class="count">(${w[2]})</small></span></div>`).join("")}</section>
  ${quiz?"":`<button class="btn big" data-voyst="1">${done?"🔁 퀴즈 다시 · Refaire le quiz":"🛂 퀴즈 · Quiz pour le tampon (3 questions)"}</button><p class="count">Le texte et les mots seront cachés pendant le quiz : lis-les bien avant.</p>`}`}`}
// « Tout écouter » : les phrases à la suite. Avant, le bouton relançait l'affichage de la page, ce qui coupait aussitôt le son.
let VOYP=null;
function voyMark(i){document.querySelectorAll(".vytext p").forEach((p,k)=>p.classList.toggle("now",k===i))}
function voyAllBtn(on){const b=document.querySelector("[data-voyall]");if(b)b.textContent=on?"■ 멈추기 · Arrêter":"🔊 전체 듣기 · Tout écouter"}
function voyPlayAll(st){if(VOYP){VOYP=null;stopAudio();voyMark(-1);voyAllBtn(false);return}
  const tok=VOYP={id:st.id};let i=0;voyAllBtn(true);
  const nx=()=>{const c=cur();if(VOYP!==tok)return;if(i>=st.t.length||c.v!=="voyage"||c.id!==st.id||c.q&&c.q.i<c.q.items.length){VOYP=null;voyMark(-1);voyAllBtn(false);return}
    voyMark(i);const el=document.querySelectorAll(".vytext p")[i];if(el&&el.scrollIntoView)try{el.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){}
    speak(st.t[i++][0],null,()=>setTimeout(nx,450))};nx()}
function voyStart(s){const st=VOY.find(x=>x.id===s.id),mix=a=>[...a].sort(()=>Math.random()-.5),items=mix(st.w).slice(0,3),types=mix(["ko","fr",typeof canPlay!=="undefined"&&canPlay?"ear":"ko"]);
  s.q={items,types,i:0,ok:0,pick:null,seen:false,opts:items.map((it,k)=>{const c=types[k]==="fr"?0:1;return mix([it[c],...mix(st.w.filter(w=>w!==it)).slice(0,3).map(w=>w[c])])})};voyEar(s.q)}
// question à l'oreille : on fait entendre le mot dès qu'elle s'affiche
function voyEar(q){if(q&&q.i<q.items.length&&q.types[q.i]==="ear")setTimeout(()=>speak(q.items[q.i][0]),400)}
document.addEventListener("click",e=>{const s=cur();if(s.v!=="voyage")return;const t=e.target;let hit=1;
  const a=t.closest("[data-voy]");
  if(a){s.id=a.dataset.voy;s.q=null;sfx("next")}
  else if(t.closest("[data-voyback]")){s.id=null;s.q=null}
  else if(t.closest("[data-voytr]")){s.fr=!s.fr}
  else if(t.closest("[data-voyall]")){const st=VOY.find(x=>x.id===s.id);e.stopPropagation();if(st)voyPlayAll(st);return}
  else if(t.closest("[data-voyst]")){voyStart(s);window.scrollTo(0,0)}
  else if(t.closest("[data-voyquit]")){s.q=null}
  else if(t.closest("[data-voyseen]")){if(s.q)s.q.seen=true}
  else if(t.closest("[data-voyq]")){const q=s.q;if(!q||q.pick!=null)return;q.pick=t.closest("[data-voyq]").dataset.voyq;const good=q.pick===voyAns(q);if(good)q.ok++;sfx(good?"ok":"ko")}
  else if(t.closest("[data-voyn]")){const q=s.q;q.i++;q.pick=null;q.seen=false;voyEar(q);if(q.i>=q.items.length&&q.ok>=2){const v=voy();q.fresh=!v.st[s.id];if(q.fresh){v.st[s.id]=today();save();confetti(120);sfx("fanfare")}else sfx("step")}}
  else hit=0;
  if(!hit)return;VOYP=null;e.stopPropagation();s.keepScroll=true;render();s.keepScroll=false},true);
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('[data-act="voyage"]');if(!a)return;e.stopPropagation();go({v:"voyage"})},true);
