let _selClanAv='cf1';

function subTab(w){
  ['c','cc','t'].forEach(k=>{
    document.getElementById('pan-'+k).style.display=w===k?'block':'none';
    document.getElementById('tab-'+k).className='btn '+(w===k?'btn-p':'btn-s')+' btn-sm';
  });
  if(w==='cc')drawClanRoom();
}

function drawClans(){
  document.getElementById('cgrid').innerHTML=S.clans.map(c=>{
    const inC=S.memberships.includes(c.id);
    return `<div class="card" style="padding:15px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="width:54px;height:54px;border-radius:14px;overflow:hidden;border:2px solid var(--pri);flex-shrink:0">${clanAvHtml(c.avatar_id||'cf1')}</div><div style="flex:1;min-width:0"><strong style="font-size:1rem">[${c.tag}] ${c.name}</strong><div style="font-size:.74rem;color:var(--mut)">${c.country} • ${c.xp||100} XP • ${c.recruitment==='invite'?'Sur invitation':'Ouvert'}</div></div></div><p style="font-size:.82rem;color:#cbd5e1;margin-bottom:12px">${c.description||''}</p><div style="display:flex;gap:7px"><button class="btn ${inC?'btn-s':'btn-p'} btn-sm" style="flex:1" onclick="togClan('${c.id}',${inC})">${inC?ico('logout',14)+'Quitter':'+ Rejoindre'}</button>${inC?`<button class="btn btn-a btn-sm" onclick="S.activeClanId='${c.id}';subTab('cc')">${ico('msg',14)}Salon</button>`:''}</div></div>`;
  }).join('')||'<p style="color:var(--mut)">Aucun clan créé pour le moment.</p>';

  document.getElementById('tgrid').innerHTML=S.tournaments.map(t=>{
    const inT=S.entries.includes(t.id);
    return `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span class="tag g">${t.game}</span><span style="font-size:.75rem;color:var(--gold);font-weight:700">${t.prize}</span></div><strong>${t.title}</strong><div style="font-size:.76rem;color:var(--mut);margin:5px 0 10px">Max ${t.max_teams} équipes</div><button class="btn ${inT?'btn-s':'btn-a'} btn-sm" style="width:100%" onclick="togTour('${t.id}',${inT})">${inT?ico('check',14)+'Inscrit (Quitter)':'S’inscrire'}</button></div>`;
  }).join('');
  if(document.getElementById('pan-cc').style.display==='block')drawClanRoom();
}

async function togClan(cid,inC){if(!S.user){openAuthModal('login');return}if(inC){await sb.from('clan_members').delete().eq('clan_id',cid).eq('user_id',S.user.id);if(S.activeClanId===cid)S.activeClanId=null}else{await sb.from('clan_members').insert({clan_id:cid,user_id:S.user.id});S.activeClanId=cid;toast('Bienvenue dans le clan !')}loadAll()}
async function togTour(tid,inT){if(!S.user){openAuthModal('login');return}if(inT)await sb.from('tournament_entries').delete().eq('tournament_id',tid).eq('user_id',S.user.id);else await sb.from('tournament_entries').insert({tournament_id:tid,user_id:S.user.id,team_name:S.me.username});toast(inT?'Désinscrit.':'Inscrit au tournoi !');loadAll()}

function clanAvPickerHtml(selId,fnName){
  const list=[...FREE_CLAN_AVS,...S.shop.filter(s=>s.type==='clan_avatar'&&(S.inv.includes(s.id)||isAdmin())).map(s=>({id:s.id,n:s.name}))];
  return `<div class="pgrid">${list.map(x=>`<div class="pitem ${selId===x.id?'sel':''}" onclick="${fnName}('${x.id}',this)"><div style="width:46px;height:46px;margin:0 auto 4px;border-radius:11px;overflow:hidden">${clanAvHtml(x.id)}</div>${x.n}</div>`).join('')}</div>`;
}
function openCreateClan(){
  if(!S.user){openAuthModal('login');return}
  _selClanAv='cf1';const btn=isAdmin()?ico('crown',15)+'Créer gratuitement (Dev)':'Payer 655 FCFA (1 €)';
  openM(`<h3>Créer mon Clan</h3><div style="display:grid;gap:9px;margin-top:12px"><input id="cn" placeholder="Nom du clan"/><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input id="ct" maxlength="4" placeholder="TAG (ex: BJ)"/><select id="crec"><option value="open">Ouvert à tous</option><option value="invite">Sur invitation</option></select></div><textarea id="cd" rows="2" placeholder="Description..."></textarea><div style="font-size:.78rem;font-weight:700">Photo du clan (3 gratuites + débloquées) :</div><div id="cc-pick">${clanAvPickerHtml(_selClanAv,'pickNewClanAv')}</div><button class="btn btn-g" onclick="payClan()">${btn}</button></div>`);
}
function pickNewClanAv(id){_selClanAv=id;document.getElementById('cc-pick').innerHTML=clanAvPickerHtml(id,'pickNewClanAv')}
async function payClan(){
  const name=document.getElementById('cn').value.trim(),tag=document.getElementById('ct').value.trim().toUpperCase(),recruitment=document.getElementById('crec').value,description=document.getElementById('cd').value.trim();
  if(!name||!tag){toast('Nom et TAG requis');return}
  if(isAdmin()){
    closeM();toast('Création du clan...');
    const {data:clan,error}=await sb.from('clans').insert({owner_id:S.user.id,name,tag,logo:'shield',avatar_id:_selClanAv,recruitment,description,country:S.me.country,is_paid:true}).select().single();
    if(error){toast(error.message);return}
    await sb.from('clan_members').insert({clan_id:clan.id,user_id:S.user.id,role:'leader'});
    S.activeClanId=clan.id;toast('Clan créé gratuitement !');await loadAll();subTab('cc');return;
  }
  launchPay('clan',null,null,655,null,{name,tag,logo:'shield',avatar_id:_selClanAv,recruitment,description,country:S.me.country});
}

function fmtSize(b){return b<1048576?Math.max(1,Math.round(b/1024))+' Ko':(b/1048576).toFixed(1)+' Mo'}
async function downloadMedia(url,name){
  try{toast('Téléchargement...');const r=await fetch(url),b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name||'playzone_media';document.body.appendChild(a);a.click();a.remove()}
  catch(e){window.open(url,'_blank')}
}
async function uploadChatMedia(blob,ext,barId){
  if(blob.size>50000000){toast('Fichier trop lourd (max 50 Mo)');return null}
  const bar=document.getElementById(barId),sz=fmtSize(blob.size);
  if(bar){bar.classList.add('open');bar.innerHTML=`<div>Envoi (${sz}) — <span class="up-pct">0%</span></div><div class="up-track"><div class="up-fill"></div></div>`}
  const {data:{session}}=await sb.auth.getSession();
  const token=session?.access_token||SB_KEY,path=`${S.user.id}/${Date.now()}.${ext}`,mime=(blob.type||'application/octet-stream').split(';')[0];
  return new Promise(res=>{
    const x=new XMLHttpRequest();
    x.open('POST',`${SB_URL}/storage/v1/object/chat-media/${path}`);
    x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('apikey',SB_KEY);
    x.setRequestHeader('x-upsert','true');x.setRequestHeader('Content-Type',mime);
    x.upload.onprogress=e=>{
      if(e.lengthComputable&&bar){
        const p=Math.round((e.loaded/e.total)*100);
        const pt=bar.querySelector('.up-pct'),fl=bar.querySelector('.up-fill');
        if(pt)pt.textContent=`${fmtSize(e.loaded)} / ${sz} (${p}%)`;if(fl)fl.style.width=p+'%';
      }
    };
    x.onload=()=>{
      if(bar)bar.classList.remove('open');
      if(x.status>=200&&x.status<300)res(sb.storage.from('chat-media').getPublicUrl(path).data.publicUrl);
      else{toast('Erreur envoi ('+x.status+')');res(null)}
    };
    x.onerror=()=>{if(bar)bar.classList.remove('open');toast('Erreur réseau');res(null)};
    x.send(blob);
  });
}

async function drawClanRoom(){
  const box=document.getElementById('pan-cc');
  if(!S.user||!S.memberships.length){box.innerHTML=`<div class="card" style="padding:24px;text-align:center"><h3>Rejoins ou crée un clan</h3><p style="font-size:.84rem;color:var(--mut);margin:8px 0 14px">Discute en grand format avec photos, vidéos et vocaux.</p><button class="btn btn-p" onclick="subTab('c')">Voir les clans</button></div>`;return}
  if(!S.activeClanId||!S.memberships.includes(S.activeClanId))S.activeClanId=S.memberships[0];
  const clan=S.clans.find(x=>x.id===S.activeClanId);if(!clan)return;
  const isOwner=clan.owner_id===S.user.id,myClans=S.clans.filter(c=>S.memberships.includes(c.id));

  box.innerHTML=`
    ${myClans.length>1?`<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px">${myClans.map(c=>`<button class="btn ${c.id===clan.id?'btn-p':'btn-s'} btn-sm" onclick="S.activeClanId='${c.id}';drawClanRoom()">[${c.tag}] ${c.name}</button>`).join('')}</div>`:''}
    <div class="cwin">
      <div style="padding:10px 12px;border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:9px">
          <div style="width:40px;height:40px;border-radius:11px;overflow:hidden;border:2px solid var(--pri)">${clanAvHtml(clan.avatar_id||'cf1')}</div>
          <div><strong>[${clan.tag}] ${clan.name}</strong><div style="font-size:.71rem;color:var(--mut)">${clan.xp||100} XP</div></div>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button class="btn btn-s btn-sm" onclick="openClanMembers('${clan.id}',${isOwner})">${ico('users',14)}Membres</button>
          <button class="btn btn-s btn-sm" onclick="openClanInvite('${clan.id}','${clan.name}')">${ico('mail',14)}</button>
          ${isOwner?`<button class="btn btn-p btn-sm" onclick="openClanManage('${clan.id}')">${ico('set',14)}</button>`:''}
        </div>
      </div>
      <div class="pin-bar"><span>Annonce : ${clan.announcement||'Bienvenue dans le clan !'}</span></div>
      <div class="cmsgs" id="clan-msgs"></div>
      <div class="up-bar" id="clan-upbar"></div>
      <form class="cbar" onsubmit="sendClanText(event)">
        <div class="cbar-tools">
          <label class="ibtn" title="Envoyer photo ou vidéo">${ico('cam')}<input type="file" accept="image/*,video/*" hidden onchange="sendClanFile(this)"/></label>
          <button type="button" class="ibtn" id="clan-rec" onclick="toggleRec('clan')" title="Message vocal">${ico('mic')}</button>
        </div>
        <input id="clan-input" style="flex:1;min-width:90px" placeholder="Message à tout le clan..." />
        <button class="btn btn-p btn-sm" type="submit">${ico('send')}</button>
      </form>
    </div>`;
  const {data}=await sb.from('clan_messages').select('*').eq('clan_id',clan.id).order('created_at').limit(80);
  S.clanMsgs=data||[];renderClanMsgs();
}

function renderClanMsgs(){
  const b=document.getElementById('clan-msgs');if(!b)return;
  const clan=S.clans.find(x=>x.id===S.activeClanId),isOwner=clan&&clan.owner_id===S.user.id;
  b.innerHTML=S.clanMsgs.map(m=>{
    const me=m.sender_id===S.user.id,p=S.players.find(x=>x.id===m.sender_id),who=me?'Moi':(p?p.username:'Membre');
    const del=(me||isOwner)&&!m._st?`<button class="msg-del" onclick="delClanMsg('${m.id}')" title="Supprimer">${ico('trash',13)}</button>`:'';
    const st=me?`<span class="msg-st">${m._st==='pending'||m._st==='failed'?ico('clock',12):ico('check',12)}</span>`:'';
    let body=(m.content||'').replace(/</g,'&lt;');
    if(m.msg_type==='image'&&m.media_url)body=`<img class="chat-pic" src="${m.media_url}" onclick="window.open(this.src)"/><button class="dl-btn" onclick="downloadMedia('${m.media_url}','photo_clan.jpg')">${ico('dl',13)}Télécharger</button>`;
    else if(m.msg_type==='video'&&m.media_url)body=`<video class="chat-vid" controls playsinline preload="metadata" src="${m.media_url}"></video><button class="dl-btn" onclick="downloadMedia('${m.media_url}','video_clan.mp4')">${ico('dl',13)}Télécharger ${m.file_size?'('+m.file_size+')':''}</button>`;
    else if(m.msg_type==='audio'&&m.media_url)body=`<audio controls src="${m.media_url}"></audio>`;
    return `<div class="msg ${me?'me':'them'}"><div style="font-size:.67rem;opacity:.85;margin-bottom:2px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${who}${st}</span>${del}</div>${body}</div>`;
  }).join('')||'<p style="color:var(--mut);text-align:center;margin-top:20px">Aucun message dans le clan.</p>';
  b.scrollTop=b.scrollHeight;
}

async function delClanMsg(id){if(!confirm('Supprimer ce message ?'))return;const {error}=await sb.from('clan_messages').delete().eq('id',id);if(error){toast(error.message);return}S.clanMsgs=S.clanMsgs.filter(m=>m.id!==id);renderClanMsgs()}
async function sendClanText(e){
  e.preventDefault();if(!S.activeClanId)return;
  const inp=document.getElementById('clan-input'),t=inp.value.trim();if(!t)return;inp.value='';
  const tmp={id:'t_'+Date.now(),clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'text',content:t,_st:'pending'};
  S.clanMsgs.push(tmp);renderClanMsgs();
  const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'text',content:t}).select().single();
  const i=S.clanMsgs.findIndex(m=>m.id===tmp.id);
  if(error||!data){if(i>-1)S.clanMsgs[i]._st='failed';toast('Non envoyé');renderClanMsgs();return}
  if(i>-1)S.clanMsgs[i]=data;renderClanMsgs();
}
async function sendClanFile(inp){
  const f=inp.files[0];inp.value='';if(!f||!S.activeClanId)return;
  const isVid=f.type.startsWith('video/'),sz=fmtSize(f.size);
  const url=await uploadChatMedia(f,f.name.split('.').pop()||(isVid?'mp4':'jpg'),'clan-upbar');if(!url)return;
  const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:isVid?'video':'image',media_url:url,file_size:sz}).select().single();
  if(error){toast(error.message);return}
  if(data){S.clanMsgs.push(data);renderClanMsgs()}
}

async function openClanMembers(cid,isOwner){
  const {data}=await sb.from('clan_members').select('*').eq('clan_id',cid);
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('users',18)}Membres du clan (${(data||[]).length})</h3><div style="display:grid;gap:9px;margin-top:12px">${(data||[]).map(m=>{
    const p=S.players.find(x=>x.id===m.user_id),isMe=m.user_id===S.user.id,nm=isMe?S.me.username:(p?p.username:'Joueur'),lvl=isMe?S.me.level:(p?p.level:1),avId=isMe?S.me.avatar_id:(p?p.avatar_id:'b1');
    const roleTxt=m.role==='leader'?'Chef':(m.role==='officer'?'Officier':'Membre'),isFr=S.friends.includes(m.user_id),req=S.reqs.find(r=>r.uid===m.user_id);
    let fBtn='';
    if(!isMe){if(isFr)fBtn=`<span class="tag" style="color:#6ee7b7">Ami</span>`;else if(req&&req.sent)fBtn=`<span class="tag">Demande envoyée</span>`;else if(req&&!req.sent)fBtn=`<button class="btn btn-p btn-sm" onclick="openNotifs()">Répondre</button>`;else fBtn=`<button class="btn btn-p btn-sm" onclick="addFriend('${m.user_id}').then(()=>openClanMembers('${cid}',${isOwner}))">+ Ajouter</button>`}
    return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="display:flex;align-items:center;gap:10px;cursor:pointer;flex:1;min-width:0" onclick="openPlayerProfile('${m.user_id}')"><div class="av" style="width:44px;height:44px;border-radius:12px;border-width:2px">${avHtml(avId)}</div><div style="min-width:0"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nm}</strong><div style="font-size:.72rem;color:var(--pri)">Niv. ${lvl} • ${roleTxt}</div></div></div><div style="display:flex;gap:5px;align-items:center;flex-shrink:0">${fBtn}${isOwner&&!isMe?`<button class="btn btn-s btn-sm" onclick="setClanRole('${cid}','${m.user_id}','${m.role==='officer'?'member':'officer'}')">${ico('star',14)}</button><button class="btn btn-s btn-sm" style="color:#f87171" onclick="kickClan('${cid}','${m.user_id}')">${ico('x',14)}</button>`:''}</div></div>`;
  }).join('')}</div>`);
}
async function setClanRole(cid,uid,role){await sb.from('clan_members').update({role}).eq('clan_id',cid).eq('user_id',uid);toast('Rôle mis à jour');openClanMembers(cid,true)}
async function kickClan(cid,uid){await sb.from('clan_members').delete().eq('clan_id',cid).eq('user_id',uid);toast('Membre retiré.');openClanMembers(cid,true)}
function openClanInvite(cid,cname){if(!S.friends.length){toast('Ajoute d’abord un ami !');return}openM(`<h3>Inviter un ami dans ${cname}</h3><div style="display:grid;gap:8px;margin-top:12px">${S.friends.map(fid=>{const f=S.players.find(p=>p.id===fid);return f?`<button class="btn btn-s" onclick="sendClanInv('${fid}','${cname}')">${ico('mail',15)}Inviter ${f.username}</button>`:''}).join('')}</div>`)}
async function sendClanInv(uid,cname){await sb.from('notifications').insert({user_id:uid,message:`Tu es invité à rejoindre le clan ${cname} !`});closeM();toast('Invitation envoyée !')}
function openClanManage(cid){const c=S.clans.find(x=>x.id===cid);if(!c)return;_selClanAv=c.avatar_id||'cf1';openM(`<h3>Gérer [${c.tag}] ${c.name}</h3><div style="display:grid;gap:9px;margin-top:12px"><label style="font-size:.73rem;color:var(--mut)">Annonce épinglée</label><input id="cm-ann" value="${(c.announcement||'').replace(/"/g,'&quot;')}"/><label style="font-size:.73rem;color:var(--mut)">Description</label><textarea id="cm-desc" rows="2">${c.description||''}</textarea><select id="cm-rec"><option value="open" ${c.recruitment==='open'?'selected':''}>Ouvert à tous</option><option value="invite" ${c.recruitment==='invite'?'selected':''}>Sur invitation</option></select><div style="font-size:.78rem;font-weight:700">Changer la photo du clan :</div><div id="cm-pick">${clanAvPickerHtml(_selClanAv,'pickEditClanAv')}</div><button class="btn btn-p" onclick="saveClanManage('${cid}')">Enregistrer</button></div>`)}
function pickEditClanAv(id){_selClanAv=id;document.getElementById('cm-pick').innerHTML=clanAvPickerHtml(id,'pickEditClanAv')}
async function saveClanManage(cid){await sb.from('clans').update({announcement:document.getElementById('cm-ann').value.trim(),description:document.getElementById('cm-desc').value.trim(),recruitment:document.getElementById('cm-rec').value,avatar_id:_selClanAv}).eq('id',cid);closeM();toast('Clan mis à jour !');loadAll()}