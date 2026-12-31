window.onerror=(m)=>{const e=document.getElementById('pcnt');if(e)e.textContent='Erreur : '+m};

const SB_URL='https://dmqtdeqtdajbazhjwqqr.supabase.co';
const SB_KEY='sb_publishable_8uFN4kmcTPzytgXiqA0bcQ_VjR0fz4D';
const ADMIN_EMAIL='elisedms93@gmail.com';

const BADGES=[
  {id:'bronze',n:'Bronze',min:13,cls:'b-bronze'},
  {id:'argent',n:'Argent',min:28,cls:'b-argent'},
  {id:'platine',n:'Platine',min:54,cls:'b-platine'},
  {id:'diamants',n:'Diamants',min:90,cls:'b-diamants'},
  {id:'legende',n:'Légende',min:150,cls:'b-legende'}
];
function badgeHtml(b){const f=BADGES.find(x=>x.id===b);return f?`<span class="vip-badge ${f.cls}">${ico('award',12)}${f.n}</span>`:''}

const ICONS={
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  crown:'<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>',
  trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>',
  missed:'<path d="m16 2 4 4m0-4-4 4M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>',
  cam:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  mic:'<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>',
  micOff:'<path d="M1 1l22 22M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23M12 19v4M8 23h8"/>',
  send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  set:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',check2:'<path d="M18 6 7 17l-5-5M22 10l-7.5 7.5L13 16"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  play:'<polygon points="5 3 19 12 5 21 5 3"/>',pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  min:'<path d="m6 9 6 6 6-6"/>',ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',plus:'<path d="M12 5v14M5 12h14"/>',
  thumb:'<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>',
  hand:'<path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  award:'<circle cx="12" cy="8" r="7"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/>',
  tag:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  wallet:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4"/>',
  bug:'<rect x="8" y="6" width="8" height="14" rx="4"/><path d="m19 7-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M20 13h-4M8 13H4M10 4l-1-2M14 4l1-2"/>'
};
const ico=(n,sz=17)=>`<svg class="ico" style="width:${sz}px;height:${sz}px" viewBox="0 0 24 24">${ICONS[n]||''}</svg>`;

const FREE_AVS=[{id:'b1',g:'boy',n:'Garçon 01',bg:'#0f172a',c1:'#00e5ff',c2:'#3b82f6',h:'#0ea5e9',v:'#00e5ff'},{id:'b2',g:'boy',n:'Garçon 02',bg:'#1e1014',c1:'#f97316',c2:'#ef4444',h:'#fb923c',v:'#fde047'},{id:'b3',g:'boy',n:'Garçon 03',bg:'#141126',c1:'#8b5cf6',c2:'#6366f1',h:'#a78bfa',v:'#c084fc'},{id:'b4',g:'boy',n:'Garçon 04',bg:'#0a1f18',c1:'#10b981',c2:'#059669',h:'#34d399',v:'#a7f3d0'},{id:'b5',g:'boy',n:'Garçon 05',bg:'#1f1808',c1:'#fbbf24',c2:'#d97706',h:'#fcd34d',v:'#fff'},{id:'g1',g:'girl',n:'Fille 01',bg:'#1f0b24',c1:'#ff2e93',c2:'#a855f7',h:'#f472b6',v:'#00e5ff'},{id:'g2',g:'girl',n:'Fille 02',bg:'#081b29',c1:'#38bdf8',c2:'#0ea5e9',h:'#bae6fd',v:'#fff'},{id:'g3',g:'girl',n:'Fille 03',bg:'#220e12',c1:'#fb7185',c2:'#f43f5e',h:'#fda4af',v:'#fde047'},{id:'g4',g:'girl',n:'Fille 04',bg:'#092119',c1:'#34d399',c2:'#10b981',h:'#6ee7b7',v:'#fef08a'},{id:'g5',g:'girl',n:'Fille 05',bg:'#171130',c1:'#c084fc',c2:'#818cf8',h:'#e9d5ff',v:'#38bdf8'}];
const FREE_BNS=[{id:'fb1',l:'Cyber (G)',css:'linear-gradient(135deg,#091e3a,#00e5ff,#1e1b4b)'},{id:'fb2',l:'Magma (G)',css:'linear-gradient(135deg,#2b0909,#ef4444,#f97316)'},{id:'fb3',l:'Shadow (G)',css:'linear-gradient(135deg,#0f0720,#7c3aed,#312e81)'},{id:'fb4',l:'Venom (G)',css:'linear-gradient(135deg,#042f2e,#10b981,#064e3b)'},{id:'fb5',l:'Gold (G)',css:'linear-gradient(135deg,#1c1917,#f59e0b,#78350f)'},{id:'fg1',l:'Sakura (F)',css:'linear-gradient(135deg,#3b0764,#ff2e93,#fbcfe8)'},{id:'fg2',l:'Aurora (F)',css:'linear-gradient(135deg,#0c4a6e,#38bdf8,#a5f3fc)'},{id:'fg3',l:'Sunset (F)',css:'linear-gradient(135deg,#4c0519,#fb7185,#fdba74)'},{id:'fg4',l:'Mint (F)',css:'linear-gradient(135deg,#064e3b,#2dd4bf,#a7f3d0)'},{id:'fg5',l:'Galaxy (F)',css:'linear-gradient(135deg,#1e1b4b,#c084fc,#f472b6)'}];
const FREE_CLAN_AVS=[{id:'cf1',n:'Bouclier Bleu',ico:'🛡️',c1:'#00e5ff',c2:'#2563eb'},{id:'cf2',n:'Flamme Rouge',ico:'🔥',c1:'#f97316',c2:'#dc2626'},{id:'cf3',n:'Étoile Violette',ico:'⚡',c1:'#a855f7',c2:'#ec4899'}];
const C_ICO=['🦁','🐉','🐺','🔥','💀','🦅','🥷','🐯','🐍','👑','⚡','🛡️','🐆','🦅','🔱','🦊','⚔️','🏺','🦈','🗡️','🌌','🐻','🦂','🪽','😈','🦊','🪖','❄️','⭐','💎'];
const C_COL=['#fbbf24','#ef4444','#00e5ff','#f97316','#a855f7','#38bdf8','#ff2e93','#10b981'];

const S={user:null,me:null,players:[],shop:[],inv:[],friends:[],reqs:[],blocked:[],notifs:[],clans:[],memberships:[],tournaments:[],entries:[],posts:[],clanPolls:[],onlineIds:new Set(),chatId:null,msgs:[],unreadMap:{},lastMsgs:{},activeClanId:null,clanMsgs:[],clanMembers:[],availOnly:false,shopCat:'all'};
let sb=null,_pendingPay=null,rtSub=null,_confirmFn=null;
const flagOf=cn=>(COUNTRIES.find(x=>x.n===cn)||{f:'🌍'}).f;
const isAdmin=()=>!!(S.user&&(S.user.email||'').toLowerCase()===ADMIN_EMAIL);
const isOnline=(uid)=>{if(S.onlineIds.has(uid))return true;const p=S.players.find(x=>x.id===uid);return !!(p?.last_seen&&(Date.now()-new Date(p.last_seen).getTime()<120000))};
function toast(m){const b=document.getElementById('toasts'),d=document.createElement('div');d.className='toast';d.textContent=m;b.appendChild(d);setTimeout(()=>d.remove(),3400)}

function askConfirm(msg,fn){_confirmFn=fn;openM(`<div style="text-align:center;padding:6px 2px"><div style="width:48px;height:48px;border-radius:50%;background:rgba(239,68,68,.16);color:#ff4d6d;display:grid;place-items:center;margin:0 auto 10px">${ico('ban',24)}</div><h3 style="margin-bottom:6px">Es-tu vraiment sûr ?</h3><p style="font-size:.86rem;color:#cbd5e1;margin-bottom:16px">${msg}</p><div style="display:flex;gap:8px"><button class="btn btn-s" style="flex:1" onclick="closeM()">Annuler</button><button class="btn btn-a" style="flex:1" onclick="const f=_confirmFn;closeM();if(f)f()">Oui, confirmer</button></div></div>`)}

function go(id,i){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('v-'+id).classList.add('active');
  document.querySelectorAll('.npill').forEach((b,k)=>b.classList.toggle('active',k===i));
  document.querySelectorAll('.bnav').forEach((b,k)=>b.classList.toggle('active',k===i));
  if(id==='profile')renderProfileForm();
  if(id==='social'&&typeof backToChatList==='function')backToChatList();
  if(id==='clans'){const tb=document.getElementById('clan-tabs-bar');if(tb)tb.style.display='flex';drawClans()}
}

function avHtml(id){const it=S.shop.find(x=>x.id===id);if(it?.media_url)return `<img src="${it.media_url}" alt="${it.name}"/>`;const a=FREE_AVS.find(x=>x.id===id)||{id,g:'boy',bg:'#141126',c1:'#00e5ff',c2:'#ff2e93',h:'#a78bfa',v:'#00e5ff'},girl=a.g==='girl';return `<svg viewBox="0 0 100 100"><defs><linearGradient id="g${a.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a.c1}"/><stop offset="100%" stop-color="${a.c2}"/></linearGradient></defs><rect width="100" height="100" fill="${a.bg}"/><circle cx="50" cy="50" r="42" fill="url(#g${a.id})" opacity=".24"/><path d="M18 100C20 74 80 74 82 100Z" fill="url(#g${a.id})"/>${girl?`<path d="M25 45Q22 80 33 84L67 84Q78 80 75 45Z" fill="${a.h}" opacity=".85"/>`:''}<circle cx="50" cy="46" r="22" fill="#f8d9c6"/><path d="M27 42Q32 16 52 18Q72 18 73 42Q63 30 50 32Q37 30 27 42Z" fill="${a.h}"/><rect x="32" y="40" width="36" height="11" rx="5" fill="#0b1120" stroke="${a.v}" stroke-width="2"/><circle cx="42" cy="45.5" r="2.5" fill="${a.v}"/><circle cx="58" cy="45.5" r="2.5" fill="${a.v}"/></svg>`}
function clanAvHtml(id){const it=S.shop.find(x=>x.id===id);if(it?.media_url)return `<img src="${it.media_url}" style="width:100%;height:100%;object-fit:cover"/>`;const fc=FREE_CLAN_AVS.find(x=>x.id===id);if(fc)return `<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,${fc.c1},${fc.c2});font-size:1.45rem">${fc.ico}</div>`;const idx=Math.max(0,(parseInt((id||'pc1').replace('pc',''),10)||1)-1);return `<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,${C_COL[idx%8]},#0f172a);font-size:1.5rem">${C_ICO[idx%30]}</div>`}
function bnHtml(id,h=106){const it=S.shop.find(x=>x.id===id);if(it?.media_url){const m=it.is_video?`<video src="${it.media_url}" autoplay loop muted playsinline></video>`:`<img src="${it.media_url}"/>`;return `<div class="banner" style="height:${h}px;background:#070a13">${m}<span class="vtag">${it.is_limited?'LIMITÉ':'BOUTIQUE'}</span></div>`}const fb=FREE_BNS.find(x=>x.id===id);return `<div class="banner" style="height:${h}px;background:${fb?fb.css:'linear-gradient(125deg,#1e103c,#7c3aed,#ff2e93,#00e5ff)'}">${it?`<span class="vtag">${it.name}</span>`:''}</div>`}
function initSelects(){
  document.getElementById('fg').innerHTML='<option value="">Tous les jeux ('+GAMES.length+')</option>'+GAMES.map(g=>`<option>${g}</option>`).join('');
  document.getElementById('fc').innerHTML='<option value="">Tous les pays ('+COUNTRIES.length+')</option>'+COUNTRIES.map(c=>`<option value="${c.n}">${c.f} ${c.n}</option>`).join('');
  document.getElementById('fl').innerHTML='<option value="">Toutes langues ('+LANGUAGES.length+')</option>'+LANGUAGES.map(l=>`<option>${l}</option>`).join('');
  document.getElementById('ecountry').innerHTML=COUNTRIES.map(c=>`<option value="${c.n}">${c.f} ${c.n}</option>`).join('');
  document.getElementById('elang').innerHTML=LANGUAGES.map(l=>`<option>${l}</option>`).join('');
}
function drawHeader(){
  const bar=document.getElementById('auth-bar');
  if(!S.user){bar.innerHTML=`<button class="btn btn-p btn-sm" onclick="openAuthModal('login')">${ico('user',15)}Connexion</button><button class="ibtn" onclick="openSettings()" title="Paramètres">${ico('set')}</button>`;return}
  const unread=S.notifs.filter(n=>!n.is_read).length+S.reqs.filter(r=>!r.sent).length,adm=isAdmin()?`<button class="btn btn-g btn-sm" onclick="openAdminRoom()">${ico('crown',15)}Contrôle</button>`:'';
  bar.innerHTML=`${adm}<button class="ibtn" onclick="openNotifs()">${ico('bell')}<span class="bdot">${unread}</span></button><button class="ibtn" onclick="openSettings()" title="Paramètres">${ico('set')}</button>`;
}
function openM(h){document.getElementById('mbody').innerHTML=`<div style="display:flex;justify-content:flex-end"><button class="btn btn-s btn-sm" onclick="closeM()">${ico('x',15)}</button></div>`+h;document.getElementById('mback').classList.add('open')}
function closeM(){document.getElementById('mback').classList.remove('open')}

function openAuthModal(mode='login'){
  const cOpts=COUNTRIES.map(c=>`<option value="${c.n}" ${c.n==='Bénin'?'selected':''}>${c.f} ${c.n}</option>`).join('');
  openM(`<div style="text-align:center;margin-bottom:12px"><div class="logo-i" style="margin:0 auto 8px">${ico('crown',18)}</div><h3>${mode==='login'?'Connexion PLAYZONE':'Créer un compte PLAYZONE'}</h3><p style="font-size:.78rem;color:var(--mut)">${mode==='login'?'Retrouve ta squad et tes tournois':'Rejoins la communauté gaming mondiale'}</p></div>
  <div style="display:grid;gap:9px">
    ${mode==='signup'?`<input id="au-user" placeholder="Pseudonyme unique (ex: Kyro)"/><input id="au-hdl" placeholder="Identifiant (ex: kyro_0000)"/><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select id="au-gen"><option value="">Sexe (obligatoire)</option><option value="boy">Masculin</option><option value="girl">Féminin</option></select><select id="au-cnt"><option value="">Pays (obligatoire)</option>${cOpts}</select></div>`:''}
    <input id="au-mail" type="email" placeholder="Adresse Email"/><input id="au-pass" type="password" placeholder="Mot de passe (6+ car.)"/>
    <button class="btn btn-p" onclick="submitAuth('${mode}')">${mode==='login'?'Se connecter':'Créer mon compte'}</button>
    ${mode==='login'?`<button class="btn btn-s btn-sm" onclick="forgotPw()">Mot de passe oublié ?</button>`:''}
    <button class="btn btn-s btn-sm" onclick="openAuthModal('${mode==='login'?'signup':'login'}')">${mode==='login'?'Pas encore de compte ? S’inscrire':'Déjà inscrit ? Se connecter'}</button>
  </div>`);
}
async function forgotPw(){const email=document.getElementById('au-mail')?.value.trim();if(!email){toast('Écris d’abord ton adresse email !');return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});toast(error?'Erreur : '+error.message:'Email de réinitialisation envoyé !')}
async function submitAuth(mode){
  if(!sb){toast('Serveur non prêt');return}
  const email=document.getElementById('au-mail').value.trim(),password=document.getElementById('au-pass').value;
  if(!email||password.length<6){toast('Email et mot de passe (6+ car.) requis');return}
  if(mode==='signup'){
    const username=document.getElementById('au-user').value.trim(),handle=document.getElementById('au-hdl').value.trim().toLowerCase(),gender=document.getElementById('au-gen').value,country=document.getElementById('au-cnt').value;
    if(!username||!gender||!country){toast('Remplis ton pseudo, ton sexe et ton pays !');return}
    if(!/^[a-z0-9]+_[0-9]+$/.test(handle)){toast('Identifiant incorrect (format requis : exemple_00)');return}
    const {data:chk}=await sb.rpc('check_signup_avail',{u_name:username,u_handle:handle});
    if(chk==='USERNAME_TAKEN'){toast('Ce pseudonyme est déjà utilisé !');return}
    if(chk==='HANDLE_TAKEN'){toast('Identifiant déjà utilisé !');return}
    const {error}=await sb.auth.signUp({email,password,options:{data:{username,handle,gender,country},emailRedirectTo:window.location.origin}});
    if(error){toast('Erreur : '+error.message);return}
    closeM();toast('Compte créé ! Vérifie ton email pour confirmer.');
  }else{
    const {error}=await sb.auth.signInWithPassword({email,password});
    if(error){toast('Erreur : '+error.message);return}
    closeM();toast('Bon retour sur PLAYZONE !');
  }
}
function logout(){askConfirm('Veux-tu vraiment te déconnecter de ton compte ?',async()=>{if(sb)await sb.auth.signOut();toast('Déconnecté.')})}