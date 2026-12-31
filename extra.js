let _presChan=null;

async function boot(){
  const ref=new URLSearchParams(location.search).get('ref');if(ref)localStorage.setItem('pz_ref',ref);
  initSelects();drawHeader();applySiteLang(CUR_LANG);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
  const h=location.hash,q=location.search;
  const isPaid=q.includes('paid=1'),isRec=h.includes('type=recovery'),isConf=(h.includes('type=signup')||h.includes('access_token=')||q.includes('code='))&&!isRec,hasErr=h.includes('error_description=');
  try{if(!window.supabase)throw new Error('Librairie Supabase non chargée');sb=window.supabase.createClient(SB_URL,SB_KEY)}
  catch(e){document.getElementById('pcnt').textContent='Erreur : '+e.message;return}
  const {data:{session}}=await sb.auth.getSession();
  S.user=session?.user||null;await loadAll();
  if(hasErr){history.replaceState(null,'',location.pathname);toast('Lien expiré ou déjà utilisé.');}
  else if(isPaid&&S.user){history.replaceState(null,'',location.pathname);openM(`<div style="text-align:center;padding:8px 2px"><div style="width:56px;height:56px;border-radius:50%;background:rgba(16,185,129,.18);border:2px solid #10b981;color:#10b981;display:grid;place-items:center;margin:0 auto 12px">${ico('check',26)}</div><h3 style="margin-bottom:6px">Paiement Chariow reçu !</h3><p style="font-size:.85rem;color:#cbd5e1;margin-bottom:16px">Ton solde d’achat PLAYZONE est mis à jour.</p><button class="btn btn-p" style="width:100%" onclick="closeM();loadAll()">Continuer</button></div>`);}
  else if(isRec&&S.user){history.replaceState(null,'',location.pathname);openResetPwModal();}
  else if(isConf&&S.user){history.replaceState(null,'',location.pathname);openM(`<div style="text-align:center;padding:8px 2px"><div style="width:56px;height:56px;border-radius:50%;background:rgba(16,185,129,.18);border:2px solid #10b981;color:#10b981;display:grid;place-items:center;margin:0 auto 12px">${ico('check',26)}</div><h3 style="margin-bottom:6px">Email confirmé avec succès !</h3><p style="font-size:.85rem;color:#cbd5e1;margin-bottom:16px">Ton compte PLAYZONE est activé.</p><button class="btn btn-p" style="width:100%" onclick="closeM();go('profile',4)">Compléter mon profil</button></div>`);}
  sb.auth.onAuthStateChange(async(ev,sess)=>{if(ev==='PASSWORD_RECOVERY')openResetPwModal();S.user=sess?.user||null;await loadAll()});
}

function openResetPwModal(){openM(`<h3>Nouveau mot de passe</h3><div style="display:grid;gap:9px;margin-top:12px"><input id="rec-pw" type="password" placeholder="Nouveau mot de passe (6+ car.)"/><button class="btn btn-p" onclick="saveResetPw()">Enregistrer</button></div>`)}
async function saveResetPw(){const p=document.getElementById('rec-pw').value;if(p.length<6){toast('6 caractères minimum');return}const {error}=await sb.auth.updateUser({password:p});closeM();toast(error?error.message:'Mot de passe réinitialisé !')}
function updateMsgTabBadge(){const tot=Object.values(S.unreadMap).reduce((a,b)=>a+b,0),el=document.getElementById('msg-tab-dot');if(el){el.style.display=tot>0?'grid':'none';el.textContent=tot>99?'99+':tot}}

async function loadAll(){
  const [{data:pl,error:e1},{data:sh},{data:cl},{data:tr},{data:ps}]=await Promise.all([
    sb.from('profiles').select('*').order('created_at',{ascending:false}).limit(80),
    sb.from('shop_items').select('*').order('id'),sb.from('clans').select('*').order('created_at',{ascending:false}),
    sb.from('tournaments').select('*').order('starts_at'),sb.from('posts').select('*').order('created_at',{ascending:false}).limit(40)
  ]);
  if(e1)toast(e1.message);
  S.players=pl||[];S.shop=sh||[];S.clans=cl||[];S.tournaments=tr||[];S.posts=ps||[];
  if(S.user){
    const [{data:me},{data:inv},{data:frs},{data:nt},{data:cm},{data:te},{data:allM}]=await Promise.all([
      sb.from('profiles').select('*').eq('id',S.user.id).single(),sb.from('user_inventory').select('item_id').eq('user_id',S.user.id),
      sb.from('friendships').select('*').or(`requester_id.eq.${S.user.id},addressee_id.eq.${S.user.id}`),
      sb.from('notifications').select('*').eq('user_id',S.user.id).order('created_at',{ascending:false}).limit(25),
      sb.from('clan_members').select('clan_id').eq('user_id',S.user.id),sb.from('tournament_entries').select('tournament_id').eq('user_id',S.user.id),
      sb.from('messages').select('*').or(`sender_id.eq.${S.user.id},receiver_id.eq.${S.user.id}`).order('created_at',{ascending:false}).limit(200)
    ]);
    S.me=me;S.inv=(inv||[]).map(x=>x.item_id);S.notifs=nt||[];S.memberships=(cm||[]).map(x=>x.clan_id);S.entries=(te||[]).map(x=>x.tournament_id);
    if(!S.activeClanId&&S.memberships.length)S.activeClanId=S.memberships[0];
    const savedRef=localStorage.getItem('pz_ref');
    if(savedRef&&S.me&&!S.me.referred_by&&savedRef!==S.user.id){await sb.from('profiles').update({referred_by:savedRef}).eq('id',S.user.id);localStorage.removeItem('pz_ref')}
    S.friends=[];S.reqs=[];S.blocked=[];S.unreadMap={};S.lastMsgs={};
    (frs||[]).forEach(f=>{const oid=f.requester_id===S.user.id?f.addressee_id:f.requester_id;if(f.status==='blocked')S.blocked.push(oid);else if(f.status==='accepted')S.friends.push(oid);else if(f.status==='pending'&&f.addressee_id===S.user.id)S.reqs.push({fid:f.id,uid:f.requester_id});else if(f.status==='pending'&&f.requester_id===S.user.id)S.reqs.push({fid:f.id,uid:f.addressee_id,sent:1})});
    (allM||[]).forEach(m=>{const oid=m.sender_id===S.user.id?m.receiver_id:m.sender_id;if(!S.lastMsgs[oid])S.lastMsgs[oid]=m;if(m.receiver_id===S.user.id&&!m.is_read)S.unreadMap[oid]=(S.unreadMap[oid]||0)+1});
    setupRealtime();initPresence();if(typeof initCallChannel==='function')initCallChannel();
  }else{S.me=null;S.inv=[];S.friends=[];S.reqs=[];S.notifs=[];S.memberships=[];S.activeClanId=null;S.unreadMap={};S.lastMsgs={}}
  const upBtn=document.getElementById('admin-up-btn');if(upBtn)upBtn.style.display=isAdmin()?'inline-flex':'none';
  updateMsgTabBadge();drawHeader();drawPlayers();drawShop();drawClans();
  if(typeof drawChatList==='function')drawChatList();if(typeof drawVictories==='function')drawVictories();if(typeof drawLeaderboard==='function')drawLeaderboard();
  renderProfileForm();
}

function initPresence(){
  if(_presChan||!S.user)return;
  _presChan=sb.channel('pz-presence',{config:{presence:{key:S.user.id}}});
  _presChan.on('presence',{event:'sync'},()=>{S.onlineIds=new Set(Object.keys(_presChan.presenceState()));drawPlayers();if(typeof drawChatList==='function')drawChatList()}).subscribe(s=>{if(s==='SUBSCRIBED')_presChan.track({user_id:S.user.id})});
  sb.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',S.user.id);
  clearInterval(_lastSeenInt);_lastSeenInt=setInterval(()=>{if(S.user)sb.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',S.user.id)},60000);
}

function setupRealtime(){
  if(rtSub)sb.removeChannel(rtSub);
  rtSub=sb.channel('pz-live')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`receiver_id=eq.${S.user.id}`},p=>{
      S.lastMsgs[p.new.sender_id]=p.new;
      const inRoom=document.getElementById('v-social').classList.contains('active')&&document.getElementById('wa-room').style.display==='block'&&S.chatId===p.new.sender_id;
      if(inRoom){S.msgs.push(p.new);renderMsgs();if(typeof markMsgsRead==='function')markMsgsRead(S.chatId)}
      else{S.unreadMap[p.new.sender_id]=(S.unreadMap[p.new.sender_id]||0)+1;updateMsgTabBadge();if(typeof drawChatList==='function')drawChatList()}
      toast(p.new.msg_type==='missed_call'?'Appel manqué reçu':'Nouveau message privé !');
    })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},p=>{if(p.new.sender_id!==S.user.id&&p.new.receiver_id!==S.user.id)return;const oid=p.new.sender_id===S.user.id?p.new.receiver_id:p.new.sender_id;if(S.lastMsgs[oid]?.id===p.new.id)S.lastMsgs[oid]=p.new;const idx=S.msgs.findIndex(m=>m.id===p.new.id);if(idx>-1){S.msgs[idx]=p.new;renderMsgs()}if(typeof drawChatList==='function')drawChatList()})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'clan_messages'},p=>{if(S.activeClanId===p.new.clan_id&&p.new.sender_id!==S.user.id){S.clanMsgs.push(p.new);if(typeof renderClanMsgs==='function')renderClanMsgs()}})
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'clan_messages'},p=>{const idx=S.clanMsgs.findIndex(m=>m.id===p.new.id);if(idx>-1){S.clanMsgs[idx]=p.new;if(typeof renderClanMsgs==='function')renderClanMsgs()}})
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${S.user.id}`},p=>{S.notifs.unshift(p.new);drawHeader();toast(p.new.message)}).subscribe();
}

function toggleAvailFilter(){S.availOnly=!S.availOnly;document.getElementById('favail').classList.toggle('active',S.availOnly);drawPlayers()}
function drawPlayers(){
  const q=document.getElementById('fq').value.trim().toLowerCase().replace(/^@/,''),g=document.getElementById('fg').value,c=document.getElementById('fc').value,l=document.getElementById('fl').value;
  const list=S.players.filter(p=>{
    if(S.user&&p.id===S.user.id)return false;if(S.blocked.includes(p.id))return false;
    if(q){const h=(p.handle||'').toLowerCase(),u=(p.username||'').toLowerCase();if(!h.includes(q)&&!u.includes(q))return false}
    if(g&&!(p.games||[]).includes(g))return false;if(c&&p.country!==c)return false;if(l&&p.language!==l)return false;
    if(S.availOnly&&!(p.is_available&&p.share_availability))return false;return true;
  });
  document.getElementById('pcnt').textContent=list.length+' joueur(s)';
  document.getElementById('pgrid').innerHTML=list.map(p=>{
    const isFr=S.friends.includes(p.id),req=S.reqs.find(r=>r.uid===p.id),onl=isOnline(p.id);
    let btnTxt='+ Ajouter',btnCls='btn-p',btnAct=`addFriend('${p.id}')`;
    if(isFr){btnTxt=ico('check',14)+'Ami';btnCls='btn-s';btnAct='';}else if(req&&req.sent){btnTxt='Demande envoyée';btnCls='btn-s';btnAct='';}else if(req&&!req.sent){btnTxt='Répondre';btnCls='btn-p';btnAct='openNotifs()';}
    return `<div class="card">${bnHtml(p.banner_id,94)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av" style="cursor:pointer" onclick="openPlayerProfile('${p.id}')">${avHtml(p.avatar_id)}<span class="sdot ${onl?'on':'off'}"></span></div><div style="display:flex;gap:5px;align-items:center">${badgeHtml(p.badge)}<span class="pill">Niv. ${p.level}</span></div></div><div style="display:flex;justify-content:space-between;align-items:center"><strong style="cursor:pointer" onclick="openPlayerProfile('${p.id}')">${flagOf(p.country)} ${p.username} ${p.is_premium?ico('star',14):''}</strong><span style="font-size:.73rem;color:${onl?'var(--grn)':'var(--mut)'};font-weight:700">${onl?'En ligne':'Hors ligne'}</span></div><div style="font-size:.74rem;color:var(--pri);margin:1px 0 3px">@${p.handle||'playzone'} • ${p.gender==='girl'?'Féminin':'Masculin'}</div><div style="font-size:.74rem;color:var(--mut);margin-bottom:6px">${p.language} • ${p.country}</div><p style="font-size:.81rem;color:#cbd5e1">${p.bio||''}</p><div class="tags">${(p.games||[]).map(x=>`<span class="tag g">${x}</span>`).join('')}</div><div style="display:flex;gap:7px;margin-top:10px"><button class="btn ${btnCls} btn-sm" style="flex:1" onclick="${btnAct}">${btnTxt}</button><button class="btn btn-s btn-sm" onclick="giveGG('${p.id}')">${ico('thumb',14)} ${p.gg_count||0}</button><button class="btn btn-s btn-sm" onclick="openChatWith('${p.id}')">${ico('msg',15)}</button><button class="btn btn-a btn-sm" onclick="go('shop',1)">${ico('gift',15)}</button></div></div></div>`;
  }).join('')||'<p style="color:var(--mut)">Aucun joueur trouvé pour cet identifiant.</p>';
}

async function addFriend(pid){if(!S.user){openAuthModal('login');return}if(S.friends.includes(pid)||S.reqs.find(r=>r.uid===pid))return;const {error}=await sb.from('friendships').insert({requester_id:S.user.id,addressee_id:pid,status:'pending'});if(error){toast(error.message);return}await sb.from('notifications').insert({user_id:pid,message:`${S.me.username} t’a envoyé une demande d’ami.`});toast('Demande envoyée !');await loadAll()}
function fmtExp(iso){if(!iso)return 'Terminé';const sec=Math.floor((new Date(iso).getTime()-Date.now())/1000);if(sec<=0)return 'Expiré';const d=Math.floor(sec/86400),h=Math.floor((sec%86400)/3600),m=Math.floor((sec%3600)/60),s=sec%60,p=n=>String(n).padStart(2,'0');return d>0?`${d}j ${p(h)}h ${p(m)}m ${p(s)}s`:`${p(h)}:${p(m)}:${p(s)}`}
setInterval(()=>{document.querySelectorAll('.cd-tmr').forEach(el=>{el.textContent=fmtExp(el.dataset.exp)})},1000);

function setShopCat(c,b){S.shopCat=c;document.querySelectorAll('#shop-tabs button').forEach(x=>{x.className='btn btn-s btn-sm';x.style.flexShrink='0'});b.className='btn btn-p btn-sm';b.style.flexShrink='0';drawShop()}
function drawShop(){
  const adm=isAdmin(),now=Date.now();
  const items=S.shop.filter(x=>{const a=!x.is_limited||!x.expires_at||new Date(x.expires_at).getTime()>now;if(!a)return false;if(S.shopCat==='limited')return !!x.is_limited;return S.shopCat==='all'||x.type===S.shopCat}).sort((a,b)=>(b.is_limited?1:0)-(a.is_limited?1:0));
  document.getElementById('sgrid').innerHTML=items.map(it=>{
    const own=S.inv.includes(it.id),isFree=(Number(it.price_eur)===0&&!it.unlock_by_share);let prev='';
    if(it.type==='avatar')prev=`<div style="height:106px;display:grid;place-items:center;background:#080c19;position:relative"><div class="av" style="width:74px;height:74px;border-color:var(--acc)">${avHtml(it.id)}</div><span class="vtag" style="position:absolute;bottom:7px;right:7px">${it.is_limited?'LIMITÉ':(it.gender==='boy'?'GARÇON':'FILLE')}</span></div>`;
    else if(it.type==='clan_avatar')prev=`<div style="height:106px;display:grid;place-items:center;background:#090d1c;position:relative"><div style="width:74px;height:74px;border-radius:18px;overflow:hidden;border:2.5px solid var(--gold)">${clanAvHtml(it.id)}</div><span class="vtag" style="position:absolute;bottom:7px;right:7px">${it.is_limited?'LIMITÉ':'CLAN'}</span></div>`;
    else prev=bnHtml(it.id,106);
    const buyTxt=own?ico('check',14)+'Débloqué':(it.unlock_by_share?ico('share',14)+'Partager':(adm||isFree?ico('crown',14)+'Gratuit':t('buy_b')));
    const subTxt=it.is_limited?`<span style="color:#fda4af;font-weight:700">Fin dans : <span class="cd-tmr" data-exp="${it.expires_at}">${fmtExp(it.expires_at)}</span></span>`:(it.unlock_by_share?'Déblocage par partage':(isFree?'Gratuit':`Permanent • ${adm?'Gratuit Dev':it.price_xof+' FCFA'}`));
    const act=it.unlock_by_share&&!own?'openShareCenter()':`startBuy('${it.id}','${it.type}',${it.price_xof},${isFree?1:0},0)`;
    const giftBtn=it.unlock_by_share?'':`<button class="btn btn-a btn-sm" onclick="startBuy('${it.id}','${it.type}',${it.price_xof},${isFree?1:0},1)">${ico('gift',14)}${t('gift_b')}</button>`;
    return `<div class="card" style="${it.is_limited?'border-color:rgba(255,46,147,.55)':''}">${prev}<div style="padding:13px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><strong>${it.name}</strong><span class="pill" style="background:rgba(251,191,36,.18);color:#fde68a">${it.unlock_by_share?'Mission':(adm||isFree?'0 €':Number(it.price_eur).toFixed(2)+' €')}</span></div><div style="font-size:.73rem;color:#6ee7b7;margin-bottom:10px">${subTxt}</div><div style="display:flex;gap:7px"><button class="btn ${own?'btn-s':(adm||isFree?'btn-g':'btn-p')} btn-sm" style="flex:1" onclick="${act}">${buyTxt}</button>${giftBtn}</div></div></div>`;
  }).join('')||`<p style="color:var(--mut)">Aucun article dans cette catégorie.</p>`;
}

async function startBuy(itemId,itemType,xof,isFree,isGift){
  if(!S.user){openAuthModal('login');return}if(!isGift&&S.inv.includes(itemId)){toast('Tu possèdes déjà cet article !');return}const adm=isAdmin();
  if(isGift){if(!S.friends.length){toast('Ajoute d’abord un ami !');return}const opts=S.friends.map(fid=>{const f=S.players.find(p=>p.id===fid);return f?`<option value="${f.id}">${f.username}</option>`:''}).join('');const btn=adm?`<button class="btn btn-g" style="width:100%" onclick="adminGift('${itemId}',document.getElementById('gift-f').value)">Offrir gratuitement (Dev)</button>`:`<button class="btn btn-p" style="width:100%" onclick="launchPay('gift','${itemId}','${itemType}',${xof},document.getElementById('gift-f').value)">Offrir (avec mon solde)</button>`;openM(`<h3>Offrir à un ami</h3><select id="gift-f" style="margin:12px 0">${opts}</select>${btn}`);return}
  if(adm||isFree){toast('Déblocage...');const {error}=await sb.from('user_inventory').upsert({user_id:S.user.id,item_id:itemId},{onConflict:'user_id,item_id'});if(error){toast(error.message);return}if(itemType==='avatar'||itemType==='banner'){const col=itemType==='avatar'?'avatar_id':'banner_id';await sb.from('profiles').update({[col]:itemId}).eq('id',S.user.id)}toast('Débloqué !');await loadAll();return}
  launchPay('shop_item',itemId,itemType,xof,null);
}
async function adminGift(itemId,fid){closeM();toast('Envoi du cadeau...');const {error}=await sb.from('user_inventory').upsert({user_id:fid,item_id:itemId,gifted_by:S.user.id},{onConflict:'user_id,item_id'});if(error){toast(error.message);return}await sb.from('notifications').insert({user_id:fid,message:'Le créateur de PLAYZONE vient de t’offrir un cadeau !'});toast('Cadeau envoyé gratuitement !')}
async function launchPay(kind,itemId,itemType,xof,targetUserId,clanData=null){
  closeM();toast('Vérification de ton solde...');
  const {data,error}=await sb.rpc('spend_credits',{kind_arg:kind,item_id_arg:itemId||null,target_uid_arg:targetUserId||null,clan_data_arg:clanData||null});
  if(error){toast('Erreur : '+error.message);return}if(data==='LOW_BALANCE'){openRechargeModal();return}if(data!=='OK'){toast('Erreur : '+data);return}
  if(kind==='shop_item'&&(itemType==='avatar'||itemType==='banner')){const col=itemType==='avatar'?'avatar_id':'banner_id';await sb.from('profiles').update({[col]:itemId}).eq('id',S.user.id)}
  toast('Achat validé et débloqué !');await loadAll();
}
function openRechargeModal(){if(!S.user){openAuthModal('login');return}const cr=Number(S.me?.credits_eur||0).toFixed(2);openM(`<h3>Recharger mon solde d’achat</h3><p style="font-size:.82rem;color:#cbd5e1;margin:6px 0 12px">Solde actuel : <strong style="color:var(--pri)">${cr} € (${fmtLocalMoney(cr)})</strong><br/>Paie par <strong>MTN MoMo, Moov, Celtiis, Visa ou Mastercard</strong> via Chariow :</p><input id="chg-phone" placeholder="Ton numéro Mobile Money (ex: +2290197000000)" style="margin-bottom:10px"/><div style="display:grid;gap:8px"><button class="btn btn-p" onclick="payChariowPack(1)">Pack 1 € (655 F CFA)</button><button class="btn btn-p" onclick="payChariowPack(2.5)">Pack 2,50 € (1 650 F CFA)</button><button class="btn btn-a" onclick="payChariowPack(5)">Pack 5 € (3 275 F CFA)</button><button class="btn btn-g" onclick="payChariowPack(10)">Pack 10 € (6 550 F CFA)</button></div>`)}
async function payChariowPack(eur){const phone=document.getElementById('chg-phone')?.value.trim()||'';toast('Ouverture du paiement Chariow...');const {data,error}=await sb.functions.invoke('hyper-task',{body:{packEur:eur,phone,countryCode:'BJ',redirectUrl:window.location.origin+'/?paid=1'}});if(error||!data?.url){toast('Erreur : '+(data?.error||error?.message||'Impossible d’ouvrir Chariow'));return}window.location.href=data.url}