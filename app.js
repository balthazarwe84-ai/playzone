window.onerror = (m) => {
  const el = document.getElementById('pcnt');
  if (el) el.textContent = '⚠️ ' + m;
};

const SB_URL = 'https://dmqtdeqtdajbazhjwqqr.supabase.co';
const SB_KEY = 'sb_publishable_8uFN4kmcTPzytgXiqA0bcQ_VjR0fz4D';
const KK_KEY = 'ba151ac2e6415ba56bc86a8c697abe9b5afe1939';
const KK_SANDBOX = true;
const ADMIN_EMAIL = 'elisedms93@gmail.com';

const COUNTRIES = [{n:'Bénin',f:'🇧🇯'},{n:'Togo',f:'🇹🇬'},{n:"Côte d'Ivoire",f:'🇨🇮'},{n:'Sénégal',f:'🇸🇳'},{n:'Cameroun',f:'🇨🇲'},{n:'Nigeria',f:'🇳🇬'},{n:'Maroc',f:'🇲🇦'},{n:'Algérie',f:'🇩🇿'},{n:'Tunisie',f:'🇹🇳'},{n:'France',f:'🇫🇷'},{n:'Belgique',f:'🇧🇪'},{n:'Suisse',f:'🇨🇭'},{n:'Espagne',f:'🇪🇸'},{n:'Portugal',f:'🇵🇹'},{n:'Allemagne',f:'🇩🇪'},{n:'Royaume-Uni',f:'🇬🇧'},{n:'Italie',f:'🇮🇹'},{n:'Canada',f:'🇨🇦'},{n:'USA',f:'🇺🇸'},{n:'Brésil',f:'🇧🇷'},{n:'Mexique',f:'🇲🇽'},{n:'Argentine',f:'🇦🇷'},{n:'Japon',f:'🇯🇵'},{n:'Corée du Sud',f:'🇰🇷'},{n:'Inde',f:'🇮🇳'},{n:'Arabie Saoudite',f:'🇸🇦'}];
const LANGUAGES = ['Français','English','Español','Português','العربية','Deutsch','Italiano','日本語','한국어','中文','हिन्दी','Русский','Yorùbá','Fongbé'];
const GAMES = ['Free Fire','PUBG Mobile','COD Mobile','FC 25','eFootball','Fortnite','Valorant','Brawl Stars','Clash Royale','Mobile Legends','League of Legends','Counter-Strike 2','Apex Legends','Rocket League','GTA Online','Minecraft','Roblox','Genshin Impact','Rainbow Six Siege','Overwatch 2','Tekken 8','Street Fighter 6','NBA 2K25','Warframe'];

const FREE_AVS = [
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
const FREE_BNS = [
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

const S = {user:null,me:null,players:[],shop:[],inv:[],friends:[],reqs:[],blocked:[],notifs:[],clans:[],memberships:[],tournaments:[],entries:[],chatId:null,msgs:[],availOnly:false,shopCat:'all'};
let sb = null, _pendingPay = null, rtSub = null;

const flagOf = cn => (COUNTRIES.find(x => x.n === cn) || {f:'🌍'}).f;
const isAdmin = () => !!(S.user && (S.user.email || '').toLowerCase() === ADMIN_EMAIL);
function toast(m){const b=document.getElementById('toasts'),d=document.createElement('div');d.className='toast';d.textContent=m;b.appendChild(d);setTimeout(()=>d.remove(),3400)}

function go(id, i){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('v-' + id).classList.add('active');
  document.querySelectorAll('.npill').forEach((b, k) => b.classList.toggle('active', k === i));
  document.querySelectorAll('.bnav').forEach((b, k) => b.classList.toggle('active', k === i));
  if(id === 'profile') renderProfileForm();
  if(id === 'social') drawChat();
}

function avHtml(id){
  const it = S.shop.find(x => x.id === id);
  if(it?.media_url) return `<img src="${it.media_url}" alt="${it.name}"/>`;
  const a = FREE_AVS.find(x => x.id === id) || {id,g:'boy',bg:'#141126',c1:'#00e5ff',c2:'#ff2e93',h:'#a78bfa',v:'#00e5ff'}, girl = a.g === 'girl';
  return `<svg viewBox="0 0 100 100"><defs><linearGradient id="g${a.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a.c1}"/><stop offset="100%" stop-color="${a.c2}"/></linearGradient></defs><rect width="100" height="100" fill="${a.bg}"/><circle cx="50" cy="50" r="42" fill="url(#g${a.id})" opacity=".24"/><path d="M18 100C20 74 80 74 82 100Z" fill="url(#g${a.id})"/>${girl?`<path d="M25 45Q22 80 33 84L67 84Q78 80 75 45Z" fill="${a.h}" opacity=".85"/>`:''}<circle cx="50" cy="46" r="22" fill="#f8d9c6"/><path d="M27 42Q32 16 52 18Q72 18 73 42Q63 30 50 32Q37 30 27 42Z" fill="${a.h}"/><rect x="32" y="40" width="36" height="11" rx="5" fill="#0b1120" stroke="${a.v}" stroke-width="2"/><circle cx="42" cy="45.5" r="2.5" fill="${a.v}"/><circle cx="58" cy="45.5" r="2.5" fill="${a.v}"/></svg>`;
}
function bnHtml(id, h=94){
  const it = S.shop.find(x => x.id === id);
  if(it?.media_url) return `<div class="banner" style="height:${h}px;background:#070a13"><img src="${it.media_url}"/><span class="vtag">★ BOUTIQUE</span></div>`;
  const fb = FREE_BNS.find(x => x.id === id);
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
  const bar = document.getElementById('auth-bar');
  if(!S.user){bar.innerHTML='<button class="btn btn-p btn-sm" onclick="openAuthModal(\'login\')">🔑 Connexion</button>';return}
  const unread = S.notifs.filter(n => !n.is_read).length + S.reqs.filter(r => !r.sent).length;
  bar.innerHTML = `<button class="ibtn" onclick="openNotifs()">🔔<span class="bdot">${unread}</span></button><button class="ibtn" onclick="openSec()">🔐</button><button class="ibtn" onclick="logout()" title="Déconnexion">🚪</button>`;
}

function openM(h){document.getElementById('mbody').innerHTML=`<div style="display:flex;justify-content:flex-end"><button class="btn btn-s btn-sm" onclick="closeM()">✕</button></div>`+h;document.getElementById('mback').classList.add('open')}
function closeM(){document.getElementById('mback').classList.remove('open')}

function openAuthModal(mode='login'){
  openM(`<h3>${mode==='login'?'🔑 Connexion':'🚀 Créer un compte'}</h3>
  <div style="display:grid;gap:9px;margin-top:12px">
    ${mode==='signup'?`<input id="au-user" placeholder="Pseudonyme (ex: Kaelen_BJ)" /><select id="au-gen"><option value="boy">👦 Garçon (5 avatars animés)</option><option value="girl">👧 Fille (5 avatars animés)</option></select>`:''}
    <input id="au-mail" type="email" placeholder="Adresse Email" />
    <input id="au-pass" type="password" placeholder="Mot de passe (6+ caractères)" />
    <button class="btn btn-p" onclick="submitAuth('${mode}')">${mode==='login'?'Se connecter':'Créer mon compte'}</button>
    <button class="btn btn-s btn-sm" onclick="openAuthModal('${mode==='login'?'signup':'login'}')">${mode==='login'?'Pas encore de compte ? S’inscrire':'Déjà inscrit ? Se connecter'}</button>
  </div>`);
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

async function boot(){
  initSelects();drawHeader();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
  try{
    if(!window.supabase) throw new Error('Librairie Supabase non chargée');
    sb = window.supabase.createClient(SB_URL, SB_KEY);
  }catch(e){
    document.getElementById('pcnt').textContent = '⚠️ ' + e.message;
    return;
  }
  if(window.addSuccessListener){
    addSuccessListener(async res=>{
      if(!_pendingPay)return;
      const p=_pendingPay;_pendingPay=null;
      toast('⏳ Vérification sécurisée du paiement...');
      const {data,error}=await sb.functions.invoke('quick-handler',{body:{transactionId:res.transactionId,...p}});
      if(error||!data?.ok){toast('❌ Erreur : '+(data?.error||error?.message||'Échec'));return}
      toast('🎉 Paiement validé !');
      if(p.kind==='shop_item'){const col=p.itemType==='avatar'?'avatar_id':'banner_id';await sb.from('profiles').update({[col]:p.itemId}).eq('id',S.me.id)}
      await loadAll();
    });
    addFailedListener(()=>{_pendingPay=null;toast('❌ Paiement annulé ou refusé.')});
  }
  const {data:{session}} = await sb.auth.getSession();
  S.user = session?.user || null;
  await loadAll();
  sb.auth.onAuthStateChange(async(_e,sess)=>{S.user=sess?.user||null;await loadAll()});
}

async function loadAll(){
  const [{data:pl,error:e1},{data:sh},{data:cl},{data:tr}]=await Promise.all([
    sb.from('profiles').select('*').order('created_at',{ascending:false}).limit(80),
    sb.from('shop_items').select('*').order('id'),
    sb.from('clans').select('*').order('created_at',{ascending:false}),
    sb.from('tournaments').select('*').order('starts_at')
  ]);
  if(e1) toast('⚠️ '+e1.message);
  S.players=pl||[];S.shop=sh||[];S.clans=cl||[];S.tournaments=tr||[];
  if(S.user){
    const [{data:me},{data:inv},{data:frs},{data:nt},{data:cm},{data:te}]=await Promise.all([
      sb.from('profiles').select('*').eq('id',S.user.id).single(),
      sb.from('user_inventory').select('item_id').eq('user_id',S.user.id),
      sb.from('friendships').select('*').or(`requester_id.eq.${S.user.id},addressee_id.eq.${S.user.id}`),
      sb.from('notifications').select('*').eq('user_id',S.user.id).order('created_at',{ascending:false}).limit(25),
      sb.from('clan_members').select('clan_id').eq('user_id',S.user.id),
      sb.from('tournament_entries').select('tournament_id').eq('user_id',S.user.id)
    ]);
    S.me=me;S.inv=(inv||[]).map(x=>x.item_id);S.notifs=nt||[];
    S.memberships=(cm||[]).map(x=>x.clan_id);S.entries=(te||[]).map(x=>x.tournament_id);
    S.friends=[];S.reqs=[];S.blocked=[];
    (frs||[]).forEach(f=>{
      const oid=f.requester_id===S.user.id?f.addressee_id:f.requester_id;
      if(f.status==='blocked')S.blocked.push(oid);
      else if(f.status==='accepted')S.friends.push(oid);
      else if(f.status==='pending'&&f.addressee_id===S.user.id)S.reqs.push({fid:f.id,uid:f.requester_id});
      else if(f.status==='pending'&&f.requester_id===S.user.id)S.reqs.push({fid:f.id,uid:f.addressee_id,sent:1});
    });
    setupRealtime();
  }else{S.me=null;S.inv=[];S.friends=[];S.reqs=[];S.notifs=[]}
  const upBtn=document.getElementById('admin-up-btn');
  if(upBtn)upBtn.style.display=isAdmin()?'inline-flex':'none';
  drawHeader();drawPlayers();drawShop();drawClans();drawChat();renderProfileForm();
}

function setupRealtime(){
  if(rtSub)sb.removeChannel(rtSub);
  rtSub=sb.channel('pz-live')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`receiver_id=eq.${S.user.id}`},p=>{if(S.chatId===p.new.sender_id){S.msgs.push(p.new);renderMsgs()}toast('💬 Nouveau message !')})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${S.user.id}`},p=>{S.notifs.unshift(p.new);drawHeader();toast('🔔 '+p.new.message)}).subscribe();
}

function toggleAvailFilter(){S.availOnly=!S.availOnly;document.getElementById('favail').classList.toggle('active',S.availOnly);drawPlayers()}
function drawPlayers(){
  const q=document.getElementById('fq').value.toLowerCase(),g=document.getElementById('fg').value,c=document.getElementById('fc').value,l=document.getElementById('fl').value;
  const list=S.players.filter(p=>{
    if(S.user&&p.id===S.user.id)return false;
    if(S.blocked.includes(p.id))return false;
    if(q&&!p.username.toLowerCase().includes(q))return false;
    if(g&&!(p.games||[]).includes(g))return false;
    if(c&&p.country!==c)return false;
    if(l&&p.language!==l)return false;
    if(S.availOnly&&!(p.is_available&&p.share_availability))return false;
    return true;
  });
  document.getElementById('pcnt').textContent=list.length+' joueur(s)';
  document.getElementById('pgrid').innerHTML=list.map(p=>{
    const isFr=S.friends.includes(p.id),req=S.reqs.find(r=>r.uid===p.id),dispo=p.is_available&&p.share_availability;
    return `<div class="card">${bnHtml(p.banner_id,90)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av">${avHtml(p.avatar_id)}<span class="sdot ${dispo?'on':'off'}"></span></div><span class="pill">Niv. ${p.level}</span></div><div style="display:flex;justify-content:space-between"><strong>${flagOf(p.country)} ${p.username} ${p.is_premium?'⭐':''}</strong><span style="font-size:.73rem;color:${dispo?'var(--grn)':'var(--mut)'};font-weight:700">${dispo?'● Dispo':'○ Occupé'}</span></div><div style="font-size:.75rem;color:var(--mut);margin:2px 0 6px">🗣️ ${p.language} • ${p.country}</div><p style="font-size:.81rem;color:#cbd5e1">${p.bio||''}</p><div class="tags">${(p.games||[]).map(x=>`<span class="tag g">🎮 ${x}</span>`).join('')}</div><div style="display:flex;gap:7px;margin-top:10px"><button class="btn ${isFr?'btn-s':'btn-p'} btn-sm" style="flex:1" onclick="addFriend('${p.id}')">${isFr?'✅ Ami':(req?'⏳ En attente':'➕ Ajouter')}</button><button class="btn btn-s btn-sm" onclick="openChatWith('${p.id}')">💬</button><button class="btn btn-a btn-sm" onclick="go('shop',1);toast('🎁 Choisis un cadeau pour ${p.username}')">🎁</button></div></div></div>`;
  }).join('')||'<p style="color:var(--mut)">Aucun autre joueur inscrit pour le moment.</p>';
}

async function addFriend(pid){
  if(!S.user){openAuthModal('login');return}
  if(S.friends.includes(pid)||S.reqs.find(r=>r.uid===pid))return;
  const {error}=await sb.from('friendships').insert({requester_id:S.user.id,addressee_id:pid,status:'pending'});
  if(error){toast('❌ '+error.message);return}
  await sb.from('notifications').insert({user_id:pid,message:`🤝 ${S.me.username} t’a envoyé une demande d’ami.`});
  toast('🤝 Demande envoyée !');loadAll();
}

function setShopCat(c,b){S.shopCat=c;document.querySelectorAll('#shop-tabs button').forEach(x=>x.className='btn btn-s btn-sm');b.className='btn btn-p btn-sm';drawShop()}
function drawShop(){
  const items=S.shop.filter(x=>S.shopCat==='all'||x.type===S.shopCat);
  document.getElementById('sgrid').innerHTML=items.map(it=>{
    const own=S.inv.includes(it.id);
    const prev=it.type==='avatar'?`<div style="height:104px;display:grid;place-items:center;background:#090d1a;position:relative"><div class="av" style="width:74px;height:74px;border-color:var(--acc)">${avHtml(it.id)}</div><span class="vtag" style="position:absolute;bottom:7px;right:7px">${it.gender==='boy'?'👦 GARÇON':'👧 FILLE'}</span></div>`:bnHtml(it.id,104);
    return `<div class="card">${prev}<div style="padding:13px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><strong>${it.name}</strong><span class="pill" style="background:rgba(251,191,36,.18);color:#fde68a">${Number(it.price_eur).toFixed(2)} €</span></div><div style="font-size:.73rem;color:#6ee7b7;margin-bottom:10px">♾️ Permanent • ${it.price_xof} FCFA</div><div style="display:flex;gap:7px"><button class="btn ${own?'btn-s':'btn-p'} btn-sm" style="flex:1" onclick="startBuy('${it.id}','${it.type}',${it.price_xof},0)">${own?'✅ Débloqué':'🛒 Acheter'}</button><button class="btn btn-a btn-sm" onclick="startBuy('${it.id}','${it.type}',${it.price_xof},1)">🎁 Offrir</button></div></div></div>`;
  }).join('');
}

function startBuy(itemId,itemType,xof,isGift){
  if(!S.user){openAuthModal('login');return}
  if(!isGift&&S.inv.includes(itemId)){toast('✅ Tu possèdes déjà cet article !');return}
  if(isGift){
    if(!S.friends.length){toast('Ajoute d’abord un ami pour offrir un cadeau !');return}
    const opts=S.friends.map(fid=>{const f=S.players.find(p=>p.id===fid);return f?`<option value="${f.id}">${f.username}</option>`:''}).join('');
    openM(`<h3>🎁 Offrir à un ami</h3><select id="gift-f" style="margin:12px 0">${opts}</select><button class="btn btn-a" style="width:100%" onclick="launchPay('gift','${itemId}','${itemType}',${xof},document.getElementById('gift-f').value)">💳 Payer ${xof} FCFA</button>`);
    return;
  }
  launchPay('shop_item',itemId,itemType,xof,null);
}
function launchPay(kind,itemId,itemType,xof,targetUserId,clanData=null){
  closeM();
  if(typeof openKkiapayWidget==='undefined'){toast('⏳ KKiaPay indisponible');return}
  _pendingPay={kind,itemId,itemType,targetUserId,clanData};
  openKkiapayWidget({amount:xof,position:'center',callback:'',theme:'#00e5ff',sandbox:KK_SANDBOX,key:KK_KEY});
}

function subTab(w){document.getElementById('pan-c').style.display=w==='c'?'block':'none';document.getElementById('pan-t').style.display=w==='t'?'block':'none';document.getElementById('tab-c').className='btn '+(w==='c'?'btn-p':'btn-s');document.getElementById('tab-t').className='btn '+(w==='t'?'btn-p':'btn-s')}
function drawClans(){
  document.getElementById('cgrid').innerHTML=S.clans.map(c=>{const inC=S.memberships.includes(c.id);return `<div class="card" style="padding:14px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><div style="width:44px;height:44px;border-radius:11px;background:var(--elev);display:grid;place-items:center;font-size:1.3rem">${c.logo}</div><div><strong>[${c.tag}] ${c.name}</strong><div style="font-size:.74rem;color:var(--mut)">${c.country}</div></div></div><p style="font-size:.81rem;color:#cbd5e1;margin-bottom:10px">${c.description}</p><button class="btn ${inC?'btn-s':'btn-p'} btn-sm" style="width:100%" onclick="togClan('${c.id}',${inC})">${inC?'✅ Membre (Quitter)':'Rejoindre'}</button></div>`}).join('')||'<p style="color:var(--mut)">Aucun clan créé pour le moment.</p>';
  document.getElementById('tgrid').innerHTML=S.tournaments.map(t=>{const inT=S.entries.includes(t.id);return `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span class="tag g">🎮 ${t.game}</span><span style="font-size:.75rem;