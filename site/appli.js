/* Robustesse et confort « vraie appli » : erreurs, sauvegarde de sécurité, stockage durable, installation, réseau. */

// Une erreur imprévue ne doit jamais figer l'appli : on le dit sobrement, sans bloquer.
let lastErrToast=0;
function softErr(){const n=Date.now();if(n-lastErrToast<15000)return;lastErrToast=n;try{syToast("Petit souci d'affichage. Si ça se répète, recharge l'appli.")}catch(e){}}
window.addEventListener("error",e=>{if(e&&e.message&&/ResizeObserver|Script error/.test(e.message))return;softErr()});
window.addEventListener("unhandledrejection",e=>{const m=String(e&&e.reason&&e.reason.message||e&&e.reason||"");if(/AbortError|NotAllowedError|play\(\)|The operation was aborted|Load failed|Failed to fetch|NetworkError/i.test(m))return;softErr()});

// Stockage : demander à ne pas être effacé par le navigateur, et prévenir s'il est inutilisable (navigation privée).
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
try{localStorage.setItem("hgn-test","1");localStorage.removeItem("hgn-test")}catch(e){setTimeout(()=>{try{syToast("Ta progression ne peut pas être enregistrée ici (navigation privée ?).")}catch(x){}},1500)}

// Dernier état enregistré au moment où l'on quitte l'écran.
function flushNow(){try{localStorage.setItem("hgn-srs",JSON.stringify(S))}catch(e){}}
window.addEventListener("pagehide",flushNow);
document.addEventListener("visibilitychange",()=>{if(document.hidden)flushNow()});

// Réseau : on dit simplement que tout continue de marcher hors ligne.
window.addEventListener("offline",()=>{try{syToast("Hors ligne : tout continue de marcher, la synchro reprendra au retour du réseau.")}catch(e){}});
window.addEventListener("online",()=>{try{syToast("De retour en ligne.")}catch(e){}});
if(navigator.onLine===false)setTimeout(()=>{try{syToast("Hors ligne : tout continue de marcher.")}catch(e){}},1200);

// Installation comme appli (Android / ordinateur : bouton natif ; iPhone : mode d'emploi).
let DEFERRED=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();DEFERRED=e;if(cur().v==="accueil"&&document.querySelector("[data-ap=install]")==null)try{render()}catch(x){}});
window.addEventListener("appinstalled",()=>{DEFERRED=null;try{syToast("Appli installée.")}catch(e){}});
const isStandalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){return false}};

function bakDate(){const t=+localStorage.getItem("hgn-srs-bak-t")||0;return t?new Date(t).toLocaleString("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""}
function appRows(){let h="";
  try{
    h+=lockRows();
    if(!isStandalone()){
      if(DEFERRED)h+=`<div class="setrow"><span>Installer sur cet appareil comme une appli</span><button class="mini" data-ap="install">Installer</button></div>`;
      else if(/iphone|ipad/i.test(navigator.userAgent))h+=`<p class="count">Pour l'avoir comme une appli : bouton Partager de Safari, puis « Sur l'écran d'accueil ».</p>`;
    }
    const d=bakDate();
    h+=`<div class="setrow"><span>Sauvegarde automatique${d?" · "+d:""}</span><button class="mini" data-crash="restore">Restaurer</button></div>
    <p class="count">Une copie de ta progression est gardée sur cet appareil, toutes les 10 minutes et une fois par jour. Utile si quelque chose se passe mal.</p>`;
  }catch(e){}
  return h}

// Boutons de l'écran de secours et de la restauration (deux temps pour éviter les erreurs).
function restoreBackup(){
  const cands=["hgn-srs-bak","hgn-srs-bak-d"].map(k=>{try{const r=JSON.parse(localStorage.getItem(k)||"null");return r&&r.c?r:null}catch(e){return null}}).filter(Boolean);
  if(!cands.length)return false;
  const r=cands.sort((a,b)=>Object.keys(b.c).length-Object.keys(a.c).length)[0]; // la copie qui contient le plus de cartes
  S=Object.assign({c:{},log:{},cfg:{nw:10,auto:true}},r);S.cfg=Object.assign({nw:10,auto:true},S.cfg||{});
  try{localStorage.setItem("hgn-srs",JSON.stringify(S))}catch(e){}
  return true}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-crash],[data-ap]");if(!b)return;
  const c=b.dataset.crash,a=b.dataset.ap;
  if(a==="install"){if(DEFERRED){const d=DEFERRED;DEFERRED=null;d.prompt();d.userChoice.finally(()=>{try{render()}catch(x){}})}return}
  if(c==="home"){stack=[{v:"accueil"}];render();return}
  if(c==="reload"){location.reload();return}
  if(c==="restore"){
    if(b.dataset.sure!=="1"){b.dataset.sure="1";b.dataset.was=b.textContent;b.textContent="Confirmer ? (revient à la dernière copie)";setTimeout(()=>{if(b.isConnected){b.dataset.sure="";b.textContent=b.dataset.was}},5000);return}
    if(restoreBackup()){b.textContent="Restauré. Rechargement…";setTimeout(()=>location.reload(),500)}else b.textContent="Aucune sauvegarde disponible pour l'instant."}
});

/* Verrou par code (facultatif) : sans le code, personne ne peut, sur cet appareil, changer la synchronisation,
   coller une autre progression, restaurer une sauvegarde ni envoyer de PDF vers GitHub.
   Le code n'est jamais stocké en clair (empreinte SHA-256 salée). Déverrouillé 10 min après saisie. */
const LOCKK="hgn-lock";let UNLOCK_UNTIL=0,LOCKFAIL=0,LOCKWAIT=0;
function lockOn(){try{return !!JSON.parse(localStorage.getItem(LOCKK)||"null")}catch(e){return false}}
async function pinHash(pin,salt){const d=new TextEncoder().encode(salt+":"+pin);const h=await crypto.subtle.digest("SHA-256",d);return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function pinOk(pin){try{const o=JSON.parse(localStorage.getItem(LOCKK)||"null");return !!o&&o.h===await pinHash(pin,o.s)}catch(e){return false}}
async function pinSet(pin){const s=crypto.getRandomValues(new Uint32Array(2)).join("-");localStorage.setItem(LOCKK,JSON.stringify({s,h:await pinHash(pin,s)}))}
const SENSITIVE='[data-act="sync-cfg"],[data-act="sync-save"],[data-act="sync-off"],[data-act="import"],[data-act="import-ok"],[data-crash="restore"],label[for="pdfin"],#pdfin,[data-lock="off"],[data-lock="change"]';
function pinSheet(title,cb){
  const o=document.createElement("div");o.className="pinov";
  o.innerHTML=`<form class="pinbox"><b>🔒 ${title}</b><input type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Code" aria-label="Code"><p class="count" id="pinmsg"></p><div class="actions"><button type="button" class="mini" data-pin="x">Annuler</button><button class="btn">OK</button></div></form>`;
  document.body.appendChild(o);const i=o.querySelector("input");setTimeout(()=>{try{i.focus()}catch(e){}},50);
  const close=()=>o.remove();o.querySelector('[data-pin="x"]').onclick=close;o.onclick=e=>{if(e.target===o)close()};
  o.querySelector("form").onsubmit=async e=>{e.preventDefault();const m=o.querySelector("#pinmsg");const r=await cb(i.value.trim(),m);if(r)close();else{i.value="";i.focus()}};
}
function askUnlock(then){
  pinSheet("Code de l'appli",async(pin,m)=>{
    if(Date.now()<LOCKWAIT){m.textContent="Trop d'essais. Réessaie dans une minute.";return false}
    if(await pinOk(pin)){LOCKFAIL=0;UNLOCK_UNTIL=Date.now()+600000;then();return true}
    if(++LOCKFAIL>=5){LOCKFAIL=0;LOCKWAIT=Date.now()+60000}
    m.textContent="Code incorrect.";return false})}
// Interception avant les autres gestionnaires (phase de capture).
document.addEventListener("click",e=>{
  const el=e.target.closest&&e.target.closest(SENSITIVE);if(!el)return;
  if(el.dataset.lock==="off"||el.dataset.lock==="change"){e.preventDefault();e.stopImmediatePropagation();
    askUnlock(()=>{if(el.dataset.lock==="off"){localStorage.removeItem(LOCKK);syToast("Verrou retiré.");try{render()}catch(x){}}else newPin()});return}
  if(!lockOn()||Date.now()<UNLOCK_UNTIL)return;
  e.preventDefault();e.stopImmediatePropagation();
  askUnlock(()=>{const t=el.tagName==="LABEL"?document.getElementById(el.htmlFor):el;if(t)t.click()});
},true);
function newPin(){pinSheet("Choisis un code (4 chiffres ou plus)",async(pin,m)=>{
  if(!/^\d{4,12}$/.test(pin)){m.textContent="4 à 12 chiffres.";return false}
  pinSheet("Retape le code",async(p2,m2)=>{if(p2!==pin){m2.textContent="Les deux codes sont différents.";return false}
    await pinSet(pin);UNLOCK_UNTIL=Date.now()+600000;syToast("🔒 Verrou activé sur cet appareil.");try{render()}catch(x){}return true});return true})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-lock="on"]');if(b)newPin()});
function lockRows(){return lockOn()
  ?`<div class="setrow"><span>🔒 Verrou par code · activé</span><span class="stepper"><button class="mini" data-lock="change">Changer</button><button class="mini" data-lock="off">Retirer</button></span></div><p class="count">Le code est demandé pour régler la synchronisation, coller une autre progression, restaurer une sauvegarde ou envoyer un PDF.</p>`
  :`<div class="setrow"><span>🔓 Verrou par code</span><button class="mini" data-lock="on">Activer</button></div><p class="count">Facultatif : empêche quelqu'un qui a ton appareil en main de modifier ta synchronisation ou tes envois.</p>`}

// Réglages de la série de cartes repliés derrière ⚙︎ (moins d'encombrement), ouverts à la demande.
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sopt]");if(!b)return;
  const s=cur();s.optsOpen=!s.optsOpen;b.setAttribute("aria-expanded",s.optsOpen);const o=b.nextElementSibling;if(o)o.classList.toggle("open",s.optsOpen)});

// Vibrations légères sur Android (iPhone ne les permet pas sur le web), avec les sons de l'appli.
const VIB={tap:6,next:10,ok:14,good:14,coin:12,step:[12,40,18],streak:[15,50,25,50,35],fanfare:[20,60,30,60,45],buy:[10,30,10],chirp:8,ko:[35,45,35],bad:[35,45,35],err:[35,45,35]};
try{if(typeof sfx==="function"&&navigator.vibrate){const _sfx=sfx;sfx=function(n){try{if((typeof sfxOn!=="function"||sfxOn())&&S.cfg.vib!==false){const k=Object.keys(VIB).find(x=>String(n).startsWith(x));if(k)navigator.vibrate(VIB[k])}}catch(e){}return _sfx.apply(this,arguments)}}}catch(e){}

/* Ordinateur (≥ 1100 px) : accueil sur 2 colonnes, la séance au centre et une colonne à droite
   (oiseau, village, voyage, boutique, quêtes, chiffres). Sur téléphone, rien ne change. */
const DESK=matchMedia("(min-width:1100px)");
function deskLayout(){if(!DESK.matches||cur().v!=="accueil")return;const v=document.getElementById("view");if(!v||v.querySelector(".hgrid"))return;
  const head=v.querySelector("header.top"),grid=document.createElement("div"),main=document.createElement("div"),side=document.createElement("aside");
  grid.className="hgrid";main.className="hmain";side.className="hside";
  for(const sel of [".world",".quests",".kpis"]){const n=v.querySelector(":scope > "+sel);if(n)side.appendChild(n)}
  [...v.children].forEach(n=>{if(n!==head)main.appendChild(n)});
  grid.append(main,side);v.appendChild(grid)}
try{DESK.addEventListener("change",()=>{try{render()}catch(e){}})}catch(e){}

// Réglage du plafond de révisions par jour.
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-maxrev]");if(!b)return;e.stopPropagation();
  S.cfg.maxrev=+b.dataset.maxrev;save();const s=cur();s.keepScroll=true;render();s.keepScroll=false;try{syToast(S.cfg.maxrev?`Au plus ${S.cfg.maxrev} révisions par jour.`:"Révisions sans limite.")}catch(x){}},true);
