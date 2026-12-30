/* ---------- 🎯 발음 체크 · Vérification de la prononciation (28 déc.) ----------
   Demande de Maxence : un retour sur la prononciation, « mais il faut bien le structurer ».
   Principe : la reconnaissance vocale coréenne du navigateur (Chrome, Edge, Safari ; pas Firefox ni Brave sur ordinateur)
   écrit ce qu'elle a compris, et on compare syllabe par syllabe avec la phrase attendue. Ça mesure si un Coréen comprendrait
   chaque syllabe (l'intelligibilité), pas l'accent ni la mélodie. Différences non comptées : ㅐ/ㅔ (confondues à Séoul),
   되/돼, 의/에, consonnes finales qui se prononcent pareil (낫/낮/낯), chiffres écrits en chiffres.
   Où :
   1. Dans 말하기, sur les phrases fixes : « Dis-le en coréen » et « Enchaîne » (une fois la phrase affichée), et le shadowing ①
      (réplique par réplique). Bouton « 🎯 Vérifier ma prononciation », à côté de l'enregistrement.
   2. Un exercice par jour, « 🎯 발음 · Prononciation » : 2 phrases déjà vues, choisies pour travailler ses erreurs les plus
      fréquentes (au début : des phrases qui mélangent les sons difficiles).
   Résultat : syllabes vertes (comprises) / rouges (autre chose entendue) / grises (pas entendues), ce qui a été entendu, un score,
   1 ou 2 conseils ciblés avec la paire de sons à écouter, et « Réessayer ».
   Suivi : S.pron = {d:{date:[somme des scores, nombre]}, e:{type d'erreur:nombre}, u:{phrase:jour}} ; seul le 1er essai de
   chaque phrase compte dans la moyenne (les essais suivants servent à s'entraîner). */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
const PR_BRAVE=!!navigator.brave&&!/iPhone|iPad|iPod/.test(navigator.userAgent);
const canCheck=!!SRC&&!PR_BRAVE;
let PR=null;const PRX={};
const PR_M={1:5,3:7,10:15,11:15}; // ㅐ→ㅔ, ㅒ→ㅖ, ㅙ/ㅚ→ㅞ
const PR_F=[0,1,1,1,4,4,4,7,8,1,16,8,8,8,17,8,16,17,17,7,7,21,7,7,1,7,17,7]; // finale → son réel (ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ → ㄷ…)
function prN(ch){if(ch==="의")return "에";const c=ch.charCodeAt(0)-0xAC00,i=(c/588)|0,m=((c%588)/28)|0,f=c%28;return String.fromCharCode(0xAC00+i*588+(PR_M[m]??m)*28+PR_F[f])}
const PR_RX=/[0-9]+(?:[.,:][0-9]+)*\s*%?|[A-Za-z]+|[가-힣]|[^가-힣0-9A-Za-z]+/g;
// Découpe : unités (une syllabe, ou « # » pour un nombre / un mot en lettres latines) et le reste (espaces, ponctuation).
function prSegs(t){const o=[];for(const m of String(t).match(PR_RX)||[]){if(/^[가-힣]$/.test(m))o.push({u:1,s:prN(m),ch:m});else if(/[0-9A-Za-z]/.test(m))o.push({u:1,s:"#",ch:m});else o.push({u:0,ch:m})}return o}
function prAlign(E,H){const n=E.length,m=H.length,D=[],B=[];for(let i=0;i<=n;i++){D.push(new Float32Array(m+1));B.push(new Uint8Array(m+1))}
  for(let i=1;i<=n;i++){D[i][0]=D[i-1][0]+1;B[i][0]=2}for(let j=1;j<=m;j++){D[0][j]=D[0][j-1]+1;B[0][j]=3}
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const e=E[i-1].s,h=H[j-1].s,w=e==="#"||h==="#";let best=D[i-1][j-1]+(e===h||w?0:1),b=1;
    const del=D[i-1][j]+(w?.15:1);if(del<best){best=del;b=2}const ins=D[i][j-1]+(w?.15:1);if(ins<best){best=ins;b=3}D[i][j]=best;B[i][j]=b}
  const st=new Array(n).fill("miss"),hd=new Array(n).fill("");let i=n,j=m,ins=0;
  while(i>0||j>0){const b=i>0&&j>0?B[i][j]:i>0?2:3;
    if(b===1){const e=E[i-1].s,h=H[j-1].s;st[i-1]=e===h||e==="#"||h==="#"?"ok":"bad";hd[i-1]=H[j-1].s;i--;j--}
    else if(b===2){st[i-1]=E[i-1].s==="#"||(j>0&&H[j-1].s==="#")?"ok":"miss";i--}
    else{if(!(i>0&&E[i-1].s==="#")&&H[j-1].s!=="#")ins++;j--}}
  return {st,hd,ins}}
// Types d'erreur : consonne de début (douce / soufflée / tendue…), voyelle, consonne finale.
const PR_IG=[["ㄱㅋㄲ",[0,15,1]],["ㄷㅌㄸ",[3,16,4]],["ㅂㅍㅃ",[7,17,8]],["ㅈㅊㅉ",[12,14,13]],["ㅅㅆ",[9,10]],["ㄹㄴ",[5,2]]];
const PR_MP={"4-8":"ㅓㅗ","6-12":"ㅕㅛ","13-18":"ㅡㅜ","8-13":"ㅗㅜ","0-4":"ㅏㅓ","4-18":"ㅓㅡ"};
const prJ=ch=>{const c=ch.charCodeAt(0)-0xAC00;return [(c/588)|0,((c%588)/28)|0,c%28]};
function prCats(e,h){const [i1,m1,f1]=prJ(e),[i2,m2,f2]=prJ(h),o=[];
  if(i1!==i2){const g=PR_IG.find(g=>g[1].includes(i1)&&g[1].includes(i2));if(g)o.push("i:"+g[0])}
  if(m1!==m2){const k=PR_MP[[m1,m2].sort((a,b)=>a-b).join("-")];if(k)o.push("m:"+k)}
  if(f1!==f2)o.push(!f1||!f2?"f:0":(f1+f2===25&&f1*f2===84)?"f:ㄴㅇ":[4,16,21].includes(f1)&&[4,16,21].includes(f2)?"f:nas":"f:autre");
  return o}
const PR_TIP={
 "i:ㄱㅋㄲ":["ㄱ · ㅋ · ㄲ","ㄱ est douce, presque sans souffle. ㅋ part avec un souffle d'air bien net. ㄲ est tendue, sans souffle, gorge serrée. Main devant la bouche : seul ㅋ se sent.","가, 카, 까"],
 "i:ㄷㅌㄸ":["ㄷ · ㅌ · ㄸ","ㄷ douce, ㅌ soufflée, ㄸ tendue (un « t » français très sec).","다, 타, 따"],
 "i:ㅂㅍㅃ":["ㅂ · ㅍ · ㅃ","ㅂ douce, ㅍ soufflée, ㅃ tendue (un « p » français sec).","바, 파, 빠"],
 "i:ㅈㅊㅉ":["ㅈ · ㅊ · ㅉ","ㅈ douce (entre « tj » et « dj »), ㅊ soufflée, ㅉ tendue.","자, 차, 짜"],
 "i:ㅅㅆ":["ㅅ · ㅆ","ㅆ est plus tendu et un peu plus long que ㅅ, toujours sans souffle.","사, 싸"],
 "i:ㄹㄴ":["ㄹ · ㄴ","ㄹ en début de syllabe : une seule touche légère du bout de la langue derrière les dents du haut (entre « l » et « r »), pas un « n ».","라, 나"],
 "m:ㅓㅗ":["ㅓ · ㅗ","ㅓ : bouche bien ouverte, lèvres détendues, pas arrondies (un « o » très ouvert, proche de « eu »). ㅗ : lèvres arrondies et avancées (« ô »).","어, 오"],
 "m:ㅕㅛ":["ㅕ · ㅛ","Même différence que ㅓ / ㅗ, avec un « y » devant : ㅕ lèvres détendues, ㅛ lèvres arrondies.","여, 요"],
 "m:ㅡㅜ":["ㅡ · ㅜ","ㅡ : lèvres étirées comme pour sourire, sans les arrondir. ㅜ : lèvres arrondies (« ou »).","으, 우"],
 "m:ㅗㅜ":["ㅗ · ㅜ","ㅗ « ô », bouche un peu plus ouverte. ㅜ « ou », lèvres plus serrées et plus en avant.","오, 우"],
 "m:ㅏㅓ":["ㅏ · ㅓ","ㅏ est un « a » bien ouvert. ㅓ se fait plus en arrière, entre « o » ouvert et « eu ».","아, 어"],
 "m:ㅓㅡ":["ㅓ · ㅡ","ㅓ bouche ouverte ; ㅡ bouche presque fermée, lèvres étirées.","어, 으"],
 "f:ㄴㅇ":["Finale ㄴ · ㅇ","ㄴ final : bout de la langue contre les dents (« n »). ㅇ final : arrière de la langue, comme « ng » dans « parking », bouche ouverte.","반, 방"],
 "f:nas":["Finales ㅁ · ㄴ · ㅇ","ㅁ : lèvres fermées à la fin. ㄴ : langue contre les dents. ㅇ : « ng », au fond.","감, 간, 강"],
 "f:0":["Consonne finale (받침)","Une consonne finale a sauté ou s'est ajoutée. Tiens la consonne de fin de syllabe : k, t, p restent retenus, sans les relâcher.","각, 가"],
 "miss":["Syllabes non entendues","Ralentis un peu et prononce bien la fin des mots (-요, -다, les particules) : c'est souvent là que ça décroche.",""],
 "extra":["Syllabes en trop","Le correcteur a entendu des syllabes en plus : évite les hésitations (« 어… », « 음… ») et les reprises.",""]};
function prScore(exp,heard){const segs=prSegs(exp),E=segs.filter(x=>x.u),H=prSegs(heard).filter(x=>x.u);if(!E.length)return null;
  const a=prAlign(E,H),cats={};let ok=0,miss=0,k=0;
  for(let i=0;i<E.length;i++){if(a.st[i]==="ok")ok++;else if(a.st[i]==="miss")miss++;else if(E[i].s!=="#"&&a.hd[i]&&a.hd[i]!=="#")for(const c of prCats(E[i].s,a.hd[i]))cats[c]=(cats[c]||0)+1}
  if(miss>=2||miss>E.length*.2)cats.miss=miss;if(a.ins>=2)cats.extra=a.ins;
  const score=Math.max(0,ok-.5*a.ins)/E.length;
  const html=segs.map(x=>x.u?`<span class="${a.st[k++]}">${esc(x.ch)}</span>`:esc(x.ch)).join("");
  const tips=Object.entries(cats).filter(([c])=>PR_TIP[c]).sort((p,q)=>q[1]-p[1]).slice(0,2).map(p=>p[0]);
  return {score,html,tips,cats,n:E.length}}
// Enregistre le résultat (1er essai seulement dans la moyenne du jour ; les types d'erreur toujours, pour cibler l'exercice).
function prLog(P){S.pron=S.pron||{d:{},e:{},u:{}};const r=P.res,d=dstr(today());
  if(P.tries===1){const v=S.pron.d[d]||[0,0];v[0]+=Math.round(r.score*100);v[1]++;S.pron.d[d]=v}
  for(const c in r.cats)if(PR_TIP[c]&&c!=="miss"&&c!=="extra")S.pron.e[c]=(S.pron.e[c]||0)+r.cats[c];
  const tot=Object.values(S.pron.e).reduce((x,y)=>x+y,0);if(tot>200)for(const c in S.pron.e)S.pron.e[c]=Math.floor(S.pron.e[c]/2);
  S.pron.u[P.exp]=today();for(const x in S.pron.u)if(today()-S.pron.u[x]>60)delete S.pron.u[x];
  const ds=Object.keys(S.pron.d).sort();while(ds.length>120)delete S.pron.d[ds.shift()];save()}
function prAvg(days){const p=S.pron&&S.pron.d;if(!p)return null;let a=0,n=0;for(let d=today()-days+1;d<=today();d++){const v=p[dstr(d)];if(v){a+=v[0];n+=v[1]}}return n?{avg:Math.round(a/n),n}:null}
function prTop(){const e=(S.pron&&S.pron.e)||{};return Object.entries(e).filter(p=>p[1]>=2).sort((p,q)=>q[1]-p[1]).map(p=>p[0])}
const prErr=e=>e==="not-allowed"||e==="service-not-allowed"?"Accès refusé : autorise le micro et la reconnaissance vocale quand le navigateur le demande, puis réessaie."
  :e==="audio-capture"?"Aucun micro trouvé."
  :e==="network"?"Le service de reconnaissance vocale n'est pas joignable (hors ligne, ou navigateur qui le bloque). Réessaie avec du réseau, dans Chrome ou Safari."
  :e==="language-not-supported"?"Ce navigateur ne reconnaît pas le coréen. Essaie Chrome ou Safari."
  :"La reconnaissance vocale s'est arrêtée. Réessaie.";
function prInner(id){const exp=PRX[id],P=PR&&PR.id===id?PR:null;if(exp==null)return "";
  const live=P&&P.st==="listen";
  const btn=live?`<button class="btn rec" data-pr="${id}">■ 끝 · J'ai fini</button>`:`<button class="btn${P&&P.res?" ghost":""}" data-pr="${id}">🎯 ${P&&P.tries?"다시 · Réessayer":"발음 체크 · Vérifier ma prononciation"}</button>`;
  let body="";
  if(live)body=`<p class="prlive">🎙 Lis la phrase à voix haute…<span class="ko">${esc((P.heard+" "+P.tmp).trim())||"…"}</span></p>`;
  else if(P&&P.res){const r=P.res,pc=Math.round(r.score*100),cl=pc>=90?"top":pc>=70?"mid":"low";
    body=`<div class="prres ${cl}"><div class="prsc"><b>${pc} %</b><span>${pc>=90?"아주 좋아요! · Très clair":pc>=70?"거의 다 왔어요 · Presque":"다시 해 봐요 · À reprendre"}</span>${P.tries>1?`<small>Meilleur : ${Math.round(P.best*100)} % · essai ${P.tries}</small>`:""}</div>
      <div class="ko prsyl">${r.html}</div><p class="count">Entendu : <span class="ko">${esc(P.heard)}</span></p>
      ${r.tips.map(c=>{const t=PR_TIP[c];return `<div class="prtip"><b>${esc(t[0])}</b><br>${esc(t[1])}${t[2]&&canPlay?` <button class="mini" data-say="${esc(t[2])}">🔊 ${esc(t[2])}</button>`:""}</div>`}).join("")}
      ${!r.tips.length&&pc<90?`<p class="count">Réécoute le modèle et colle à son rythme, syllabe par syllabe.</p>`:""}</div>`}
  else if(P&&P.st==="none")body=`<p class="count">Rien entendu. Appuie, puis lis la phrase à voix haute, assez près du micro.</p>`;
  else if(P&&P.st==="err")body=`<p class="count">${prErr(P.err)}</p>`;
  return body+`<div class="actions center prbtn">${btn}</div>`}
// Bloc à placer sous une phrase : id unique dans la vue, exp = la phrase attendue.
function prPanel(id,exp){if(!canCheck||!exp)return "";id=id+"-"+fnv(exp,5).slice(0,6);PRX[id]=exp;return `<div class="prbox" id="pr-${id}">${prInner(id)}</div>`}
function prPaint(){if(!PR)return;const el=document.getElementById("pr-"+PR.id);if(el)el.innerHTML=prInner(PR.id)}
// Arrêt sans résultat (on change d'exercice, on écoute le modèle…) : l'essai en cours est abandonné.
function prStop(){if(PR&&PR.r){const r=PR.r;clearTimeout(PR.to);PR=null;try{r.abort()}catch(e){}}}
function prFinish(P){if(P!==PR)return;clearTimeout(P.to);P.r=null;const h=(P.heard+" "+P.tmp).trim();
  if(h){P.heard=h;P.tmp="";P.res=prScore(P.exp,h);if(P.res){P.tries++;P.best=Math.max(P.best,P.res.score);P.st="done";prLog(P);sfx(P.res.score>=.9?"ok":"tap")}else P.st="none"}
  else P.st=P.err&&P.err!=="no-speech"&&P.err!=="aborted"?"err":"none";
  prPaint()}
function prListen(id){const exp=PRX[id];if(!SRC||exp==null)return;
  if(PR&&PR.r){if(PR.id===id){PR.done=1;try{PR.r.stop()}catch(e){}return}prStop()}
  const old=PR&&PR.id===id?PR:null;
  try{spStop()}catch(e){}try{stopAudio()}catch(e){}
  if(typeof MIC!=="undefined"&&!MIC&&typeof micBefore==="function")micBefore();
  const P=PR={id,exp,st:"listen",heard:"",tmp:"",tries:old?old.tries:0,best:old?old.best:0,err:""};
  // 29 déc. : le 28, 5 phrases vérifiées, 73 % de moyenne, dont une chaîne de 3 phrases : la vérification s'arrêtait après 1,7 s
  // de silence, donc pendant les pauses entre les phrases. Silence toléré : 2 s, 3 s pour plusieurs phrases ; si le navigateur
  // s'arrête tout seul alors qu'il manque une bonne partie de la phrase, on relance l'écoute et on ajoute la suite (3 fois au plus).
  const syl=(exp.match(/[가-힣]/g)||[]).length,multi=(exp.match(/[.?!]\s+\S/g)||[]).length>0,quiet=multi?3000:2000,hard=Math.min(30000,5000+syl*420);
  const hsyl=()=>((P.heard+" "+P.tmp).match(/[가-힣0-9]/g)||[]).length;let last=Date.now(),restarts=0;P.acc="";
  const tick=()=>{if(P!==PR||!P.r)return;const now=Date.now();if((P.heard||P.tmp)&&now-last>quiet||!P.heard&&!P.tmp&&now-P.t0>8000||now-P.t0>hard){P.done=1;try{P.r.stop()}catch(e){}return}P.to=setTimeout(tick,250)};
  const run=()=>{const r=new SRC();P.r=r;r.lang="ko-KR";r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
    r.onresult=e=>{if(P!==PR)return;let fin="",tmp="";for(let i=0;i<e.results.length;i++){const x=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=x;else tmp+=x}P.heard=(P.acc+" "+fin).trim();P.tmp=tmp.trim();last=Date.now();prPaint()};
    r.onerror=e=>{if(P===PR)P.err=e.error||"x"};
    r.onend=()=>{if(P!==PR)return;const now=Date.now();
      if(!P.done&&restarts<3&&P.heard&&(!P.err||P.err==="no-speech")&&now-P.t0<hard&&now-last<quiet&&hsyl()<syl*.7){restarts++;P.err="";P.heard=(P.heard+" "+P.tmp).trim();P.acc=P.heard;P.tmp="";try{run();return}catch(e){}}
      prFinish(P)};
    r.start()};
  try{run();P.t0=Date.now();P.to=setTimeout(tick,400)}catch(e){P.r=null;P.st="err";P.err="start"}
  prPaint()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pr]");if(!b)return;e.stopPropagation();prListen(b.dataset.pr)},true);

/* Exercice du jour « 🎯 발음 · Prononciation » : 2 phrases déjà vues (histoires lues, cartes récentes), 8 à 30 syllabes,
   pas vues dans cet exercice depuis 7 jours ; on préfère celles qui contiennent beaucoup des sons qu'il rate le plus. */
const PR_SND={"i:ㄱㅋㄲ":j=>[0,15,1].includes(j[0]),"i:ㄷㅌㄸ":j=>[3,16,4].includes(j[0]),"i:ㅂㅍㅃ":j=>[7,17,8].includes(j[0]),"i:ㅈㅊㅉ":j=>[12,14,13].includes(j[0]),"i:ㅅㅆ":j=>[9,10].includes(j[0]),"i:ㄹㄴ":j=>j[0]===5,
  "m:ㅓㅗ":j=>j[1]===4||j[1]===8,"m:ㅕㅛ":j=>j[1]===6||j[1]===12,"m:ㅡㅜ":j=>j[1]===18||j[1]===13,"m:ㅗㅜ":j=>j[1]===8||j[1]===13,"m:ㅏㅓ":j=>j[1]===0||j[1]===4,"m:ㅓㅡ":j=>j[1]===4||j[1]===18,
  "f:ㄴㅇ":j=>j[2]===4||j[2]===21,"f:nas":j=>[4,16,21].includes(j[2]),"f:0":j=>j[2]>0};
const PR_MIX=["i:ㄱㅋㄲ","i:ㄷㅌㄸ","i:ㅈㅊㅉ","m:ㅓㅗ","m:ㅡㅜ","f:ㄴㅇ"]; // au début : un mélange des sons difficiles
function prPick(rec,st){if(!canCheck)return null;const u=(S.pron&&S.pron.u)||{},t=today(),C=[],seen=new Set();
  const add=(ko,fr,en,v)=>{ko=String(ko||"").trim();const n=(ko.match(/[가-힣]/g)||[]).length;if(n<8||n>30||seen.has(ko)||/[\/↔~:·=]/.test(ko)||t-(u[ko]||-99)<7)return;seen.add(ko);C.push({ko,fr:fr||"",en:en||"",v:v||""})};
  for(const sx of STORIES.filter(x=>isRead(x.id)||x===st))for(const l0 of sx.lines){const l=lineOf(l0);if(l[0]!=="N")add(l[1],l[2],l[3],SPK[l[0]]||"injoon")}
  for(const c of rec||[])if(c.x)add(c.x,c.z,c.y,"");
  if(C.length<2)return null;
  const top=prTop().slice(0,2),T=top.length?top:PR_MIX;
  const sc=x=>{let h=0,n=0;for(const ch of x.ko)if(/[가-힣]/.test(ch)){n++;const j=prJ(ch);if(T.some(c=>PR_SND[c]&&PR_SND[c](j)))h++}return h/Math.max(1,n)+Math.random()*.15};
  const best=C.map(x=>[x,sc(x)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
  return {t:"pron",j:0,sents:best,focus:top.length?top.map(c=>PR_TIP[c][0]).join(" · "):""}}
function prBody(s,it){const x=it.sents[it.j],slowB=`<button class="chip" aria-pressed="${!!S.cfg.slow}" data-act="slow">천천히 · Lent</button>${volCtl()}`;
  const last=it.j+1>=it.sents.length;
  return `<div class="flash spk"><span class="tag">🎯 발음 · Prononciation · phrase ${it.j+1} / ${it.sents.length}</span>
    ${it.focus?`<p class="count">Ciblé sur ce que tu rates le plus : <b>${esc(it.focus)}</b></p>`:`<p class="count">Écoute, puis lis la phrase à voix haute. Le correcteur te dit quelles syllabes il a comprises.</p>`}
    <div class="ko big2">${esc(x.ko)}</div><div class="hint">${esc(x.fr)}${x.en&&x.en!==x.fr?`<span class="en">${esc(x.en)}</span>`:""}</div>
    ${prPanel("j"+s.i+"-"+it.j,x.ko)}</div>
    <div class="actions spact"><button class="btn" data-act="pr-play">🔊 듣기 · Écouter le modèle</button>${slowB}</div>
    ${last?`<button class="btn big" data-act="sp-next">${s.i+1<s.items.length?"다음 · Exercice suivant":"끝 · Terminer"}</button>`:`<button class="btn big" data-act="pr-nexts">다음 문장 · Phrase suivante</button>`}`}
function prSay(it){const x=it.sents[it.j];if(x.v)sayStory(x.ko,x.v);else speak(x.ko)}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-act]");if(!a)return;const s=cur();if(!s||s.v!=="speak"||!s.items)return;const it=s.items[s.i];if(!it||it.t!=="pron")return;
  if(a.dataset.act==="pr-play"){e.stopPropagation();if(isSaying()){spStop();return}prStop();prSay(it);return}
  if(a.dataset.act==="pr-nexts"){e.stopPropagation();prStop();PR=null;it.j++;s.said=null;sfx("tap");s.keepScroll=true;render();s.keepScroll=false}},true);
// Ligne pour 설정 et la fin de l'étape « parler ».
function prStatus(){if(!SRC)return "indisponible dans ce navigateur (Chrome, Edge ou Safari la proposent)";if(PR_BRAVE)return "indisponible dans Brave sur ordinateur (le service est bloqué) : utilise Chrome ou Safari";
  const a=prAvg(7),top=prTop().slice(0,2).map(c=>PR_TIP[c][0]);return a?`moyenne ${a.avg} % sur 7 jours (${a.n} phrase${a.n>1?"s":""})${top.length?" · à travailler : "+top.join(", "):""}`:"prête : bouton 🎯 dans l'étape « parler »"}
function prDaySum(){const a=prAvg(1);if(!a)return "";const w=prAvg(7),top=prTop().slice(0,2).map(c=>PR_TIP[c][0]);
  return `<p class="count prday">🎯 Prononciation aujourd'hui : <b>${a.avg} %</b> (${a.n} phrase${a.n>1?"s":""})${w&&w.n>a.n?` · 7 jours : ${w.avg} %`:""}${top.length?` · à travailler : ${esc(top.join(", "))}`:""}</p>`}
