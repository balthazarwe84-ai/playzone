let _selClanAv='cf1';

function exitClanRoom(){const tb=document.getElementById('clan-tabs-bar');if(tb)tb.style.display='flex';subTab('c')}
function subTab(w){
  const tb=document.getElementById('clan-tabs-bar');if(tb)tb.style.display=w==='cc'?'none':'flex';
  ['c','cc','t'].forEach(k=>{document.getElementById('pan-'+k).style.display=w===k?'block':'none';document.getElementById('tab-'+k).className='btn '+(w===k?'btn-p':'btn-s')+' btn-sm'});
  if(w==='cc')drawClanRoom();
}

function drawClans(){
  document.getElementById('cgrid').innerHTML=S.clans.map(c=>{
    const inC=S.memberships.includes(c.id);
    return `<div class="card" style="padding:15px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="width:54px;height:54px;border-radius:14px;overflow:hidden;border:2px solid var(--pri);flex-shrink:0">${clanAvHtml(c.avatar_id||'cf1')}</div><div style="flex:1;min-width:0"><strong style="font-size:1rem">[${c.tag}] ${c.name}</strong><div style="font-size:.74rem;color:var(--mut)">${c.country} • ${c.xp||100} XP • ${c.recruitment==='invite'?'Sur invitation':'Ouvert'}</div></div></div><p style="font-size:.82rem;color:#cbd5e1;margin-bottom:12px">${c.description||''}</p><div style="display:flex;gap:7px"><button class="btn ${inC?'btn-s':'btn-p'} btn-sm" style="flex:1" onclick="togClan('${c.id}',${inC})">${inC?ico('logout',14)+'Quitter':'+ Rejoindre'}</button>${inC?`<button class="btn btn-a btn-sm" onclick="S.activeClanId='${c.id}';subTab('cc')">${ico('msg',14)}Salon</button>`:''}</div></div>`;
  }).join('')||'<p style="color:var(--mut)">Aucun clan créé.</p>';

  document.getElementById('tgrid').innerHTML=S.tournaments.map(tr=>{
    const inT=S.entries.includes(tr.id),feeEur=Number(tr.entry_fee_eur||0),potEur=Number(tr.pot_eur||0),winP=tr.winner_id?S.players.find(p=>p.id===tr.winner_id):null;
    const feeLbl=feeEur>0?(isAdmin()?'Gratuit (Dev)':fmtLocalMoney(feeEur)):'Gratuit';
    return `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span class="tag g">${tr.game}</span><span class="pill" style="color:var(--gold)">${t('prize_l')} : ${potEur>0?fmtLocalMoney(potEur):tr.prize}</span></div><strong>${tr.title}</strong><div style="font-size:.75rem;color:var(--mut);margin:5px 0 10px">Inscription : ${feeLbl} • Min ${tr.min_players||4} / Max ${tr.max_teams}</div>${winP?`<div class="tag" style="color:#6ee7b7;margin-bottom:8px">Gagnant : ${winP.username}</div>`:`<button class="btn ${inT?'btn-s':'btn-a'} btn-sm" style="width:100%" onclick="togTour('${tr.id}',${inT},${tr.entry_fee_xof||0})">${inT?ico('check',14)+'Inscrit (Quitter)':t('join_b')}</button>`}</div>`;
  }).join('');
  if(document.getElementById('pan-cc').style.display==='block')drawClanRoom();
}

async function togClan(cid,inC){
  if(!S.user){openAuthModal('login');return}
  if(inC){askConfirm('Veux-tu vraiment quitter ce clan ?',async()=>{await sb.from('clan_members').delete().eq('clan_id',cid).eq('user_id',S.user.id);if(S.activeClanId===cid)S.activeClanId=null;exitClanRoom();loadAll()});return}
  const c=S.clans.find(x=>x.id===cid);
  if(c&&c.rules){
    openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('file',18)}Règles de [${c.tag}] ${c.name}</h3><div class="card" style="padding:13px;margin:12px 0;font-size:.85rem;color:#e2e8f0;white-space:pre-wrap">${c.rules.replace(/</g,'&lt;')}</div><div style="display:flex;gap:8px"><button class="btn btn-s" style="flex:1" onclick="closeM()">Annuler</button><button class="btn btn-p" style="flex:1" onclick="closeM();confirmJoinClan('${cid}')">Accepter & Rejoindre</button></div>`);
    return;
  }
  confirmJoinClan(cid);
}
async function confirmJoinClan(cid){await sb.from('clan_members').insert({clan_id:cid,user_id:S.user.id});S.activeClanId=cid;toast('Bienvenue dans le clan !');await loadAll();subTab('cc')}
async function togTour(tid,inT,feeXof){
  if(!S.user){openAuthModal('login');return}
  if(inT){askConfirm('Te désinscrire de ce tournoi ?',async()=>{await sb.from('tournament_entries').delete().eq('tournament_id',tid).eq('user_id',S.user.id);toast('Désinscrit.');loadAll()});return}
  if(feeXof>0&&!isAdmin()){launchPay('tournament',tid,'tournament',feeXof,null);return}
  await sb.from('tournament_entries').insert({tournament_id:tid,user_id:S.user.id,team_name:S.me.username});toast('Inscrit au tournoi !');loadAll();
}

function clanAvPickerHtml(selId,fnName){const list=[...FREE_CLAN_AVS,...S.shop.filter(s=>s.type==='clan_avatar'&&(S.inv.includes(s.id)||isAdmin())).map(s=>({id:s.id,n:s.name}))];return `<div class="pgrid">${list.map(x=>`<div class="pitem ${selId===x.id?'sel':''}" onclick="${fnName}('${x.id}',this)"><div style="width:46px;height:46px;margin:0 auto 4px;border-radius:11px;overflow:hidden">${clanAvHtml(x.id)}</div>${x.n}</div>`).join('')}</div>`}
function openCreateClan(){if(!S.user){openAuthModal('login');return}_selClanAv='cf1';const btn=isAdmin()?ico('crown',15)+'Créer gratuitement (Dev)':'Payer 655 FCFA (1 €)';openM(`<h3>Créer mon Clan</h3><div style="display:grid;gap:9px;margin-top:12px"><input id="cn" placeholder="Nom du clan"/><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input id="ct" maxlength="4" placeholder="TAG (ex: BJ)"/><select id="crec"><option value="open">Ouvert à tous</option><option value="invite">Sur invitation</option></select></div><textarea id="cd" rows="2" placeholder="Description..."></textarea><textarea id="crul" rows="2" placeholder="Règles du clan (lues avant de rejoindre)..."></textarea><div id="cc-pick">${clanAvPickerHtml(_selClanAv,'pickNewClanAv')}</div><button class="btn btn-g" onclick="payClan()">${btn}</button></div>`)}
function pickNewClanAv(id){_selClanAv=id;document.getElementById('cc-pick').innerHTML=clanAvPickerHtml(id,'pickNewClanAv')}
async function payClan(){const name=document.getElementById('cn').value.trim(),tag=document.getElementById('ct').value.trim().toUpperCase(),recruitment=document.getElementById('crec').value,description=document.getElementById('cd').value.trim(),rules=document.getElementById('crul').value.trim();if(!name||!tag){toast('Nom et TAG requis');return}if(isAdmin()){closeM();toast('Création...');const {data:clan,error}=await sb.from('clans').insert({owner_id:S.user.id,name,tag,logo:'shield',avatar_id:_selClanAv,recruitment,description,rules,country:S.me.country,is_paid:true}).select().single();if(error){toast(error.message);return}await sb.from('clan_members').insert({clan_id:clan.id,user_id:S.user.id,role:'leader'});S.activeClanId=clan.id;toast('Clan créé gratuitement !');await loadAll();subTab('cc');return}launchPay('clan',null,null,655,null,{name,tag,logo:'shield',avatar_id:_selClanAv,recruitment,description,rules,country:S.me.country})}

async function drawClanRoom(){
  const box=document.getElementById('pan-cc');if(!S.user||!S.memberships.length){box.innerHTML=`<div class="card" style="padding:24px;text-align:center"><h3>Rejoins ou crée un clan</h3><p style="font-size:.84rem;color:var(--mut);margin:8px 0 14px">Salon en plein écran avec photos, vidéos, vocaux et sondages.</p><button class="btn btn-p" onclick="exitClanRoom()">Voir les clans</button></div>`;return}
  if(!S.activeClanId||!S.memberships.includes(S.activeClanId))S.activeClanId=S.memberships[0];
  const clan=S.clans.find(x=>x.id===S.activeClanId);if(!clan)return;
  const [{data:mems},{data:polls}]=await Promise.all([sb.from('clan_members').select('*').eq('clan_id',clan.id),sb.from('clan_polls').select('*').eq('clan_id',clan.id).order('created_at',{ascending:false}).limit(1)]);
  S.clanMembers=mems||[];S.clanPolls=polls||[];
  const myMem=S.clanMembers.find(m=>m.user_id===S.user.id),isOwner=clan.owner_id===S.user.id,isAdm=isOwner||myMem?.role==='leader'||myMem?.role==='officer',lp=S.clanPolls[0];

  box.innerHTML=`<div class="cwin" style="height:calc(100vh - 125px)">
    <div style="padding:9px 11px;border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:8px;min-width:0">
        <button class="ibtn" style="width:34px;height:34px" onclick="exitClanRoom()" title="Retour"><svg class="ico" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
        <div style="width:38px;height:38px;border-radius:11px;overflow:hidden;border:2px solid var(--pri);flex-shrink:0">${clanAvHtml(clan.avatar_id||'cf1')}</div>
        <div style="min-width:0"><strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">[${clan.tag}] ${clan.name}</strong><div id="clan-typ" style="font-size:.7rem;color:var(--mut)">${S.clanMembers.length} membres • ${clan.xp||100} XP</div></div>
      </div>
      <div style="display:flex;gap:5px">
        <button class="btn btn-s btn-sm" onclick="openClanRules('${clan.id}')" title="Règles">${ico('file',14)}</button>
        <button class="btn btn-s btn-sm" onclick="openClanMembers('${clan.id}','${clan.owner_id}',${isAdm})">${ico('users',14)}</button>
        <button class="btn btn-s btn-sm" onclick="openClanPoll('${clan.id}')" title="Sondage">${ico('plus',14)}</button>
        <button class="btn btn-s btn-sm" onclick="openClanInvite('${clan.id}','${clan.name}')">${ico('mail',14)}</button>
        ${isAdm?`<button class="btn btn-p btn-sm" onclick="openClanManage('${clan.id}',${isOwner})">${ico('set',14)}</button>`:''}
      </div>
    </div>
    <div class="pin-bar"><span>Annonce : ${clan.announcement||'Bienvenue dans le clan !'}</span></div>
    ${lp?`<div style="padding:7px 12px;background:rgba(0,229,255,.08);border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.78rem"><span><strong>Sondage :</strong> ${lp.question}</span><div style="display:flex;gap:5px;flex-shrink:0"><button class="btn btn-p btn-sm" onclick="votePoll('${lp.id}','yes')">Oui (${(lp.yes_votes||[]).length})</button><button class="btn btn-s btn-sm" onclick="votePoll('${lp.id}','no')">Non (${(lp.no_votes||[]).length})</button></div></div>`:''}
    <div class="cmsgs" id="clan-msgs"></div>
    <div class="up-bar" id="clan-upbar"></div><div class="rec-bar" id="clan-recbar"></div>
    <form class="cbar" id="clan-cbar" onsubmit="sendClanText(event)">
      <div class="cbar-tools"><label class="ibtn">${ico('cam')}<input type="file" accept="image/*,video/*" hidden onchange="sendClanFile(this)"/></label><button type="button" class="ibtn" onclick="startRec('clan')">${ico('mic')}</button></div>
      <input id="clan-input" style="flex:1;min-width:90px" oninput="sendTyping('clan')" placeholder="Message au clan..." />
      <button class="btn btn-p btn-sm" type="submit">${ico('send')}</button>
    </form>
  </div>`;
  const {data}=await sb.from('clan_messages').select('*').eq('clan_id',clan.id).order('created_at').limit(80);S.clanMsgs=data||[];renderClanMsgs(isAdm);
}

function renderClanMsgs(isAdm){
  const b=document.getElementById('clan-msgs');if(!b)return;const clan=S.clans.find(x=>x.id===S.activeClanId),myMem=S.clanMembers.find(m=>m.user_id===S.user.id),canMod=isAdm!==undefined?isAdm:(clan&&(clan.owner_id===S.user.id||myMem?.role==='leader'||myMem?.role==='officer'));
  b.innerHTML=S.clanMsgs.map(m=>{
    const me=m.sender_id===S.user.id,p=S.players.find(x=>x.id===m.sender_id),mem=S.clanMembers.find(x=>x.user_id===m.sender_id),who=me?'Moi':(p?p.username:'Membre'),av=me?S.me.avatar_id:(p?p.avatar_id:'b1'),tg=mem?.custom_tag?`<span class="tag" style="padding:1px 5px;font-size:.63rem;margin-left:4px">${mem.custom_tag}</span>`:'';
    if(m.msg_type==='deleted')return `<div class="msg ${me?'me':'them'}" style="background:transparent;border:none;padding:2px 0"><div class="msg-deleted">${ico('ban',13)}<span>${(m.content||'Message supprimé').replace(/</g,'&lt;')}</span></div></div>`;
    const del=(me||canMod)&&!m._st?`<button class="msg-del" onclick="delClanMsg('${m.id}')">${ico('trash',13)}</button>`:'';
    const st=me?`<span class="msg-st">${m._st==='pending'||m._st==='failed'?ico('clock',12):ico('check',12)}</span>`:'';
    let body=(m.content||'').replace(/</g,'&lt;');
    if(m.msg_type==='image'&&m.media_url)body=`<img class="chat-pic" src="${m.media_url}" onclick="window.open(this.src)"/><button class="dl-btn" onclick="downloadMedia('${m.media_url}','photo_clan.jpg')">${ico('dl',13)}Télécharger</button>`;
    else if(m.msg_type==='video'&&m.media_url)body=`<video class="chat-vid" controls playsinline preload="metadata" src="${m.media_url}"></video><button class="dl-btn" onclick="downloadMedia('${m.media_url}','video_clan.mp4')">${ico('dl',13)}Télécharger ${m.file_size?'('+m.file_size+')':''}</button>`;
    else if(m.msg_type==='audio'&&m.media_url)body=renderVoiceBubble(m.media_url,m.id,av);
    return `<div class="msg ${me?'me':'them'}"><div style="font-size:.67rem;opacity:.88;margin-bottom:2px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${who}${tg}${st}</span>${del}</div>${body}</div>`;
  }).join('')||'<p style="color:var(--mut);text-align:center;margin-top:20px">Aucun message.</p>';b.scrollTop=b.scrollHeight;
}

function delClanMsg(id){askConfirm('Supprimer ce message du clan ?',async()=>{const txt=`${S.me.username} a supprimé un message`;const {error}=await sb.from('clan_messages').update({msg_type:'deleted',content:txt,media_url:null}).eq('id',id);if(error){toast(error.message);return}const m=S.clanMsgs.find(x=>x.id===id);if(m){m.msg_type='deleted';m.content=txt;m.media_url=null}renderClanMsgs()})}
async function sendClanText(e){e.preventDefault();if(!S.activeClanId)return;const inp=document.getElementById('clan-input'),t=inp.value.trim();if(!t)return;inp.value='';const tmp={id:'t_'+Date.now(),clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'text',content:t,_st:'pending'};S.clanMsgs.push(tmp);renderClanMsgs();const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'text',content:t}).select().single();const i=S.clanMsgs.findIndex(m=>m.id===tmp.id);if(error||!data){if(i>-1)S.clanMsgs[i]._st='failed';toast('Non envoyé');renderClanMsgs();return}if(i>-1)S.clanMsgs[i]=data;renderClanMsgs()}
async function sendClanFile(inp){const f=inp.files[0];inp.value='';if(!f||!S.activeClanId)return;const isVid=f.type.startsWith('video/'),sz=fmtSize(f.size),url=await uploadChatMedia(f,f.name.split('.').pop()||(isVid?'mp4':'jpg'),'clan-upbar');if(!url)return;const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:isVid?'video':'image',media_url:url,file_size:sz}).select().single();if(error){toast(error.message);return}if(data){S.clanMsgs.push(data);renderClanMsgs()}}

function openClanRules(cid){const c=S.clans.find(x=>x.id===cid);openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('file',18)}Règles du clan</h3><div class="card" style="padding:14px;margin-top:12px;font-size:.86rem;white-space:pre-wrap">${(c?.rules||'Aucune règle ajoutée par les admins.').replace(/</g,'&lt;')}</div>`)}
function openClanPoll(cid){openM(`<h3>Nouveau sondage du clan</h3><input id="pl-q" placeholder="Ex: Match ce soir à 21h ?" style="margin:12px 0"/><button class="btn btn-p" style="width:100%" onclick="createPoll('${cid}')">Lancer le sondage</button>`)}
async function createPoll(cid){const q=document.getElementById('pl-q').value.trim();if(!q)return;await sb.from('clan_polls').insert({clan_id:cid,user_id:S.user.id,question:q});closeM();drawClanRoom()}
async function votePoll(pid,ch){await sb.rpc('vote_clan_poll',{pid,choice:ch});drawClanRoom()}

async function openClanMembers(cid,ownerId,isAdm){
  const {data}=await sb.from('clan_members').select('*').eq('clan_id',cid);
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('users',18)}Membres (${(data||[]).length})</h3><div style="display:grid;gap:9px;margin-top:12px">${(data||[]).map(m=>{
    const p=S.players.find(x=>x.id===m.user_id),isMe=m.user_id===S.user.id,nm=isMe?S.me.username:(p?p.username:'Joueur'),lvl=isMe?S.me.level:(p?p.level:1),avId=isMe?S.me.avatar_id:(p?p.avatar_id:'b1'),bdg=isMe?S.me.badge:(p?.badge),roleTxt=m.user_id===ownerId?'Chef':(m.role==='officer'?'Admin':'Membre'),isFr=S.friends.includes(m.user_id),req=S.reqs.find(r=>r.uid===m.user_id),onl=isMe?true:isOnline(m.user_id),tg=m.custom_tag?`<span class="tag">${m.custom_tag}</span>`:'';
    let fBtn='';if(!isMe){if(isFr)fBtn=`<span class="tag" style="color:#6ee7b7">Ami</span>`;else if(req&&req.sent)fBtn=`<span class="tag">Envoyée</span>`;else if(req&&!req.sent)fBtn=`<button class="btn btn-p btn-sm" onclick="openNotifs()">Répondre</button>`;else fBtn=`<button class="btn btn-p btn-sm" onclick="addFriend('${m.user_id}').then(()=>openClanMembers('${cid}','${ownerId}',${isAdm}))">+</button>`}
    const canEdit=isAdm&&m.user_id!==ownerId;
    return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:6px"><div style="display:flex;align-items:center;gap:9px;cursor:pointer;flex:1;min-width:0" onclick="openPlayerProfile('${m.user_id}')"><div class="av" style="width:42px;height:42px;border-radius:12px;border-width:2px">${avHtml(avId)}<span class="sdot ${onl?'on':'off'}"></span></div><div style="min-width:0"><strong style="display:flex;align-items:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nm} ${badgeHtml(bdg)} ${tg}</strong><div style="font-size:.71rem;color:var(--pri)">Niv. ${lvl} • ${roleTxt}</div></div></div><div style="display:flex;gap:4px;align-items:center;flex-shrink:0">${fBtn}${isAdm?`<button class="btn btn-s btn-sm" title="Étiquette" onclick="editMemberTag('${cid}','${m.user_id}','${(m.custom_tag||'').replace(/'/g,'')}','${ownerId}',${isAdm})">${ico('tag',13)}</button>`:''}${canEdit&&!isMe?`<button class="btn btn-s btn-sm" title="Admin" onclick="setClanRole('${cid}','${m.user_id}','${m.role==='officer'?'member':'officer'}','${ownerId}',${isAdm})">${ico('crown',13)}</button><button class="btn btn-s btn-sm" style="color:#ff4d6d" onclick="kickClan('${cid}','${m.user_id}','${ownerId}',${isAdm})">${ico('x',13)}</button>`:''}</div></div>`;
  }).join('')}</div>`);
}
async function editMemberTag(cid,uid,cur,oid,a){const tg=prompt('Étiquette du membre (ex: Sniper, MVP, Stratège — vide pour effacer) :',cur);if(tg===null)return;await sb.from('clan_members').update({custom_tag:tg.trim().slice(0,16)}).eq('clan_id',cid).eq('user_id',uid);toast('Étiquette enregistrée !');openClanMembers(cid,oid,a);drawClanRoom()}
async function setClanRole(cid,uid,role,oid,a){await sb.from('clan_members').update({role}).eq('clan_id',cid).eq('user_id',uid);toast(role==='officer'?'Nommé Admin du clan !':'Rôle Admin retiré.');openClanMembers(cid,oid,a)}
function kickClan(cid,uid,oid,a){askConfirm('Retirer définitivement ce membre du clan ?',async()=>{await sb.from('clan_members').delete().eq('clan_id',cid).eq('user_id',uid);toast('Retiré.');openClanMembers(cid,oid,a)})}
function openClanInvite(cid,cname){if(!S.friends.length){toast('Ajoute un ami !');return}openM(`<h3>Inviter dans ${cname}</h3><div style="display:grid;gap:8px;margin-top:12px">${S.friends.map(fid=>{const f=S.players.find(p=>p.id===fid);return f?`<button class="btn btn-s" onclick="sendClanInv('${fid}','${cname}')">${ico('mail',15)}Inviter ${f.username}</button>`:''}).join('')}</div>`)}
async function sendClanInv(uid,cname){await sb.from('notifications').insert({user_id:uid,message:`Tu es invité à rejoindre le clan ${cname} !`});closeM();toast('Invitation envoyée !')}
function openClanManage(cid,isOwner){const c=S.clans.find(x=>x.id===cid);if(!c)return;_selClanAv=c.avatar_id||'cf1';openM(`<h3>Paramètres [${c.tag}] ${c.name}</h3><div style="display:grid;gap:9px;margin-top:12px"><input id="cm-name" value="${(c.name||'').replace(/"/g,'&quot;')}"/><input id="cm-ann" value="${(c.announcement||'').replace(/"/g,'&quot;')}" placeholder="Annonce épinglée"/><textarea id="cm-desc" rows="2" placeholder="Description...">${c.description||''}</textarea><textarea id="cm-rul" rows="2" placeholder="RÃ¨gles du clan (lues avant de rejoindre)...">${c.rules||''}</textarea><select id="cm-rec"><option value="open" ${c.recruitment==='open'?'selected':''}>Ouvert Ã  tous</option><option value="invite" ${c.recruitment==='invite'?'selected':''}>Sur invitation</option></select><div id="cm-pick">${clanAvPickerHtml(_selClanAv,'pickEditClanAv')}</div><button class="btn btn-p" onclick="saveClanManage('${cid}')">Enregistrer</button>${isOwner?`<button class="btn btn-s" style="color:#ff4d6d" onclick="deleteClan('${cid}')">${ico('trash',14)}Supprimer le clan</button>`:''}</div>`)}
function pickEditClanAv(id){_selClanAv=id;document.getElementById('cm-pick').innerHTML=clanAvPickerHtml(id,'pickEditClanAv')}
async function saveClanManage(cid){const {error}=await sb.from('clans').update({name:document.getElementById('cm-name').value.trim(),announcement:document.getElementById('cm-ann').value.trim(),description:document.getElementById('cm-desc').value.trim(),rules:document.getElementById('cm-rul').value.trim(),recruitment:document.getElementById('cm-rec').value,avatar_id:_selClanAv}).eq('id',cid);closeM();toast(error?error.message:'EnregistrÃ© !');loadAll()}
function deleteClan(cid){askConfirm('Supprimer dÃ©finitivement ce clan ? Tous ses messages seront perdus.',async()=>{await sb.from('clans').delete().eq('id',cid);S.activeClanId=null;toast('Clan supprimÃ©.');await loadAll();exitClanRoom()})}