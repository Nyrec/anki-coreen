/* ---------- 까치의 방 · monnaie 엽전, boutique, garde-robe, quêtes, succès, niveau ----------
   Les 엽전 (pièces anciennes) gagnés sont recalculés à partir du journal S.log, des lectures et des succès :
   rien à synchroniser en plus, et impossible d'en perdre en changeant d'appareil. Les achats sont dans S.shop. */
const COIN="🪙";
function shop(){S.shop=S.shop||{};const o=S.shop;o.own=o.own||{};o.wear=o.wear||{};o.fz=o.fz||{};o.fzb=o.fzb||0;o.dbl=o.dbl||{};o.boxed=o.boxed||{};o.box=o.box||0;o.deco=o.deco||{};o.rr=o.rr||{};o.paid=o.paid||{};o.gift=o.gift||{};o.offb=o.offb||{};return o}
function mergeShop(a,b){a=a||{};b=b||{};const o={own:Object.assign({},b.own||{},a.own||{}),fz:Object.assign({},b.fz||{},a.fz||{}),fzb:Math.max(a.fzb||0,b.fzb||0),dbl:Object.assign({},b.dbl||{},a.dbl||{}),boxed:Object.assign({},b.boxed||{},a.boxed||{}),box:Math.max(a.box||0,b.box||0),rr:Object.assign({},b.rr||{},a.rr||{}),offb:Object.assign({},b.offb||{},a.offb||{}),paid:Object.assign({},b.paid||{},a.paid||{}),gift:Object.assign({},b.gift||{},a.gift||{})};for(const k in (b.rr||{}))o.rr[k]=Math.max(o.rr[k]||0,b.rr[k]);
  const A=(a.wu||0)>=(b.wu||0)?a:b;o.wear=Object.assign({},A.wear||{});if(A.form)o.form=A.form;o.lvb=Object.assign({},b.lvb||{},a.lvb||{});if(a.seenLv!=null||b.seenLv!=null)o.seenLv=Math.max(a.seenLv||0,b.seenLv||0);if(a.seenSt!=null||b.seenSt!=null)o.seenSt=Math.max(a.seenSt||0,b.seenSt||0);o.deco=Object.assign({},A.deco||{});o.wu=A.wu||0;return o}

/* ---- catalogue : [id, emplacement, coréen, français, prix, condition] ---- */
const SLOTS={head:["머리","Tête"],eyes:["눈","Yeux"],neck:["목","Cou"],body:["몸","Tenue"],hand:["손","Dans la main"],pet:["친구","Compagnon"],seat:["자리","Sous les pattes"],aura:["효과","Effet magique"],skin:["깃털","Plumage"],bg:["배경","Décor de l'accueil"],suit:["스킨","Skins complets"],vscene:["마을","Décor du village"],title:["칭호","Titre affiché"],theme:["테마","Couleurs du site"],deco:["가구","Meubles de la chambre"],dance:["춤","Danse de 까치"],item:["아이템","Objets utiles"]};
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
 ["santa","head","산타 모자","Bonnet de Père Noël",120,null,1],
 ["bunny","head","토끼 귀","Oreilles de lapin",180,null,1],
 ["phones","head","헤드폰","Casque audio",220,{ach:"pod3"},1],
 ["flowers","head","화관","Couronne de fleurs",260,null,1],
 ["chef","head","요리사 모자","Toque de chef",240,null,1],
 ["bow","head","리본","Gros nœud",110,null,1],
 ["hearts","eyes","하트 안경","Lunettes cœur",200,null,1],
 ["goggles","eyes","스키 고글","Masque de ski",260,null,1],
 ["monocle","eyes","외알 안경","Monocle",350,{sk:7},1],
 ["tie","neck","넥타이","Cravate",160,null,1],
 ["bell","neck","방울","Collier à grelot",140,null,1],
 ["pearls","neck","진주 목걸이","Collier de perles",380,null,1],
 ["jersey","body","축구 유니폼","Maillot de foot rouge n° 7",350,null,1],
 ["suit","body","정장","Costume du lundi matin",450,null,1],
 ["dobok","body","도복","Dobok de taekwondo",400,{ach:"combo10"},1],
 ["puffer","body","패딩","Doudoune",380,null,1],
 ["raincoat","body","우비","Ciré jaune",280,null,1],
 ["umbrella","hand","우산","Parapluie",160,null,1],
 ["balloon","hand","풍선","Ballon",90,null,1],
 ["fan","hand","태극선","Éventail taegeuk",260,null,1],
 ["tteok","hand","떡볶이","Gobelet de tteokbokki",220,null,1],
 ["bungeo","hand","붕어빵","Bungeoppang",150,null,1],
 ["phone","hand","스마트폰","Smartphone",300,null,1],
 ["cat","pet","고양이","Chat roux",500,null,1],
 ["jindo","pet","진돗개","Chiot jindo",600,{sk:7},1],
 ["rabbit","pet","토끼","Lapin",450,null,1],
 ["chick","pet","병아리","Poussin",300,null,1],
 ["tiger","pet","아기 호랑이","Bébé tigre",1200,{sk:30},1],
 ["cushion","seat","방석","Coussin brodé",200,null,1],
 ["cloud","seat","구름","Petit nuage",450,null,1],
 ["skate","seat","스케이트보드","Skateboard",350,null,1],
 ["podium","seat","시상대","Podium doré",900,{ach:"cards100"},1],
 ["a-hearts","aura","하트","Petits cœurs",300,null,1],
 ["a-notes","aura","음표","Notes de musique",300,{ach:"talk50"},1],
 ["a-hangul","aura","한글","Lettres coréennes qui volent",500,null,1],
 ["a-stars","aura","반짝","Étincelles",400,{sk:7},1],
 ["gold","skin","금빛","Pie dorée",1500,{sk:30},1],
 ["snow","skin","눈꽃","Pie des neiges",700,null,1],
 ["pink","skin","분홍","Pie rose",600,null,1],
 ["night","skin","밤하늘","Pie de minuit",800,{sk:14},1],
 ["mint","skin","민트","Pie menthe",600,null,1],
 ["bg-autumn","bg","단풍","Feuilles d'érable",600,null,1],
 ["bg-rain","bg","비","Pluie douce",350,null,1],
 ["bg-lanterns","bg","연등","Lanternes de lotus",800,{sk:7},1],
 ["bg-fireworks","bg","불꽃놀이","Feu d'artifice",1000,{sk:14},1],
 ["bg-aurora","bg","오로라","Aurore boréale",1200,{sk:30},1],
 ["hapgyeok","head","합격 머리띠","Bandeau « 합격 » (reçu !)",100,{topik:1},1],
 ["pencil","hand","연필","Crayon de l'examen",120,{topik:2},1],
 ["gwajam","body","과잠","Blouson d'université coréenne",450,{topik:3},1],
 ["brush","hand","붓","Pinceau de calligraphie",300,{topik:4},1],
 ["geumgwan","head","금관","Couronne d'or de Silla",900,{topik:5},1],
 ["yongpo","body","용포","Robe royale",1200,{topik:6},1],
 ["bg-palace","bg","경복궁","Gyeongbokgung au clair de lune",1500,{topik:6},1],
 ["cap","head","야구 모자","Casquette de baseball",140,null,1],
 ["wizard","head","마법사 모자","Chapeau de magicien",350,{ach:"hours10"},1],
 ["sunflower","head","해바라기 핀","Barrette tournesol",90,null,1],
 ["bananamilk","hand","바나나 우유","Lait à la banane",130,null,1],
 ["hotteok","hand","호떡","Hotteok tout chaud",140,null,1],
 ["kimbap","hand","김밥","Rondelle de kimbap",110,null,1],
 ["rose","hand","장미","Rose rouge",160,null,1],
 ["guitar","hand","기타","Guitare",420,null,1],
 ["selfie","hand","셀카봉","Perche à selfie",200,null,1],
 ["penguin","pet","펭귄","Pingouin",550,null,1],
 ["squirrel","pet","다람쥐","Écureuil",400,null,1],
 ["turtle","pet","거북이","Tortue",350,null,1],
 ["panda","pet","판다","Bébé panda",900,{sk:14},1],
 ["duckboat","seat","오리배","Pédalo canard du Han",700,null,1],
 ["a-snow","aura","눈송이","Flocons",300,null,1],
 ["a-butterfly","aura","나비","Papillons",450,null,1],
 ["bg-hangang","bg","한강 야경","Séoul la nuit depuis le Han",1100,{sk:7},1],
 ["bg-sea","bg","바다","Vagues de la mer de l'Est",700,null,1],
 ["bg-canola","bg","유채꽃","Champs de colza de Jeju",800,null,1],
 ["t-newbie","title","새내기","Petit nouveau",50,null,1],
 ["t-hunter","title","단어 사냥꾼","Chasseur de mots",150,{ach:"cards10"},1],
 ["t-talker","title","수다쟁이","Grand bavard",200,{ach:"talk50"},1],
 ["t-bookworm","title","책벌레","Rat de bibliothèque",200,{ach:"read5"},1],
 ["t-flame","title","불꽃 수호자","Gardien de la flamme",250,{sk:7},1],
 ["t-combo","title","콤보 장인","Maître du combo",250,{ach:"combo10"},1],
 ["t-butler","title","까치 집사","Majordome de 까치",300,null,1],
 ["t-exam","title","시험의 신","Dieu des examens",400,{topik:3},1],
 ["t-doctor","title","한국어 박사","Docteur en coréen",800,{topik:5},1],
 ["th-sakura","theme","벚꽃 테마","Rose cerisier",400,null,1],
 ["th-hanok","theme","한옥 테마","Bois de hanok",400,null,1],
 ["th-forest","theme","숲 테마","Forêt de bambous",400,null,1],
 ["th-sunset","theme","노을 테마","Coucher de soleil",500,{sk:7},1],
 ["th-royal","theme","궁궐 테마","Pourpre royal",700,{topik:4},1],
 ["d-plant","deco","화분","Plante verte",120,null,1],
 ["d-books","deco","책장","Bibliothèque",200,null,1],
 ["d-lamp","deco","스탠드","Lampe de bureau",150,null,1],
 ["d-poster","deco","화이팅 포스터","Poster « 화이팅 ! »",180,null,1],
 ["d-window","deco","창문","Fenêtre sur la lune",300,null,1],
 ["d-lantern","deco","청사초롱","Lanterne cheongsachorong",260,null,1],
 ["d-screen","deco","병풍","Paravent traditionnel",500,{sk:7},1],
 ["d-rug","deco","전통 러그","Tapis brodé",220,null,1],
 ["dc-spin","dance","빙글빙글","Toupie",200,null,1],
 ["dc-flip","dance","공중제비","Salto arrière",350,{ach:"combo10"},1],
 ["dc-wiggle","dance","씰룩씰룩","Tortillement",150,null,1],
 ["dc-moon","dance","문워크","Moonwalk",400,{sk:7},1],
 ["antlers","head","루돌프 뿔","Bois de renne",200,{season:"xmas"},1],
 ["gift","hand","선물 상자","Paquet cadeau",150,{season:"xmas"},1],
 ["sled","seat","썰매","Traîneau",800,{season:"xmas"},1],
 ["d-tree","deco","크리스마스 트리","Sapin de Noël",350,{season:"xmas"},1],
 ["bg-xmas","bg","크리스마스 밤","Nuit de Noël",600,{season:"xmas"},1],
 ["bokjumeoni","hand","복주머니","Bourse porte-bonheur",150,{season:"seollal"},1],
 ["tteokguk","hand","떡국","Soupe de nouvel an",120,{season:"seollal"},1],
 ["saekdong","body","색동 한복","Hanbok aux manches arc-en-ciel",500,{season:"seollal"},1],
 ["cherrybranch","hand","벚꽃 가지","Branche de cerisier",180,{season:"spring"},1],
 ["songpyeon","hand","송편","Songpyeon de Chuseok",130,{season:"chuseok"},1],
 ["d-fullmoon","deco","보름달","Pleine lune de Chuseok",400,{season:"chuseok"},1],
 ["sk-astro","suit","우주비행사","Skin astronaute",1200,{lv:8},1],
 ["sk-ninja","suit","닌자","Skin ninja",900,null,1],
 ["sk-pirate","suit","해적","Skin pirate",900,null,1],
 ["sk-idol","suit","아이돌","Skin idole de K-pop",1000,{sk:7},1],
 ["sk-knight","suit","기사","Skin chevalier",1100,{topik:2},1],
 ["sk-robot","suit","로봇","Skin robot",1300,{lv:10},1],
 ["sk-hwarang","suit","화랑","Skin hwarang, jeune guerrier de Silla",1500,{lv:13},1],
 ["vs-winter","vscene","겨울 마을","Village sous la neige",500,null,1],
 ["vs-autumn","vscene","가을 마을","Village d'automne",500,null,1],
 ["vs-night","vscene","밤 마을","Village de nuit aux lanternes",700,{sk:7},1],
 ["vs-cherry","vscene","벚꽃 마을","Village aux cerisiers",800,null,1],
 ["reroll","item","주사위","Relancer les quêtes du jour (3 fois par jour au plus)",75,null,1],
 ["freeze","item","얼음","Joker de série",150,null],
 ["double","item","두 배","Journée double : tous les 엽전 du jour × 2",250,null,1],
 ["mystery","item","행운 상자","Boîte surprise : un objet au hasard",300,null,1]];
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
 santa:`<path d="M52 30 Q58 5 84 10 Q100 15 105 33 L95 30 Q86 20 72 20 Q60 21 52 30Z" fill="#d23a55"/><rect x="47" y="27" width="50" height="9" rx="4.5" fill="#fff"/><circle cx="105" cy="35" r="5.5" fill="#fff"/>`,
 bunny:`<g transform="rotate(-14 62 14)"><ellipse cx="62" cy="6" rx="6" ry="17" fill="#fff" stroke="#e3e3e3"/><ellipse cx="62" cy="7" rx="2.8" ry="11" fill="#ffc0cf"/></g><g transform="rotate(14 82 14)"><ellipse cx="82" cy="6" rx="6" ry="17" fill="#fff" stroke="#e3e3e3"/><ellipse cx="82" cy="7" rx="2.8" ry="11" fill="#ffc0cf"/></g>`,
 phones:`<path d="M52 40 Q52 15 72 15 Q92 15 92 40" stroke="#222" stroke-width="5" fill="none"/><rect x="46" y="33" width="11" height="17" rx="5" fill="#d23a55"/><rect x="88" y="33" width="10" height="17" rx="5" fill="#d23a55"/>`,
 flowers:`${[[55,28,"#ff8fb1"],[62,22,"#ffd166"],[72,19,"#fff"],[82,22,"#ff8fb1"],[89,28,"#ffd166"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="#e7a0b5" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.8" fill="#f2a33a"/>`).join("")}<path d="M53 31 Q72 22 91 31" stroke="#3f9b5a" stroke-width="2" fill="none"/>`,
 chef:`<rect x="57" y="15" width="30" height="12" fill="#fff" stroke="#ddd"/><circle cx="61" cy="10" r="8.5" fill="#fff" stroke="#ddd"/><circle cx="72" cy="6" r="9.5" fill="#fff" stroke="#ddd"/><circle cx="83" cy="10" r="8.5" fill="#fff" stroke="#ddd"/><rect x="58" y="13" width="28" height="6" fill="#fff"/>`,
 bow:`<path d="M84 21 l-11 -8 v15 z M84 21 l11 -8 v15z" fill="#ff8fb1"/><circle cx="84" cy="21" r="3.2" fill="#e55a86"/>`,
 hearts:`<path d="M79 46 l-9 -9 a5 5 0 0 1 9 -6 a5 5 0 0 1 9 6z" fill="#ff4d79" opacity=".92"/><path d="M70 36 L56 33" stroke="#ff4d79" stroke-width="2.2"/><path d="M75 35 l2 -2" stroke="#fff" stroke-width="1.5" opacity=".7"/>`,
 goggles:`<path d="M66 36 L51 34" stroke="#333" stroke-width="5"/><rect x="65" y="29" width="30" height="15" rx="7.5" fill="#ffb347" stroke="#333" stroke-width="2.2"/><path d="M70 33 l9 -2" stroke="#fff" stroke-width="2.2" opacity=".7"/>`,
 monocle:`<circle cx="79" cy="37" r="8.5" fill="rgba(255,255,255,.15)" stroke="#c99318" stroke-width="2.2"/><path d="M79 45.5 q-4 14 -13 20" stroke="#c99318" stroke-width="1.2" fill="none"/>`,
 tie:`<path d="M71 56 l-4.5 4 l4.5 3.5 l4.5 -3.5z M71 63 l-4.5 23 l4.5 5 l4.5 -5z" fill="#2c4f9e"/><path d="M67.6 71 l7 -2 M67 78 l7.5 -2" stroke="#fff" stroke-width="1.3" opacity=".5"/>`,
 bell:`<path d="M53 56 Q72 66 91 56" stroke="#d23a55" stroke-width="4.5" fill="none"/><circle cx="72" cy="66" r="5" fill="#f6c84c" stroke="#c99318" stroke-width="1.2"/><path d="M69 67 h6" stroke="#8a5a00" stroke-width="1.2"/>`,
 pearls:`${Array.from({length:11},(_,i)=>{const a=Math.PI*(.12+.76*i/10),x=72-20*Math.cos(a),y=54+11*Math.sin(a);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#fffaf0" stroke="#d8cfc0" stroke-width=".6"/>`}).join("")}`,
 jersey:`<path d="M37 60 Q60 49 88 57 Q95 72 90 90 Q70 100 48 94 Q35 80 37 60Z" fill="#c8102e"/><path d="M62 55 L72 64 L83 56" stroke="#fff" stroke-width="3" fill="none"/><text x="69" y="86" font-size="17" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif">7</text>`,
 suit:`<path d="M37 60 Q60 49 88 57 Q95 72 90 90 Q70 100 48 94 Q35 80 37 60Z" fill="#26324a"/><path d="M61 55 L72 82 L85 57 Z" fill="#fff"/><path d="M72 61 l-3 3 3 15 3 -15z" fill="#d23a55"/><circle cx="66" cy="89" r="1.6" fill="#8899bb"/>`,
 dobok:`<path d="M37 60 Q60 49 88 57 Q95 72 90 90 Q70 100 48 94 Q35 80 37 60Z" fill="#fbfbfb" stroke="#ddd"/><path d="M60 55 L73 80 L87 58" stroke="#111" stroke-width="4" fill="none"/><path d="M33 82 Q62 94 92 82 L92 88 Q62 100 33 88 Z" fill="#d23a55"/>`,
 puffer:`<path d="M35 60 Q60 47 89 56 Q97 72 92 91 Q70 102 47 95 Q33 80 35 60Z" fill="#3f7fd8"/><path d="M38 70 Q63 78 92 70 M37 81 Q63 90 93 81" stroke="#2c62b0" stroke-width="2" fill="none"/><path d="M72 55 V96" stroke="#ddd" stroke-width="2"/>`,
 raincoat:`<path d="M35 60 Q60 47 89 56 Q97 72 92 92 Q70 102 47 96 Q33 80 35 60Z" fill="#ffd23f"/><circle cx="72" cy="68" r="2" fill="#333"/><circle cx="72" cy="78" r="2" fill="#333"/><circle cx="72" cy="88" r="2" fill="#333"/>`,
 umbrella:`<path d="M6 54 Q26 24 46 54 Q41 50 36 54 Q31 50 26 54 Q21 50 16 54 Q11 50 6 54Z" fill="#2e8b6e"/><path d="M26 54 V90 q0 5 -5 5" stroke="#333" stroke-width="2.2" fill="none"/><path d="M26 30 v-4" stroke="#333" stroke-width="2"/>`,
 balloon:`<path d="M40 86 Q30 68 23 52" stroke="#888" stroke-width="1"/><g class="kw-float"><ellipse cx="22" cy="38" rx="12" ry="14" fill="#ff5a7a"/><path d="M18 31 q2 -5 7 -5" stroke="#fff" stroke-width="2.2" opacity=".6" fill="none"/><path d="M20 52 l2 -1 2 1z" fill="#ff5a7a"/></g>`,
 fan:`<path d="M30 90 L22 60" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="50" r="14" fill="#cd2e3a"/><path d="M6 50 a14 14 0 0 0 28 0 a7 7 0 0 1 -14 0 a7 7 0 0 0 -14 0z" fill="#0047a0"/><path d="M6 50 a14 14 0 0 1 28 0" fill="none" stroke="#f6c84c" stroke-width="1.2"/>`,
 tteok:`<path d="M24 76 h20 l-3 20 h-14 z" fill="#fff" stroke="#ccc"/>${[0,1,2,3].map(i=>`<rect x="${27+i*4}" y="${66+i%2*3}" width="3.4" height="14" rx="1.6" fill="#e0452f"/>`).join("")}<path d="M24 79 h20" stroke="#e0452f" stroke-width="3"/><path d="M40 64 l6 -10" stroke="#c9a46b" stroke-width="1.6"/>`,
 bungeo:`<g transform="rotate(-20 30 84)"><path d="M14 84 Q22 72 38 78 L46 72 L44 84 L46 96 L38 90 Q22 96 14 84Z" fill="#d99a3d" stroke="#a86a1e" stroke-width="1.2"/><circle cx="20" cy="82" r="1.6" fill="#5a3a10"/><path d="M26 80 q3 4 0 8 M31 80 q3 4 0 8" stroke="#a86a1e" stroke-width="1" fill="none"/></g>`,
 phone:`<g transform="rotate(-12 30 82)"><rect x="20" y="66" width="18" height="30" rx="3.5" fill="#222"/><rect x="22" y="69" width="14" height="23" rx="1.5" fill="#7fd1ff"/><text x="29" y="84" font-size="8" text-anchor="middle" fill="#0047a0" font-weight="700">한</text></g>`,
 cat:`<g class="kw-pet"><path d="M120 108 q8 -2 6 -14" stroke="#e08a2e" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="110" cy="104" rx="10" ry="9" fill="#f29b38"/><circle cx="110" cy="90" r="8" fill="#f29b38"/><path d="M103 86 l1 -8 5 5z M117 86 l-1 -8 -5 5z" fill="#f29b38"/><circle cx="107" cy="90" r="1.3" fill="#222"/><circle cx="113" cy="90" r="1.3" fill="#222"/><path d="M109 93 l1 1 1 -1" stroke="#222" stroke-width=".8" fill="none"/><path d="M104 100 q2 3 0 6 M116 100 q-2 3 0 6" stroke="#d27a20" stroke-width="1.2" fill="none"/></g>`,
 jindo:`<g class="kw-pet"><path d="M121 100 q7 -6 3 -14" stroke="#f3efe6" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="110" cy="104" rx="10" ry="9" fill="#f7f3ea" stroke="#e2dccd"/><circle cx="110" cy="89" r="8.5" fill="#f7f3ea" stroke="#e2dccd"/><path d="M103 84 l0 -8 6 4z M117 84 l0 -8 -6 4z" fill="#f7f3ea" stroke="#e2dccd"/><circle cx="107" cy="88" r="1.3" fill="#222"/><circle cx="113" cy="88" r="1.3" fill="#222"/><ellipse cx="110" cy="92.5" rx="2" ry="1.4" fill="#222"/><path d="M110 95 q0 3 2 3" stroke="#ff8fa3" stroke-width="1.6" fill="none"/></g>`,
 rabbit:`<g class="kw-pet"><ellipse cx="110" cy="104" rx="9" ry="8" fill="#fff" stroke="#e3e3e3"/><circle cx="110" cy="92" r="7" fill="#fff" stroke="#e3e3e3"/><ellipse cx="106" cy="78" rx="2.6" ry="9" fill="#fff" stroke="#e3e3e3"/><ellipse cx="114" cy="78" rx="2.6" ry="9" fill="#fff" stroke="#e3e3e3"/><circle cx="107.5" cy="91" r="1.2" fill="#222"/><circle cx="112.5" cy="91" r="1.2" fill="#222"/><circle cx="110" cy="94" r="1" fill="#ff8fa3"/><circle cx="118" cy="106" r="3" fill="#fff" stroke="#e3e3e3"/></g>`,
 chick:`<g class="kw-pet"><circle cx="110" cy="102" r="10" fill="#ffd84d"/><path d="M118 100 l6 -2 -2 5z" fill="#f29b38"/><circle cx="114" cy="98" r="1.4" fill="#222"/><path d="M104 102 q-4 -2 -4 4" stroke="#e8b923" stroke-width="2" fill="none"/><path d="M106 112 v3 M112 112 v3" stroke="#f29b38" stroke-width="1.8"/><path d="M108 92 q2 -4 4 0" stroke="#ffd84d" stroke-width="2" fill="none"/></g>`,
 tiger:`<g class="kw-pet"><path d="M120 108 q9 -4 6 -15" stroke="#f08a24" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="110" cy="104" rx="11" ry="9" fill="#f5952f"/><circle cx="110" cy="89" r="9" fill="#f5952f"/><circle cx="103" cy="82" r="3" fill="#f5952f"/><circle cx="117" cy="82" r="3" fill="#f5952f"/><path d="M104 85 l3 2 M116 85 l-3 2 M110 81 v4 M101 101 l4 1 M119 101 l-4 1 M106 108 l1 -3 M114 108 l-1 -3" stroke="#3a2410" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="110" cy="93" rx="4.5" ry="3" fill="#fff4e6"/><circle cx="106.5" cy="88" r="1.3" fill="#222"/><circle cx="113.5" cy="88" r="1.3" fill="#222"/><circle cx="110" cy="91.5" r="1" fill="#222"/></g>`,
 cushion:`<ellipse cx="60" cy="110" rx="32" ry="7" fill="#c8102e"/><ellipse cx="60" cy="108" rx="28" ry="5" fill="#e0454f"/><path d="M40 108 h40" stroke="#f6c84c" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="29" cy="111" r="2" fill="#f6c84c"/><circle cx="91" cy="111" r="2" fill="#f6c84c"/>`,
 cloud:`<g class="kw-float"><ellipse cx="60" cy="110" rx="32" ry="7" fill="#fff"/><circle cx="42" cy="106" r="8" fill="#fff"/><circle cx="58" cy="103" r="10" fill="#fff"/><circle cx="76" cy="105" r="8" fill="#fff"/></g>`,
 skate:`<rect x="30" y="106" width="60" height="5" rx="2.5" fill="#d23a55"/><circle cx="40" cy="114" r="3.5" fill="#333"/><circle cx="80" cy="114" r="3.5" fill="#333"/><path d="M34 106 h52" stroke="#ff9db0" stroke-width="1.2"/>`,
 podium:`<rect x="34" y="106" width="52" height="14" fill="#f6c84c" stroke="#c99318" stroke-width="1.5"/><text x="60" y="117" font-size="10" text-anchor="middle" fill="#8a5a00" font-weight="800">1</text>`,
 "a-hearts":`${[[14,30,0],[104,20,.8],[20,78,1.6],[108,70,2.4]].map(([x,y,d])=>`<text x="${x}" y="${y}" class="kw-fl" style="animation-delay:${d}s" font-size="12" fill="#ff4d79">♥</text>`).join("")}`,
 "a-notes":`${[[12,34,"♪",0],[104,22,"♫",.7],[18,82,"♩",1.4],[106,74,"♪",2.1]].map(([x,y,c,d])=>`<text x="${x}" y="${y}" class="kw-fl" style="animation-delay:${d}s" font-size="14" fill="#7e57c2">${c}</text>`).join("")}`,
 "a-hangul":`${[[10,32,"가",0],[100,18,"한",.6],[14,80,"ㅎ",1.2],[104,72,"글",1.8],[52,4,"ㄱ",2.4]].map(([x,y,c,d])=>`<text x="${x}" y="${y}" class="kw-fl" style="animation-delay:${d}s" font-size="13" font-weight="700" fill="#2c4f9e">${c}</text>`).join("")}`,
 "a-stars":`${[[14,28,0],[102,16,.5],[24,74,1],[110,66,1.5],[58,2,2]].map(([x,y,d])=>`<text x="${x}" y="${y}" class="kw-tw" style="animation-delay:${d}s" font-size="12" fill="#f2b33d">✦</text>`).join("")}`,
 hapgyeok:`<path d="M50 31 Q72 19 94 31 L94 39 Q72 27 50 39Z" fill="#fff" stroke="#d8d8d8" stroke-width=".8"/><text x="72" y="34.5" font-size="7.5" text-anchor="middle" fill="#d23a55" font-weight="800">합격</text><path d="M51 36 l-8 7 M51 36 l-9 1" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
 pencil:`<g transform="rotate(-32 30 80)"><rect x="26" y="58" width="7" height="34" fill="#f6c84c" stroke="#c99318" stroke-width=".6"/><polygon points="26,92 33,92 29.5,101" fill="#f1d3a1"/><polygon points="28.2,98 30.8,98 29.5,101" fill="#333"/><rect x="26" y="53" width="7" height="6" rx="1" fill="#ff8fa3"/></g>`,
 gwajam:`<path d="M37 60 Q60 49 88 57 Q95 72 90 90 Q70 100 48 94 Q35 80 37 60Z" fill="#1f2f5a"/><path d="M37 60 Q36 76 41 90" stroke="#f4efe6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M72 57 V96" stroke="#f4efe6" stroke-width="1.6" stroke-dasharray="2 3"/><text x="61" y="82" font-size="14" font-weight="800" fill="#f4efe6" text-anchor="middle" font-family="Georgia,serif">K</text><path d="M60 55 Q72 62 86 57" stroke="#d23a55" stroke-width="2.4" fill="none"/>`,
 brush:`<g transform="rotate(-28 30 80)"><rect x="27" y="52" width="5.5" height="36" rx="2.5" fill="#7a4a24"/><rect x="26.5" y="84" width="6.5" height="4" fill="#c99318"/><path d="M26.5 88 h6.5 l1.2 6 q-4.4 9 -8.9 0z" fill="#1b1b1b"/></g>`,
 geumgwan:`<rect x="52" y="22" width="40" height="7" rx="1" fill="#f6c84c" stroke="#c99318" stroke-width="1"/>${[58,72,86].map(x=>`<path d="M${x} 22 V5 M${x} 16 h-4 v-4 M${x} 11 h4 v-4" stroke="#f6c84c" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`).join("")}${[56,64,72,80,88].map((x,i)=>`<circle cx="${x}" cy="${31+i%2*2}" r="1.8" fill="${i%2?"#3f9b5a":"#f6c84c"}"/>`).join("")}<path d="M54 29 q-2 10 1 16 M90 29 q2 10 -1 16" stroke="#f6c84c" stroke-width="1.4" fill="none"/>`,
 yongpo:`<path d="M35 60 Q60 48 89 56 Q97 72 92 92 Q70 102 47 96 Q33 80 35 60Z" fill="#b3122f"/><path d="M60 55 L72 78 L86 58" stroke="#f6c84c" stroke-width="2.4" fill="none"/><circle cx="68" cy="82" r="9.5" fill="#f6c84c" stroke="#c99318"/><path d="M62 82 q3 -7 7 -3 q3 3 6 -2 M63 86 q5 2 10 -2" stroke="#b3122f" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M38 86 Q62 96 90 86" stroke="#f6c84c" stroke-width="3" fill="none"/>`,
 cap:`<path d="M52 31 Q52 13 72 13 Q92 13 92 31Z" fill="#2c4f9e"/><path d="M88 29 Q104 27 109 34 L90 34Z" fill="#1f3a78"/><circle cx="72" cy="13" r="2.2" fill="#fff"/><text x="68" y="28" font-size="10" fill="#fff" font-weight="800" text-anchor="middle" font-family="Georgia,serif">K</text>`,
 wizard:`<path d="M51 30 L76 -8 L93 30Z" fill="#4b2a85"/><ellipse cx="72" cy="30" rx="27" ry="5.5" fill="#3a1f6b"/><text x="66" y="21" font-size="9" fill="#f6c84c">★</text><text x="77" y="11" font-size="6" fill="#f6c84c">✦</text>`,
 sunflower:`${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="${(60+5*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(25+5*Math.sin(a*Math.PI/180)).toFixed(1)}" rx="3" ry="1.8" fill="#f6c84c" transform="rotate(${a} ${(60+5*Math.cos(a*Math.PI/180)).toFixed(1)} ${(25+5*Math.sin(a*Math.PI/180)).toFixed(1)})"/>`).join("")}<circle cx="60" cy="25" r="3.2" fill="#7a4a24"/>`,
 bananamilk:`<path d="M24 72 h16 v4 q5 4 5 11 v8 q0 4 -4 4 h-18 q-4 0 -4 -4 v-8 q0 -7 5 -11z" fill="#fbe58a" stroke="#d9b740" stroke-width="1"/><rect x="25" y="67" width="14" height="6" rx="1.5" fill="#2f8f4e"/><path d="M33 67 l6 -10" stroke="#d23a55" stroke-width="1.8"/><path d="M26 86 q6 -4 12 0" stroke="#d9b740" stroke-width="1.6" fill="none"/>`,
 hotteok:`<path d="M18 84 h24 l-3 12 h-18z" fill="#fff" stroke="#ccc"/><ellipse cx="30" cy="82" rx="13" ry="8" fill="#c98a3e" stroke="#9a6224"/><path d="M22 80 q8 -5 16 0" stroke="#7a4512" stroke-width="1.5" fill="none"/><path d="M27 72 q2 -4 0 -7 M33 72 q2 -4 0 -7" stroke="#ccc" stroke-width="1.2" fill="none" class="kw-steam"/>`,
 kimbap:`<circle cx="30" cy="84" r="11" fill="#1b2a1b"/><circle cx="30" cy="84" r="8.5" fill="#fff"/><circle cx="28" cy="82" r="2.2" fill="#f2a33a"/><circle cx="32.5" cy="85" r="2.2" fill="#3f9b5a"/><circle cx="28.5" cy="87" r="1.8" fill="#d23a55"/><circle cx="33" cy="81.5" r="1.6" fill="#f6d84c"/>`,
 rose:`<path d="M40 88 Q34 74 30 60" stroke="#2e7d32" stroke-width="2.2" fill="none"/><path d="M33 72 q-6 -2 -8 2 q5 2 8 -2" fill="#3f9b5a"/><circle cx="29" cy="56" r="6.5" fill="#d23a55"/><path d="M25 55 q4 -4 8 0 q-4 3 -8 0" stroke="#a3203a" stroke-width="1.2" fill="none"/>`,
 guitar:`<g transform="rotate(-35 28 84)"><rect x="26" y="46" width="5" height="30" fill="#5a3a1a"/><rect x="25" y="42" width="7" height="6" rx="1.5" fill="#3a2410"/><ellipse cx="28.5" cy="82" rx="10" ry="8" fill="#d98e3a"/><ellipse cx="28.5" cy="92" rx="12" ry="9" fill="#d98e3a"/><circle cx="28.5" cy="86" r="3" fill="#3a2410"/><path d="M27 50 v40 M30 50 v40" stroke="#eee" stroke-width=".4"/></g>`,
 selfie:`<path d="M40 86 L12 30" stroke="#333" stroke-width="2.2"/><rect x="2" y="16" width="16" height="24" rx="3" fill="#222" transform="rotate(-25 10 28)"/><rect x="4.5" y="19" width="11" height="17" rx="1.5" fill="#7fd1ff" transform="rotate(-25 10 28)"/>`,
 penguin:`<g class="kw-pet"><ellipse cx="110" cy="100" rx="10" ry="13" fill="#1b2233"/><ellipse cx="110" cy="103" rx="6.5" ry="9" fill="#fff"/><circle cx="107" cy="93" r="1.3" fill="#fff"/><circle cx="113" cy="93" r="1.3" fill="#fff"/><path d="M108 96 l2 3 2 -3z" fill="#f29b38"/><path d="M105 113 h4 M111 113 h4" stroke="#f29b38" stroke-width="2.2" stroke-linecap="round"/></g>`,
 squirrel:`<g class="kw-pet"><path d="M118 108 Q132 96 122 82 Q116 76 114 86 Q122 92 114 104Z" fill="#b5652b"/><ellipse cx="108" cy="104" rx="8" ry="8" fill="#c9783a"/><circle cx="106" cy="93" r="6.5" fill="#c9783a"/><path d="M102 88 l0 -5 3 3z" fill="#c9783a"/><circle cx="104" cy="92" r="1.2" fill="#222"/><ellipse cx="107" cy="104" rx="4" ry="5" fill="#f1d3a1"/><circle cx="103" cy="101" r="2.2" fill="#8a5a2b"/></g>`,
 turtle:`<g class="kw-pet"><ellipse cx="110" cy="106" rx="13" ry="8" fill="#3f9b5a"/><path d="M102 104 l4 -4 4 4 4 -4 4 4" stroke="#2e7d4a" stroke-width="1.4" fill="none"/><circle cx="124" cy="104" r="4.5" fill="#8bc98a"/><circle cx="125.5" cy="103" r="1" fill="#222"/><ellipse cx="102" cy="112" rx="3" ry="2" fill="#8bc98a"/><ellipse cx="117" cy="112" rx="3" ry="2" fill="#8bc98a"/></g>`,
 panda:`<g class="kw-pet"><ellipse cx="110" cy="104" rx="10" ry="9" fill="#fff" stroke="#ddd"/><circle cx="110" cy="90" r="8" fill="#fff" stroke="#ddd"/><circle cx="103.5" cy="84" r="3" fill="#222"/><circle cx="116.5" cy="84" r="3" fill="#222"/><ellipse cx="106.5" cy="90" rx="2.4" ry="3" fill="#222"/><ellipse cx="113.5" cy="90" rx="2.4" ry="3" fill="#222"/><circle cx="106.8" cy="89.5" r=".9" fill="#fff"/><circle cx="113.2" cy="89.5" r=".9" fill="#fff"/><ellipse cx="110" cy="94" rx="1.6" ry="1.1" fill="#222"/><ellipse cx="102" cy="104" rx="3.5" ry="5" fill="#222"/><ellipse cx="118" cy="104" rx="3.5" ry="5" fill="#222"/></g>`,
 duckboat:`<path d="M24 104 h66 q2 10 -10 14 h-48 q-12 -4 -8 -14z" fill="#ffd23f" stroke="#e0a800" stroke-width="1.2"/><circle cx="94" cy="96" r="8" fill="#ffd23f" stroke="#e0a800" stroke-width="1.2"/><path d="M100 96 l8 2 -8 2z" fill="#f29b38"/><circle cx="96" cy="94" r="1.3" fill="#222"/><path d="M18 118 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0" stroke="#7fb8ff" stroke-width="2" fill="none" class="kw-float"/>`,
 "a-snow":`${[[12,30,0],[104,18,.7],[18,80,1.4],[108,72,2.1],[56,4,2.8]].map(([x,y,d])=>`<text x="${x}" y="${y}" class="kw-fl" style="animation-delay:${d}s" font-size="12" fill="#cfe6ff">❄</text>`).join("")}`,
 "a-butterfly":`${[[14,34,0,"#ff8fb1"],[104,22,1,"#7fd1ff"],[22,82,2,"#f6c84c"]].map(([x,y,d,c])=>`<g class="kw-bf" style="animation-delay:${d}s"><path d="M${x} ${y} q-6 -7 -8 0 q2 6 8 0 q6 -7 8 0 q-2 6 -8 0" fill="${c}"/></g>`).join("")}`,
 antlers:`<path d="M60 22 q-4 -10 -10 -14 M56 14 l-6 -2 M64 22 q2 -12 -2 -18" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M84 22 q4 -10 10 -14 M88 14 l6 -2 M80 22 q-2 -12 2 -18" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="104" cy="45" r="4.5" fill="#e0242f"/>`,
 gift:`<rect x="16" y="74" width="26" height="22" rx="2" fill="#d23a55"/><rect x="27" y="74" width="4" height="22" fill="#f6c84c"/><rect x="16" y="82" width="26" height="4" fill="#f6c84c"/><path d="M29 74 q-9 -9 -12 -2 q3 4 12 2 q9 -9 12 -2 q-3 4 -12 2" fill="#f6c84c"/>`,
 sled:`<path d="M22 106 h70 q8 0 8 -8" stroke="#c99318" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="26" y="96" width="62" height="10" rx="3" fill="#d23a55"/><path d="M34 106 v6 M80 106 v6" stroke="#c99318" stroke-width="2.5"/><path d="M18 114 h80 q10 0 12 -8" stroke="#c99318" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 bokjumeoni:`<path d="M20 78 q-4 18 10 20 q14 -2 10 -20 z" fill="#d23a55"/><path d="M20 78 q10 -6 20 0" stroke="#f6c84c" stroke-width="3" fill="none"/><path d="M30 72 v6" stroke="#f6c84c" stroke-width="2"/><text x="30" y="92" font-size="9" text-anchor="middle" fill="#f6c84c" font-weight="800">福</text>`,
 tteokguk:`<path d="M14 80 h32 q-2 16 -16 16 q-14 0 -16 -16z" fill="#f4efe6" stroke="#ccc"/><ellipse cx="30" cy="80" rx="16" ry="4" fill="#fffdf6"/><ellipse cx="25" cy="80" rx="4" ry="2" fill="#fff" stroke="#ddd"/><ellipse cx="34" cy="79.5" rx="4" ry="2" fill="#fff" stroke="#ddd"/><path d="M29 78 l3 -1" stroke="#3f9b5a" stroke-width="1.5"/><path d="M26 72 q2 -4 0 -7 M33 72 q2 -4 0 -7" stroke="#ccc" stroke-width="1.2" fill="none" class="kw-steam"/>`,
 saekdong:`<path d="M37 60 Q60 49 88 57 Q95 72 90 90 Q70 100 48 94 Q35 80 37 60Z" fill="#fff4f6"/>${["#e0242f","#f2a33a","#f6d84c","#3f9b5a","#2c62b0","#7e57c2"].map((c,i)=>`<path d="M${38+i*0} ${64+i*5} q4 2 8 0" stroke="${c}" stroke-width="5" fill="none"/>`).join("")}<path d="M60 55 L73 80 L87 58" stroke="#d23a55" stroke-width="4" fill="none"/><path d="M73 80 q-6 10 -2 18" stroke="#d23a55" stroke-width="3" fill="none"/>`,
 cherrybranch:`<path d="M40 88 Q28 70 14 56" stroke="#6b4226" stroke-width="2.5" fill="none" stroke-linecap="round"/>${[[16,56],[22,62],[28,70],[18,66],[30,62]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#ffb3cb"/><circle cx="${x}" cy="${y}" r="1.2" fill="#e55a86"/>`).join("")}`,
 songpyeon:`${[[24,86,"#fff"],[33,84,"#a8d58a"],[29,92,"#ffb3cb"]].map(([x,y,c])=>`<path d="M${x-6} ${y} q6 -9 12 0 q-6 4 -12 0z" fill="${c}" stroke="#ddd" stroke-width=".8"/>`).join("")}`,
 "sk-astro":`<path d="M30 60 Q60 46 92 58 Q98 76 92 94 Q70 104 46 98 Q30 84 30 60Z" fill="#f4f6fa" stroke="#c9ced8" stroke-width="1.5"/><rect x="58" y="70" width="18" height="12" rx="2" fill="#2c4f9e"/><circle cx="62" cy="76" r="1.6" fill="#e0242f"/><circle cx="67" cy="76" r="1.6" fill="#f6c84c"/><circle cx="72" cy="76" r="1.6" fill="#3fd29a"/><rect x="22" y="62" width="12" height="26" rx="4" fill="#c9ced8"/><circle cx="72" cy="40" r="28" fill="rgba(170,215,255,.28)" stroke="#e4e8ef" stroke-width="3.5"/><path d="M56 24 q8 -6 18 -4" stroke="#fff" stroke-width="3" opacity=".8" fill="none"/>`,
 "sk-ninja":`<path d="M32 60 Q60 48 90 57 Q96 74 91 92 Q70 102 47 96 Q32 82 32 60Z" fill="#2b2f3a"/><path d="M34 80 Q62 92 92 80" stroke="#d23a55" stroke-width="5" fill="none"/><path d="M51 32 Q72 26 93 32 L93 43 Q72 37 51 43Z" fill="#2b2f3a"/><path d="M51 34 l-12 -6 M51 37 l-13 2" stroke="#d23a55" stroke-width="3.5" stroke-linecap="round"/><path d="M28 86 l6 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2z" fill="#9aa3b2"/>`,
 "sk-pirate":`<path d="M32 60 Q60 48 90 57 Q96 74 91 92 Q70 102 47 96 Q32 82 32 60Z" fill="#b3122f"/><path d="M60 56 L72 76 L86 58" stroke="#f6c84c" stroke-width="2.5" fill="none"/><circle cx="66" cy="84" r="2" fill="#f6c84c"/><circle cx="66" cy="92" r="2" fill="#f6c84c"/><path d="M46 24 Q72 0 98 24 Q72 18 46 24Z" fill="#1b1b1b"/><path d="M50 24 Q72 30 94 24" stroke="#1b1b1b" stroke-width="5" fill="none"/><text x="72" y="17" font-size="8" text-anchor="middle" fill="#fff">☠</text><circle cx="79" cy="37" r="7" fill="#111"/><path d="M58 30 L86 42" stroke="#111" stroke-width="1.6"/>`,
 "sk-idol":`<path d="M32 60 Q60 48 90 57 Q96 74 91 92 Q70 102 47 96 Q32 82 32 60Z" fill="#7e57c2"/>${Array.from({length:14},(_,i)=>`<circle cx="${40+(i*7)%46}" cy="${62+(i*11)%32}" r="1.3" fill="#fff" opacity=".85" class="kw-tw" style="animation-delay:${(i%5)*.3}s"/>`).join("")}<path d="M60 56 L72 76 L86 58" stroke="#ffd6f0" stroke-width="3" fill="none"/><path d="M52 40 Q52 16 72 16 Q92 16 92 40" stroke="#e0e0e0" stroke-width="3" fill="none"/><rect x="88" y="34" width="7" height="12" rx="3" fill="#e0e0e0"/><path d="M92 46 Q94 54 100 52" stroke="#e0e0e0" stroke-width="2" fill="none"/><circle cx="101" cy="51" r="2.6" fill="#333"/><text x="10" y="30" class="kk-spark">✦</text><text x="104" y="84" class="kk-spark kk-s2">✦</text>`,
 "sk-knight":`<path d="M30 60 Q60 46 92 57 Q98 74 92 93 Q70 104 46 98 Q30 84 30 60Z" fill="#c9ced8" stroke="#8a919e" stroke-width="1.5"/><path d="M40 70 Q62 78 90 70 M38 82 Q62 92 92 82" stroke="#8a919e" stroke-width="2" fill="none"/><path d="M50 40 Q50 15 72 15 Q94 15 94 40 L94 46 L50 46Z" fill="#d7dbe2" stroke="#8a919e" stroke-width="1.5"/><rect x="66" y="33" width="28" height="5" rx="2" fill="#2b2f3a"/><path d="M72 15 q-4 -12 8 -14 q-6 6 2 12" fill="#d23a55"/><path d="M14 70 h20 v18 q-10 10 -20 0z" fill="#2c4f9e" stroke="#c9ced8" stroke-width="2"/><path d="M24 72 v20 M16 80 h16" stroke="#f6c84c" stroke-width="2"/>`,
 "sk-robot":`<rect x="34" y="56" width="58" height="42" rx="10" fill="#9aa3b2" stroke="#6d7585" stroke-width="1.5"/><rect x="46" y="66" width="30" height="18" rx="3" fill="#2b2f3a"/><path d="M50 72 h6 M58 72 h4 M64 72 h8 M50 78 h12" stroke="#3fd29a" stroke-width="2"/>${[[38,60],[88,60],[38,94],[88,94]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#6d7585"/>`).join("")}<rect x="52" y="20" width="42" height="38" rx="10" fill="#b4bcc9" stroke="#6d7585" stroke-width="1.5"/><rect x="66" y="32" width="24" height="8" rx="4" fill="#111"/><rect x="70" y="34" width="16" height="4" rx="2" fill="#7fd1ff" class="kw-tw"/><path d="M73 20 v-10" stroke="#6d7585" stroke-width="2"/><circle cx="73" cy="8" r="3.2" fill="#e0242f" class="kw-tw"/>`,
 "sk-hwarang":`<path d="M32 60 Q60 48 90 57 Q96 74 91 92 Q70 102 47 96 Q32 82 32 60Z" fill="#2e8b6e"/><path d="M60 56 L72 78 L86 58" stroke="#f6c84c" stroke-width="3" fill="none"/><path d="M36 82 Q62 94 92 82" stroke="#b3122f" stroke-width="4.5" fill="none"/><path d="M52 30 Q72 22 92 30 L90 36 Q72 29 54 36Z" fill="#f6c84c"/><path d="M60 26 q-4 -16 6 -20 q-2 10 2 14 q2 -12 10 -14 q-4 10 -2 18" fill="#b3122f"/><path d="M98 98 L110 40" stroke="#c9ced8" stroke-width="3" stroke-linecap="round"/><path d="M96 100 h6" stroke="#7a4a24" stroke-width="4"/>`,
 mic:`<rect x="96.5" y="58" width="6" height="18" rx="2.5" fill="#2b2f3a"/><circle cx="99.5" cy="55" r="6.5" fill="#9aa3b2"/><path d="M95 53 h9 M95 56 h9" stroke="#6d7585" stroke-width="1"/>`};
function kkWearNow(){return (S.shop&&S.shop.wear)||{}}
function titleHTML(){const id=kkWearNow().title;return id&&ITEM[id]?` <span class="ktitle">🏷 ${ITEM[id][2]} · ${ITEM[id][3]}</span>`:""}
function applyTheme(){const b=document.body;if(!b)return;const th=kkWearNow().theme||"";[...b.classList].filter(c=>c.startsWith("th-")).forEach(c=>{if(c!==th)b.classList.remove(c)});if(th&&!b.classList.contains(th))b.classList.add(th)}
const DECO_POS={"d-plant":"left:5%;bottom:4%","d-books":"left:4%;top:12%","d-lamp":"right:6%;bottom:6%","d-poster":"left:28%;top:8%","d-window":"right:6%;top:8%","d-lantern":"right:30%;top:0","d-screen":"left:50%;bottom:14%;transform:translateX(-50%);z-index:0","d-rug":"left:50%;bottom:2%;transform:translateX(-50%);z-index:0","d-tree":"left:20%;bottom:6%","d-fullmoon":"right:22%;top:6%"};
const DECO_ART={"d-tree":`<svg viewBox="0 0 60 80" width="58"><path d="M30 4 L52 40 H40 L56 62 H4 L20 40 H8Z" fill="#2e7d4a"/><rect x="26" y="62" width="8" height="12" fill="#7a4a24"/><text x="30" y="12" font-size="12" text-anchor="middle" fill="#f6c84c">★</text>${[[22,34,"#e0242f"],[38,30,"#7fd1ff"],[30,48,"#f6c84c"],[16,56,"#ff8fb1"],[44,54,"#e0242f"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" class="kw-tw"/>`).join("")}</svg>`,
 "d-fullmoon":`<svg viewBox="0 0 60 60" width="56"><circle cx="30" cy="30" r="24" fill="#fff1b8"/><circle cx="30" cy="30" r="28" fill="rgba(255,240,180,.25)"/><circle cx="22" cy="24" r="3" fill="#f2df9a"/><circle cx="36" cy="36" r="4" fill="#f2df9a"/></svg>`,"d-plant":`<svg viewBox="0 0 40 50" width="46"><path d="M20 30 q-14 -6 -12 -22 q10 6 12 20 q2 -18 14 -24 q2 16 -12 26" fill="#3f9b5a"/><path d="M10 30 h20 l-3 18 h-14z" fill="#c9783a"/></svg>`,
 "d-books":`<svg viewBox="0 0 60 60" width="60"><rect x="2" y="2" width="56" height="56" rx="3" fill="#7a4a24"/><rect x="6" y="6" width="48" height="22" fill="#5a3418"/><rect x="6" y="32" width="48" height="22" fill="#5a3418"/>${[[8,"#d23a55"],[14,"#2c4f9e"],[20,"#f6c84c"],[26,"#3f9b5a"],[34,"#7e57c2"],[40,"#ff8fb1"]].map(([x,c],i)=>`<rect x="${x}" y="${i<4?8:34}" width="5" height="18" fill="${c}"/>`).join("")}${[[8,"#3f9b5a"],[14,"#d23a55"],[20,"#2c4f9e"]].map(([x,c])=>`<rect x="${x}" y="34" width="5" height="18" fill="${c}"/>`).join("")}</svg>`,
 "d-lamp":`<svg viewBox="0 0 40 60" width="40"><path d="M8 20 L32 20 L26 4 L14 4Z" fill="#f6c84c"/><ellipse cx="20" cy="22" rx="16" ry="10" fill="rgba(255,226,122,.35)"/><rect x="18.5" y="20" width="3" height="32" fill="#555"/><rect x="10" y="52" width="20" height="5" rx="2" fill="#555"/></svg>`,
 "d-poster":`<svg viewBox="0 0 64 46" width="70"><rect x="2" y="2" width="60" height="42" rx="2" fill="#fff8ec" stroke="#c99318" stroke-width="2"/><text x="32" y="22" font-size="11" text-anchor="middle" fill="#d23a55" font-weight="800">화이팅!</text><text x="32" y="36" font-size="7" text-anchor="middle" fill="#2c4f9e">한국어 공부</text></svg>`,
 "d-window":`<svg viewBox="0 0 60 60" width="62"><rect x="2" y="2" width="56" height="56" rx="4" fill="#13285a" stroke="#c9a46b" stroke-width="4"/><circle cx="40" cy="18" r="8" fill="#fff4c2"/><path d="M30 2 V58 M2 30 H58" stroke="#c9a46b" stroke-width="3"/><circle cx="12" cy="12" r="1" fill="#fff"/><circle cx="18" cy="44" r="1" fill="#fff"/></svg>`,
 "d-lantern":`<svg viewBox="0 0 30 60" width="30"><path d="M15 0 V8" stroke="#555"/><rect x="4" y="8" width="22" height="6" fill="#2c4f9e"/><path d="M5 14 h20 v22 h-20z" fill="#d23a55"/><path d="M5 26 h20" stroke="#2c4f9e" stroke-width="6"/><rect x="4" y="36" width="22" height="5" fill="#2c4f9e"/><path d="M10 41 v12 M15 41 v14 M20 41 v12" stroke="#f6c84c" stroke-width="1.5"/><ellipse cx="15" cy="25" rx="14" ry="16" fill="rgba(255,200,120,.25)"/></svg>`,
 "d-screen":`<svg viewBox="0 0 200 90" width="230">${[0,1,2,3,4].map(i=>`<rect x="${i*40+2}" y="2" width="36" height="86" fill="#fff8ec" stroke="#7a4a24" stroke-width="3"/>`).join("")}<path d="M10 70 q30 -40 60 -10 q30 -30 60 0 q30 -40 60 -5" stroke="#3a6b4f" stroke-width="2" fill="none"/><circle cx="160" cy="20" r="9" fill="#d23a55" opacity=".8"/></svg>`,
 "d-rug":`<svg viewBox="0 0 200 30" width="230"><ellipse cx="100" cy="15" rx="98" ry="13" fill="#b3122f"/><ellipse cx="100" cy="15" rx="84" ry="9" fill="none" stroke="#f6c84c" stroke-width="2" stroke-dasharray="6 4"/><ellipse cx="100" cy="15" rx="30" ry="5" fill="#2c4f9e"/></svg>`};
function decoHTML(over){const o=shop(),ids=Object.keys(o.deco||{}).filter(k=>o.deco[k]);if(over&&!ids.includes(over))ids.push(over);return ids.map(id=>DECO_ART[id]?`<span class="deco" style="${DECO_POS[id]}">${DECO_ART[id]}</span>`:"").join("")}
function kkW(W,slot){if(slot==="suit"){const s=W&&W.suit;return s&&ART[s]?`<g class="kw kw-${s}">${ART[s]}</g>`:""}if(W&&W.suit&&["head","eyes","body"].includes(slot))return "";const id=W&&W[slot];return id&&ART[id]?`<g class="kw kw-${id}">${ART[id]}</g>`:""}

/* ---- décors animés de la carte d'accueil ---- */
function heroBg(){const id=(kkWearNow().bg||"").replace("bg-","");if(!id)return "";let h="";const n=id==="stars"||id==="palace"?26:18;
  for(let i=0;i<n;i++){const r=(k)=>((Math.sin((i+1)*k)*10000)%1+1)%1;
    h+=`<i style="left:${(r(12.9898)*100).toFixed(1)}%;top:${id==="stars"||id==="fireflies"?(r(78.233)*92).toFixed(1)+"%":"-6%"};--d:${(6+r(4.1)*7).toFixed(2)}s;--l:${(-r(9.7)*12).toFixed(2)}s;--z:${(.6+r(3.3)*.9).toFixed(2)}"></i>`}
  // Gyeongbokgung : silhouette du palais et pleine lune sous les étoiles
  const svgs={hangang:`<span class="moon" style="right:8%;top:24%;width:32px;height:32px"></span><svg class="palace" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice"><path d="M0 120 V84 h18 v-20 h14 v12 h12 v-30 h16 v40 h10 v-16 h14 v-34 h12 v34 h8 v-24 h20 v48 h10 v-20 h12 v-40 h18 v60 h10 v-14 h14 v-30 h10 v30 h18 v-50 h16 v50 h12 v-24 h14 v44 h16 v-18 h20 v-26 h12 v52 h14 V120Z" fill="#0b1630"/><path d="M297 28 h6 v40 h-6z M296 12 h8 l-2 -8 h-4z" fill="#0b1630"/><path d="M300 28 v-16" stroke="#0b1630" stroke-width="3"/>${Array.from({length:40},(_,i)=>`<rect x="${(i*37)%390+5}" y="${70+(i*13)%40}" width="3" height="4" fill="#ffd36b" opacity="${.4+(i%3)*.2}"/>`).join("")}<rect x="0" y="108" width="400" height="12" fill="#13285a"/><path d="M0 112 h400" stroke="#ffd36b" stroke-width="1" stroke-dasharray="3 9" opacity=".5"/></svg>`,
   sea:`<svg class="palace sea" viewBox="0 0 400 80" preserveAspectRatio="none"><path class="wave w1" d="M0 30 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V80 H0Z" fill="rgba(127,209,255,.45)"/><path class="wave w2" d="M0 44 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V80 H0Z" fill="rgba(63,127,216,.7)"/></svg><span class="moon" style="right:12%;top:12%;background:radial-gradient(circle,#fff6c9,#f6c84c);width:40px;height:40px"></span>`,
   canola:`<svg class="palace" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice"><path d="M0 40 Q80 20 160 36 T320 30 T400 34 V90 H0Z" fill="#3f9b5a"/><path d="M0 56 Q100 40 200 54 T400 50 V90 H0Z" fill="#f6d84c"/>${Array.from({length:30},(_,i)=>`<circle cx="${(i*29)%400}" cy="${60+(i*7)%28}" r="${2+(i%3)}" fill="#ffe86b"/>`).join("")}</svg>`};
  svgs.xmas=`<svg class="garland" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 6 Q50 30 100 8 T200 8 T300 8 T400 6" stroke="#2e7d4a" stroke-width="3" fill="none"/>${Array.from({length:16},(_,i)=>{const x=12+i*25,y=8+Math.abs(Math.sin((x/100)*Math.PI))*14;return `<circle cx="${x}" cy="${y.toFixed(1)}" r="4" fill="${["#e0242f","#f6c84c","#7fd1ff","#3fd29a"][i%4]}" class="kw-tw" style="animation-delay:${(i%4)*.4}s"/>`}).join("")}</svg>`;
  if(svgs[id])return `<div class="bgfx bg-${id}${id==="xmas"?" bg-snow":""}" aria-hidden="true">${id==="hangang"||id==="xmas"?h:""}${svgs[id]}</div>`;
  const pal=id==="palace"?`<span class="moon"></span><svg class="palace" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice"><path d="M0 90 V70 H40 V62 H360 V70 H400 V90Z" fill="#0b1630"/><path d="M90 62 V44 H310 V62Z" fill="#0d1b3a"/><path d="M60 46 Q200 18 340 46 Q300 40 200 36 Q100 40 60 46Z" fill="#0b1630"/><path d="M120 30 Q200 4 280 30 Q250 26 200 22 Q150 26 120 30Z" fill="#0b1630"/><path d="M140 30 V44 H260 V30Z" fill="#0d1b3a"/>${[110,150,190,230,270].map(x=>`<rect x="${x}" y="48" width="16" height="14" fill="#f2b33d" opacity=".35"/>`).join("")}</svg>`:"";
  return `<div class="bgfx bg-${id==="palace"?"stars bg-palace":id}" aria-hidden="true">${h}${pal}</div>`}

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
function questsFor(d,k){const rr=k!=null?k:((S.shop&&S.shop.rr&&S.shop.rr[d])||0),ck=d+":"+rr;if(QCACHE[ck])return QCACHE[ck];let h=2166136261;for(const ch of d+(rr?"#"+rr:"")){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const pool=QPOOL.slice(),out=[];while(out.length<3){const q=pool.splice(h%pool.length,1)[0];h=Math.imul(h^(h>>>13),2246822507)>>>0;const j=h%q.n.length;h=Math.imul(h^(h>>>16),3266489909)>>>0;out.push({id:q.id,ic:q.ic,txt:q.t(q.n[j]),goal:q.n[j],r:q.r[j],v:q.v})}
  return QCACHE[ck]=out}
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
const EARN=[["Niveau TOPIK atteint au test (1급 → 6급)","100 à 500"],["도서관 Bibliothèque : histoire lue ou émission écoutée","3 à 10"],["마을회관 Maison commune : phrase dite à voix haute","1 à 3"],["Saluer un villageois (une fois par jour chacun)",3],["Bonne réponse",1],["Phrase dite à voix haute",2],["Étape de la séance finie",5],["Séance complète",15],["Histoire lue ou émission écoutée",5],["Quête du jour","10 à 25"],["Succès débloqué",25],["Palier de série (3, 7, 14, 30… jours)","× 3 le nombre de jours"],["Tampon du voyage (quiz réussi)",30],["Marché du village : récolte","15 à 50 par jour travaillé"],["Cadeau du jour de 까치","10 à 30"],["Collection complète (도감)","100 à 300"]];
let ECACHE=null;function earned(){if(ECACHE&&Date.now()-ECACHE.t<700)return ECACHE.v;const v=earnedRaw();ECACHE={t:Date.now(),v};return v}
function earnedRaw(){let n=0;const g=preset();
  const dbl=(S.shop&&S.shop.dbl)||{};
  for(const d in S.log){const L=S.log[d];let m=Math.max(0,(L[0]||0)-(L[1]||0))+2*(L[7]||0);
    if((L[2]||0)>=g[0]*6e4)m+=5;if((L[5]||0)>=g[1]*6e4)m+=5;if((L[6]||0)>=g[2]*6e4||(L[7]||0)>=6)m+=5;if(L[8])m+=15;
    const rrd=(S.shop&&S.shop.rr&&S.shop.rr[d])||0,gotQ={};
    for(let k=0;k<=rrd;k++)for(const q of questsFor(d,k))if(qVal(q,d)>=q.goal)gotQ[q.id]=Math.max(gotQ[q.id]||0,q.r);
    m+=Object.values(gotQ).reduce((x,r)=>x+r,0);
    n+=dbl[d]?2*m:m}
  n+=5*(Object.keys(S.read||{}).length+Object.keys(S.heard||{}).length);
  if(typeof vilCollected==="function")n+=vilCollected();
  if(typeof libBonus==="function")n+=libBonus()+hallBonus()+vilHiCoins(); // bibliothèque, maison commune, saluts aux villageois
  if(typeof voyCoins==="function")n+=voyCoins();
  const so=shop();n+=Object.keys(so.gift).reduce((x,d)=>x+giftAmt(d),0);n+=SETS.filter(setDone).reduce((x,st)=>x+st[4],0);
  n+=25*ACH.filter(achDone).length;n+=TK_COINS[typeof tkBest==="function"?tkBest():0]||0;const b=bestStreak();n+=MILES.filter(m=>b>=m).reduce((x,m)=>x+3*m,0);return n}
function spent(){const o=shop();return Object.keys(o.own).reduce((x,id)=>x+(ITEM[id]?(o.boxed&&o.boxed[id]?0:(o.paid[id]!=null?o.paid[id]:ITEM[id][4])):0),0)+o.fzb*ITEM.freeze[4]+Object.keys(o.dbl).length*ITEM.double[4]+(o.box||0)*ITEM.mystery[4]+Object.entries(o.rr).reduce((x,[k,n])=>x+Math.max(0,n-(typeof wellFree==="function"?wellFree(k):0)),0)*ITEM.reroll[4]+(typeof vilSpent==="function"?vilSpent():0)+offSpent()}
const balance=()=>Math.max(0,earned()-spent());
function level(){const xp=earned(),lv=Math.floor(Math.sqrt(xp/50))+1,a=50*(lv-1)**2,b=50*lv**2;return {lv,xp,p:(xp-a)/(b-a),next:b-xp}}

/* ---- joker de série 🧊 : couvre automatiquement les jours manqués (au plus 2 en réserve) ---- */
const fzLeft=()=>{const o=shop(),I=typeof innFree==="function"?innFree():{free:0,used:0};return o.fzb-(Object.keys(o.fz).length-I.used)+I.free}; // + jokers offerts par l'auberge (주막)
function applyFreeze(){const o=shop();let left=fzLeft();if(left<=0)return;const t=today();
  const gap=[];let d=t-1;while(gap.length<=left&&!activeDay(S.log[dstr(d)])&&!o.fz[dstr(d)]){gap.push(dstr(d));d--}
  if(!gap.length||gap.length>left)return;if(!activeDay(S.log[dstr(d)])&&!o.fz[dstr(d)])return; // rien à sauver avant le trou
  gap.forEach(x=>o.fz[x]=1);save();setTimeout(()=>{syToast(`🧊 Joker utilisé : ta série est sauvée (${gap.length} jour${gap.length>1?"s":""})`);sfx("streak")},800)}

/* ---- offres groupées, comme les packs des jeux mobiles : plusieurs objets moins chers ensemble ---- */
const OFFERS=[
 ["starter","🎁 시작 패키지","Pack de départ",["cap","bananamilk","d-plant","t-newbie"],200],
 ["winterpack","❄️ 겨울 패키지","Pack hiver",["beanie","scarf","puffer","a-snow","vs-winter"],900],
 ["kfood","🍢 분식 패키지","Pack street food",["tteok","kimbap","hotteok","bungeo","bananamilk"],450],
 ["seoulpack","🌃 서울 패키지","Pack Séoul by night",["bg-hangang","duckboat","coffee","phone","vs-night"],1600],
 ["builder","👷 건설 패키지","Pack bâtisseur",["hardhat","pencil","d-lamp"],350]];
function offState(of){const o=shop(),miss=of[3].filter(id=>ITEM[id]&&!o.own[id]),full=of[3].reduce((x,id)=>x+(ITEM[id]?ITEM[id][4]:0),0);
  const lk=of[3].map(id=>ITEM[id]&&!o.own[id]?lockOf(ITEM[id]):null).find(Boolean);return {miss,full,lk,bought:!!(o.offb&&o.offb[of[0]])}}
const offSpent=()=>{const o=shop();return OFFERS.reduce((x,of)=>x+(o.offb&&o.offb[of[0]]?of[4]:0),0)};
function offersHTML(s){const bal=balance();const cards=OFFERS.map(of=>{const st=offState(of);if(st.bought||!st.miss.length)return "";const save=Math.round(100*(1-of[4]/st.full));
  return `<div class="offer"><div class="offh"><b>${of[1]}</b><span>${of[2]}</span><em>−${save} %</em></div><div class="offi">${of[3].map(id=>ITEM[id]?`<span class="${shop().own[id]?"got":""}">${pvOf(ITEM[id],52)}</span>`:"").join("")}</div>
   ${st.lk?`<span class="lock">${st.lk}</span>`:`<button class="btn${bal>=of[4]?"":" ghost"}" data-offer="${of[0]}" ${bal>=of[4]?"":"disabled"}><s>${st.full}</s> ${s.confirm==="of:"+of[0]?"Confirmer ? ":""}${of[4]} ${COIN}</button>`}</div>`}).join("");
  return cards?`<section><h2><span class="ko">패키지</span> · Offres groupées (une seule fois chacune)</h2><div class="offers">${cards}</div></section>`:""}
/* ---- saisons coréennes : objets en vente seulement pendant la fête (ceux achetés restent à toi) ---- */
const SEASONS={xmas:["크리스마스","Noël","12-01","01-06"],seollal:["설날","Nouvel an lunaire","01-20","02-25"],spring:["벚꽃 축제","Fête des cerisiers","03-25","04-30"],chuseok:["추석","Chuseok","09-01","10-15"]};
function inSeason(k){const s=SEASONS[k];if(!s)return true;const md=dstr(today()).slice(5);return s[2]<=s[3]?(md>=s[2]&&md<=s[3]):(md>=s[2]||md<=s[3])}
const fmtMD=md=>md.slice(3)+"/"+md.slice(0,2);
/* ---- promo du jour : un objet à −40 %, le même sur tous tes appareils ---- */
const hashS=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};
function dealFor(d){const pool=SHOP.filter(x=>!["item"].includes(x[1])&&x[4]>=150&&!(x[5]&&x[5].season&&!inSeason(x[5].season)));return pool[hashS("deal"+d)%pool.length][0]}
function priceOf(it){if(it[0]==="reroll"&&typeof wellLeft==="function"&&wellLeft()>0)return 0;return dealFor(dstr(today()))===it[0]?Math.round(it[4]*.6/10)*10:it[4]}
/* ---- cadeau quotidien de 까치 : 10 à 30 엽전 à ouvrir une fois par jour ---- */
const giftAmt=d=>10+hashS("gift"+d)%21;
/* ---- ensembles : tout posséder rapporte un bonus ---- */
const SETS=[
 ["seonbi","선비 세트","Le lettré",["gat","hanbok","brush","book"],150],
 ["winter","겨울 세트","L'hiver",["beanie","scarf","puffer","a-snow"],100],
 ["exam","시험 세트","Jour d'examen",["hapgyeok","pencil","gwajam"],120],
 ["food","한식 세트","Street food",["tteok","kimbap","hotteok","bungeo","bananamilk"],120],
 ["royal","왕실 세트","La cour royale",["geumgwan","yongpo","bg-palace","th-royal"],300],
 ["zoo","동물 친구 세트","Tous les compagnons",["chick","turtle","squirrel","rabbit","cat","penguin","jindo","panda","tiger"],300],
 ["xmas","크리스마스 세트","Noël",["santa","antlers","gift","sled","d-tree","bg-xmas"],200],
 ["room","방 꾸미기 세트","Chambre complète",["d-plant","d-books","d-lamp","d-poster","d-window","d-lantern","d-screen","d-rug"],200],
 ["seoul","서울 세트","Séoul",["bg-hangang","duckboat","coffee","phone"],150]];
const setDone=st=>st[3].every(id=>shop().own[id]);
// Boîte surprise : un objet pas encore à toi, débloqué, hors objets utiles, d'une valeur jusqu'à 900.
const boxPool=()=>{const o=shop();return SHOP.filter(x=>x[1]!=="item"&&!o.own[x[0]]&&!lockOf(x)&&x[4]<=900)};
/* ---- condition d'achat ---- */
function lockOf(it){const c=it[5];if(!c)return null;
  if(c.season&&!inSeason(c.season)){const s=SEASONS[c.season];return `⏳ ${s[0]} · en vente du ${fmtMD(s[2])} au ${fmtMD(s[3])}`}
  if(c.lv&&level().lv<c.lv)return `🔒 niveau ${c.lv} (toi : niveau ${level().lv})`;
  if(c.topik&&tkBest()<c.topik)return `🔒 TOPIK ${c.topik}급 au test de niveau (toi : ${tkBest()?tkBest()+"급":"pas encore testé"})`;
  if(c.sk&&bestStreak()<c.sk)return `🔒 série de ${c.sk} jours (record : ${bestStreak()})`;
  if(c.ach){const a=ACH.find(x=>x.id===c.ach);if(a&&!achDone(a))return `🔒 succès « ${a.fr} » (${Math.min(a.cur(),a.goal)} / ${a.goal})`}
  return null}

/* ---- accueil : 4 grandes tuiles bien visibles (oiseau, village, voyage, boutique) ---- */
function worldTiles(){let vl="",vt="",vy="",vi="";
  try{const L=level();vl=`Niveau ${L.lv} · ${balance()} ${COIN}`}catch(e){}
  try{const v=vil(),n=Object.keys(BLD).reduce((a,k)=>a+bLv(k),0),busy=Object.keys(BLD).filter(k=>bBusy(k)).length,st=typeof mktStock==="function"&&bLv("market")?mktStock():0;
    vt=st?`🪙 ${st} à récolter !`:busy?`🔨 ${busy} chantier${busy>1?"s":""} en cours`:n?`Village niveau ${n}`:"Construis ta 1re maison";vi=st||(!busy&&n===0)?" hot":""}catch(e){}
  try{const pts=voyPts(),n=Object.keys(voy().st).length,nx=VOY.find(x=>!voyOpen(x)),todo=VOY.find(x=>voyOpen(x)&&!hasStamp(x.id));
    vy=todo?`🛂 ${todo.ko} t'attend !`:nx?`${n}/${VOY.length} tampons · ${nx.ko} dans ${nx.need-pts} pas`:`${n}/${VOY.length} tampons`;if(todo)vy+="\u0000"}catch(e){}
  const hotV=vy.includes("\u0000");vy=vy.replace("\u0000","");
  let bird="";try{bird=kkachi("idle",54,typeof kkWearNow==="function"?kkWearNow():null)}catch(e){bird="🐦"}
  return `<section class="world">
   <button class="wt wt-bird" data-act="room"><span class="wic">${bird}</span><span class="wtx"><b class="ko">까치</b> Mon oiseau<small>${vl}</small></span></button>
   <button class="wt wt-vil${vi}" data-act="village"><span class="wic"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="34" width="30" height="5" fill="#c9c3b6"/><rect x="12" y="23" width="24" height="11" fill="#f1ebdf"/><rect x="15" y="25" width="6" height="7" fill="#efe0bd" stroke="#6b4426" stroke-width=".8"/><rect x="27" y="25" width="6" height="7" fill="#efe0bd" stroke="#6b4426" stroke-width=".8"/><path d="M12 23v11M24 23v11M36 23v11" stroke="#6b4426" stroke-width="1.6"/><path d="M4 21 Q14 26 24 26 Q34 26 44 21 Q38 18 35 12 H13 Q10 18 4 21Z" fill="#454a53" stroke="#25282e"/><path d="M11 12 Q12 13.5 14 12.6 H34 Q36 13.5 37 12" stroke="#25282e" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg></span><span class="wtx"><b class="ko">마을</b> Village<small>${vt}</small></span></button>
   <button class="wt wt-voy${hotV?" hot":""}" data-act="voyage"><span class="wic">🧭</span><span class="wtx"><b class="ko">여행</b> Voyage<small>${vy}</small></span></button>
   <button class="wt wt-shop" data-act="room" data-tabr="shop"><span class="wic">🛍️</span><span class="wtx"><b class="ko">상점</b> Boutique<small>Tenues, décors, packs</small></span></button>
  </section>`}

/* ---- accueil : pastilles pièces + niveau, quêtes ---- */
function coinChip(){const L=level();return `<button class="coinchip" data-act="room" id="coinchip"><span class="cn">${COIN}</span><b>${balance()}</b><small>Nv ${L.lv}</small></button>`}
function questsHTML(){const d=dstr(today()),qs=questsFor(d);
  return `<section class="quests">${shop().gift[d]?"":`<button class="giftbtn" data-act="gift"><span class="gbox">🎁</span><span><b class="ko">까치의 선물</b><small>Le cadeau du jour de 까치 : touche pour l'ouvrir</small></span></button>`}<h2><span class="ko">오늘의 퀘스트</span> · Quêtes du jour</h2>
  ${qs.map(q=>{const v=Math.min(qVal(q,d),q.goal),ok=v>=q.goal;return `<div class="qrow${ok?" ok":""}"><span class="qi">${ok?"✓":q.ic}</span><span class="qt">${q.txt}<span class="pb"><i style="width:${100*v/q.goal}%"></i></span></span><span class="qr">${ok?"":v+"/"+q.goal+" · "}+${q.r} ${COIN}</span></div>`}).join("")}</section>`}

/* ---- 까치의 방 ---- */
function vRoom(s){s.tabr=s.tabr||"shop";const o=shop(),L=level(),bal=balance(),W=o.wear,prev=s.try&&ITEM[s.try][1]!=="deco"?Object.assign({},W,{[ITEM[s.try][1]]:s.try}):W;
  const tab=(k,ko,fr)=>`<button class="chip" aria-pressed="${s.tabr===k}" data-tabr="${k}">${ko} · ${fr}</button>`;
  let body="";
  if(s.tabr==="shop"){
    const sls=Object.keys(SLOTS);
    const dl=ITEM[dealFor(dstr(today()))],dOwn=o.own[dl[0]],left=Math.max(0,Math.ceil(((today()+1)*DAY+new Date().getTimezoneOffset()*6e4-Date.now())/36e5));
    const sOn=Object.keys(SEASONS).filter(inSeason);
    body=offersHTML(s)+`<section class="dealbox"><div class="dealpv">${pvOf(dl,84)}</div><div><span class="ko">🔥 오늘의 특가 · Promo du jour</span><b>${dl[2]} · ${dl[3]}</b><p>${dOwn?"✓ déjà à toi":`<s>${dl[4]} ${COIN}</s> <b class="dp">${priceOf(dl)} ${COIN}</b>`} · encore ${left} h</p>${dOwn||lockOf(dl)?(lockOf(dl)&&!dOwn?`<span class="lock">${lockOf(dl)}</span>`:""):`<button class="btn" data-buy="${dl[0]}">${s.confirm===dl[0]?`Confirmer ? ${priceOf(dl)} ${COIN}`:"Profiter de la promo"}</button>`}</div></section>
    ${sOn.length?`<p class="seasonbar">${sOn.map(k=>`🎄 ${SEASONS[k][0]} · ${SEASONS[k][1]} : objets en vente jusqu'au ${fmtMD(SEASONS[k][3])}`).join(" · ").replace("🎄 설날","🧧 설날").replace("🎄 벚꽃","🌸 벚꽃").replace("🎄 추석","🌕 추석")}</p>`:""}
    <div class="chips slotf">${["all",...sls].map(k=>`<button class="chip" aria-pressed="${(s.slot||"all")===k}" data-slotf="${k}">${k==="all"?"전체 · Tout":SLOTS[k][0]+" · "+SLOTS[k][1]}</button>`).join("")}</div>`+sls.filter(sl=>!s.slot||s.slot==="all"||s.slot===sl).map(sl=>{const its=SHOP.filter(x=>x[1]===sl);return `<section><h2><span class="ko">${SLOTS[sl][0]}</span> · ${SLOTS[sl][1]}</h2><div class="shopg">${its.map(it=>{
      const [id,,ko,fr,price,,isNew]=it,own=!!o.own[id],lk=lockOf(it),fz=id==="freeze",fzl=fzLeft(),dblT=id==="double"&&!!o.dbl[dstr(today())],box=id==="mystery",boxEmpty=box&&!boxPool().length,rrT=id==="reroll"&&((o.rr[dstr(today())]||0)>=3),full=(fz&&fzl>=FZ_MAX)||dblT||boxEmpty||rrT,pr=priceOf(it),deal=pr<price,afford=bal>=pr,conf=s.confirm===id;
      const pv=pvOf(it,76),on=sl==="deco"?!!o.deco[id]:sl==="vscene"?vScene()===id.slice(3):W[sl]===id;
      const btn=sl==="item"?(full?`<span class="tagok">${fz?`${fzl} / ${FZ_MAX} en réserve`:dblT?"× 2 actif aujourd'hui !":rrT?"3 relances déjà utilisées aujourd'hui":"tu as déjà tout ce que la boîte contient"}</span>`:`<button class="btn${afford?"":" ghost"}" data-buy="${id}" ${afford?"":"disabled"}>${!pr&&id==="reroll"?`🪣 Gratuit (puits) · ${wellLeft()} aujourd'hui`:conf?`Confirmer ? ${pr} ${COIN}`:`${deal?`<s>${price}</s> `:""}${pr} ${COIN}`}</button>`)
        :own?`<button class="btn ghost" data-wear="${id}">${on?"✓ "+USE[sl][1]:USE[sl][0]}</button>`
        :lk?`<span class="lock">${lk}</span>`:`<button class="btn${afford?"":" ghost"}" data-buy="${id}" ${afford?"":"disabled"}>${conf?`Confirmer ? ${pr} ${COIN}`:`${deal?`<s>${price}</s> `:""}${pr} ${COIN}`}</button>${afford?"":`<small class="miss">il manque ${pr-bal} ${COIN}</small>`}`;
      return `<div class="sitem${own?" own":""}${lk&&!own?" locked":""}${conf?" conf":""}${deal&&!own?" deal":""}">${deal&&!own?`<span class="newtag dealtag">−40 %</span>`:isNew&&!own?`<span class="newtag">새 · Nouveau</span>`:""}<button class="pvw" data-try="${["item","bg","title","theme"].includes(sl)?"":id}" aria-label="Essayer">${pv}</button><b class="ko">${ko}</b><span class="fr">${fr}${fz?` · sauve ta série si tu oublies un jour (${fzl} en réserve)`:""}</span>${btn}</div>`}).join("")}</div></section>`}).join("");
  }else if(s.tabr==="wear"){
    const mine=SHOP.filter(x=>o.own[x[0]]&&x[1]!=="item");
    body=mine.length?Object.keys(SLOTS).filter(sl=>mine.some(x=>x[1]===sl)).map(sl=>`<section><h2><span class="ko">${SLOTS[sl][0]}</span> · ${SLOTS[sl][1]}</h2><div class="wearg">${mine.filter(x=>x[1]===sl).map(it=>`<button class="witem${(sl==="deco"?o.deco[it[0]]:W[sl]===it[0])?" on":""}" data-wear="${it[0]}">${pvOf(it,64)}<span class="ko">${it[2]}</span></button>`).join("")}</div></section>`).join(""):`<p class="intro">Ta garde-robe est vide. Gagne des ${COIN} 엽전 en révisant, puis passe à la boutique.</p>`;
  }else if(s.tabr==="evo"){body=evoTab();
  }else if(s.tabr==="col"){
    const cos=SHOP.filter(x=>x[1]!=="item"),ownN=cos.filter(x=>o.own[x[0]]).length;
    body=`<section><h2><span class="ko">도감</span> · Collection ${ownN} / ${cos.length}</h2><div class="panel"><span class="pb big"><i style="width:${100*ownN/cos.length}%"></i></span>
    ${Object.keys(SLOTS).filter(k=>k!=="item").map(sl=>{const its=cos.filter(x=>x[1]===sl),n=its.filter(x=>o.own[x[0]]).length;return `<div class="colrow"><span>${SLOTS[sl][0]} · ${SLOTS[sl][1]}</span><span class="pb"><i style="width:${100*n/its.length}%"></i></span><b>${n}/${its.length}</b></div>`}).join("")}</div></section>
    <section><h2><span class="ko">세트</span> · Ensembles (bonus quand tout est à toi)</h2><div class="setg">${SETS.map(st=>{const ok=setDone(st),n=st[3].filter(id=>o.own[id]).length;return `<div class="setc${ok?" ok":""}"><div class="seth"><b class="ko">${st[1]}</b><span>${st[2]}</span><em>${ok?"✓ ":""}+${st[4]} ${COIN}</em></div><div class="seti">${st[3].map(id=>`<span class="${o.own[id]?"got":""}" title="${ITEM[id]?ITEM[id][3]:id}">${ITEM[id]?pvOf(ITEM[id],46):""}</span>`).join("")}</div><span class="pb"><i style="width:${100*n/st[3].length}%"></i></span></div>`}).join("")}</div></section>`;
  }else if(s.tabr==="quests"){
    const d=dstr(today()),tm=dstr(today()+1);
    body=`<section><h2><span class="ko">오늘</span> · Aujourd'hui</h2>${questsFor(d).map(q=>{const v=Math.min(qVal(q,d),q.goal),ok=v>=q.goal;return `<div class="qrow${ok?" ok":""}"><span class="qi">${ok?"✓":q.ic}</span><span class="qt">${q.txt}<span class="pb"><i style="width:${100*v/q.goal}%"></i></span></span><span class="qr">${v}/${q.goal} · +${q.r} ${COIN}</span></div>`}).join("")}</section>
    <section><h2><span class="ko">내일</span> · Demain</h2>${questsFor(tm).map(q=>`<div class="qrow later"><span class="qi">${q.ic}</span><span class="qt">${q.txt}</span><span class="qr">+${q.r} ${COIN}</span></div>`).join("")}</section>
    <section><h2><span class="ko">엽전 벌기</span> · Gagner des ${COIN}</h2><div class="panel"><table class="f">${EARN.map(([a,b])=>`<tr><td>${a}</td><td class="k">${String(b)[0]==="×"?"":"+"}${b}</td></tr>`).join("")}</table></div></section>`;
  }else{
    body=`<div class="achg">${ACH.map(a=>{const c=Math.min(a.cur(),a.goal),ok=c>=a.goal;return `<div class="ach${ok?" ok":""}"><span class="ai">${ok?a.ic:"🔒"}</span><b class="ko">${a.ko}</b><span>${a.fr}</span><span class="pb"><i style="width:${100*c/a.goal}%"></i></span><small>${ok?`+25 ${COIN}`:`${c} / ${a.goal}`}</small></div>`}).join("")}</div>`;
  }
  $("#view").innerHTML=`${backBtn()}<div class="room">
   <div class="stage">${heroBgFor(prev.bg)}${decoHTML(s.try&&ITEM[s.try][1]==="deco"?s.try:null)}${kkachi(s.cheer?"cheer":"idle",170,prev)}${s.try?`<p class="trying">Essai : ${ITEM[s.try][2]} · <button class="mini" data-try="">Enlever</button></p>`:""}</div>
   <h1 style="word-break:keep-all">까치의 방<small>La chambre de 까치 · Tes ${COIN} 엽전 (pièces anciennes) s'achètent en révisant. Touche un objet pour l'essayer.</small></h1>
   <div class="roomstats"><div><b>${COIN} ${bal}</b><span>엽전 · pièces</span></div><div><b>Nv ${L.lv}</b><span class="pb"><i style="width:${Math.round(L.p*100)}%"></i></span><small>encore ${L.next} ${COIN} gagnés pour le niveau ${L.lv+1}</small></div><div><b>🔥 ${streak()}</b><span>série · record ${bestStreak()}${fzLeft()>0?` · 🧊 ${fzLeft()}`:""}</span></div></div>
   <div class="chips rtabs">${tab("shop","상점","Boutique")}${tab("wear","옷장","Garde-robe")}<button class="chip vlink" data-act="village">🏯 마을 · Village</button><button class="mini" data-act="voyage">🧭 여행 · Voyage</button>${tab("evo","진화","Évolution")}${tab("col","도감","Collection")}${tab("quests","퀘스트","Quêtes")}${tab("ach","업적","Succès")}</div>
   ${body}</div>`;
  s.cheer=0}
const USE={suit:["Enfiler","Porté"],vscene:["Mettre","En place"],title:["Afficher","Affiché"],theme:["Appliquer","Appliqué"],deco:["Placer","Placé"],dance:["Choisir","Choisie"],bg:["Mettre","En place"]};
["head","eyes","neck","body","hand","pet","seat","aura","skin"].forEach(k=>USE[k]=["입기 · Porter","착용 중 · Porté"]);
function pvOf(it,sz){const [id,sl]=it;
  if(sl==="bg")return `<span class="bgprev">${heroBgFor(id)}</span>`;
  if(sl==="item")return `<span class="bigemo">${{freeze:"🧊",mystery:"🎁",double:"✨",reroll:"🎲"}[id]||"⭐"}</span>`;
  if(sl==="title")return `<span class="tprev">🏷 ${it[2]}</span>`;
  if(sl==="theme")return `<span class="thprev ${id}"><i></i><i></i><i></i></span>`;
  if(sl==="deco")return `<span class="dprev">${DECO_ART[id]||""}</span>`;
  if(sl==="vscene"){const k=id.slice(3),c=SCENES[k];return `<span class="vsprev"><svg viewBox="0 0 120 80"><rect width="120" height="80" fill="${k==="night"?"#13285a":"#bfe3fb"}"/><path d="M60 12 L116 44 L60 78 L4 44Z" fill="${c[2]}" stroke="${c[3]}" stroke-width="2"/><g transform="translate(60 52) scale(.5)">${bldArt("hanok",2)}</g></svg></span>`}
  if(sl==="dance")return kkachi("idle",sz).replace('class="kkachi ','class="kkachi loop kk-'+id.slice(3)+' ');
  return kkachi("idle",sz,{[sl]:id})}
function heroBgFor(id){if(!id)return "";const W0=S.shop.wear;S.shop.wear=Object.assign({},W0,{bg:id});const h=heroBg();S.shop.wear=W0;return h}
function heroBgMini(id){return heroBgFor(id)}

/* ---- clics ---- */
document.addEventListener("click",e=>{const t=e.target,s=cur();
  const gf=t.closest('[data-act="gift"]');if(gf){e.stopPropagation();const d=dstr(today()),o=shop();if(o.gift[d])return;gf.classList.add("opening");sfx("chirp");
    setTimeout(()=>{o.gift[d]=1;save();confetti(80);syToast(`🎁 까치의 선물 : +${giftAmt(d)} ${COIN} ! Reviens demain pour un autre cadeau.`);s.keepScroll=true;render();s.keepScroll=false},700);return}
  const rm=t.closest('[data-act="room"]');if(rm){e.stopPropagation();go({v:"room",tabr:rm.dataset.tabr||"shop"});return}
  if(s.v!=="room")return;
  const sf=t.closest("[data-slotf]");if(sf){e.stopPropagation();s.slot=sf.dataset.slotf;s.keepScroll=true;render();s.keepScroll=false;return}
  const of=t.closest("[data-offer]");if(of){e.stopPropagation();const O=OFFERS.find(x=>x[0]===of.dataset.offer),o=shop(),st=offState(O);if(st.bought||st.lk||balance()<O[4])return;
    if(s.confirm!=="of:"+O[0]){s.confirm="of:"+O[0];s.keepScroll=true;render();s.keepScroll=false;return}
    o.offb=o.offb||{};o.offb[O[0]]=Date.now();for(const id of st.miss){o.own[id]=Date.now();o.boxed[id]=1;if(ITEM[id][1]==="vscene"){const v=vil();v.sc=id.slice(3);v.scu=Date.now()}}o.wu=Date.now();
    save();s.confirm=null;s.cheer=1;sfx("buy");confetti(120);syToast(`${O[1]} · ${O[2]} : ${st.miss.length} objets à toi !`);s.keepScroll=true;render();s.keepScroll=false;return}
  const tb=t.closest("[data-tabr]");if(tb){e.stopPropagation();s.tabr=tb.dataset.tabr;s.confirm=null;render();return}
  const tr=t.closest("[data-try]");if(tr){e.stopPropagation();s.try=tr.dataset.try||null;s.keepScroll=true;render();s.keepScroll=false;$("#main").scrollTo({top:0,behavior:"smooth"});return}
  const by=t.closest("[data-buy]");if(by){e.stopPropagation();const id=by.dataset.buy,it=ITEM[id],o=shop();
    if(s.confirm!==id&&!(id==="reroll"&&priceOf(it)===0)){s.confirm=id;s.keepScroll=true;render();s.keepScroll=false;return}
    const pr=priceOf(it);if(balance()<pr||lockOf(it))return;
    let msg=`${it[2]} · ${it[3]} : à toi !`;
    if(id==="freeze"){if(fzLeft()>=FZ_MAX)return;o.fzb++;msg="🧊 Joker en réserve : il sauvera ta série si tu oublies un jour"}
    else if(id==="double"){const d=dstr(today());if(o.dbl[d])return;o.dbl[d]=1;msg="✨ Journée double : tous tes 엽전 d'aujourd'hui comptent deux fois !"}
    else if(id==="mystery"){const pool=boxPool();if(!pool.length)return;const w=pool[Math.floor(Math.random()*pool.length)];o.box++;o.own[w[0]]=Date.now();o.boxed[w[0]]=1;o.wear[w[1]]=w[0];o.wu=Date.now();msg=`🎁 Boîte surprise : ${w[2]} · ${w[3]} (valeur ${w[4]} ${COIN}) !`;s.slot="all"}
    else if(id==="reroll"){const d=dstr(today());if((o.rr[d]||0)>=3)return;o.rr[d]=(o.rr[d]||0)+1;msg="🎲 Nouvelles quêtes du jour : va voir l'onglet 퀘스트 !";s.tabr="quests"}
    else{o.own[id]=Date.now();if(pr!==it[4])o.paid[id]=pr;if(it[1]==="deco")o.deco[id]=1;else if(it[1]==="vscene"){const v=vil();v.sc=id.slice(3);v.scu=Date.now()}else o.wear[it[1]]=id;o.wu=Date.now();applyTheme()}
    save();s.confirm=null;s.try=null;s.cheer=1;sfx("buy");confetti(id==="mystery"?140:70);LASTB=balance();s.keepScroll=true;render();s.keepScroll=false;
    syToast(msg);$("#main").scrollTo({top:0,behavior:"smooth"});return}
  const wr=t.closest("[data-wear]");if(wr){e.stopPropagation();const id=wr.dataset.wear,sl=ITEM[id][1],o=shop();if(sl==="vscene"){const v=vil();v.sc=v.sc===id.slice(3)?"spring":id.slice(3);v.scu=Date.now()}else if(sl==="deco"){if(o.deco[id])delete o.deco[id];else o.deco[id]=1}else if(o.wear[sl]===id)delete o.wear[sl];else o.wear[sl]=id;o.wu=Date.now();applyTheme();save();sfx("next");s.cheer=1;s.keepScroll=true;render();s.keepScroll=false;return}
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
shop();applyFreeze();applyTheme();setInterval(applyTheme,3000);

/* ---------- 진화 · niveaux et évolutions de 까치 (comme dans Pokémon) ----------
   Le niveau vient des 엽전 gagnés (jamais des dépensés). Chaque niveau offre un objet surprise ;
   à certains niveaux, 까치 évolue : séquence qui clignote, bouton pour l'annuler, puis la nouvelle forme. */
const STAGES=[
 ["egg",1,"까치 알","L'œuf de 까치","Il frémit quand tu révises. Encore un peu de travail et il va éclore !"],
 ["baby",2,"아기 까치","Bébé pie","Toute ronde, de grands yeux, une queue minuscule : elle apprend ses premiers mots avec toi."],
 ["adult",4,"까치","La pie","La pie coréenne, oiseau des bonnes nouvelles : quand elle chante devant la maison, un invité ou une bonne nouvelle arrive."],
 ["swift",8,"날쌘 까치","Pie agile","Une huppe, une longue queue aux reflets bleus : elle file entre les mots aussi vite que toi."],
 ["lucky",13,"길조 까치","Pie porte-bonheur","Ses plumes s'ourlent d'or : 길조, l'oiseau de bon augure. Elle porte chance à tes révisions."],
 ["ojak",20,"오작교 까치","Pie d'Ojakgyo","Dans la légende, les pies forment de leurs ailes le pont Ojakgyo pour réunir le Bouvier et la Tisserande à 칠석. Forme légendaire."]];
const stageIdx=lv=>{let i=0;STAGES.forEach((s,j)=>{if(lv>=s[1])i=j});return i};
function formOk(f){const i=STAGES.findIndex(s=>s[0]===f);return i>=0&&i<=stageIdx(level().lv)}
function formNow(){const o=S.shop;if(o&&o.form&&formOk(o.form))return o.form;return STAGES[stageIdx(level().lv)][0]}
const FORM_ART={
 baby:{back:`<path class="kk-tail kfx" d="M33 82 q-11 4 -13 13 q9 -2 15 -7z"/>`,front:`<path class="kk-tail kfx" d="M67 21 q-2 -10 5 -8 q0 -7 6 -3 q2 5 -3 11z"/>`},
 swift:{back:`<path class="kk-tail kfx" d="M34 84 C16 92 -2 104 -14 116 C4 112 20 104 38 94Z"/><path d="M30 89 C15 98 3 107 -8 115" stroke="#3d6fd6" stroke-width="3" fill="none" stroke-linecap="round"/>`,front:`<path class="kk-tail kfx" d="M63 23 q-9 -14 2 -19 q-1 8 5 12 q-1 -10 8 -13 q-4 9 -1 17z"/><path d="M38 80 C46 85 54 85 61 80" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 lucky:{back:`<path class="kk-tail kfx" d="M34 84 C14 94 -6 106 -18 120 C2 114 20 106 38 94Z"/><path d="M30 90 C12 100 -2 110 -12 118" stroke="#f6c84c" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,front:`<path class="kk-tail kfx" d="M63 23 q-9 -14 2 -19 q-1 8 5 12 q-1 -10 8 -13 q-4 9 -1 17z"/><circle cx="66" cy="5" r="2.4" fill="#f6c84c"/><circle cx="78" cy="7" r="2.2" fill="#f6c84c"/><path d="M37 81 C45 87 55 87 62 81" stroke="#f6c84c" stroke-width="3.4" fill="none" stroke-linecap="round"/><text x="6" y="40" class="kk-spark">✦</text><text x="100" y="92" class="kk-spark kk-s2">✦</text>`},
 ojak:{back:`<path class="kk-tail kfx" d="M34 84 C8 94 -14 106 -26 122 C-2 116 18 106 38 94Z"/>${[[-14,112],[-2,106],[10,100],[22,94],[-20,118]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#fff6c9" class="kw-tw"/>`).join("")}`,front:`<ellipse cx="72" cy="-3" rx="15" ry="4.2" fill="none" stroke="#ffe27a" stroke-width="2.6" class="kk-halo"/><path class="kk-tail kfx" d="M63 23 q-9 -14 2 -19 q-1 8 5 12 q-1 -10 8 -13 q-4 9 -1 17z"/>${[[46,66],[54,76],[44,80],[58,64],[50,86]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff6c9"/>`).join("")}<path d="M37 81 C45 87 55 87 62 81" stroke="#ffe27a" stroke-width="3" fill="none" stroke-linecap="round"/>`}};
function formArt(F,p){return (FORM_ART[F]&&FORM_ART[F][p])||""}

/* ---- surveillance : montée de niveau, puis évolution ---- */
const BUSY=["study","speak","story","pod","topik","step","exam","dictee","quiz"];
function progressCheck(){if(!S||!S.shop)return;const o=shop(),L=level().lv,si=stageIdx(L);
  if(o.seenLv==null){o.seenLv=L;o.seenSt=si;save();return}
  if(BUSY.includes(cur().v)||document.querySelector(".evo"))return;
  if(L>o.seenLv){showLevelUp(o.seenLv,L);return}
  if(si>(o.seenSt||0)){showEvolution(o.seenSt||0,si)}}
function evoBox(html){const d=document.createElement("div");d.className="evo";d.innerHTML=html;document.body.appendChild(d);return d}
function showLevelUp(from,to){const o=shop();o.lvb=o.lvb||{};const got=[];
  for(let lv=from+1;lv<=to;lv++){if(o.lvb[lv])continue;const pool=boxPool();if(!pool.length)break;const w=pool[Math.floor(Math.random()*pool.length)];o.own[w[0]]=Date.now();o.boxed[w[0]]=1;o.lvb[lv]=w[0];got.push(w)}
  o.seenLv=to;save();
  const d=evoBox(`<div class="evocard lvup"><div class="lvnum"><span>Nv</span><b>${to}</b></div><h2 class="ko">레벨 업!</h2><p>Niveau ${from} → ${to}</p>
   ${got.length?`<p class="count">${got.length>1?"Cadeaux":"Cadeau"} de niveau :</p><div class="lvgifts">${got.map(w=>`<div>${pvOf(w,64)}<b class="ko">${w[2]}</b><small>${w[3]}</small></div>`).join("")}</div>`:""}
   ${STAGES.find(s=>s[1]>to)?`<p class="count">Prochaine évolution au niveau ${STAGES.find(s=>s[1]>to)[1]}.</p>`:""}
   <button class="btn big" data-evo="ok">계속 · Continuer</button></div>`);
  sfx("fanfare");confetti(120);
  d.querySelector("[data-evo]").onclick=()=>{d.remove();LASTB=balance();if(cur().v==="accueil"||cur().v==="room"){cur().keepScroll=true;render();cur().keepScroll=false}setTimeout(progressCheck,400)}}
function showEvolution(fi,ti){const o=shop(),A=STAGES[fi],B=STAGES[ti];o.seenSt=ti;save();
  const d=evoBox(`<div class="evocard evostage"><p class="evotxt ko">어? 까치의 모습이…!</p><p class="count evosub">Quoi ? 까치 est en train de changer…</p>
   <div class="evostage2"><div class="evoA">${kkachi("idle",170,{form:A[0]})}</div><div class="evoB">${kkachi("idle",170,{form:B[0]})}</div></div>
   <button class="btn ghost" data-evo="stop">✋ 멈춰! · Arrêter l'évolution</button></div>`);
  sfx("streak");let stopped=false;
  const done=()=>{if(stopped)return;d.querySelector(".evocard").classList.add("revealed");
    d.querySelector(".evocard").innerHTML=`<div class="evoreveal">${kkachi("cheer",190,{form:B[0]})}</div><h2 class="ko">축하해요!</h2><p class="evotxt ko">까치가 ${B[2]}(으)로 진화했어요!</p><p>까치 a évolué en <b>${B[3]}</b>.</p><p class="count">${B[4]}</p><button class="btn big" data-evo="ok">와! · Génial</button>`;
    sfx("fanfare");confetti(180);d.querySelector('[data-evo="ok"]').onclick=()=>{d.remove();if(o.form)delete o.form;o.wu=Date.now();save();render()}};
  d.querySelector('[data-evo="stop"]').onclick=()=>{stopped=true;o.form=A[0];o.wu=Date.now();save();
    d.querySelector(".evocard").innerHTML=`${kkachi("idle",150,{form:A[0]})}<p class="evotxt ko">까치의 진화가 멈췄어요…</p><p class="count">까치 garde sa forme « ${A[3]} ». Tu pourras la faire évoluer quand tu veux dans sa chambre, onglet 진화.</p><button class="btn big" data-evo="ok">알겠어요 · D'accord</button>`;
    d.querySelector('[data-evo="ok"]').onclick=()=>{d.remove();render()}};
  setTimeout(done,4600)}
setInterval(progressCheck,1500);

/* ---- onglet 진화 de la chambre ---- */
function evoTab(){const o=shop(),L=level(),si=stageIdx(L.lv),cf=formNow();
  return `<section class="lvcard"><div class="lvnum"><span>Nv</span><b>${L.lv}</b></div><div><b>${STAGES[si][2]} · ${STAGES[si][3]}</b><span class="pb"><i style="width:${Math.round(L.p*100)}%"></i></span><small>${L.xp} ${COIN} gagnés au total · encore ${L.next} pour le niveau ${L.lv+1}${STAGES[si+1]?` · évolution au niveau ${STAGES[si+1][1]}`:" · forme légendaire atteinte"}</small></div></section>
  <section><h2><span class="ko">진화</span> · La lignée de 까치</h2><div class="evochain">${STAGES.map((s,i)=>{const ok=i<=si;return `${i?`<span class="evoarrow">›</span>`:""}<div class="evoc${ok?"":" locked"}${cf===s[0]?" cur":""}"><div class="evopv">${kkachi("idle",88,{form:s[0]})}</div><b class="ko">${ok?s[2]:"???"}</b><small>${ok?s[3]:"Mystère"} · Nv ${s[1]}</small>${ok?(cf===s[0]?`<span class="tagok">✓ forme actuelle</span>`:`<button class="mini" data-form="${s[0]}">이 모습으로 · Choisir</button>`):""}</div>`}).join("")}</div>
  ${o.form?`<p class="count">까치 garde volontairement une forme plus ancienne. <button class="mini" data-form="">Forme naturelle (la plus évoluée)</button></p>`:""}</section>
  <section><h2><span class="ko">레벨 보상</span> · Cadeaux de niveau</h2><p class="count">Chaque nouveau niveau t'offre un objet surprise de la boutique. Niveaux d'évolution : ${STAGES.slice(1).map(s=>`${s[1]} (${s[2]})`).join(", ")}.</p>
  ${Object.keys(o.lvb||{}).length?`<div class="wearg">${Object.entries(o.lvb).map(([lv,id])=>ITEM[id]?`<div class="witem"><small>Nv ${lv}</small>${pvOf(ITEM[id],56)}<span class="ko">${ITEM[id][2]}</span></div>`:"").join("")}</div>`:""}</section>`}
document.addEventListener("click",e=>{const f=e.target.closest("[data-form]");if(!f||cur().v!=="room")return;e.stopPropagation();const o=shop();if(f.dataset.form)o.form=f.dataset.form;else delete o.form;o.wu=Date.now();save();sfx("streak");cur().cheer=1;cur().keepScroll=true;render();cur().keepScroll=false},true);
