function onGenderChange(g){S.me.gender=g;S.me.avatar_id=g==='boy'?'b1':'g1';renderProfileForm()}
function togMyGame(g){S.me.games=S.me.games.includes(g)?S.me.games.filter(x=>x!==g):[...S.me.games,g];renderProfileForm()}

function renderProfileForm(){
  document.getElementById('profile-guest').style.display=S.me?'none':'block';
  document.getElementById('profile-body').style.display=S.me?'block':'none';
  const fBtn=document.getElementById('btn-friends-cnt');
  if(fBtn)fBtn.innerHTML=`${ico('users',14)}Liste d'amis (${S.friends.length})`;
  if(!S.me)return;
  const u=S.me;
  document.getElementById('epseudo').value=u.username;document.getElementById('egender').value=u.gender;
  document.getElementById('ecountry').value=u.country;document.getElementById('elang').value=u.language;document.getElementById('ebio').value=u.bio||'';
  const ac=document.getElementById('myavail');ac.className='chip '+(u.is_available?'active':'');ac.innerHTML=u.is_available?'Statut : <strong>Disponible</strong>':'Statut : <strong>Occupé</strong>';
  document.getElementById('glbl').textContent=u.gender==='boy'?'5 Garçons gratuits':'5 Filles gratuites';
  document.getElementById('myprev').innerHTML=`${bnHtml(u.banner_id,106)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av" style="width:74px;height:74px">${avHtml(u.avatar_id)}<span class="sdot ${u.is_available?'on':'off'}"></span></div><span class="pill">Niv. ${u.level} • ${u.wins} victoires</span></div><strong style="font-size:1.1rem">${flagOf(u.country)} ${u.username} ${u.is_premium?ico('star',14):''}</strong><div style="font-size:.77rem;color:var(--mut);margin:2px 0 8px">${u.language} • ${u.country}</div><p style="font-size:.83rem;color:#cbd5e1">${u.bio||''}</p><div class="tags">${(u.games||[]).map(g=>`<span class="tag g">${g}</span>`).join('')}</div></div>`;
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
  if(isAdmin()){
    toast('Activation Premium...');
    const {error}=await sb.from('profiles').update({is_premium:true}).eq('id',S.user.id);
    if(error){toast(error.message);return}
    toast('PlayZone Premium activé gratuitement !');await loadAll();return;
  }
  launchPay('premium',null,null,1965,null);
}

function openFriendsList(){
  if(!S.user){openAuthModal('login');return}
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('users',18)}Liste d'amis (${S.friends.length})</h3>
  <input id="fr-q" placeholder="Rechercher un ami par pseudo..." oninput="renderFriendsRows()" style="margin:12px 0 10px" />
  <div id="fr-rows" style="display:grid;gap:9px"></div>`);
  renderFriendsRows();
}

function renderFriendsRows(){
  const box=document.getElementById('fr-rows');if(!box)return;
  const q=(document.getElementById('fr-q')?.value||'').toLowerCase();
  const flagSvg='<svg class="ico" style="width:14px;height:14px" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/></svg>';
  const rows=S.friends.map(fid=>S.players.find(p=>p.id===fid)).filter(f=>f&&(!q||f.username.toLowerCase().includes(q))).map(f=>{
    const dispo=f.is_available&&f.share_availability;
    return `<div class="card" style="padding:11px;display:flex;flex-direction:column;gap:9px">
      <div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="openPlayerProfile('${f.id}')">
        <div class="av" style="width:46px;height:46px;border-radius:13px;border-width:2px">${avHtml(f.avatar_id)}<span class="sdot ${dispo?'on':'off'}"></span></div>
        <div style="flex:1;min-width:0">
          <strong>${flagOf(f.country)} ${f.username}</strong>
          <div style="font-size:.73rem;color:var(--mut)">Niv. ${f.level} • ${f.country} • <span style="color:${dispo?'var(--grn)':'var(--mut)'}">${dispo?'Disponible':'Occupé'}</span></div>
        </div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn btn-s btn-sm" style="flex:1" onclick="openPlayerProfile('${f.id}')">${ico('user',14)}Profil</button>
        <button class="btn btn-p btn-sm" style="flex:1" onclick="closeM();openChatWith('${f.id}')">${ico('msg',14)}Message</button>
        <button class="btn btn-s btn-sm" onclick="reportFriend('${f.id}')" title="Signaler">${flagSvg}</button>
        <button class="btn btn-s btn-sm" style="color:#f87171" onclick="removeFriend('${f.id}')" title="Supprimer">${ico('trash',14)}</button>
      </div>
    </div>`;
  }).join('');
  box.innerHTML=rows||`<p style="color:var(--mut);font-size:.84rem">${q?'Aucun ami trouvé avec ce pseudo.':'Aucun ami pour le moment. Va dans Joueurs pour en ajouter !'}</p>`;
}

async function reportFriend(fid){
  if(!confirm('Signaler cet utilisateur à la modération PlayZone ?'))return;
  await sb.from('reports').insert({reporter_id:S.user.id,reported_id:fid,reason:'Signalé depuis la liste d’amis'});
  toast('Signalement envoyé.');
}
async function removeFriend(fid){
  if(!confirm('Supprimer cet ami de ta liste ?'))return;
  const {error}=await sb.from('friendships').delete().or(`and(requester_id.eq.${S.user.id},addressee_id.eq.${fid}),and(requester_id.eq.${fid},addressee_id.eq.${S.user.id})`);
  if(error){toast(error.message);return}
  toast('Ami supprimé.');await loadAll();openFriendsList();
}

function openPlayerProfile(uid){
  const p=S.players.find(x=>x.id===uid);if(!p){toast('Profil introuvable.');return}
  const isMe=S.user&&p.id===S.user.id,isFr=S.friends.includes(p.id),req=S.reqs.find(r=>r.uid===p.id),dispo=p.is_available&&p.share_availability;
  let fBtn='';
  if(!isMe){
    if(isFr)fBtn=`<button class="btn btn-s btn-sm" style="flex:1">${ico('check',14)}Ami</button>`;
    else if(req&&req.sent)fBtn=`<button class="btn btn-s btn-sm" style="flex:1">Demande envoyée</button>`;
    else if(req&&!req.sent)fBtn=`<button class="btn btn-p btn-sm" style="flex:1" onclick="respFr('${req.fid}',1)">${ico('check',14)}Accepter</button>`;
    else fBtn=`<button class="btn btn-p btn-sm" style="flex:1" onclick="addFriend('${p.id}').then(()=>openPlayerProfile('${p.id}'))">+ Ajouter</button>`;
  }
  openM(`<div class="card" style="margin-top:8px">${bnHtml(p.banner_id,106)}<div class="pbody"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div class="av">${avHtml(p.avatar_id)}<span class="sdot ${dispo?'on':'off'}"></span></div><span class="pill">Niv. ${p.level} • ${p.wins||0} victoires</span></div><strong style="font-size:1.1rem">${flagOf(p.country)} ${p.username} ${p.is_premium?ico('star',14):''}</strong><div style="font-size:.76rem;color:var(--mut);margin:2px 0 8px">${p.language} • ${p.country} • ${dispo?'Disponible':'Occupé'}</div><p style="font-size:.83rem;color:#cbd5e1">${p.bio||''}</p><div class="tags">${(p.games||[]).map(g=>`<span class="tag g">${g}</span>`).join('')}</div>${!isMe?`<div style="display:flex;gap:7px;margin-top:12px">${fBtn}<button class="btn btn-s btn-sm" onclick="closeM();openChatWith('${p.id}')">${ico('msg',15)}</button><button class="btn btn-a btn-sm" onclick="closeM();go('shop',1);toast('Choisis un cadeau pour ${p.username}')">${ico('gift',15)}</button></div>`:''}</div></div>`);
}

async function openNotifs(){
  const inc=S.reqs.filter(r=>!r.sent);
  const reqCards=inc.map(r=>{
    const p=S.players.find(x=>x.id===r.uid);
    if(!p)return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center"><strong>Joueur</strong><div style="display:flex;gap:5px"><button class="btn btn-p btn-sm" onclick="respFr('${r.fid}',1)">${ico('check',14)}</button><button class="btn btn-s btn-sm" onclick="respFr('${r.fid}',0)">${ico('x',14)}</button></div></div>`;
    return `<div class="card" style="margin-bottom:4px">${bnHtml(p.banner_id,74)}<div class="pbody" style="margin-top:-24px"><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:6px"><div class="av" style="width:52px;height:52px">${avHtml(p.avatar_id)}</div><span class="pill">Niv. ${p.level}</span></div><strong style="cursor:pointer" onclick="openPlayerProfile('${p.id}')">${flagOf(p.country)} ${p.username}</strong><div style="font-size:.73rem;color:var(--mut);margin:2px 0 4px">${p.language} • ${p.country}</div><p style="font-size:.78rem;color:#cbd5e1;margin-bottom:6px">${p.bio||''}</p><div class="tags">${(p.games||[]).slice(0,4).map(g=>`<span class="tag g">${g}</span>`).join('')}</div><div style="display:flex;gap:7px;margin-top:8px"><button class="btn btn-p btn-sm" style="flex:1" onclick="respFr('${r.fid}',1)">${ico('check',14)}Accepter</button><button class="btn btn-s btn-sm" style="flex:1" onclick="respFr('${r.fid}',0)">${ico('x',14)}Refuser</button></div></div></div>`;
  }).join('');
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('bell',18)}Notifications</h3><div style="display:grid;gap:9px;margin-top:12px">${reqCards}${S.notifs.map(n=>`<div class="card" style="padding:10px;font-size:.82rem;display:flex;align-items:center;gap:8px">${ico('bell',14)}<span>${n.message.replace(/^[^\w\s]+\s*/,'')}</span></div>`).join('')||(inc.length?'':'<p style="color:var(--mut)">Aucune notification.</p>')}</div>`);
  if(S.user)await sb.from('notifications').update({is_read:true}).eq('user_id',S.user.id).eq('is_read',false);
}
async function respFr(fid,ok){if(ok)await sb.from('friendships').update({status:'accepted'}).eq('id',fid);else await sb.from('friendships').delete().eq('id',fid);closeM();toast(ok?'Ami accepté !':'Demande refusée.');loadAll()}
function openSec(){if(!S.user)return;openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('lock',18)}Sécurité</h3><div style="display:grid;gap:9px;margin-top:12px"><input id="newpw" type="password" placeholder="Nouveau mot de passe"/><button class="btn btn-p" onclick="chgPw()">Modifier mot de passe</button><button class="btn btn-s" onclick="togShare()">Dispo partagée : ${S.me?.share_availability?'OUI':'NON'}</button><button class="btn btn-s" style="color:#f87171" onclick="delAcc()">${ico('trash',15)}Supprimer mon profil</button></div>`)}
async function chgPw(){const p=document.getElementById('newpw').value;if(p.length<6)return;const {error}=await sb.auth.updateUser({password:p});toast(error?error.message:'Modifié !');closeM()}
async function togShare(){await sb.from('profiles').update({share_availability:!S.me.share_availability}).eq('id',S.user.id);closeM();loadAll()}
async function delAcc(){if(!confirm('Supprimer définitivement ?'))return;await sb.from('profiles').delete().eq('id',S.user.id);await sb.auth.signOut();closeM();toast('Supprimé.')}

function openMediaUploader(){
  if(!isAdmin()){toast('Réservé au développeur.');return}
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('crown',18)}Charger mes images</h3><div id="up-log" style="font-size:.8rem;color:#6ee7b7;margin:8px 0;font-weight:700">Prêt...</div><div style="display:grid;gap:8px"><label class="btn btn-p btn-sm">Bannières Garçons (5)<input type="file" accept="image/*" hidden onchange="upSheet(this,1)"/></label><label class="btn btn-a btn-sm">Bannières Filles (5)<input type="file" accept="image/*" hidden onchange="upSheet(this,6)"/></label><label class="btn btn-p btn-sm">Avatars Garçons (5)<input type="file" accept="image/*" multiple hidden onchange="upAvs(this,'boy')"/></label><label class="btn btn-a btn-sm">Avatars Filles (5)<input type="file" accept="image/*" multiple hidden onchange="upAvs(this,'girl')"/></label><label class="btn btn-g btn-sm">Photos de Clans (1 à 30)<input type="file" accept="image/*" multiple hidden onchange="upClanAvs(this)"/></label></div>`);
}
function readImg(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=r.result};r.readAsDataURL(f)})}
async function sendMedia(path,blob,id){
  const {error:e1}=await sb.storage.from('media').upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'0'});
  if(e1){document.getElementById('up-log').textContent='Stockage: '+e1.message;return false}
  const {data:p}=sb.storage.from('media').getPublicUrl(path);
  const {error:e2}=await sb.from('shop_items').update({media_url:p.publicUrl+'?v='+Date.now()}).eq('id',id);
  if(e2){document.getElementById('up-log').textContent='Base: '+e2.message;return false}
  return true;
}
async function sqBlob(f){const i=await readImg(f),c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=400;c.height=400;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,400,400);return new Promise(r=>c.toBlob(r,'image/jpeg',.88))}
async function upSheet(inp,st){const f=inp.files[0];if(!f)return;const lg=document.getElementById('up-log'),ts=Date.now();lg.textContent='Découpage...';const img=await readImg(f),sh=img.height/5,sw=img.width,px=sw*.01,py=sh*.025;for(let i=0;i<5;i++){const c=document.createElement('canvas'),tw=960,th=Math.round(tw*((sh-py*2)/(sw-px*2)));c.width=tw;c.height=th;c.getContext('2d').drawImage(img,px,i*sh+py,sw-px*2,sh-py*2,0,0,tw,th);const ok=await sendMedia('banners/pb'+(st+i)+'_'+ts+'.jpg',await new Promise(r=>c.toBlob(r,'image/jpeg',.88)),'pb'+(st+i));if(!ok)return;lg.textContent='Bannière '+(i+1)+'/5 envoyée !'}await loadAll();lg.textContent='5 bannières en ligne !'}
async function upAvs(inp,g){const fs=Array.from(inp.files||[]),st=g==='boy'?1:6,lg=document.getElementById('up-log'),ts=Date.now();if(!fs.length)return;if(fs.length===1){const n=parseInt(prompt('Numéro (1 à 5) :','1'),10);if(!n||n<1||n>5)return;lg.textContent='Envoi...';const ok=await sendMedia('avatars/pa'+(st+n-1)+'_'+ts+'.jpg',await sqBlob(fs[0]),'pa'+(st+n-1));if(ok){await loadAll();lg.textContent='Avatar en ligne !'}return}for(let i=0;i<Math.min(fs.length,5);i++){lg.textContent='Avatar '+(i+1)+'...';const ok=await sendMedia('avatars/pa'+(st+i)+'_'+ts+'.jpg',await sqBlob(fs[i]),'pa'+(st+i));if(!ok)return}await loadAll();lg.textContent='Avatars en ligne !'}
async function upClanAvs(inp){
  const fs=Array.from(inp.files||[]),lg=document.getElementById('up-log'),ts=Date.now();if(!fs.length)return;
  const st=parseInt(prompt('Commencer à quel numéro de photo clan (1 à 30) ?','1'),10);
  if(!st||st<1||st>30)return;
  for(let i=0;i<fs.length&&(st+i)<=30;i++){
    const id='pc'+(st+i);lg.textContent=`Photo clan ${st+i}/30...`;
    const ok=await sendMedia('clans/'+id+'_'+ts+'.jpg',await sqBlob(fs[i]),id);
    if(!ok)return;
  }
  await loadAll();lg.textContent='Photos de clans en ligne !';
}

boot();