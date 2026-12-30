/* ---------- 오늘의 세션 · séance du jour enchaînée ----------
   Une seule séance courte (10, 15 ou 20 min) en trois étapes qui s'enchaînent toutes seules :
   카드 cartes → 읽기·듣기 histoire ou émission → 말하기 parler. Chaque étape finie est fêtée, puis la suivante s'ouvre.
   Temps du jour dans S.log[date] : [2] cartes, [5] histoire/écoute, [6] parler (ms), [7] phrases dites, [8] = 1 séance complète. */
// minutes : cartes, histoire/écoute, parler ; nouvelles cartes par jour. 10 déc. : plus de 말하기 (shadowing).
// 28 déc. : Maxence veut « plus d'écoute dans la séance », dans ses 20 min → 20 min = 7 / 7 / 6 (avant 8 / 5 / 7) :
// FSRS réajusté le même jour, il y a moins de révisions ; 1 min prise aux cartes, 1 min au parler.
const PRESETS={10:[5,2,3,4],15:[7,3,5,5],20:[7,7,6,7]};
const preset=()=>PRESETS[S.cfg.dur]||PRESETS[15];
if(!S.cfg.dur){S.cfg.dur=20;S.cfg.nw=PRESETS[20][3];save()}
// 10 déc. : Maxence passe à 20 min par jour par défaut (une seule fois ; il peut revenir à 15 dans 설정).
if(!S.cfg.v10){S.cfg.v10=1;S.cfg.dur=20;S.cfg.nw=PRESETS[20][3];save()}
// 29 déc. : Maxence était passé à 17 nouvelles cartes par jour ; simulation sur 6 semaines : ≈ 80 révisions par jour, retard qui
// revient avec 7 min de cartes. Il choisit 10 par jour (≈ 25 révisions par jour). Une seule fois ; il peut encore le changer dans 설정.
if(!S.cfg.nw29){S.cfg.nw29=1;if((S.cfg.nw||0)>10)S.cfg.nw=10;save()}
if(!S.cfg.tap21){S.cfg.tap21=1;S.cfg.tapst="soft";save()} // 21 déc. : passage au clic feutré, plus doux
// 9 déc. : les voix de l'appareil (Brave sur Mac) étaient robotiques → histoires lues par défaut avec les fichiers InJoon / SunHi.
if(!S.cfg.v9){delete S.cfg.sv;S.cfg.v9=1;save()}
const BLK=[{ko:"카드",fr:"Cartes",ic:"🃏",i:2,col:"var(--chija)"},{ko:"읽기 · 듣기",fr:"Histoire ou écoute",ic:"📖",i:5,col:"var(--a1)"},{ko:"말하기",fr:"Parler",ic:"🗣️",i:6,col:"var(--red)"}];
let TR=null,FLOW=null,BANNER=null;
const blkGoal=b=>preset()[b]*60000;
function addLog(i,v){const k=dstr(today()),L=S.log[k]||(S.log[k]=[0,0,0,0]);L[i]=(L[i]||0)+v;save()}
function blkMs(b){const L=logToday();let v=L[BLK[b].i]||0;
  if(TR&&TR.b===b&&TR.t0)v+=Math.max(0,Math.min(trEnd()-TR.t0,600000));
  if(b===0){const s=cur();if(s&&s.v==="study"&&s.t0)v+=Math.min(Date.now()-s.t0,60000)}
  return v}
function nothingLeft(){const st=stats(CARDS);return st.due===0&&st.newToday===0}
function blkDone(b){const L=logToday();
  if(blkMs(b)>=blkGoal(b))return true;
  if(b===0)return (L[0]||0)>0&&nothingLeft();
  if(b===2)return (L[7]||0)>=spGoal();
  return false}
const dayDone=()=>!!logToday()[8]||[0,1,2].every(blkDone);
const firstUndone=()=>[0,1,2].find(b=>!blkDone(b));
// Une journée compte pour la série dès qu'on a vraiment travaillé (cartes, lecture/écoute d'au moins 1 min, ou parler).
const activeDay=L=>!!L&&((L[0]||0)>0||(L[5]||0)>=60000||(L[6]||0)>=30000);
const dayOn=k=>activeDay(S.log[k])||!!(S.shop&&S.shop.fz&&S.shop.fz[k]); // jour travaillé, ou sauvé par un joker 🧊
function streak(){let n=0,d=today();if(!dayOn(dstr(d)))d--;while(dayOn(dstr(d))){n++;d--}return n}
function bestStreak(){const ds=[...new Set(Object.keys(S.log).concat(Object.keys((S.shop&&S.shop.fz)||{})))].filter(dayOn).map(k=>Math.round(Date.parse(k)/DAY)).sort((a,b)=>a-b);let b=0,r=0,p=null;for(const d of ds){r=p!=null&&d===p+1?r+1:1;b=Math.max(b,r);p=d}return b}
const MILES=[3,7,14,30,50,100,150,200,365,500,1000];

/* ---- suivi du temps passé (histoire, émission, parler) : seulement quand la page est visible ---- */
// 10 déc. : le temps ne compte plus quand on reste sans rien faire. Sans toucher l'écran ni le clavier pendant
// IDLE[b] ms (20 s cartes, 45 s lecture, 40 s parler), le chrono s'arrête à ce moment-là et repart au geste suivant. Un son qui joue (émission, histoire,
// voix du modèle) ou un enregistrement en cours compte comme de l'activité.
const IDLE=[20000,45000,40000];let LASTACT=Date.now();
function busyAudio(){try{return podPlaying()||(typeof player!=="undefined"&&player&&!player.paused)||(window.speechSynthesis&&speechSynthesis.speaking)||(typeof REC!=="undefined"&&!!REC)}catch(e){return false}}
function trEnd(){const now=Date.now();if(!TR)return now;if(busyAudio()){LASTACT=now;return now}return Math.min(now,LASTACT+IDLE[TR.b])}
function trIdle(){return TR&&TR.t0&&!busyAudio()&&Date.now()-LASTACT>IDLE[TR.b]}
function trackFlush(){if(!TR||!TR.t0)return;const e=trEnd(),d=Math.min(e-TR.t0,600000);if(d>=1500||e<Date.now()){if(d>0)addLog(BLK[TR.b].i,d);TR.t0=trIdle()?0:Date.now()}}
function trActivity(){const was=TR&&!TR.t0&&!document.hidden;LASTACT=Date.now();if(was){TR.t0=Date.now();const p=document.getElementById("blk");if(p)p.classList.remove("paused")}}
["pointerdown","keydown","touchstart","wheel","input"].forEach(ev=>document.addEventListener(ev,trActivity,{passive:true,capture:true}));
setInterval(()=>{if(trIdle()){trackFlush();const p=document.getElementById("blk");if(p)p.classList.add("paused")}},2000);
function trackStop(){trackFlush();TR=null}
function trackStart(b){if(TR&&TR.b===b)return;trackStop();TR={b,t0:document.hidden?0:Date.now()}}
const podPlaying=()=>{const a=$("#podau");return !!(a&&!a.paused)};
document.addEventListener("visibilitychange",()=>{if(!TR)return;
  if(document.hidden){if(cur().v==="pod"&&podPlaying())return;trackFlush();TR.t0=0}else if(!TR.t0){LASTACT=Date.now();TR.t0=Date.now()}});

/* ---- hooks appelés par render() ---- */
// 10 déc. : dans les révisions, quiz, test blanc et dictée, passer à l'élément suivant coupe le son en cours.
let AUDPOS="";
function audGuard(){const s=cur();if(!["quiz","exam","dictee"].includes(s.v)){AUDPOS="";return}
  const k=s.v+"|"+(s.i==null?"":s.i)+"|"+(s.ix==null?"":s.ix);if(AUDPOS&&AUDPOS!==k&&AUDPOS.split("|")[0]===s.v)stopAudio();AUDPOS=k}
function seanceBefore(){trackFlush();audGuard();
  // 29 déc. : ne plus retirer le bandeau « étape terminée » à chaque toucher (il revenait 1 s plus tard avec le son) ; seulement si on quitte l'étape.
  if(BANNER&&BANNER.b!==blkOfView(cur().v)){clearInterval(BANNER.iv);BANNER=null;const o=$("#nxban");if(o)o.remove()}}
function seanceAfter(s){
  // village : une mise à jour sur place (choix d'un bâtiment, minuteur des chantiers) ne refait pas l'animation d'entrée de toute la page
  $("#view").classList.toggle("vstill",!!s.keepScroll&&s.v==="village");
  if(!s.keepScroll&&!calm()){const v=$("#view");v.classList.remove("vin");void v.offsetWidth;v.classList.add("vin")}
  // Carte retournée : petite rotation 3D (réponse à ton geste).
  if(s.v==="study"&&s.rev&&!calm()){const key=(s.curK||"")+"|"+(s.done||0);if(s._flip!==key){s._flip=key;const f=document.querySelector(".study .flash");if(f){f.classList.add("flipin")}}}
  if(s.v!=="speak"&&seanceAfter.lv==="speak")SPSEQ++; // on quitte 말하기 : arrête l'enchaînement du shadowing
  // 13 déc. : une histoire lue dans la séance compte comme lue (avant, il fallait appuyer sur « J'ai lu »,
  // sinon la séance reproposait toujours la même). Lue = étape lecture finie sur elle, ou ≥ 2 min passées dessus.
  if(seanceAfter.lv==="story"&&(s.v!=="story"||s.id!==seanceAfter.lid)&&seanceAfter.lid&&Date.now()-(seanceAfter.t0||0)>=120000)markRead(seanceAfter.lid);
  if(s.v==="story"&&(seanceAfter.lv!=="story"||s.id!==seanceAfter.lid)){seanceAfter.t0=Date.now();seanceAfter.lid=s.id}
  if(s.v==="pod"&&(seanceAfter.lv!=="pod"||s.id!==seanceAfter.pid)){seanceAfter.pt0=Date.now();seanceAfter.pid=s.id}
  seanceAfter.lv=s.v;
  // 17 déc. : pendant la séance, on peut toujours arrêter ici (histoire / émission), sans enchaîner sur le parler.
  if((s.v==="story"||s.v==="pod")&&FLOW&&!document.getElementById("stopfl")){const v=$("#view");if(v)v.insertAdjacentHTML("beforeend",`<div class="actions" id="stopfl"><button class="btn ghost" data-act="ban-stop">그만하기 · Arrêter la séance ici</button></div>`)}
  {const pl=document.getElementById("pdflist");if(pl&&!pl.dataset.ok&&typeof pdfList==="function")pdfList()}
  if(s.v==="story"||s.v==="pod")trackStart(1);else if(s.v==="speak")trackStart(2);else trackStop();
  pill();celebrate();
}

/* ---- minuteur d'étape (pastille en haut) ---- */
const mmss=ms=>{const t=Math.floor(ms/1000);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
function blkOfView(v){return v==="study"?0:v==="story"||v==="pod"?1:v==="speak"?2:-1}
function pill(){const s=cur(),b=blkOfView(s.v);let p=$("#blk");
  if(b<0||(b===0&&!s.recent)){if(p)p.remove();return}
  if(!p){p=document.createElement("button");p.id="blk";p.className="blkpill";p.dataset.act="blk-next";document.body.appendChild(p)}
  const ms=blkMs(b),g=blkGoal(b),done=blkDone(b),dots=[0,1,2].map(i=>`<i class="${blkDone(i)?"on":i===b?"cur":""}"></i>`).join("");
  p.classList.toggle("done",done);p.style.setProperty("--c",BLK[b].col);
  p.innerHTML=`<span class="dots">${dots}</span><span>${BLK[b].ic} ${done?"✓ "+(firstUndone()==null?"끝! · Fini":"다음 · Suivant ▶"):mmss(Math.min(ms,g))+" / "+mmss(g)}</span><span class="pb"><i style="width:${Math.min(100,100*ms/g)}%"></i></span>`}

/* ---- enchaînement ---- */
function startSeance(){FLOW={on:1};const b=firstUndone();if(b==null){go({v:"finale"});return}goBlock(b)}
function goBlock(b){const home={v:"accueil"};
  if(b===0){stack=[home,{v:"study",cards:CARDS,recent:true,flow:1}];render();return}
  if(b===1){const t=storyTarget();stack=[home,t];render();return}
  if(b===2){stack=[home,{v:"speak"}];render();return}
  stack=[home,{v:"finale"}];render()}
// 11 déc. : quand tout est lu/écouté, on ne reprend plus toujours le même : on propose ce qui a été lu
// (ou écouté) il y a le plus longtemps. Les nouveautés (ajoutées 3 fois par semaine en fin de fichier) passent avant.
function oldest(list,seen){let best=null,bd=1e9;for(const x of list){const d=seen[x.id]||0;if(d<bd){bd=d;best=x}}return best}
// 28 déc. : « j'ai souvent les mêmes histoires ». On lisait les séries dans l'ordre du fichier, 5 épisodes de la même série
// d'affilée (les mêmes personnages pendant 10 jours). Maintenant on alterne : jamais la série lue la dernière fois s'il y a
// autre chose ; d'abord une série déjà commencée (la moins récente, pour ne pas perdre le fil), sinon une nouvelle.
// L'ordre des épisodes dans chaque série est gardé.
function nextUnreadStory(){const R=S.read||{},G=new Map();for(const x of STORIES){const g=x.serie||x.id;if(!G.has(g))G.set(g,[]);G.get(g).push(x)}
  const last=Object.keys(R).filter(k=>STORIES.some(x=>x.id===k)).sort((a,b)=>R[b]-R[a])[0],lx=STORIES.find(x=>x.id===last),lastG=lx?(lx.serie||lx.id):null;
  const cand=[];for(const [g,eps] of G){const nx=eps.find(e=>!isRead(e.id));if(!nx)continue;cand.push({g,nx,lr:Math.max(0,...eps.map(e=>R[e.id]||0)),on:eps.some(e=>isRead(e.id))})}
  if(!cand.length)return null;const pool=cand.filter(c=>c.g!==lastG).length?cand.filter(c=>c.g!==lastG):cand;
  const started=pool.filter(c=>c.on).sort((a,b)=>a.lr-b.lr)[0];return (started||pool[0]).nx}
function storyTarget(){const t=today(),R=S.read||{},H=S.heard||{},
    nextS=nextUnreadStory(),
    nextP=PODCASTS.find(x=>!isHeard(x.id)&&(x.d==="court"||x.d==="moyen"))||PODCASTS.find(x=>!isHeard(x.id));
  // Un jour sur deux une histoire (lire en écoutant), l'autre une émission (seulement les oreilles).
  if(nextS&&(t%2===0||!nextP))return {v:"story",id:nextS.id};
  if(nextP)return {v:"pod",id:nextP.id};
  // Tout est déjà fait : relecture de ce qui est le plus ancien (au moins une semaine).
  const oS=oldest(STORIES,R),oP=oldest(PODCASTS.filter(x=>x.d!=="long"),H);
  if(t%2===0||!oP)return {v:"story",id:oS.id};return {v:"pod",id:oP.id}}
// Étape b terminée : petit écran de fête, puis l'étape suivante s'ouvre toute seule.
// 29 déc. : le 28, Maxence avait fait les 3 étapes mais la séance n'était pas comptée (il n'avait pas ouvert « Voir le résultat ») :
// pas de +15 pièces ni de mission. Maintenant elle compte dès la dernière étape finie ; la fête reste pour l'écran de résultat.
let FINP=null;
function fullDay(L){const p=preset();return !!L&&(L[2]||0)>=p[0]*6e4&&(L[5]||0)>=p[1]*6e4&&((L[6]||0)>=p[2]*6e4||(L[7]||0)>=spGoal())}
function markFull(d,L){if(!L||L[8])return false;L[8]=1;S.log[d]=L;return true}
setTimeout(()=>{try{let ch=false;for(const d of [today()-1,today()]){const k=dstr(d),L=S.log[k];if(L&&!L[8]&&fullDay(L))ch=markFull(k,L)||ch}if(ch)save()}catch(e){}},0);
function afterBlock(b){const n=firstUndone(),pod=cur().v==="pod";if(n==null){const L=logToday();if(markFull(dstr(today()),L)){FINP=today();save()}}stack=[{v:"accueil"},{v:"step",from:b,next:n==null?3:n,pod}];render()}
function vStep(s){const n=s.next,last=n===3,B=BLK[s.from];
  $("#view").innerHTML=`<div class="stepscr" style="--c:${B.col}">${kkachi("cheer",130)}
  <h1>${["카드 끝!",s.pod?"잘 들었어요!":"잘 읽었어요!","잘 말했어요!"][s.from]}<small>${["Étape cartes terminée",s.pod?"Étape écoute terminée":"Étape histoire terminée","Étape parler terminée"][s.from]}</small></h1>
  <div class="trail">${[0,1,2].map(i=>`<span class="${blkDone(i)?"on":""}${i===n?" nx":""}" style="--c:${BLK[i].col}">${BLK[i].ic}</span>`).join("<b>›</b>")}</div>
  ${last?`<p class="intro">La séance est presque bouclée…</p>`:`<p class="intro">다음 · À suivre : <b>${BLK[n].ic} ${BLK[n].ko} · ${BLK[n].fr}</b> (${preset()[n]} min)</p>`}
  <div class="actions"><button class="btn big" data-act="step-go">${last?"🎉 결과 보기 · Voir le résultat":"바로 시작 · Y aller"}</button><button class="btn ghost" data-act="cards-more">카드 더 · Encore des cartes</button><button class="btn ghost" data-act="step-stop">그만하기 · Arrêter ici</button></div></div>`;
  confetti(40);chime(0)}
function vFinale(s){
  const L=logToday(),first=!L[8]||FINP===today();FINP=null;if(!L[8]){L[8]=1;S.log[dstr(today())]=L;save()}
  FLOW=null;const sk=streak(),best=bestStreak(),mile=MILES.includes(sk)?sk:0;
  const tot=[0,1,2].reduce((x,b)=>x+Math.min(blkMs(b),blkGoal(b)*2),0);
  const t=today(),dow=(new Date(t*DAY).getUTCDay()+6)%7,wk="월화수목금토일".split("").map((d,i)=>{const n=t-dow+i,l=S.log[dstr(n)];return `<span class="wd${activeDay(l)?" on":""}${l&&l[8]?" gold":""}${i===dow?" now":""}${n>t?" fut":""}"><i></i>${d}</span>`}).join("");
  $("#view").innerHTML=`<div class="finale">${kkachi("cheer",140)}<div class="skline"><span class="flame">🔥</span><span class="sknum" id="skn">${first&&sk>1?sk-1:sk}</span></div>
  <h1>${sk>1?`${sk}일 연속!`:"오늘 목표 달성!"}<small>${sk>1?`${sk} jours d'affilée`:"Séance du jour bouclée"} · ${Math.round(tot/6e4)} min de coréen</small></h1>
  ${mile?`<div class="badge pop">🏅 ${mile}일 · Palier des ${mile} jours !</div>`:""}
  <div class="week big">${wk}</div>
  <p class="count">Record : ${best} jour${best>1?"s":""} d'affilée. ${sk>=best&&sk>1?"Tu es en train de le battre !":best>sk?`Encore ${best-sk+1} jour${best-sk+1>1?"s":""} pour le battre.`:""}</p>
  <div class="actions"><button class="btn big" data-act="back">홈으로 · Accueil</button><button class="btn ghost" data-act="room">🛍️ 상점 · Boutique de 까치</button><button class="btn ghost" data-act="cards-more">카드 더 · Encore des cartes</button></div></div>`;
  if(first||s.again){confetti(mile?160:110);chime(1);if(first&&sk>1)setTimeout(()=>{const e=$("#skn");if(e){e.textContent=sk;e.classList.add("bump");sfx("streak")}},900)}
  s.again=0;markCel(7)}

/* ---- étape finie hors séance (ou pendant une histoire) : bandeau avec passage automatique ---- */
function markRead(id){if(!id||isRead(id))return;S.read=S.read||{};S.read[id]=today();save()}
function markHeard(id){if(!id||isHeard(id))return;S.heard=S.heard||{};S.heard[id]=today();save()}
function tick(){const s=cur(),b=blkOfView(s.v);pill();
  if(BANNER&&BANNER.b!=null&&b!==BANNER.b){const o=$("#nxban");if(o)o.remove();BANNER=null} // on a quitté l'étape : le bandeau s'en va
  if(b===1&&blkDone(1)&&seanceAfter.lid===s.id&&Date.now()-(seanceAfter.t0||0)>=60000){if(s.v==="story")markRead(s.id)}
  if(s.v==="pod"&&b===1&&blkDone(1)&&FLOW&&seanceAfter.pid===s.id&&Date.now()-(seanceAfter.pt0||0)>=60000)markHeard(s.id);
  if(b>0&&FLOW&&!BANNER&&blkDone(b)&&!(s.stay)){
    if(STAYB[b]===dstr(today()))return celebrate();
    const n=firstUndone(),to=n==null?"🎉 Résultat":BLK[n].ic+" "+BLK[n].ko;
    const el=document.createElement("div");el.id="nxban";el.className="nxban";document.body.appendChild(el);
    el.innerHTML=`<b>✓ ${BLK[b].ko} · étape terminée !</b><span>Ensuite : ${to}, quand tu veux.</span><button class="mini" data-act="ban-stay">Rester ici</button><button class="mini" data-act="ban-stop">그만 · Arrêter</button><button class="mini on" data-act="ban-go">Y aller</button>`;
    BANNER={iv:0,b};if(BANSEEN[b]!==dstr(today())){BANSEEN[b]=dstr(today());chime(0)}}
  celebrate()}
const STAYB={}; // étape où il a choisi « Rester ici » → plus de bandeau pour elle aujourd'hui
const BANSEEN={}; // étape déjà annoncée aujourd'hui → si le bandeau revient (après être sorti puis revenu), sans le son
setInterval(tick,1000);

/* ---- fêtes ---- */
function celState(){try{const o=JSON.parse(localStorage.getItem("hgn-cel")||"{}");return o.d===dstr(today())?o:{d:dstr(today()),m:0}}catch(e){return {d:dstr(today()),m:0}}}
function markCel(m){const o=celState();o.m|=m;try{localStorage.setItem("hgn-cel",JSON.stringify(o))}catch(e){}}
function celebrate(){const o=celState();for(const b of [0,1,2]){const bit=1<<b;if(!(o.m&bit)&&blkDone(b)&&(logToday()[BLK[b].i]||0)>0){markCel(bit);if(!FLOW){confetti(50);chime(0);syToast(`${BLK[b].ic} ${BLK[b].ko} · étape « ${BLK[b].fr} » terminée !`)}const p=$("#blk");if(p){p.classList.remove("bumpit");void p.offsetWidth;p.classList.add("bumpit")}}}}
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti(n){if(calm())return;const box=document.createElement("div");box.className="confetti";const cols=["#c8102e","#003478","#f2b33d","#2e8b57","#7e57c2","#fff"];
  for(let i=0;i<n;i++){const p=document.createElement("i");p.style.left=Math.random()*100+"%";p.style.background=cols[i%cols.length];p.style.setProperty("--dx",(Math.random()*240-120)+"px");p.style.setProperty("--r",(Math.random()*900-450)+"deg");p.style.animationDelay=Math.random()*.35+"s";p.style.animationDuration=1.6+Math.random()*1.2+"s";if(i%3===0)p.style.borderRadius="50%";box.appendChild(p)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),3400)}
/* ---- effets sonores (synthétisés, sans fichier) : indépendants de la voix des cartes, réglables dans 설정 ---- */
let AC=null;const sfxOn=()=>S.cfg.sfx!==false;
function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();return AC}catch(e){return null}}
function tone(f,t0,dur,o){const a=ac();if(!a)return;o=o||{};const t=a.currentTime+t0,osc=a.createOscillator(),g=a.createGain();
  osc.type=o.type||"sine";osc.frequency.setValueAtTime(f,t);if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  const v=(o.v||.12)*(S.cfg.sfxv||1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  osc.connect(g).connect(a.destination);osc.start(t);osc.stop(t+dur+.02)}
const SFX={  // secours si les échantillons ne se chargent pas : notes médium, sinusoïdes douces (24 déc. : plus de sons stridents)
  tap:()=>tone(300,0,.05,{type:"sine",v:.05,to:260}),
  ok:()=>{tone(523,0,.16,{v:.08,a:.01});tone(659,.075,.28,{v:.08,a:.01})},
  no:()=>{tone(220,0,.16,{type:"sine",v:.1,to:170});tone(196,.09,.2,{type:"sine",v:.07,to:150})},
  combo:()=>[523,659,784].forEach((f,i)=>tone(f,i*.065,.22,{v:.07,a:.01})),
  step:()=>{[392,440,523].forEach((f,i)=>tone(f,i*.09,.3,{v:.08,a:.01}));tone(523,.27,.6,{v:.06,a:.02})},
  fanfare:()=>{[262,330,392,523].forEach((f,i)=>tone(f,i*.11,.35,{v:.07,a:.01}));[262,330,392].forEach(f=>tone(f,.45,.9,{v:.05,a:.03}))},
  streak:()=>{tone(220,0,.35,{v:.04,to:520,a:.05});tone(659,.3,.5,{v:.07,a:.02})},
  chirp:()=>{tone(1700,0,.08,{v:.05,to:2400});tone(1900,.1,.07,{v:.04,to:2600});tone(2400,.2,.11,{v:.04,to:1700})},
  rec:()=>tone(440,0,.1,{v:.06}),
  next:()=>{tone(392,0,.1,{v:.05});tone(523,.06,.14,{v:.05})}};
// Vrais échantillons (gayageum, marimba, cloches, bois, gazouillis) générés par site/sfx_gen.py ; les bips ci-dessus ne servent que de secours.
const SFXBUF={};let sfxLoading=null;
function sfxLoad(){const a=ac();if(!a||sfxLoading||typeof SFXDATA==="undefined")return sfxLoading;
  sfxLoading=Promise.all(Object.keys(SFXDATA).map(k=>{const bin=atob(SFXDATA[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    return new Promise(r=>{try{const pr=a.decodeAudioData(u.buffer,b=>{SFXBUF[k]=b;r()},()=>r());if(pr&&pr.catch)pr.catch(()=>r())}catch(e){r()}})}));return sfxLoading}
function playBuf(n,rate){const a=ac(),b=SFXBUF[n];if(!a||!b)return false;const s=a.createBufferSource(),g=a.createGain();g.gain.value=(S.cfg.sfxv||1)*.9;s.buffer=b;if(rate)s.playbackRate.value=rate;s.connect(g).connect(a.destination);s.start();return true}
// Clic : son doux au choix (S.cfg.tapst), hauteur légèrement différente à chaque fois pour ne pas sonner « machine ».
const TAPS={soft:["솜","Feutré"],drop:["물방울","Goutte"],wood:["나무","Bois doux"],bell:["종","Clochette"],pop:["뽁","Pop"]};
function sfx(n){if(!sfxOn())return;try{if(n==="tap"){playBuf("tap_"+(TAPS[S.cfg.tapst]?S.cfg.tapst:"soft"),.98+Math.random()*.04);return}if(playBuf(n))return;sfxLoad();if(n!=="tap"&&SFX[n])SFX[n]()}catch(e){}}
function chime(big){sfx(big?"fanfare":"step")}
// Petit « tic » sur les boutons (pas sur les réponses, qui ont leur propre son).
// iPhone / iPad : Safari n'autorise le son qu'au relâchement du doigt (touchend, click) : on « débloque » l'audio à ce moment-là.
function unlockAudio(){const a=ac();if(a)sfxLoad();if(!a||a._ok)return;try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);if(a.state==="running")a._ok=1}catch(e){}}
["touchend","click","keydown"].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
try{if(navigator.audioSession)navigator.audioSession.type="ambient"}catch(e){} // se mélange à ta musique, respecte le mode silencieux
document.addEventListener("click",e=>{const b=e.target.closest("button,a.btn,.cover,.tile,.rowbtn");if(!b||b.disabled)return;
  if(b.closest("[data-grade],[data-mq],[data-act=kk],[data-act=sfx],.kkachi,[data-rec]"))return;if(S.cfg.sfxtap!==false)sfx("tap")},true);

/* ---- 말하기 · Parler (10 déc. : plus long, avec du vrai shadowing) ----
   Quatre exercices qui se mélangent :
   · prod   : une phrase d'exemple d'une carte révisée, à dire en coréen depuis le français (mot clé en indice) ;
   · chain  : 2 ou 3 phrases du même cours à enchaîner d'un trait ;
   · shadow : un passage de 4 répliques d'une histoire, en trois passages (réplique par réplique → en même temps avec le texte → sans le texte) ;
   · ask    : une question en coréen, réponse libre à voix haute (enregistrement jusqu'à 60 s), puis un exemple de réponse.
   Poids (S.log[date][7]) : prod 1, chain 2, shadow 3, ask 2. L'étape est finie au temps ou quand le programme du jour est fait. */
const SP_W={prod:1,chain:2,shadow:3,ask:2,pron:1};
// 29 déc. : en 6 min, Maxence fait 4 ou 5 exercices ; « ask » (répondre librement à une question), en dernier, n'était jamais
// atteint (S.spq vide). Il passe en 3e position, avant les répétitions de prod / chain.
const SP_PLAN={10:["prod","shadow","prod"],15:["prod","shadow","ask","chain","prod"],20:["prod","shadow","ask","chain","prod","chain"]};
// 28 déc. : + 1 exercice « 🎯 Prononciation » (2 phrases) quand le navigateur sait reconnaître le coréen.
const spPlan=()=>{const p=(SP_PLAN[S.cfg.dur]||SP_PLAN[20]).slice();if(canCheck&&(S.cfg.dur||20)>=15)p.splice(1,0,"pron");return p};
const spGoal=()=>spPlan().reduce((n,t)=>n+SP_W[t],0);
const SP_ASK=[
 ["주말에 뭐 했어요?","Qu'as-tu fait ce week-end ?","주말에 친구하고 리옹에서 산책했어요. 날씨가 좀 추웠지만 재미있었어요.","Ce week-end, je me suis promené à Lyon avec un ami. Il faisait un peu froid, mais c'était sympa.","What did you do this weekend?","This weekend I went for a walk in Lyon with a friend. It was a bit cold, but it was fun."],
 ["요즘 어떻게 지내요?","Comment ça va ces temps-ci ?","요즘 좀 바빠요. 회사 일도 많고 학교 과제도 있어서 정신이 없어요.","Je suis un peu occupé. Entre le travail et les devoirs, je suis débordé.","How have you been lately?","I'm a bit busy. Between work and school assignments, I'm swamped."],
 ["오늘 아침에 뭐 먹었어요?","Qu'as-tu mangé ce matin ?","빵하고 커피를 먹었어요. 시간이 없어서 빨리 먹었어요.","Du pain et un café. Je n'avais pas le temps, j'ai mangé vite.","What did you eat this morning?","Bread and coffee. I didn't have time, so I ate quickly."],
 ["왜 한국어를 배워요?","Pourquoi apprends-tu le coréen ?","아버지가 한국 사람이라서 한국 문화에 관심이 많아요. 그리고 나중에 한국에서 일하고 싶어요.","Mon père est coréen, donc la culture coréenne m'intéresse beaucoup. Et plus tard, j'aimerais travailler en Corée.","Why are you learning Korean?","My father is Korean, so I'm very interested in Korean culture. And later, I'd like to work in Korea."],
 ["리옹은 어떤 도시예요?","Lyon, c'est quel genre de ville ?","리옹은 파리보다 조용하고 깨끗해요. 음식도 맛있고 강이 두 개 있어요.","Lyon est plus calme et plus propre que Paris. On y mange bien, et il y a deux fleuves.","What kind of city is Lyon?","Lyon is calmer and cleaner than Paris. The food is good, and there are two rivers."],
 ["무슨 일을 해요?","Que fais-tu dans la vie ?","저는 엔지니어 공부를 하면서 회사에서 일해요. 시뮬레이션을 많이 해요.","J'étudie pour être ingénieur tout en travaillant dans une entreprise. Je fais beaucoup de simulations.","What do you do for a living?","I'm studying to be an engineer while working at a company. I do a lot of simulations."],
 ["한국에서 제일 좋았던 게 뭐예요?","Qu'est-ce qui t'a le plus plu en Corée ?","포차 분위기가 제일 좋았어요. 사람들이랑 같이 술을 마시면서 이야기했어요.","L'ambiance des pocha. On buvait et on discutait avec les gens.","What did you like most in Korea?","The atmosphere of the pocha. We drank and chatted with people."],
 ["스트레스를 받으면 뭐 해요?","Que fais-tu quand tu es stressé ?","스트레스를 받으면 달리기를 해요. 뛰고 나면 기분이 상쾌해져요.","Quand je suis stressé, je cours. Après, je me sens revigoré.","What do you do when you're stressed?","When I'm stressed, I go running. Afterwards I feel refreshed."],
 ["이번 주말에 뭐 할 거예요?","Que vas-tu faire ce week-end ?","아직 잘 모르겠어요. 아마 집에서 쉬거나 드라마를 볼 것 같아요.","Je ne sais pas encore. Je vais sans doute me reposer ou regarder un drama.","What are you going to do this weekend?","I don't know yet. I'll probably rest at home or watch a drama."],
 ["어떤 음식을 좋아해요?","Quelle cuisine aimes-tu ?","저는 매운 음식을 좋아해요. 특히 김치찌개하고 떡볶이를 자주 먹어요.","J'aime la cuisine épicée. Je mange souvent du kimchi-jjigae et des tteokbokki.","What kind of food do you like?","I like spicy food. I often eat kimchi stew and tteokbokki."],
 ["어렸을 때 꿈이 뭐였어요?","Quel était ton rêve quand tu étais petit ?","어렸을 때 비행기 조종사가 되고 싶었어요. 하늘을 나는 게 멋있어 보였어요.","Petit, je voulais être pilote. Voler, ça avait l'air génial.","What was your dream when you were little?","As a child, I wanted to be a pilot. Flying looked so cool."],
 ["프랑스하고 한국은 뭐가 달라요?","Qu'est-ce qui diffère entre la France et la Corée ?","한국은 모든 게 빨라요. 프랑스 사람들은 더 여유롭지만 더 직설적이에요.","En Corée, tout va vite. Les Français sont plus détendus, mais plus directs.","What's different between France and Korea?","In Korea, everything is fast. French people are more relaxed, but more direct."],
 ["어제 몇 시에 잤어요?","À quelle heure t'es-tu couché hier ?","열두 시쯤 잤어요. 드라마를 보다가 늦게 잤어요.","Vers minuit. J'ai regardé un drama et je me suis couché tard.","What time did you go to bed yesterday?","Around midnight. I watched a drama and went to bed late."],
 ["요즘 제일 재미있는 게 뭐예요?","Qu'est-ce qui t'amuse le plus en ce moment ?","요즘은 한국어 공부가 제일 재미있어요. 조금씩 알아듣는 게 많아져서 뿌듯해요.","En ce moment, c'est le coréen. Je comprends de plus en plus de choses, je suis fier.","What's the most fun thing for you these days?","These days, it's studying Korean. I understand more and more, and I'm proud of it."],
 ["여행 가고 싶은 곳이 있어요?","Y a-t-il un endroit où tu veux voyager ?","부산에 다시 가고 싶어요. 바다도 보고 해산물도 먹고 싶어요.","J'aimerais retourner à Busan. Voir la mer et manger des fruits de mer.","Is there a place you'd like to travel to?","I'd like to go back to Busan. I want to see the sea and eat seafood."],
 ["가족을 소개해 주세요.","Présente ta famille.","부모님은 낭트 근처에 사세요. 아버지는 한국에서 태어나셨어요.","Mes parents habitent près de Nantes. Mon père est né en Corée.","Introduce your family.","My parents live near Nantes. My father was born in Korea."]];
// Une vraie phrase : au moins 2 mots et une fin de phrase (pas « 냉동식품 » tout seul, ni « 가방 » des cartes de hangeul).
const isSent=x=>{x=String(x||"").trim();return x.split(/\s+/).filter(w=>/[가-힣]/.test(w)).length>=2&&!/[\/↔=→\[]/.test(x)&&(/[.?!…]["'”’)]*$/.test(x)||/(요|다|까|죠|네|자|라|지|어|아|해|야|니|군|래|게|걸|데|고)["'”’)]*$/.test(x))};
function spRecent(){const t=today(),r=[];
  for(const k in S.c){const c=CARDIDX[k],s=S.c[k];if(!c||!c.x||c.p==="gram"||!(c.z||c.y)||!isSent(c.x))continue;r.push([c,t-(s[8]||(s[0]-s[1])),s[1]])}
  return r.sort((a,b)=>a[1]-b[1]||b[2]-a[2]).map(x=>x[0])}
function spStory(){const ids=Object.keys(S.read||{}).sort((a,b)=>S.read[b]-S.read[a]);
  return STORIES.find(x=>x.id===ids[0])||STORIES.find(x=>!isRead(x.id))||STORIES[0]}
function spPool(){const rec=spRecent(),used=new Set(),st=spStory(),day=today();
  // 18 déc. : les phrases à dire tournent : on prend d'abord les cartes dites il y a le plus longtemps (S.spu), au hasard à égalité.
  const fresh=()=>{const u=S.spu||{};return shuffle(rec).sort((a,b)=>(u[a.k]||0)-(u[b.k]||0))};
  const pickProd=()=>{const c=fresh().find(c=>!used.has(c.k));if(!c)return null;used.add(c.k);return {t:"prod",ko:c.x,fr:c.z||c.y,en:c.y,kw:c.k,kwf:c.f||c.e,kwe:c.e}};
  const pickChain=()=>{for(const c0 of fresh().slice(0,40)){if(used.has(c0.k))continue;
      const sib=shuffle(CARDS.filter(c=>c.c===c0.c&&c!==c0&&c.x&&(c.z||c.y)&&c.p!=="gram"&&!used.has(c.k)&&c.x.length<=30&&isSent(c.x)&&(S.c[c.k]||c.c===c0.c))).slice(0,c0.x.length>22?1:2);
      if(!sib.length)continue;const ps=[c0].concat(sib);ps.forEach(c=>used.add(c.k));
      return {t:"chain",parts:ps.map(c=>({ko:c.x,fr:c.z||c.y,en:c.y,kw:c.k}))}}return pickProd()};
  // 28 déc. : « lors de l'oral, j'ai souvent les mêmes histoires ». Deux causes : le passage n'était noté utilisé qu'au bout
  // des 3 passages (rarement atteint : un seul noté en 8 jours), et on tirait au hasard parmi les 3 séries lues.
  // Maintenant : sources = histoires lues + émissions écoutées ; on prend la source utilisée il y a le plus longtemps
  // (jamais celle d'hier), puis son passage le plus ancien ; le passage est noté dès qu'il s'affiche (voir vSpeak).
  const pickShadow=()=>{S.shd=S.shd||{};const srcs=[];
    for(const sx of STORIES.filter(x=>isRead(x.id)||x===st)){const ls=sx.lines.map(lineOf).filter(l=>l[0]!=="N"&&l[1].length>=4&&l[1].length<=48);
      if(ls.length>=2)srcs.push({id:sx.id,title:sx.ko,n:4,ls:ls.map(l=>({ko:l[1],fr:l[2]||l[3],en:l[3],role:SPK[l[0]]||"injoon",who:l[0]}))})}
    // émissions : un seul narrateur et des phrases plus longues → passages de 3 phrases courtes
    for(const px of PODCASTS.filter(x=>isHeard(x.id))){const ls=px.lines.filter(l=>l[0].length>=4&&l[0].length<=34);
      if(ls.length>=2)srcs.push({id:px.id,title:"🎧 "+px.ko,n:3,ls:ls.map(l=>({ko:l[0],fr:l[1],en:l[2],role:px.v||"injoon",who:""}))})}
    if(!srcs.length)return pickProd();
    const lastOf=x=>{let m=0;const p=x.id+":";for(const k in S.shd)if(k.startsWith(p)&&S.shd[k]>m)m=S.shd[k];return m};
    const sc=srcs.map(x=>({x,last:lastOf(x)})),mn=Math.min(...sc.map(o=>o.last)),pick=shuffle(sc.filter(o=>o.last===mn))[0].x;
    const chunks=[];for(let o=0;o<pick.ls.length;o+=pick.n){const part=pick.ls.slice(o,o+pick.n);if(part.length>=2)chunks.push({key:pick.id+":"+o,part,last:S.shd[pick.id+":"+o]||0})}
    const cm=Math.min(...chunks.map(c=>c.last)),best=shuffle(chunks.filter(c=>c.last===cm))[0];
    return {t:"shadow",ph:0,li:0,key:best.key,src:pick.title,lines:best.part}};
  const pickAsk=()=>{S.spq=S.spq||{};const rd=STORIES.filter(x=>isRead(x.id)&&x.q&&x.q.length);let sq=st;
      if(rd.length){const mq=Math.min(...rd.map(x=>S.spq[x.id]||0));sq=shuffle(rd.filter(x=>(S.spq[x.id]||0)===mq))[0]}
      const qs=shuffle(sq.q||[]).map(q=>{const [qk,qf,qe]=kf(q[0]),[ak,af,ae]=kf(q[1]);return [qk,qf,ak,af,qe,ae]});
      const bank=(day%2&&qs.length?qs:[]).concat([SP_ASK[day%SP_ASK.length]]);const q=bank[0];return {t:"ask",q:q[0],qfr:q[1],ex:q[2],exfr:q[3],qen:q[4]||"",exen:q[5]||"",src:qs.includes(q)?sq.ko:"",sid:qs.includes(q)?sq.id:""}};
  const mk={prod:pickProd,chain:pickChain,shadow:pickShadow,ask:pickAsk,pron:()=>prPick(rec,st)};
  return spPlan().map(t=>mk[t]()).filter(Boolean)}
const spW=it=>SP_W[it.t]||1;
const EN=(f,e)=>e&&e!==f?`<span class="en">${esc(e)}</span>`:""; // anglais sous le français
let SPSEQ=0;
let CMPTOK=0;
let SEQON=false;
function spStop(){SEQON=false;SPSEQ++;CMPTOK++;try{prStop()}catch(e){}try{stopAudio()}catch(e){}if(typeof REC!=="undefined"&&REC){try{REC.mr.stop()}catch(e){}}}
// Lit une suite de répliques, avec la voix de chaque personnage ; onIdx(i) à chaque réplique.
function spSeq(lines,onIdx,done,gap){const tok=++SPSEQ;let i=0;SEQON=true;
  const nx=()=>{if(tok!==SPSEQ)return;if(i>=lines.length){SEQON=false;onIdx(-1);if(done)done();return}onIdx(i);const l=lines[i++];sayStory(l.ko,l.role,()=>setTimeout(nx,gap==null?350:gap))};nx()}
function spSayIt(it,then){
  if(it.t==="chain"){spSeq(it.parts.map(p=>({ko:p.ko,role:"injoon"})),()=>{},then,500);return}
  if(it.t==="shadow"){spSeq(it.lines,()=>{},then);return}
  if(it.t==="ask"){spStop();speak(it.show?it.ex:it.q,null,then);return}
  spStop();speak(it.ko,null,then)}
function spHL(i){document.querySelectorAll(".shl").forEach((x,k)=>x.classList.toggle("now",k===i))}
const SH_PH=[["① 한 줄씩","Réplique par réplique, avec le texte : écoute, puis répète."],["② 같이 말하기","En même temps que la voix, avec le texte : colle à son rythme."],["③ 텍스트 없이","En même temps, sans le texte : seulement le sens en français."]];
function vSpeak(s){s.id="sp";if(!s.items){s.items=spPool();s.i=0;s.show=false}
  if(s.i>=s.items.length){
    if(FLOW&&blkDone(2)){afterBlock(2);return}
    $("#view").innerHTML=`${backBtn()}<h1 class="fin">잘 말했어요! · Bien parlé !<small>${s.items.length} exercices faits à voix haute.</small></h1>${prDaySum()}<div class="actions"><button class="btn" data-act="sp-again">Encore une série</button><button class="btn ghost" data-act="back">Revenir</button></div>`;confetti(40);return}
  const it=s.items[s.i],u=RECS["sp:"+s.i],n=s.items.length;
  if(!it.noted&&(it.key||it.sid)){it.noted=1;const d0=today();if(it.key){S.shd=S.shd||{};S.shd[it.key]=d0}if(it.sid){S.spq=S.spq||{};S.spq[it.sid]=d0}save()}
  const head=`${backBtn()}<h1>말하기 · Parler<small>Exercice ${s.i+1} / ${n}</small></h1><div class="spbar">${s.items.map((x,i)=>`<i class="${i<s.i?"on":i===s.i?"cur":""}${x.t==="shadow"?" sh":""}"></i>`).join("")}</div>`;
  const recB=(max,lab)=>canRec?`<button class="btn ghost" data-rec="${s.i}" data-max="${max||15000}">🎙 ${lab||"녹음 · M'enregistrer"}</button>${u?`<button class="btn ghost" data-act="sp-mine">▶ 내 목소리 · Ma voix</button>`:""}`:"";
  const cmpB=u&&canRec?`<button class="btn ghost" data-act="sp-cmp">⇄ 비교 · Comparer</button>`:"";
  const slowB=`<button class="chip" aria-pressed="${!!S.cfg.slow}" data-act="slow">천천히 · Lent</button>${volCtl()}`;
  const nextB=(lab,soft)=>`<button class="btn${soft?"":" big"}${soft?" ghost":""}" data-act="sp-next">${lab||(s.i+1<n?"다음 · Exercice suivant":"끝 · Terminer")}</button>`; // 17 déc. : toujours là, même sans avoir vu l'exemple
  const skipB=nextB(null,1);
  let body="";
  if(it.t==="prod"){const shown=s.show;
    body=`<div class="flash spk"><span class="tag">한국어로 말하기 · Dis-le en coréen</span>
     ${shown?`<div class="ko big2">${esc(it.ko)}</div><div class="hint">${esc(it.fr)}${EN(it.fr,it.en)}</div>${prPanel("p"+s.i,it.ko)}`:`<div class="big small">${esc(it.fr)}${EN(it.fr,it.en)}</div><div class="hint">💡 ${esc(it.kw)} · ${esc(it.kwf)}${EN(it.kwf,it.kwe)}</div><p class="count">Dis la phrase à voix haute${canRec?" (ou enregistre-toi)":""}, puis regarde la réponse.</p>`}</div>
     <div class="actions spact">${shown?`<button class="btn" data-act="sp-play">🔊 듣기 · Écouter</button>${slowB}`:`<button class="btn" data-act="sp-show">정답 보기 · Voir la phrase</button>`}${recB()}${shown?cmpB:""}</div>${shown?nextB():skipB}`}
  else if(it.t==="chain"){const shown=s.show;
    body=`<div class="flash spk"><span class="tag">이어 말하기 · Enchaîne ${it.parts.length} phrases d'un trait</span>
     ${shown?it.parts.map(p=>`<div class="ko big3">${esc(p.ko)}</div><div class="hint">${esc(p.fr)}${EN(p.fr,p.en)}</div>`).join("")+prPanel("c"+s.i,it.parts.map(p=>p.ko).join(" ")):it.parts.map((p,k)=>`<div class="big small">${k+1}. ${esc(p.fr)}${EN(p.fr,p.en)}</div>`).join("")+`<div class="hint">💡 ${it.parts.map(p=>esc(p.kw)).join(" · ")}</div><p class="count">Dis les ${it.parts.length} phrases à la suite, sans t'arrêter, comme si tu racontais quelque chose.</p>`}</div>
     <div class="actions spact">${shown?`<button class="btn" data-act="sp-play">🔊 듣기 · Écouter</button>${slowB}`:`<button class="btn" data-act="sp-show">정답 보기 · Voir les phrases</button>`}${recB(30000)}${shown?cmpB:""}</div>${shown?nextB():skipB}`}
  else if(it.t==="ask"){const shown=s.show;
    body=`<div class="flash spk"><span class="tag">대답하기 · Réponds à voix haute${it.src?" · "+esc(it.src):""}</span>
     <div class="ko big2">${esc(it.q)}</div><div class="hint">${esc(it.qfr)}${EN(it.qfr,it.qen)}</div>
     ${shown?`<hr><div class="count">예시 · Exemple de réponse</div><div class="ko big3">${esc(it.ex)}</div><div class="hint">${esc(it.exfr)}${EN(it.exfr,it.exen)}</div>`:`<p class="count">Réponds en 2 ou 3 phrases (30 s à 1 min). Pas besoin d'être parfait : parle, avec les mots que tu as.</p>`}</div>
     <div class="actions spact"><button class="btn" data-act="sp-play">🔊 ${shown?"Écouter l'exemple":"Réécouter la question"}</button>${recB(60000,"녹음 · Enregistrer ma réponse (60 s)")}${shown?"":`<button class="btn ghost" data-act="sp-show">예시 보기 · Voir un exemple</button>`}</div>${shown?nextB():skipB}`}
  else if(it.t==="pron")body=prBody(s,it);
  else if(it.t==="shadow"){const [pk,pf]=SH_PH[it.ph];
    const lines=it.lines.map((l,k)=>`<div class="shl${l.who?"":" solo"}${it.ph===0&&k===it.li?" now":""}${it.ph===0&&k>it.li?" dim":""}">${l.who?`<span class="who">${esc(l.who)}</span>`:""}<span class="${it.ph<2?"ko":"fr"}">${esc(it.ph<2?l.ko:l.fr)}</span>${it.ph<2?`<small>${esc(l.fr)}${l.en?" · "+esc(l.en):""}</small>`:`<small>${esc(l.en||"")}</small>`}</div>`).join("");
    const ctr=it.ph===0?`<button class="btn" data-act="sh-line">🔊 Réécouter</button>${slowB}<button class="btn big" data-act="sh-nextline">${it.li+1<it.lines.length?"J'ai répété · Réplique suivante":"J'ai répété · Passage ②"}</button>`
      :`<button class="btn" data-act="sh-run">▶ ${it.runs?"Encore une fois":"Lancer"}</button>${slowB}${it.ph===2?recB(45000,"녹음 · M'enregistrer en même temps")+cmpB:""}${it.runs?`<button class="btn big" data-act="sh-ph">${it.ph===1?"Passage ③ · Sans le texte":"끝 · Passage terminé"}</button>`:""}`;
    body=`<div class="flash spk shadow"><span class="tag">쉐도잉 · Shadowing · ${esc(it.src)} · ${pk}</span>
     <div class="shph">${SH_PH.map((p,k)=>`<i class="${k<it.ph?"on":k===it.ph?"cur":""}">${p[0]}</i>`).join("")}</div>
     <p class="count">${pf}${it.ph===2&&canRec?" Avec des écouteurs, tu peux t'enregistrer pendant que la voix parle.":""}</p><div class="shlines">${lines}</div>${it.ph===0?prPanel("h"+s.i+"-"+it.li,it.lines[it.li].ko):""}</div>
     <div class="actions spact">${ctr}</div>`}
  $("#view").innerHTML=head+body+`<p class="count keys">Imite la mélodie et le rythme, pas seulement les sons.</p>`;
  if(it.t==="shadow"&&it.ph===0&&s.said!==s.i+":"+it.li&&sndMode()!=="off"){s.said=s.i+":"+it.li;const l=it.lines[it.li];sayStory(l.ko,l.role)}
  else if(it.t==="ask"&&!s.show&&s.said!==s.i+"q"&&sndMode()!=="off"){s.said=s.i+"q";spSayIt(it)}
  else if((it.t==="prod"||it.t==="chain")&&s.show&&s.said!==s.i+"s"&&sndMode()!=="off"){s.said=s.i+"s";spSayIt(it)}
  else if(it.t==="pron"&&s.said!==s.i+"p"+it.j&&sndMode()!=="off"){s.said=s.i+"p"+it.j;prSay(it)}}
document.addEventListener("click",e=>{const t=e.target,s=cur();
  const rc=t.closest("[data-rec]");if(rc&&s.v==="speak"){e.stopPropagation();const it=s.items&&s.items[s.i];if(it&&it.t==="shadow"&&it.ph===2&&!REC){recToggle(+rc.dataset.rec,rc,+rc.dataset.max);setTimeout(()=>spSeq(it.lines,spHL,()=>{it.runs=(it.runs||0)+1}),700);return}spStop();recToggle(+rc.dataset.rec,rc,+rc.dataset.max);return}
  const ac=t.closest("[data-act]");if(!ac)return;const a=ac.dataset.act;
  const mine=["sfxtap","sfx","sfxv","seance","blk-next","step-go","step-stop","ban-stay","ban-stop","ban-go","cards-more","next-block","sp-play","sp-show","sp-next","sp-mine","sp-cmp","sp-again","dur","speak","sh-line","sh-nextline","sh-run","sh-ph"];if(!mine.includes(a))return;e.stopPropagation();
  if(a==="sfxtap"){const st=ac.dataset.st;if(st==="off")S.cfg.sfxtap=false;else{S.cfg.sfxtap=true;S.cfg.tapst=st;sfxLoad();setTimeout(()=>sfx("tap"),30)}save();s.keepScroll=true;render();s.keepScroll=false;return}
  if(a==="sfx"){S.cfg.sfx=!sfxOn();save();if(sfxOn())sfx("ok");s.keepScroll=true;render();s.keepScroll=false;return}
  if(a==="sfxv"){S.cfg.sfxv=+ac.dataset.v;save();sfx("step");s.keepScroll=true;render();s.keepScroll=false;return}
  if(a==="seance"){sfx("next");startSeance();return}
  if(a==="speak"){go({v:"speak"});return}
  if(a==="blk-next"||a==="next-block"){const b=blkOfView(s.v);if(b>=0&&blkDone(b)){FLOW=FLOW||{on:1};afterBlock(b)}else{const n=firstUndone();FLOW=FLOW||{on:1};goBlock(n==null?3:n)}return}
  if(a==="step-go"){clearTimeout(s.to);goBlock(s.next);return}
  if(a==="step-stop"){clearTimeout(s.to);FLOW=null;tab("accueil");return}
  if(a==="ban-stay"){const bb=BANNER&&BANNER.b!=null?BANNER.b:blkOfView(s.v);if(bb>0)STAYB[bb]=dstr(today());if(BANNER){clearInterval(BANNER.iv);BANNER=null}const o=$("#nxban");if(o)o.remove();s.stay=1;return}
  if(a==="ban-stop"){if(BANNER){clearInterval(BANNER.iv);BANNER=null}const o=$("#nxban");if(o)o.remove();stopAudio();FLOW=null;tab("accueil");return}
  if(a==="ban-go"){const b=blkOfView(s.v);if(BANNER){clearInterval(BANNER.iv);BANNER=null}const o=$("#nxban");if(o)o.remove();afterBlock(b);return}
  if(a==="cards-more"){FLOW=null;stack=[{v:"accueil"},{v:"study",cards:CARDS,recent:true,more:1}];render();return}
  if(a==="dur"){const d=+ac.dataset.d;S.cfg.dur=d;save();s.keepScroll=true;render();s.keepScroll=false;return}
  if(a==="sp-play"){if(isSaying()){spStop();return}spSayIt(s.items[s.i]);return}
  if(a==="sp-show"){spStop();s.show=true;s.said=null;s.items[s.i].show=true;render();return}
  if(a==="sp-mine"){const u=RECS["sp:"+s.i];if(u){spStop();playMine(u)}return}
  if(a==="sp-cmp"){const u=RECS["sp:"+s.i],it=s.items[s.i];if(!u)return;spStop();let tok=-1;const mine=()=>setTimeout(()=>{if(tok===CMPTOK&&cur()===s&&s.items[s.i]===it)playMine(u)},300);if(it.t==="shadow")spSeq(it.lines,spHL,mine);else spSayIt(it,mine);tok=CMPTOK;return}
  if(a==="sh-line"){const it=s.items[s.i],l=it.lines[it.li];if(isSaying()){spStop();return}spStop();sayStory(l.ko,l.role);return}
  if(a==="sh-nextline"){const it=s.items[s.i];spStop();sfx("tap");if(it.li+1<it.lines.length){it.li++}else{it.ph=1;it.runs=0}s.said=null;s.keepScroll=true;render();s.keepScroll=false;return}
  if(a==="sh-run"){const it=s.items[s.i];spStop();spSeq(it.lines,spHL,()=>{it.runs=(it.runs||0)+1;s.keepScroll=true;render();s.keepScroll=false});return}
  if(a==="sh-ph"){const it=s.items[s.i];spStop();if(it.ph<2){it.ph++;it.runs=0;sfx("step");s.keepScroll=true;render();s.keepScroll=false}else{sfx("next");if(it.key){S.shd=S.shd||{};S.shd[it.key]=today();save()}addLog(7,spW(it));s.i++;s.show=false;s.said=null;render()}return}
  if(a==="sp-next"){spStop();sfx("next");{const it0=s.items[s.i],ks=it0.t==="prod"?[it0.kw]:it0.t==="chain"?it0.parts.map(p=>p.kw):[];if(ks.length){S.spu=S.spu||{};const d0=today();ks.forEach(k=>{S.spu[k]=d0});save()}}addLog(7,spW(s.items[s.i]));s.i++;s.show=false;s.said=null;render();return}
  if(a==="sp-again"){s.items=null;render();return}
},true);

/* ---- accueil : anneaux (un par étape) et parcours ---- */
function seanceRings(){const rs=[34,25,16];
  const tot=[0,1,2].reduce((x,b)=>x+Math.min(blkMs(b),blkGoal(b)),0),goal=[0,1,2].reduce((x,b)=>x+blkGoal(b),0);
  return `<svg class="ring rings" viewBox="0 0 80 80" aria-hidden="true">${[0,1,2].map(b=>{const r=rs[b],C=2*Math.PI*r,f=blkDone(b)?1:Math.min(1,blkMs(b)/blkGoal(b));
    return `<circle cx="40" cy="40" r="${r}" class="rbg"/><circle cx="40" cy="40" r="${r}" class="rfg${cur().keepScroll?"":" grow"}" style="stroke:${BLK[b].col};--C:${C}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 40 40)"/>`}).join("")}
  <text x="40" y="45" text-anchor="middle">${dayDone()?"✓":Math.round(tot/6e4)+"′"}</text></svg>`}
function seancePath(st){const fu=firstUndone();
  return `<section class="path"><h2><span class="ko">오늘의 세션</span> · Les ${BLK.length} étapes <b>${[0,1,2].filter(blkDone).length} / 3</b></h2>
  <div class="steps">${BLK.map((x,b)=>{const ok=blkDone(b),sub=b===0?(catchingUp()?`${dueAll()} révisions en retard : nouvelles cartes en pause`:`${st.due} à revoir · ${st.newToday} nouvelles`):b===1?(()=>{const g=storyTarget();return g.v==="story"?"📖 "+esc(STORIES.find(y=>y.id===g.id).ko):"🎧 "+esc(PODCASTS.find(y=>y.id===g.id).ko)})():`${spPlan().length} exercices, dont du shadowing`;
    return `<button class="step${ok?" ok":""}${b===fu?" next":""}" data-blkgo="${b}" style="--c:${x.col}"><i>${ok?"✓":x.ic}</i><span><b class="ko">${x.ko}</b> ${x.fr} · ${preset()[b]} min<small>${sub}</small></span><span class="pb"><i style="width:${ok?100:Math.min(100,100*blkMs(b)/blkGoal(b))}%"></i></span></button>`}).join("")}</div>
  <p class="count">Un bouton, trois étapes qui s'enchaînent : on consolide, on lit ou on écoute, puis on parle soi-même, ce qui ancre le plus. Chaque jour travaillé allume la flamme 🔥 ; la séance complète dore la journée.</p></section>`}
document.addEventListener("click",e=>{const g=e.target.closest("[data-blkgo]");if(g){e.stopPropagation();const gb=+g.dataset.blkgo;
  // 17 déc. : étape cartes déjà finie (temps atteint ou plus rien à revoir) : on rouvre les cartes au lieu de sauter à la suite.
  if(gb===0&&blkDone(0)){FLOW=null;stack=[{v:"accueil"},{v:"study",cards:CARDS,recent:true,more:1}];render();return}
  FLOW={on:1};goBlock(gb);return}
  const f=e.target.closest('[data-act="finale-show"]');if(f){e.stopPropagation();go({v:"finale",again:1});return}},true);

/* ---------- 까치 · la pie, mascotte du site ----------
   En Corée, la pie (까치) annonce une bonne nouvelle. Elle accueille, encourage, fête les étapes et s'endort si on l'oublie. */
function kkachi(state,size,wear){const sz=size||96,sleep=state==="sleep",W=wear||(typeof kkWearNow==="function"?kkWearNow():{}),KW=s=>typeof kkW==="function"?kkW(W,s):"";
  const F=W.form||(typeof formNow==="function"?formNow():"adult"),FX=p=>typeof formArt==="function"?formArt(F,p):"";
  if(F==="egg")return `<span class="kkachi kk-${state||"idle"} form-egg" style="--s:${sz}px" data-act="kk" role="img" aria-label="L'œuf de 까치">
  <svg viewBox="0 0 120 120" width="${sz}" height="${sz}" aria-hidden="true"><ellipse cx="60" cy="112" rx="26" ry="4" class="kk-sh"/>${KW("seat")}
   <g class="kk-b"><ellipse cx="60" cy="70" rx="29" ry="38" fill="#dfeee0" stroke="#b9d3bb" stroke-width="2"/>
    ${[[48,50,5,3],[70,44,4,2.6],[64,88,6,3.4],[44,80,3.6,2.4],[78,70,4.4,2.8],[56,64,2.6,1.8]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#8a6a4a" opacity=".55"/>`).join("")}
    <path d="M38 58 l7 -6 6 7 7 -8 6 7 7 -7 6 6 7 -5" stroke="#6d5a43" stroke-width="2" fill="none" stroke-linejoin="round"/>
    ${sleep?"":`<g class="kk-eye"><circle cx="52" cy="66" r="4" fill="#141a26"/><circle cx="53.4" cy="64.8" r="1.2" fill="#fff"/><circle cx="68" cy="66" r="4" fill="#141a26"/><circle cx="69.4" cy="64.8" r="1.2" fill="#fff"/></g>`}
    <circle cx="47" cy="73" r="3" fill="#ff8fa3" opacity=".6"/><circle cx="73" cy="73" r="3" fill="#ff8fa3" opacity=".6"/></g>
   ${KW("pet")}${KW("aura")}${sleep?`<text x="92" y="24" class="kk-z">z</text>`:""}</svg></span>`;
  return `<span class="kkachi kk-${state||"idle"}${W.skin?" skin-"+W.skin:""} form-${F}" style="--s:${sz}px" data-act="kk" role="img" aria-label="까치, la pie">
  <svg viewBox="0 0 120 120" width="${sz}" height="${sz}" aria-hidden="true">
   <ellipse cx="60" cy="112" rx="30" ry="4" class="kk-sh"/>
   ${KW("seat")}
   <g class="kk-b">
    ${FX("back")}
    <path class="kk-tail" d="M36 78 C20 86 8 96 2 112 C14 106 26 100 40 90 Z"/>
    <ellipse cx="60" cy="74" rx="31" ry="28" class="kk-dark"/>
    <ellipse cx="68" cy="82" rx="19" ry="17" fill="#fff"/>
    ${KW("body")}
    <path class="kk-wing" d="M40 62 C52 54 66 60 66 74 C60 88 46 92 36 84 C32 76 34 68 40 62 Z"/>
    ${KW("neck")}
    <circle cx="72" cy="40" r="21" class="kk-dark"/>
    ${sleep?`<path d="M72 38 q6 5 12 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
     :`<g class="kk-eye"><circle cx="79" cy="37" r="6.5" fill="#fff"/><circle cx="80.5" cy="37.5" r="3.6" fill="#141a26"/><circle cx="82" cy="35.8" r="1.3" fill="#fff"/></g>`}
    <circle cx="84" cy="48" r="3.6" fill="#ff8fa3" opacity=".7"/>
    <path d="M90 41 L103 45 L90 49 Z" fill="#2b2f3a"/>
    ${FX("front")}${sleep?"":KW("eyes")}${KW("head")}
    <path d="M54 100 v8 M66 100 v8 M51 108 h7 M63 108 h7" stroke="#e9a20f" stroke-width="3" stroke-linecap="round"/>
    ${KW("suit")}${KW("hand")}
   </g>
   ${KW("pet")}${KW("aura")}
   ${sleep?`<text x="96" y="22" class="kk-z">z</text><text x="106" y="10" class="kk-z kk-z2">z</text>`:""}
   ${state==="cheer"?`<text x="12" y="26" class="kk-spark">✦</text><text x="100" y="70" class="kk-spark kk-s2">✦</text>`:""}
  </svg></span>`}
function lastActiveGap(){let d=today()-1,n=0;while(n<60&&!activeDay(S.log[dstr(d)])){d--;n++}return n} // jours sans travail avant aujourd'hui
function kkMood(){const L=logToday(),sk=streak(),fu=firstUndone(),gap=lastActiveGap();
  if(dayDone())return ["cheer",sk>1?`${sk}일 연속! 최고예요`:"오늘 최고예요!",sk>1?`${sk} jours d'affilée. Tu gères !`:"Séance faite. À demain !"];
  if(activeDay(L)||[0,1,2].some(b=>blkMs(b)>0))return ["idle","조금만 더 하면 돼요!",`Il reste ${BLK[fu].ic} ${BLK[fu].fr.toLowerCase()} et la journée est dorée.`];
  if(gap>=2&&Object.keys(S.log).some(k=>activeDay(S.log[k])))return ["sleep","보고 싶었어요…",`${gap>=60?"Plus de 60":gap} jours sans coréen. ${S.cfg.dur} minutes et on repart.`];
  if(sk>=2)return ["idle",`${sk}일 불꽃을 지켜요!`,`Ta série de ${sk} jours s'éteint ce soir si tu ne fais rien.`];
  return ["idle","오늘도 같이 해요!",`${S.cfg.dur} minutes, trois étapes. On commence ?`]}
const KK_TAP=[["화이팅!","Courage !"],["할 수 있어요!","Tu peux le faire !"],["천천히, 꾸준히!","Doucement, mais tous les jours !"],["한 문장만 더!","Encore une phrase !"],["좋아요!","J'adore !"],["까악!","Croâ ! (c'est « bonjour » chez les pies)"]];
document.addEventListener("click",e=>{const k=e.target.closest('[data-act="kk"]');if(!k)return;e.stopPropagation();
  sfx("chirp");const dn="kk-"+(((typeof kkWearNow==="function"&&kkWearNow().dance)||"dc-hop").slice(3));k.classList.remove("kk-hop","kk-spin","kk-flip","kk-wiggle","kk-moon","kk-twerk");void k.offsetWidth;k.classList.add(dn);
  const b=k.parentElement.querySelector(".kkbub");if(b){const [ko,fr]=KK_TAP[Math.floor(Math.random()*KK_TAP.length)];b.innerHTML=`<b class="ko">${ko}</b><span>${fr}</span>`;b.classList.remove("bubin");void b.offsetWidth;b.classList.add("bubin")}},true);
function kkHello(){const [st,ko,fr]=kkMood();return `<div class="kkrow">${kkachi(st,92)}<div class="kkbub bubin"><b class="ko">${ko}</b><span>${fr}</span></div></div>`}

/* ---- réaction à chaque réponse en révision : +1 qui s'envole, ou « on la reverra » ---- */
function fx(ok){const c0=cur().combo||0;if(ok&&c0>0){const k=dstr(today()),L=S.log[k]||(S.log[k]=[0,0,0,0]);if(c0>(L[9]||0)){L[9]=c0;save()}}sfx(ok?(c0>=5&&(c0%5===0)?"combo":"ok"):"no");if(calm())return;const x=document.createElement("div");x.className="fx "+(ok?"fx-ok":"fx-no");
  const s=cur(),c=s.combo||0;x.innerHTML=ok?`<b>✓</b> 맞아요${c>=3?` · 🔥${c}`:""}`:`↺ 다시 볼게요 · on la reverra`;document.body.appendChild(x);setTimeout(()=>x.remove(),1100);
  const f=document.querySelector(".study .flash");if(f){f.classList.remove("hit-ok","hit-no");void f.offsetWidth;f.classList.add(ok?"hit-ok":"hit-no")}}

/* ---------- accueil : la séance comme un chemin (« 오늘의 길 ») ----------
   Trois étapes + l'arrivée, posées en zigzag sur un sentier. La pie se tient près de l'étape en cours.
   Les tronçons déjà parcourus se dessinent en plein, l'étape en cours respire, l'arrivée s'allume quand tout est fait. */
function seanceHero(st){
  const fu=firstUndone(),done=dayDone(),cur0=done?3:(fu==null?3:fu);
  const P=[[26,20],[72,43],[28,66],[62,90]]; // positions en % (x, y) des 4 arrêts
  const W=100,H=100,pt=i=>[P[i][0],P[i][1]];
  const seg=i=>{const [x1,y1]=pt(i),[x2,y2]=pt(i+1),my=(y1+y2)/2;return `M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`};
  const sub=b=>b===0?(catchingUp()?`${dueAll()} en retard`:`${st.due} à revoir · ${st.newToday} nouv.`):b===1?(()=>{const g=storyTarget();return g.v==="story"?"📖 "+esc(STORIES.find(y=>y.id===g.id).ko):"🎧 "+esc(PODCASTS.find(y=>y.id===g.id).ko)})():`${spPlan().length} exercices`;
  const node=b=>{const ok=blkDone(b),f=ok?1:Math.min(1,blkMs(b)/blkGoal(b)),r=40,C=2*Math.PI*r,state=ok?"done":b===cur0?"now":b<cur0?"done":"later";
    return `<button class="pn pn-${state}" data-blkgo="${b}" style="left:${P[b][0]}%;top:${P[b][1]}%;--c:${BLK[b].col}">
     <svg viewBox="0 0 96 96" class="pnr"><circle cx="48" cy="48" r="${r}" class="pnbg"/><circle cx="48" cy="48" r="${r}" class="pnfg" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 48 48)"/></svg>
     <span class="pni">${ok?"✓":BLK[b].ic}</span>
     <span class="pnl ${P[b][0]>50?"l":"r"}"><b class="ko">${BLK[b].ko}</b><small>${ok?"fait":Math.floor(blkMs(b)/6e4)+" / "+preset()[b]+" min"}</small><em>${sub(b)}</em></span></button>`};
  const sk=streak(),[mood,ko,fr]=kkMood(),kp=P[Math.min(cur0,3)],kx=kp[0]+9;
  const t=today(),dow=(new Date(t*DAY).getUTCDay()+6)%7;
  const wk="월화수목금토일".split("").map((d,i)=>{const n=t-dow+i,l=S.log[dstr(n)];const fzd=!activeDay(l)&&dayOn(dstr(n));return `<span class="wf${activeDay(l)||fzd?" on":""}${l&&l[8]?" gold":""}${i===dow?" now":""}${n>t?" fut":""}"><i>${l&&l[8]?"⭐":activeDay(l)?"🔥":fzd?"🧊":""}</i>${d}</span>`}).join("");
  return `<section class="hero hero2">${typeof heroBg==="function"?heroBg():""}
   <div class="h2head"><div><span class="ko">${done?"오늘 목표 달성":"오늘의 세션"}</span><b>${done?"Séance faite ✓":`Ta séance · ${S.cfg.dur} min`}</b></div><div class="wks">${wk}</div></div>
   <div class="kkb bubin"><b class="ko">${ko}</b><span>${fr}</span></div>
   <div class="trail2">
    <svg class="tpath" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${[0,1,2].map(i=>`<path d="${seg(i)}" class="tp-bg"/>`).join("")}${[0,1,2].map(i=>i<cur0?`<path d="${seg(i)}" class="tp-on${cur().keepScroll?"":" draw"}" pathLength="1" style="animation-delay:${.25+i*.35}s"/>`:"").join("")}</svg>
    ${[0,1,2].map(node).join("")}
    <button class="pn pn-goal${done?" lit":""}" data-act="${done?"finale-show":"seance"}" style="left:${P[3][0]}%;top:${P[3][1]}%"><span class="pni">${done?"🏆":"🔥"}</span><span class="pnl l"><b class="ko">${done?"끝!":"도착"}</b><small>${done?`${sk} jour${sk>1?"s":""} d'affilée`:"la journée dorée"}</small></span></button>
    <div class="kkpos" style="left:${kx}%;top:calc(${kp[1]}% - 44px)">${kkachi(mood,64)}</div>
   </div>
   ${done?`<button class="btn big" data-act="cards-more">카드 더 · Encore des cartes</button>`:`<button class="btn big seancebtn" data-act="seance">▶ ${[0,1,2].some(b=>blkMs(b)>0)?"계속하기 · Continuer":"시작하기 · Commencer"}<small>${BLK[cur0]?BLK[cur0].ic+" "+BLK[cur0].fr:""}</small></button>${blkDone(0)?`<button class="btn ghost" data-act="cards-more">카드 더 · Encore des cartes</button>`:""}`}
  </section>`}
