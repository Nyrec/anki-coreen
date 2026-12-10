/* ---------- 모의 TOPIK · test de niveau ----------
   Questions originales façon TOPIK (듣기 écoute, 읽기 lecture), du 1급 au 6급 : banque écrite à la main (site/topik.json)
   + questions tirées des cartes (vocabulaire en contexte, écoute de phrases) pour varier les tests 1급–4급.
   Le niveau estimé débloque des 엽전 et des objets exclusifs dans la boutique de 까치. */
const TOPIK_BANK=/*TOPIKDATA*/;
const TK_LV={A1:1,A2:2,B1:3,B2:4,C1:5};
const TK_COINS=[0,100,250,450,750,1150,1650]; // cumul gagné en atteignant chaque 급
const TK_NAME=l=>l<=0?"1급 pas encore atteint":l+"급 · TOPIK "+(l<=2?"I":"II");
const TK_DESC=["","Survie : se présenter, acheter, demander son chemin.","Vie courante : téléphone, services publics, sujets familiers.","Vie sociale de base : relations, travail simple, textes courts.","Actualités simples, travail, sujets abstraits courants.","Domaines professionnels et universitaires, sujets complexes.","Niveau quasi natif dans la plupart des domaines."];
function tkState(){S.topik=S.topik||{h:[],best:0};return S.topik}
function mergeTopik(a,b){a=a||{};b=b||{};const m={};for(const x of (a.h||[]).concat(b.h||[]))m[x.t]=x;return {best:Math.max(a.best||0,b.best||0),h:Object.values(m).sort((x,y)=>x.t-y.t).slice(-40)}}
const tkBest=()=>(S.topik&&S.topik.best)||0;

/* ---- questions tirées des cartes ---- */
function tkCardItems(lv,n){const out=[],cs=shuffle(CARDS.filter(c=>TK_LV[c.l]===lv&&c.x&&c.p!=="gram"&&c.c!=="moi"));
  for(const c of cs){if(out.length>=n)break;
    const kind=out.length%2?"듣기":"읽기";
    if(kind==="읽기"){const z=clozeOf(c),w=(sp(c)||"").split(", ")[0];if(!z||!w)continue;
      // le mot entier (avec sa terminaison) devient le trou ; on choisit sa forme du dictionnaire
      const a=z.pre.search(/\S*$/),bm=z.post.match(/^[^\s.,!?]*/)[0];const word=z.pre.slice(a)+z.mid+bm;
      const txt=z.pre.slice(0,a)+"( )"+z.post.slice(bm.length);
      const ds=shuffle(CARDS.filter(x=>x!==c&&x.p===c.p&&TK_LV[x.l]&&Math.abs(TK_LV[x.l]-lv)<=1&&sp(x)&&!/[,(]/.test(sp(x)))).map(x=>sp(x)).filter((v,i,arr)=>v!==w&&arr.indexOf(v)===i).slice(0,3);
      if(ds.length<3)continue;
      out.push({lv,sec:"읽기",q:"( )에 들어갈 말의 기본형을 고르십시오.",text:txt,o:[w,...ds],ex:`${word} → ${w} : ${biT(c)}. Phrase : ${c.z||c.y||""}${c.z&&c.y&&c.z!==c.y?" ("+c.y+")":""}`,src:"card"})}
    else{const bi=x=>x.z&&x.y&&x.z!==x.y?x.z+" ‖ "+x.y:(x.z||x.y),tr=bi(c);if(!tr)continue;
      const ds=shuffle(CARDS.filter(x=>x!==c&&x.x&&(x.z||x.y)&&TK_LV[x.l]===lv)).map(bi).filter(v=>v!==tr).slice(0,3);if(ds.length<3)continue;
      out.push({lv,sec:"듣기",q:"들은 문장의 뜻으로 알맞은 것을 고르십시오.",lines:[["남",c.x]],o:[tr,...ds],ex:`${c.x} = ${tr.replace(" ‖ "," · ")}`,src:"card"})}}
  return out}

/* ---- composition d'un test ---- */
function tkBuild(mode){const items=[];
  for(let lv=1;lv<=6;lv++){const bank=shuffle(TOPIK_BANK.filter(x=>x.lv===lv)),L=bank.filter(x=>x.sec==="듣기"),R=bank.filter(x=>x.sec==="읽기");
    if(mode==="quick")items.push(L[0],R[0]);
    else{const auto=lv<=4?tkCardItems(lv,2):[],need=5-auto.length,nl=Math.min(L.length,lv<=4?1:2);items.push(...L.slice(0,nl),...R.slice(0,need-nl),...auto)}}
  return items.filter(Boolean).map(x=>{const ord=shuffle([0,1,2,3]);return Object.assign({},x,{o:ord.map(i=>x.o[i]),a:ord.indexOf(0)})})
    .sort((a,b)=>a.lv-b.lv||(a.sec===b.sec?0:a.sec==="듣기"?-1:1))}
function tkPlay(it,then){stopAudio();const L=it.lines||[];let i=0;const nx=()=>{if(i>=L.length){if(then)then();return}const [w,t]=L[i++];speak(t,w==="여"?"sunhi":"injoon",()=>setTimeout(nx,350))};nx()}

/* ---- résultat ---- */
function tkScore(items,ans){const per={};let pts=0,max=0;
  items.forEach((it,i)=>{const p=per[it.lv]||(per[it.lv]={ok:0,n:0});p.n++;const ok=ans[i]===it.a;if(ok)p.ok++;pts+=ok?it.lv:0;max+=it.lv});
  let lv=0;for(let l=1;l<=6;l++){const p=per[l];if(p&&p.ok/p.n>=.6)lv=l;else break}
  const sec={};items.forEach((it,i)=>{const q=sec[it.sec]||(sec[it.sec]={ok:0,n:0});q.n++;if(ans[i]===it.a)q.ok++});
  return {lv,per,sec,score:Math.round(300*pts/max)}}

/* ---- vues ---- */
function vTopik(s){const st=tkState(),b=st.best;
  if(s.run){tkRun(s);return}
  if(s.res){tkResult(s);return}
  const last=st.h.slice(-6).reverse();
  const rw=[1,2,3,4,5,6].map(l=>{const its=SHOP.filter(x=>x[5]&&x[5].topik===l);return `<div class="tkrw${b>=l?" ok":""}"><b>${l}급</b><span>+${TK_COINS[l]-TK_COINS[l-1]} ${COIN}${its.length?" · "+its.map(x=>x[2]).join(", "):""}</span><i>${b>=l?"✓":"🔒"}</i></div>`}).join("");
  $("#view").innerHTML=`${backBtn()}<h1>모의 TOPIK · Test de niveau<small>Des questions originales au format du TOPIK : 듣기 (écoute) et 읽기 (lecture), du 1급 au 6급. Ton niveau débloque des 엽전 et des objets exclusifs pour 까치.</small></h1>
  <section class="tkbest"><div class="tkbadge${b?" on":""}">${b?`<b>${b}</b><span>급</span>`:"?"}</div><div><b>${b?TK_NAME(b):"Pas encore de niveau"}</b><p class="count">${b?TK_DESC[b]:"Fais un premier test pour situer ton niveau."}</p></div></section>
  <div class="tkmodes">
   <button class="tkmode" data-tk="quick"><b>⚡ 빠른 테스트</b><span>Test rapide · 12 questions · ≈ 6 min</span><small>2 par niveau, pour se situer</small></button>
   <button class="tkmode main" data-tk="full"><b>📝 모의고사</b><span>Test complet · 30 questions · ≈ 20 min</span><small>5 par niveau, plus fiable · questions qui changent à chaque fois</small></button></div>
  <section><h2><span class="ko">보상</span> · Récompenses par niveau</h2><div class="tkrws">${rw}</div></section>
  ${last.length?`<section><h2><span class="ko">기록</span> · Tes derniers tests</h2>${last.map(x=>`<div class="qrow"><span class="qi">${x.lv||"–"}</span><span class="qt">${new Date(x.t).toLocaleDateString("fr-FR",{day:"numeric",month:"long"})} · ${x.m==="quick"?"test rapide":"test complet"}<span class="pb"><i style="width:${x.score/3}%"></i></span></span><span class="qr">${x.score} / 300 · ${x.lv?x.lv+"급":"—"}</span></div>`).join("")}</section>`:""}
  <p class="count">Comme au vrai TOPIK, chaque dialogue s'écoute deux fois au plus, et les réponses ne sont données qu'à la fin. Barème indicatif : un niveau est validé avec au moins 60 % de bonnes réponses à ce niveau et à tous ceux en dessous.</p>`}
function tkRun(s){const r=s.run,it=r.items[r.i],n=r.items.length,sel=r.ans[r.i];
  const lis=it.sec==="듣기",pl=r.plays[r.i]||0;
  $("#view").innerHTML=`<div class="tkrun"><div class="tktop"><button class="mini" data-act="tk-quit">✕ 그만 · Arrêter</button><span>${it.sec==="듣기"?"🎧 듣기":"📖 읽기"} · ${r.i+1} / ${n}</span><span class="count">${mmss(Date.now()-r.t0)}</span></div>
  <div class="spbar">${r.items.map((x,i)=>`<i class="${i<r.i?"on":i===r.i?"cur":""}"></i>`).join("")}</div>
  <div class="tkq"><p class="tkqn"><b>${r.i+1}.</b> ${esc(it.q)}</p>
   ${lis?`<div class="tklisten"><button class="earbtn${pl>=2?" off":""}" data-act="tk-play" ${pl>=2?"disabled":""}>🔊</button><span>${pl>=2?"Écouté deux fois":pl?"Tu peux réécouter une fois":"Écoute…"}</span></div>`:`<div class="tktext ko">${esc(it.text).replace(/\n/g,"<br>").replace(/&lt;u&gt;/g,"<u>").replace(/&lt;\/u&gt;/g,"</u>")}</div>`}
   <div class="tkopts">${it.o.map((o,j)=>`<button class="opt${sel===j?" pick":""}" data-tko="${j}"><span class="tkn">${"①②③④"[j]}</span><span class="ko">${o.includes(" ‖ ")?esc(o.split(" ‖ ")[0])+`<span class="en">${esc(o.split(" ‖ ")[1])}</span>`:esc(o)}</span></button>`).join("")}</div></div>
  <button class="btn big" data-act="tk-next" ${sel==null?"disabled":""}>${r.i+1<n?"다음 · Question suivante":"제출 · Rendre la copie"}</button></div>`;
  if(lis&&!pl&&!r.auto[r.i]){r.auto[r.i]=1;r.plays[r.i]=1;setTimeout(()=>{if(cur()===s)tkPlay(it,()=>{if(cur()===s){s.keepScroll=true;render();s.keepScroll=false}})},500)}}
function tkResult(s){const R=s.res,b=tkState().best,items=R.items,ans=R.ans,sc=R.sc,up=R.up;
  $("#view").innerHTML=`${backBtn()}<div class="stepscr">${kkachi(sc.lv?"cheer":"idle",120)}
  <h1>${sc.lv?`${sc.lv}급!`:"아직 1급 전이에요"}<small>${sc.lv?TK_NAME(sc.lv)+" · "+TK_DESC[sc.lv]:"Pas encore le 1급 : refais le test après quelques séances."}</small></h1>
  <div class="tkscore"><b>${sc.score}</b><span>/ 300</span></div>
  ${up?`<div class="badge pop">🎓 Nouveau niveau : ${sc.lv}급 · +${TK_COINS[sc.lv]-TK_COINS[R.prev]} ${COIN}${SHOP.some(x=>x[5]&&x[5].topik&&x[5].topik>R.prev&&x[5].topik<=sc.lv)?" · nouveaux objets dans la boutique !":""}</div>`:b>sc.lv?`<p class="count">Ton meilleur niveau reste ${b}급.</p>`:""}</div>
  <section><h2><span class="ko">수준별</span> · Par niveau</h2><div class="tklv">${[1,2,3,4,5,6].map(l=>{const p=sc.per[l];if(!p)return "";const r=p.ok/p.n;return `<div class="${r>=.6?"ok":""}"><b>${l}급</b><span class="pb"><i style="width:${100*r}%"></i></span><span>${p.ok}/${p.n}</span></div>`}).join("")}</div>
  <p class="count">${Object.entries(sc.sec).map(([k,v])=>`${k==="듣기"?"🎧 듣기 écoute":"📖 읽기 lecture"} : ${v.ok}/${v.n}`).join(" · ")}</p></section>
  <div class="actions"><button class="btn" data-act="room">🛍️ 상점 · Boutique</button><button class="btn ghost" data-act="tk-again">다시 · Refaire un test</button></div>
  <section><h2><span class="ko">오답 노트</span> · Corrigé (${items.filter((x,i)=>ans[i]!==x.a).length} erreur${items.filter((x,i)=>ans[i]!==x.a).length>1?"s":""})</h2>
  ${items.map((it,i)=>ans[i]===it.a?"":`<div class="tkrev"><p class="count">${it.lv}급 · ${it.sec} · ${esc(it.q)}</p>${it.lines?`<p class="ko">${it.lines.map(([w,t])=>`<b>${w}</b> ${esc(t)}`).join("<br>")} <button class="mini" data-tkplay="${i}">🔊</button></p>`:`<p class="ko">${esc(it.text).replace(/\n/g,"<br>").replace(/&lt;\/?u&gt;/g,"")}</p>`}
   <p><span class="bad">✗ ${esc(it.o[ans[i]]||"—")}</span><br><span class="good">✓ ${esc(it.o[it.a])}</span></p><p class="count">${esc(it.ex||"")}</p></div>`).join("")||`<p class="intro">Aucune erreur. 완벽해요!</p>`}</section>`;
  if(s.fresh){s.fresh=0;confetti(up?150:60);sfx(up?"fanfare":"step")}}
document.addEventListener("click",e=>{const t=e.target,s=cur();if(s.v!=="topik")return;
  const m=t.closest("[data-tk]");if(m){e.stopPropagation();const items=tkBuild(m.dataset.tk);s.run={mode:m.dataset.tk,items,i:0,ans:[],plays:{},auto:{},t0:Date.now()};s.res=null;render();return}
  const o=t.closest("[data-tko]");if(o&&s.run){e.stopPropagation();s.run.ans[s.run.i]=+o.dataset.tko;s.keepScroll=true;render();s.keepScroll=false;return}
  const pp=t.closest("[data-tkplay]");if(pp&&s.res){e.stopPropagation();tkPlay(s.res.items[+pp.dataset.tkplay]);return}
  const a=t.closest("[data-act]");if(!a)return;const act=a.dataset.act;
  if(act==="tk-play"&&s.run){e.stopPropagation();const r=s.run;if((r.plays[r.i]||0)>=2)return;r.plays[r.i]=(r.plays[r.i]||0)+1;tkPlay(r.items[r.i]);s.keepScroll=true;render();s.keepScroll=false;return}
  if(act==="tk-next"&&s.run){e.stopPropagation();const r=s.run;if(r.ans[r.i]==null)return;stopAudio();
    if(r.i+1<r.items.length){r.i++;render();$("#main").scrollTop=0;return}
    const sc=tkScore(r.items,r.ans),st=tkState(),prev=st.best;st.h.push({t:Date.now(),m:r.mode,lv:sc.lv,score:sc.score,secs:Math.round((Date.now()-r.t0)/1000)});
    const up=sc.lv>prev;if(up)st.best=sc.lv;save();s.res={items:r.items,ans:r.ans,sc,up,prev};s.run=null;s.fresh=1;render();$("#main").scrollTop=0;return}
  if(act==="tk-quit"&&s.run){e.stopPropagation();stopAudio();s.run=null;render();return}
  if(act==="tk-again"){e.stopPropagation();s.res=null;render();return}
},true);
