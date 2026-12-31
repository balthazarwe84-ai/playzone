let _typChan=null,_typTimer=null,_lastTyp=0;

function backToChatList(){S.chatId=null;const wl=document.getElementById('wa-list'),wr=document.getElementById('wa-room');if(wl)wl.style.display='block';if(wr)wr.style.display='none';drawChatList()}
function openChatWith(pid){if(!S.user){openAuthModal('login');return}S.chatId=pid;document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.getElementById('v-social').classList.add('active');document.querySelectorAll('.npill').forEach((b,k)=>b.classList.toggle('active',k===3));document.querySelectorAll('.bnav').forEach((b,k)=>b.classList.toggle('active',k===3));openChatRoom(pid)}

function msgPreview(m){
  if(!m)return 'Démarrer la discussion';
  if(m.msg_type==='deleted')return `<span style="color:#ff4d6d;font-style:italic">${(m.content||'Message supprimé').replace(/</g,'&lt;')}</span>`;
  if(m.msg_type==='missed_call')return '<span style="color:#fda4af">Appel vocal manqué</span>';
  if(m.msg_type==='audio')return 'Message vocal';if(m.msg_type==='image')return 'Photo';if(m.msg_type==='video')return 'Vidéo';
  return (m.content||'').slice(0,36);
}

function drawChatList(){
  const fl=document.getElementById('cflist');if(!fl)return;
  if(!S.user){fl.innerHTML='<p style="padding:18px;color:var(--mut);font-size:.85rem">Connecte-toi pour voir tes discussions.</p>';return}
  const q=(document.getElementById('wa-q')?.value||'').toLowerCase().replace(/^@/,'');
  const sorted=[...S.friends].sort((a,b)=>new Date(S.lastMsgs[b]?.created_at||0)-new Date(S.lastMsgs[a]?.created_at||0));
  fl.innerHTML=sorted.map(fid=>{
    const f=S.players.find(p=>p.id===fid);if(!f)return '';
    if(q&&!f.username.toLowerCase().includes(q)&&!(f.handle||'').toLowerCase().includes(q))return '';
    const lm=S.lastMsgs[fid],unr=S.unreadMap[fid]||0,onl=isOnline(fid),tm=lm?new Date(lm.created_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'';
    return `<div class="wa-row" onclick="openChatWith('${fid}')"><div class="av" style="width:48px;height:48px;border-radius:50%;border-width:2px">${avHtml(f.avatar_id)}<span class="sdot ${onl?'on':'off'}"></span></div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:.95rem;display:flex;align-items:center;gap:5px">${flagOf(f.country)} ${f.username} ${badgeHtml(f.badge)}</strong><span style="font-size:.7rem;color:${unr?'#ef4444':'var(--mut)'};font-weight:700">${tm}</span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px;gap:8px"><div style="font-size:.78rem;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${msgPreview(lm)}</div>${unr?`<span class="wa-badge">${unr}</span>`:''}</div></div></div>`;
  }).join('')||'<p style="padding:18px;color:var(--mut);font-size:.84rem">Aucune discussion. Ajoute des amis dans Joueurs !</p>';
}

async function markMsgsRead(fid){if(!S.user||!fid)return;S.unreadMap[fid]=0;updateMsgTabBadge();drawChatList();await sb.from('messages').update({is_read:true}).eq('sender_id',fid).eq('receiver_id',S.user.id).eq('is_read',false)}

async function openChatRoom(fid){
  S.chatId=fid;document.getElementById('wa-list').style.display='none';document.getElementById('wa-room').style.display='block';
  const af=S.players.find(p=>p.id===fid),onl=isOnline(fid);
  document.getElementById('chhead').innerHTML=af?`${flagOf(af.country)} ${af.username} ${badgeHtml(af.badge)}`:'Ami';
  const sub=document.getElementById('chsub');sub.textContent=onl?'En ligne':'Hors ligne';sub.style.color=onl?'var(--grn)':'var(--mut)';
  document.getElementById('ch-av').innerHTML=af?avHtml(af.avatar_id):'';
  const {data}=await sb.from('messages').select('*').or(`and(sender_id.eq.${S.user.id},receiver_id.eq.${fid}),and(sender_id.eq.${fid},receiver_id.eq.${S.user.id})`).order('created_at');
  S.msgs=data||[];renderMsgs();markMsgsRead(fid);initTypingChan(fid);
}

function initTypingChan(fid){
  if(_typChan)sb.removeChannel(_typChan);
  const key=[S.user.id,fid].sort().join('_');
  _typChan=sb.channel('typ-'+key).on('broadcast',{event:'t'},({payload:d})=>{
    if(d.from===S.user.id)return;
    const sub=document.getElementById('chsub');if(!sub)return;
    sub.textContent='En train d’écrire...';sub.style.color='var(--pri)';
    clearTimeout(_typTimer);_typTimer=setTimeout(()=>{const onl=isOnline(fid);sub.textContent=onl?'En ligne':'Hors ligne';sub.style.color=onl?'var(--grn)':'var(--mut)'},2200);
  }).subscribe();
}
function sendTyping(w){const n=Date.now();if(n-_lastTyp<1500)return;_lastTyp=n;if(w==='pm'&&_typChan)_typChan.send({type:'broadcast',event:'t',payload:{from:S.user.id}})}

function renderMsgs(){
  const b=document.getElementById('cmsgs');if(!b)return;const f=S.players.find(p=>p.id===S.chatId);
  b.innerHTML=S.msgs.map(m=>{
    if(m.msg_type==='missed_call')return `<div class="msg-missed">${ico('missed',14)}<span>Appel vocal manqué</span></div>`;
    const me=m.sender_id===S.user.id,av=me?S.me.avatar_id:(f?f.avatar_id:'b1');
    if(m.msg_type==='deleted')return `<div class="msg ${me?'me':'them'}" style="background:transparent;border:none;padding:2px 0"><div class="msg-deleted">${ico('ban',13)}<span>${(m.content||'Message supprimé').replace(/</g,'&lt;')}</span></div></div>`;
    const del=me&&!m._st?`<button class="msg-del" onclick="delPrivMsg('${m.id}')">${ico('trash',13)}</button>`:'';
    const st=me?`<span class="msg-st">${m._st==='pending'||m._st==='failed'?ico('clock',12):(m.is_read?`<span style="color:#a5f3fc">${ico('check2',14)}</span>`:ico('check',12))}</span>`:'';
    let body=(m.content||'').replace(/</g,'&lt;');
    if(m.msg_type==='image'&&m.media_url)body=`<img class="chat-pic" src="${m.media_url}" onclick="window.open(this.src)"/><button class="dl-btn" onclick="downloadMedia('${m.media_url}','photo_playzone.jpg')">${ico('dl',13)}Télécharger</button>`;
    else if(m.msg_type==='video'&&m.media_url)body=`<video class="chat-vid" controls playsinline preload="metadata" src="${m.media_url}"></video><button class="dl-btn" onclick="downloadMedia('${m.media_url}','video_playzone.mp4')">${ico('dl',13)}Télécharger ${m.file_size?'('+m.file_size+')':''}</button>`;
    else if(m.msg_type==='audio'&&m.media_url)body=renderVoiceBubble(m.media_url,m.id,av);
    return `<div class="msg ${me?'me':'them'}" style="display:flex;align-items:flex-end;gap:6px"><div>${body}${st}</div>${del}</div>`;
  }).join('');b.scrollTop=b.scrollHeight;
}

function delPrivMsg(id){askConfirm('Veux-tu vraiment supprimer ce message ?',async()=>{const txt=`${S.me.username} a supprimé un message`;const {error}=await sb.from('messages').update({msg_type:'deleted',content:txt,media_url:null}).eq('id',id);if(error){toast(error.message);return}const m=S.msgs.find(x=>x.id===id);if(m){m.msg_type='deleted';m.content=txt;m.media_url=null}renderMsgs();drawChatList()})}
async function sendMsg(e){e.preventDefault();if(!S.user||!S.chatId)return;const inp=document.getElementById('cinput'),t=inp.value.trim();if(!t)return;inp.value='';const tmp={id:'t_'+Date.now(),sender_id:S.user.id,receiver_id:S.chatId,msg_type:'text',content:t,_st:'pending'};S.msgs.push(tmp);renderMsgs();const {data,error}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'text',content:t}).select().single();const i=S.msgs.findIndex(m=>m.id===tmp.id);if(error||!data){if(i>-1)S.msgs[i]._st='failed';toast('Message non envoyé');renderMsgs();return}if(i>-1)S.msgs[i]=data;S.lastMsgs[S.chatId]=data;renderMsgs()}
async function sendChatFile(inp){const f=inp.files[0];inp.value='';if(!f||!S.user||!S.chatId)return;const isVid=f.type.startsWith('video/'),sz=fmtSize(f.size),url=await uploadChatMedia(f,f.name.split('.').pop()||(isVid?'mp4':'jpg'),'pm-upbar');if(!url)return;const {data,error}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:isVid?'video':'image',media_url:url,file_size:sz}).select().single();if(error){toast(error.message);return}if(data){S.msgs.push(data);S.lastMsgs[S.chatId]=data;renderMsgs()}}
function reportActive(){if(!S.user||!S.chatId)return;askConfirm('Signaler ce joueur à la modération PlayZone ?',async()=>{await sb.from('reports').insert({reporter_id:S.user.id,reported_id:S.chatId,reason:'Signalement'});toast('Utilisateur signalé.')})}
function blockActive(){if(!S.user||!S.chatId)return;askConfirm('Bloquer ce joueur ? Tu pourras le débloquer dans Paramètres.',async()=>{await sb.from('friendships').upsert({requester_id:S.user.id,addressee_id:S.chatId,status:'blocked'},{onConflict:'requester_id,addressee_id'});toast('Utilisateur bloqué.');backToChatList();loadAll()})}