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
