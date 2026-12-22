function onGenderChange(g){S.me.gender=g;S.me.avatar_id=g==='boy'?'b1':'g1';renderProfileForm()}
function togMyGame(g){S.me.games=S.me.games.includes(g)?S.me.games.filter(x=>x!==g):[...S.me.games,g];renderProfileForm()}

function renderProfileForm(){
  document.getElementById('profile-guest').style.display=S.me?'none':'block';
  document.getElementById('profile-body').style.display=S.me?'block':'none';
  const fBtn=document.getElementById('btn-friends-cnt'),wBtn=document.getElementById('btn-wallet');
  if(fBtn)fBtn.innerHTML=`${ico('users',14)}Liste d'amis (${S.friends.length})`;
  if(wBtn&&S.me)wBtn.innerHTML=`${ico('wallet',14)}${fmtLocalMoney(S.me.wallet_eur||0)}`;
  if(!S.me)return;
  const u=S.me;
  document.getElementById('epseudo').value=u.username;document.getElementById('egender').value=u.gender;
  document.getElementById('ecountry').value=u.country;document.getElementById('elang').value=u.language;document.getElementById('ebio').value=u.bio||'';
  const ac=document.getElementById('myavail');ac.className='chip '+(u.is_available?'active':'');ac.innerHTML=u.is_available?'Statut : <strong>Disponible</strong>':'Statut : <strong>Occupé</strong>';
  document.getElementById('glbl').textContent=u.gender==='boy'?'5 Garçons gratuits':'5 Filles gratuites';
  document.getElementById('myprev').innerHTML=`${bnHtml(u.banner_id,106)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av" style="width:74px;height:74px">${avHtml(u.avatar_id)}<span class="sdot ${u.is_available?'on':'off'}"></span></div><span class="pill">Niv. ${u.level} • ${u.wins} victoires • ${u.gg_count||0} GG</span></div><strong style="font-size:1.1rem">${flagOf(u.country)} ${u.username} ${u.is_premium?ico('star',14):''}</strong><div style="font-size:.77rem;color:var(--mut);margin:2px 0 8px">${u.language} • ${u.country}</div><p style="font-size:.83rem;color:#cbd5e1">${u.bio||''}</p><div class="tags">${(u.games||[]).map(g=>`<span class="tag g">${g}</span>`).join('')}</div></div>`;
  document.getElementById('mygames').innerHTML=GAMES.map(g=>`<span class="chip ${(u.games||[]).includes(g)?'active':''}" style="padding:5px 8px;font-size:.72rem" onclick="togMyGame('${g}')">${g}</span>`).join('');
  const avs=[...FREE_AVS.filter(a=>a.g===u.gender),...S.shop.filter(s=>s.type==='avatar'&&S.inv.includes(s.id)).map(s=>({id:s.id,n:s.name}))];
  document.getElementById('avpick').innerHTML=avs.map(a=>`<div class="pitem ${u.avatar_id===a.id?'sel':''}" onclick="S.me.avatar_id='${a.id}';renderProfileForm()"><div style="height:50px;width:50px;margin:0 auto 4px;border-radius:11px;overflow:hidden">${avHtml(a.id)}</div>${a.n}</div>`).join('');
  const bns=[...FREE_BNS,...S.shop.filter(s=>s.type==='banner'&&S.inv.includes(s.id)).map(s=>({id:s.id,l:s.name,url:s.media_url}))];
  document.getElementById('bnpick').innerHTML=bns.map(b=>`<div class="pitem ${u.banner_id===b.id?'sel':''}" onclick="S.me.banner_id='${b.id}';renderProfileForm()"><div style="height:34px;border-radius:7px;margin-bottom:4px;background:${b.url?`url(${b.url}) center/cover`:(b.css||'#1e103c')}"></div>${b.l}</div>`).join('');
}

async function saveProfile(){if(!S.user)return;const {error}=await sb.from('profiles').update({username:document.getElementById('epseudo').value.trim(),gender:S.me.gender,country:document.getElementById('ecountry').value,language:document.getElementById('elang').value,bio:document.getElementById('ebio').value.trim(),games:S.me.games,is_available:S.me.is_available,avatar_id:S.me.avatar_id,banner_id:S.me.banner_id}).eq('id',S.user.id);toast(error?error.message:'Profil sauvegardé !');loadAll()}

async function buyPremium(){
  if(!S.user){openAuthModal('login');return}
  if(S.me.is_premium){toast('Déjà Premium !');return}
  if(isAdmin()){toast('Activation Premium...');const {error}=await sb.from('profiles').update({is_premium:true}).eq('id',S.user.id);if(error){toast(error.message);return}toast('Premium activé gratuitement !');await loadAll();return}
  launchPay('premium',null,null,1965,null);
}

function openWalletModal(){
  if(!S.user||!S.me)return;
  const bal=Number(S.me.wallet_eur||0),c=CURRENCIES[S.me.country]||{r:1,s:'€',m:'PayPal / Virement'};
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('wallet',18)}Mon Portefeuille Gains</h3>
  <div class="card" style="padding:14px;margin:12px 0;text-align:center"><div style="font-size:.78rem;color:var(--mut)">Solde retirable (${S.me.country})</div><strong style="font-size:1.6rem;color:var(--gold)">${fmtLocalMoney(bal)}</strong><div style="font-size:.74rem;color:#6ee7b7">(${bal.toFixed(2)} €)</div></div>
  <div style="display:grid;gap:8px">
    <div style="font-size:.76rem;color:var(--mut)">Méthode disponible dans ton pays : <strong>${c.m}</strong></div>
    <input id="wd-meth" placeholder="Méthode (ex: MTN MoMo, Wave, PayPal)" value="${c.m.split('/')[0].trim()}"/>
    <input id="wd-acc" placeholder="Numéro MoMo ou Email PayPal / IBAN"/>
    <button class="btn btn-g" onclick="sendWithdraw()">Demander le retrait</button>
  </div>`);
}
async function sendWithdraw(){
  const bal=Number(S.me.wallet_eur||0),meth=document.getElementById('wd-meth').value.trim(),acc=document.getElementById('wd-acc').value.trim();
  if(bal<=0){toast('Ton solde est de 0.');return}
  if(!meth||!acc){toast('Remplis ta méthode et ton compte de réception.');return}
  const {data,error}=await sb.rpc('request_withdrawal',{amt:bal,loc:fmtLocalMoney(bal),meth,acc});
  if(error||!data){toast('Impossible de demander le retrait.');return}
  closeM();toast('Demande de retrait envoyée ! Le paiement sera traité sous peu.');loadAll();
}

function openSettings(){
  const langs=[['fr','Français'],['en','English'],['es','Español'],['pt','Português'],['ar','العربية'],['de','Deutsch'],['it','Italiano']];
  const blkRows=S.blocked.map(bid=>{
    const p=S.players.find(x=>x.id===bid);
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:var(--elev);border-radius:10px;font-size:.82rem"><span>${p?p.username:'Joueur bloqué'}</span><button class="btn btn-p btn-sm" onclick="unblockUser('${bid}')">Débloquer</button></div>`;
  }).join('');
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('set',18)}${t('set_t')}</h3>
  <div style="display:grid;gap:12px;margin-top:12px">
    <div><label style="font-size:.75rem;color:var(--mut)">${t('lang_l')}</label><select onchange="changeSiteLang(this.value)">${langs.map(([c,n])=>`<option value="${c}" ${CUR_LANG===c?'selected':''}>${n}</option>`).join('')}</select></div>
    ${S.user?`
      <div class="card" style="padding:11px;display:grid;gap:8px"><strong style="font-size:.83rem">${ico('lock',14)} Sécurité</strong><input id="newpw" type="password" placeholder="${t('pw_l')}"/><button class="btn btn-p btn-sm" onclick="chgPw()">${t('pw_b')}</button><button class="btn btn-s btn-sm" onclick="togShare()">Dispo partagée : ${S.me?.share_availability?'OUI':'NON'}</button></div>
      <div class="card" style="padding:11px;display:grid;gap:7px"><strong style="font-size:.83rem">${ico('ban',14)} ${t('blk_l')} (${S.blocked.length})</strong>${blkRows||'<span style="font-size:.78rem;color:var(--mut)">Aucun joueur bloqué.</span>'}</div>
      <div class="card" style="padding:11px;display:grid;gap:7px"><strong style="font-size:.83rem">${ico('bug',14)} ${t('bug_l')}</strong><textarea id="bug-txt" rows="2" placeholder="Décris ton problème..."></textarea><button class="btn btn-s btn-sm" onclick="sendBugReport()">${t('bug_b')}</button></div>
      <button class="btn btn-s" onclick="logout()">${ico('logout',15)}${t('out_b')}</button>
      <button class="btn btn-s" style="color:#ff4d6d" onclick="delAcc()">${ico('trash',15)}${t('del_b')}</button>
    `:`<button class="btn btn-p" onclick="openAuthModal('login')">Connexion</button>`}
  </div>`);
}
function changeSiteLang(c){applySiteLang(c);toast('Langue mise à jour !');openSettings()}
async function unblockUser(bid){await sb.from('friendships').delete().or(`and(requester_id.eq.${S.user.id},addressee_id.eq.${bid}),and(requester_id.eq.${bid},addressee_id.eq.${S.user.id})`);toast('Joueur débloqué.');await loadAll();openSettings()}
async function sendBugReport(){const msg=document.getElementById('bug-txt').value.trim();if(!msg)return;await sb.from('bug_reports').insert({user_id:S.user.id,message:msg});document.getElementById('bug-txt').value='';toast('Rapport envoyé au développeur !')}

function openFriendsList(){
  if(!S.user){openAuthModal('login');return}
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('users',18)}Liste d'amis (${S.friends.length})</h3><input id="fr-q" placeholder="Rechercher un ami par pseudo..." oninput="renderFriendsRows()" style="margin:12px 0 10px" /><div id="fr-rows" style="display:grid;gap:9px"></div>`);
  renderFriendsRows();
}
function renderFriendsRows(){
  const box=document.getElementById('fr-rows');if(!box)return;
  const q=(document.getElementById('fr-q')?.value||'').toLowerCase(),flagSvg='<svg class="ico" style="width:14px;height:14px" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/></svg>';
  box.innerHTML=S.friends.map(fid=>S.players.find(p=>p.id===fid)).filter(f=>f&&(!q||f.username.toLowerCase().includes(q))).map(f=>{
    const dispo=f.is_available&&f.share_availability;
    return `<div class="card" style="padding:11px;display:flex;flex-direction:column;gap:9px"><div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="openPlayerProfile('${f.id}')"><div class="av" style="width:46px;height:46px;border-radius:13px;border-width:2px">${avHtml(f.avatar_id)}<span class="sdot ${dispo?'on':'off'}"></span></div><div style="flex:1;min-width:0"><strong>${flagOf(f.country)} ${f.username}</strong><div style="font-size:.73rem;color:var(--mut)">Niv. ${f.level} • ${f.country}</div></div></div><div style="display:flex;gap:6px"><button class="btn btn-s btn-sm" style="flex:1" onclick="openPlayerProfile('${f.id}')">${ico('user',14)}Profil</button><button class="btn btn-p btn-sm" style="flex:1" onclick="closeM();openChatWith('${f.id}')">${ico('msg',14)}Message</button><button class="btn btn-s btn-sm" onclick="reportFriend('${f.id}')">${flagSvg}</button><button class="btn btn-s btn-sm" style="color:#ff4d6d" onclick="removeFriend('${f.id}')">${ico('trash',14)}</button></div></div>`;
  }).join('')||`<p style="color:var(--mut);font-size:.84rem">Aucun ami trouvé.</p>`;
}
async function reportFriend(fid){if(!confirm('Signaler ?'))return;await sb.from('reports').insert({reporter_id:S.user.id,reported_id:fid,reason:'Signalé depuis liste d’amis'});toast('Signalement envoyé.')}
async function removeFriend(fid){if(!confirm('Supprimer cet ami ?'))return;await sb.from('friendships').delete().or(`and(requester_id.eq.${S.user.id},addressee_id.eq.${fid}),and(requester_id.eq.${fid},addressee_id.eq.${S.user.id})`);toast('Ami supprimé.');await loadAll();openFriendsList()}

function openPlayerProfile(uid){
  const p=S.players.find(x=>x.id===uid);if(!p){toast('Profil introuvable.');return}
  const isMe=S.user&&p.id===S.user.id,isFr=S.friends.includes(p.id),req=S.reqs.find(r=>r.uid===p.id),dispo=p.is_available&&p.share_availability;
  let fBtn='';
  if(!isMe){
    if(isFr)fBtn=`<button class="btn btn-s btn-sm" style="flex:1">${ico('check',14)}Ami</button>`;
    else if(req&&req.sent)fBtn=`<button class="btn btn-s btn-sm" style="flex:1">Demande envoyée</button>`;
    else if(req&&!req.sent)fBtn=`<button class="btn btn-p btn-sm" style="flex:1" onclick="respFr('${req.fid}',1)">Accepter</button>`;
    else fBtn=`<button class="btn btn-p btn-sm" style="flex:1" onclick="addFriend('${p.id}').then(()=>openPlayerProfile('${p.id}'))">+ Ajouter</button>`;
  }
  openM(`<div class="card" style="margin-top:8px">${bnHtml(p.banner_id,106)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av">${avHtml(p.avatar_id)}<span class="sdot ${dispo?'on':'off'}"></span></div><span class="pill">Niv. ${p.level} • ${p.wins||0} victoires • ${p.gg_count||0} GG</span></div><strong style="font-size:1.1rem">${flagOf(p.country)} ${p.username} ${p.is_premium?ico('star',14):''}</strong><div style="font-size:.76rem;color:var(--mut);margin:2px 0 8px">${p.language} • ${p.country}</div><p style="font-size:.83rem;color:#cbd5e1">${p.bio||''}</p><div class="tags">${(p.games||[]).map(g=>`<span class="tag g">${g}</span>`).join('')}</div>${!isMe?`<div style="display:flex;gap:6px;margin-top:12px">${fBtn}<button class="btn btn-s btn-sm" onclick="giveGG('${p.id}')">GG</button><button class="btn btn-s btn-sm" onclick="closeM();openChatWith('${p.id}')">${ico('msg',15)}</button><button class="btn btn-a btn-sm" onclick="closeM();go('shop',1)">${ico('gift',15)}</button></div>`:''}</div></div>`);
}

async function openNotifs(){
  const inc=S.reqs.filter(r=>!r.sent);
  const reqCards=inc.map(r=>{const p=S.players.find(x=>x.id===r.uid);if(!p)return '';return `<div class="card" style="margin-bottom:4px">${bnHtml(p.banner_id,74)}<div class="pbody" style="margin-top:-24px"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:6px"><div class="av" style="width:52px;height:52px">${avHtml(p.avatar_id)}</div><span class="pill">Niv. ${p.level}</span></div><strong style="cursor:pointer" onclick="openPlayerProfile('${p.id}')">${flagOf(p.country)} ${p.username}</strong><div style="font-size:.73rem;color:var(--mut);margin:2px 0 4px">${p.language} • ${p.country}</div><p style="font-size:.78rem;color:#cbd5e1;margin-bottom:6px">${p.bio||''}</p><div style="display:flex;gap:7px;margin-top:8px"><button class="btn btn-p btn-sm" style="flex:1" onclick="respFr('${r.fid}',1)">Accepter</button><button class="btn btn-s btn-sm" style="flex:1" onclick="respFr('${r.fid}',0)">Refuser</button></div></div></div>`}).join('');
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('bell',18)}Notifications</h3><div style="display:grid;gap:9px;margin-top:12px">${reqCards}${S.notifs.map(n=>`<div class="card" style="padding:10px;font-size:.82rem;display:flex;align-items:center;gap:8px">${ico('bell',14)}<span>${n.message.replace(/^[^\w\s]+\s*/,'')}</span></div>`).join('')||(inc.length?'':'<p style="color:var(--mut)">Aucune notification.</p>')}</div>`);
  if(S.user)await sb.from('notifications').update({is_read:true}).eq('user_id',S.user.id).eq('is_read',false);
}
async function respFr(fid,ok){if(ok)await sb.from('friendships').update({status:'accepted'}).eq('id',fid);else await sb.from('friendships').delete().eq('id',fid);closeM();toast(ok?'Ami accepté !':'Refusée.');loadAll()}
async function chgPw(){const p=document.getElementById('newpw').value;if(p.length<6)return;const {error}=await sb.auth.updateUser({password:p});toast(error?error.message:'Mot de passe modifié !');closeM()}
async function togShare(){await sb.from('profiles').update({share_availability:!S.me.share_availability}).eq('id',S.user.id);closeM();loadAll()}
async function delAcc(){if(!confirm('Supprimer définitivement ?'))return;await sb.from('profiles').delete().eq('id',S.user.id);await sb.auth.signOut();closeM();toast('Supprimé.')}

function openMediaUploader(){if(!isAdmin()){toast('Réservé au développeur.');return}openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('crown',18)}Charger mes images</h3><div id="up-log" style="font-size:.8rem;color:#6ee7b7;margin:8px 0;font-weight:700">Prêt...</div><div style="display:grid;gap:8px"><label class="btn btn-p btn-sm">Bannières Garçons (5)<input type="file" accept="image/*" hidden onchange="upSheet(this,1)"/></label><label class="btn btn-a btn-sm">Bannières Filles (5)<input type="file" accept="image/*" hidden onchange="upSheet(this,6)"/></label><label class="btn btn-p btn-sm">Avatars Garçons (5)<input type="file" accept="image/*" multiple hidden onchange="upAvs(this,'boy')"/></label><label class="btn btn-a btn-sm">Avatars Filles (5)<input type="file" accept="image/*" multiple hidden onchange="upAvs(this,'girl')"/></label><label class="btn btn-g btn-sm">Photos de Clans (1 à 30)<input type="file" accept="image/*" multiple hidden onchange="upClanAvs(this)"/></label></div>`)}
function readImg(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=r.result};r.readAsDataURL(f)})}
async function sendMedia(path,blob,id){const {error:e1}=await sb.storage.from('media').upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'0'});if(e1){document.getElementById('up-log').textContent='Stockage: '+e1.message;return false}const {data:p}=sb.storage.from('media').getPublicUrl(path);const {error:e2}=await sb.from('shop_items').update({media_url:p.publicUrl+'?v='+Date.now()}).eq('id',id);if(e2){document.getElementById('up-log').textContent='Base: '+e2.message;return false}return true}
async function sqBlob(f){const i=await readImg(f),c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=400;c.height=400;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,400,400);return new Promise(r=>c.toBlob(r,'image/jpeg',.88))}
async function upSheet(inp,st){const f=inp.files[0];if(!f)return;const lg=document.getElementById('up-log'),ts=Date.now();lg.textContent='Découpage...';const img=await readImg(f),sh=img.height/5,sw=img.width,px=sw*.01,py=sh*.025;for(let i=0;i<5;i++){const c=document.createElement('canvas'),tw=960,th=Math.round(tw*((sh-py*2)/(sw-px*2)));c.width=tw;c.height=th;c.getContext('2d').drawImage(img,px,i*sh+py,sw-px*2,sh-py*2,0,0,tw,th);const ok=await sendMedia('banners/pb'+(st+i)+'_'+ts+'.jpg',await new Promise(r=>c.toBlob(r,'image/jpeg',.88)),'pb'+(st+i));if(!ok)return;lg.textContent='Bannière '+(i+1)+'/5 envoyée !'}await loadAll();lg.textContent='5 bannières en ligne !'}
async function upAvs(inp,g){const fs=Array.from(inp.files||[]),st=g==='boy'?1:6,lg=document.getElementById('up-log'),ts=Date.now();if(!fs.length)return;if(fs.length===1){const n=parseInt(prompt('Numéro (1 à 5) :','1'),10);if(!n||n<1||n>5)return;lg.textContent='Envoi...';const ok=await sendMedia('avatars/pa'+(st+n-1)+'_'+ts+'.jpg',await sqBlob(fs[0]),'pa'+(st+n-1));if(ok){await loadAll();lg.textContent='Avatar en ligne !'}return}for(let i=0;i<Math.min(fs.length,5);i++){lg.textContent='Avatar '+(i+1)+'...';const ok=await sendMedia('avatars/pa'+(st+i)+'_'+ts+'.jpg',await sqBlob(fs[i]),'pa'+(st+i));if(!ok)return}await loadAll();lg.textContent='Avatars en ligne !'}
async function upClanAvs(inp){const fs=Array.from(inp.files||[]),lg=document.getElementById('up-log'),ts=Date.now();if(!fs.length)return;const st=parseInt(prompt('Commencer à quel numéro (1 à 30) ?','1'),10);if(!st||st<1||st>30)return;for(let i=0;i<fs.length&&(st+i)<=30;i++){const id='pc'+(st+i);lg.textContent=`Photo clan ${st+i}/30...`;const ok=await sendMedia('clans/'+id+'_'+ts+'.jpg',await sqBlob(fs[i]),id);if(!ok)return}await loadAll();lg.textContent='Photos de clans en ligne !'}

boot();