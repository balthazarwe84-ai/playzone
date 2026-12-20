window.onerror=(m)=>{const e=document.getElementById('pcnt');if(e)e.textContent='⚠️ '+m};

const SB_URL='https://dmqtdeqtdajbazhjwqqr.supabase.co';
const SB_KEY='sb_publishable_8uFN4kmcTPzytgXiqA0bcQ_VjR0fz4D';
const KK_KEY='ba151ac2e6415ba56bc86a8c697abe9b5afe1939';
const KK_SANDBOX=false;
const ADMIN_EMAIL='elisedms93@gmail.com';

const COUNTRIES=[{n:'Bénin',f:'🇧🇯'},{n:'Togo',f:'🇹🇬'},{n:"Côte d'Ivoire",f:'🇨🇮'},{n:'Sénégal',f:'🇸🇳'},{n:'Cameroun',f:'🇨🇲'},{n:'Nigeria',f:'🇳🇬'},{n:'Maroc',f:'🇲🇦'},{n:'Algérie',f:'🇩🇿'},{n:'Tunisie',f:'🇹🇳'},{n:'France',f:'🇫🇷'},{n:'Belgique',f:'🇧🇪'},{n:'Suisse',f:'🇨🇭'},{n:'Espagne',f:'🇪🇸'},{n:'Portugal',f:'🇵🇹'},{n:'Allemagne',f:'🇩🇪'},{n:'Royaume-Uni',f:'🇬🇧'},{n:'Italie',f:'🇮🇹'},{n:'Canada',f:'🇨🇦'},{n:'USA',f:'🇺🇸'},{n:'Brésil',f:'🇧🇷'},{n:'Mexique',f:'🇲🇽'},{n:'Argentine',f:'🇦🇷'},{n:'Japon',f:'🇯🇵'},{n:'Corée du Sud',f:'🇰🇷'},{n:'Inde',f:'🇮🇳'},{n:'Arabie Saoudite',f:'🇸🇦'}];
const LANGUAGES=['Français','English','Español','Português','العربية','Deutsch','Italiano','日本語','한국어','中文','हिन्दी','Русский','Yorùbá','Fongbé'];
const GAMES=['Free Fire','PUBG Mobile','COD Mobile','FC 25','eFootball','Fortnite','Valorant','Brawl Stars','Clash Royale','Mobile Legends','League of Legends','Counter-Strike 2','Apex Legends','Rocket League','GTA Online','Minecraft','Roblox','Genshin Impact','Rainbow Six Siege','Overwatch 2','Tekken 8','Street Fighter 6','NBA 2K25','Warframe'];

const FREE_AVS=[
  {id:'b1',g:'boy',n:'Garçon 01',bg:'#0f172a',c1:'#00e5ff',c2:'#3b82f6',h:'#0ea5e9',v:'#00e5ff'},
  {id:'b2',g:'boy',n:'Garçon 02',bg:'#1e1014',c1:'#f97316',c2:'#ef4444',h:'#fb923c',v:'#fde047'},
  {id:'b3',g:'boy',n:'Garçon 03',bg:'#141126',c1:'#8b5cf6',c2:'#6366f1',h:'#a78bfa',v:'#c084fc'},
  {id:'b4',g:'boy',n:'Garçon 04',bg:'#0a1f18',c1:'#10b981',c2:'#059669',h:'#34d399',v:'#a7f3d0'},
  {id:'b5',g:'boy',n:'Garçon 05',bg:'#1f1808',c1:'#fbbf24',c2:'#d97706',h:'#fcd34d',v:'#fff'},
  {id:'g1',g:'girl',n:'Fille 01',bg:'#1f0b24',c1:'#ff2e93',c2:'#a855f7',h:'#f472b6',v:'#00e5ff'},
  {id:'g2',g:'girl',n:'Fille 02',bg:'#081b29',c1:'#38bdf8',c2:'#0ea5e9',h:'#bae6fd',v:'#fff'},
  {id:'g3',g:'girl',n:'Fille 03',bg:'#220e12',c1:'#fb7185',c2:'#f43f5e',h:'#fda4af',v:'#fde047'},
  {id:'g4',g:'girl',n:'Fille 04',bg:'#092119',c1:'#34d399',c2:'#10b981',h:'#6ee7b7',v:'#fef08a'},
  {id:'g5',g:'girl',n:'Fille 05',bg:'#171130',c1:'#c084fc',c2:'#818cf8',h:'#e9d5ff',v:'#38bdf8'}
];
const FREE_BNS=[
  {id:'fb1',l:'Cyber (G)',css:'linear-gradient(135deg,#091e3a,#00e5ff,#1e1b4b)'},
  {id:'fb2',l:'Magma (G)',css:'linear-gradient(135deg,#2b0909,#ef4444,#f97316)'},
  {id:'fb3',l:'Shadow (G)',css:'linear-gradient(135deg,#0f0720,#7c3aed,#312e81)'},
  {id:'fb4',l:'Venom (G)',css:'linear-gradient(135deg,#042f2e,#10b981,#064e3b)'},
  {id:'fb5',l:'Gold (G)',css:'linear-gradient(135deg,#1c1917,#f59e0b,#78350f)'},
  {id:'fg1',l:'Sakura (F)',css:'linear-gradient(135deg,#3b0764,#ff2e93,#fbcfe8)'},
  {id:'fg2',l:'Aurora (F)',css:'linear-gradient(135deg,#0c4a6e,#38bdf8,#a5f3fc)'},
  {id:'fg3',l:'Sunset (F)',css:'linear-gradient(135deg,#4c0519,#fb7185,#fdba74)'},
  {id:'fg4',l:'Mint (F)',css:'linear-gradient(135deg,#064e3b,#2dd4bf,#a7f3d0)'},
  {id:'fg5',l:'Galaxy (F)',css:'linear-gradient(135deg,#1e1b4b,#c084fc,#f472b6)'}
];
const FREE_CLAN_AVS=[
  {id:'cf1',n:'Bouclier Bleu',ico:'🛡️',c1:'#00e5ff',c2:'#2563eb'},
  {id:'cf2',n:'Flamme Rouge',ico:'🔥',c1:'#f97316',c2:'#dc2626'},
  {id:'cf3',n:'Étoile Violette',ico:'⚡',c1:'#a855f7',c2:'#ec4899'}
];
const C_ICO=['🦁','🐉','🐺','🔥','💀','🦅','🥷','🐯','🐍','👑','⚡','🛡️','🐆','🦅','🔱','🦊','⚔️','🏺','🦈','🗡️','🌌','🐻','🦂','🪽','😈','🦊','🪖','❄️','⭐','💎'];
const C_COL=['#fbbf24','#ef4444','#00e5ff','#f97316','#a855f7','#38bdf8','#ff2e93','#10b981'];

const S={user:null,me:null,players:[],shop:[],inv:[],friends:[],reqs:[],blocked:[],notifs:[],clans:[],memberships:[],tournaments:[],entries:[],chatId:null,msgs:[],activeClanId:null,clanMsgs:[],clanMembers:[],availOnly:false,shopCat:'all'};
let sb=null,_pendingPay=null,rtSub=null;
const flagOf=cn=>(COUNTRIES.find(x=>x.n===cn)||{f:'🌍'}).f;
const isAdmin=()=>!!(S.user&&(S.user.email||'').toLowerCase()===ADMIN_EMAIL);
function toast(m){const b=document.getElementById('toasts'),d=document.createElement('div');d.className='toast';d.textContent=m;b.appendChild(d);setTimeout(()=>d.remove(),3400)}

function go(id,i){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('v-'+id).classList.add('active');
  document.querySelectorAll('.npill').forEach((b,k)=>b.classList.toggle('active',k===i));
  document.querySelectorAll('.bnav').forEach((b,k)=>b.classList.toggle('active',k===i));
  if(id==='profile')renderProfileForm();
  if(id==='social')drawChat();
  if(id==='clans')drawClans();
}

function avHtml(id){
  const it=S.shop.find(x=>x.id===id);
  if(it?.media_url)return `<img src="${it.media_url}" alt="${it.name}"/>`;
  const a=FREE_AVS.find(x=>x.id===id)||{id,g:'boy',bg:'#141126',c1:'#00e5ff',c2:'#ff2e93',h:'#a78bfa',v:'#00e5ff'},girl=a.g==='girl';
  return `<svg viewBox="0 0 100 100"><defs><linearGradient id="g${a.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a.c1}"/><stop offset="100%" stop-color="${a.c2}"/></linearGradient></defs><rect width="100" height="100" fill="${a.bg}"/><circle cx="50" cy="50" r="42" fill="url(#g${a.id})" opacity=".24"/><path d="M18 100C20 74 80 74 82 100Z" fill="url(#g${a.id})"/>${girl?`<path d="M25 45Q22 80 33 84L67 84Q78 80 75 45Z" fill="${a.h}" opacity=".85"/>`:''}<circle cx="50" cy="46" r="22" fill="#f8d9c6"/><path d="M27 42Q32 16 52 18Q72 18 73 42Q63 30 50 32Q37 30 27 42Z" fill="${a.h}"/><rect x="32" y="40" width="36" height="11" rx="5" fill="#0b1120" stroke="${a.v}" stroke-width="2"/><circle cx="42" cy="45.5" r="2.5" fill="${a.v}"/><circle cx="58" cy="45.5" r="2.5" fill="${a.v}"/></svg>`;
}
function clanAvHtml(id){
  const it=S.shop.find(x=>x.id===id);
  if(it?.media_url)return `<img src="${it.media_url}" style="width:100%;height:100%;object-fit:cover"/>`;
  const fc=FREE_CLAN_AVS.find(x=>x.id===id);
  if(fc)return `<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,${fc.c1},${fc.c2});font-size:1.5rem">${fc.ico}</div>`;
  const idx=Math.max(0,(parseInt((id||'pc1').replace('pc',''),10)||1)-1);
  return `<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,${C_COL[idx%8]},#0f172a);font-size:1.55rem">${C_ICO[idx%30]}</div>`;
}
function bnHtml(id,h=106){
  const it=S.shop.find(x=>x.id===id);
  if(it?.media_url){
    const m=it.is_video?`<video src="${it.media_url}" autoplay loop muted playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>`:`<img src="${it.media_url}"/>`;
    return `<div class="banner" style="height:${h}px;background:#070a13">${m}<span class="vtag">${it.is_limited?'⏰ LIMITÉ':'★ BOUTIQUE'}</span></div>`;
  }
  const fb=FREE_BNS.find(x=>x.id===id);
  return `<div class="banner" style="height:${h}px;background:${fb?fb.css:'linear-gradient(125deg,#1e103c,#7c3aed,#ff2e93,#00e5ff)'}">${it?`<span class="vtag">${it.name}</span>`:''}</div>`;
}
function initSelects(){
  document.getElementById('fg').innerHTML='<option value="">🎮 Jeux ('+GAMES.length+')</option>'+GAMES.map(g=>`<option>${g}</option>`).join('');
  document.getElementById('fc').innerHTML='<option value="">🌐 Pays ('+COUNTRIES.length+')</option>'+COUNTRIES.map(c=>`<option value="${c.n}">${c.f} ${c.n}</option>`).join('');
  document.getElementById('fl').innerHTML='<option value="">🗣️ Langues ('+LANGUAGES.length+')</option>'+LANGUAGES.map(l=>`<option>${l}</option>`).join('');
  document.getElementById('ecountry').innerHTML=COUNTRIES.map(c=>`<option value="${c.n}">${c.f} ${c.n}</option>`).join('');
  document.getElementById('elang').innerHTML=LANGUAGES.map(l=>`<option>${l}</option>`).join('');
}
function drawHeader(){
  const bar=document.getElementById('auth-bar');
  if(!S.user){bar.innerHTML='<button class="btn btn-p btn-sm" onclick="openAuthModal(\'login\')">🔑 Connexion</button>';return}
  const unread=S.notifs.filter(n=>!n.is_read).length+S.reqs.filter(r=>!r.sent).length;
  const adm=isAdmin()?`<button class="btn btn-g btn-sm" onclick="openAdminRoom()">👑 Contrôle</button>`:'';
  bar.innerHTML=`${adm}<button class="ibtn" onclick="openNotifs()">🔔<span class="bdot">${unread}</span></button><button class="ibtn" onclick="openSec()">🔐</button><button class="ibtn" onclick="logout()" title="Déconnexion">🚪</button>`;
}
function openM(h){document.getElementById('mbody').innerHTML=`<div style="display:flex;justify-content:flex-end"><button class="btn btn-s btn-sm" onclick="closeM()">✕</button></div>`+h;document.getElementById('mback').classList.add('open')}
function closeM(){document.getElementById('mback').classList.remove('open')}
function openAuthModal(mode='login'){
  openM(`<h3>${mode==='login'?'🔑 Connexion':'🚀 Créer un compte'}</h3><div style="display:grid;gap:9px;margin-top:12px">${mode==='signup'?`<input id="au-user" placeholder="Pseudonyme"/><select id="au-gen"><option value="boy">👦 Garçon (5 animés)</option><option value="girl">👧 Fille (5 animés)</option></select>`:''}<input id="au-mail" type="email" placeholder="Adresse Email"/><input id="au-pass" type="password" placeholder="Mot de passe (6+ car.)"/><button class="btn btn-p" onclick="submitAuth('${mode}')">${mode==='login'?'Se connecter':'Créer mon compte'}</button><button class="btn btn-s btn-sm" onclick="openAuthModal('${mode==='login'?'signup':'login'}')">${mode==='login'?'Pas encore de compte ? S’inscrire':'Déjà inscrit ? Se connecter'}</button></div>`);
}
async function submitAuth(mode){
  if(!sb){toast('⚠️ Serveur non prêt');return}
  const email=document.getElementById('au-mail').value.trim(),password=document.getElementById('au-pass').value;
  if(!email||password.length<6){toast('⚠️ Email et mot de passe (6+ car.) requis');return}
  if(mode==='signup'){
    const username=document.getElementById('au-user').value.trim()||'Joueur_'+Math.floor(Math.random()*9999),gender=document.getElementById('au-gen').value;
    const {error}=await sb.auth.signUp({email,password,options:{data:{username,gender}}});
    if(error){toast('❌ '+error.message);return}
    closeM();toast('✅ Compte créé ! Vérifie ton email si demandé.');
  }else{
    const {error}=await sb.auth.signInWithPassword({email,password});
    if(error){toast('❌ '+error.message);return}
    closeM();toast('👋 Bon retour sur PLAYZONE !');
  }
}
async function logout(){if(sb)await sb.auth.signOut();toast('Déconnecté.')}