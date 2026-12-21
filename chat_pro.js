const STICKERS=['gamepad-2','🔥','🏆','👑','💀','⚡','😂','❤️','🎯','🛡️','🚀','💎'];
let _rec=null,_recChunks=[],_recTarget=null;
let _callChan=null,_outChan=null,_pc=null,_localStream=null,_callPeer=null,_muted=false,_pendingOffer=null;

function openChatWith(pid){if(!S.user){openAuthModal('login');return}S.chatId=pid;go('social',3)}

async function drawChat(){
  const fl=document.getElementById('cflist');
  if(!S.user){fl.innerHTML='<p style="color:var(--mut);font-size:.83rem">Connecte-toi pour discuter.</p>';return}
  fl.innerHTML=S.friends.map(fid=>{
    const f=S.players.find(p=>p.id===fid);if(!f)return '';
    return `<div class="citem ${S.chatId===fid?'active':''}" onclick="S.chatId='${fid}';drawChat()"><div class="av" style="width:40px;height:40px;border-radius:12px">${avHtml(f.avatar_id)}</div><div><div style="font-weight:700;font-size:.85rem">${flagOf(f.country)} ${f.username}</div><div style="font-size:.71rem;color:${f.is_available?'var(--grn)':'var(--mut)'}">${f.is_available?'● Dispo':'○ Occupé'}</div></div></div>`;
  }).join('')||'<p style="color:var(--mut);font-size:.82rem">Aucun ami.</p>';
  if(!S.chatId&&S.friends.length)S.chatId=S.friends[0];
  const af=S.players.find(p=>p.id===S.chatId);
  document.getElementById('chhead').textContent=af?(flagOf(af.country)+' '+af.username):'Sélectionne un ami';
  if(S.chatId&&sb){
    const {data}=await sb.from('messages').select('*').or(`and(sender_id.eq.${S.user.id},receiver_id.eq.${S.chatId}),and(sender_id.eq.${S.chatId},receiver_id.eq.${S.user.id})`).order('created_at');
    S.msgs=data||[];renderMsgs();
  }
}

function renderMsgs(){
  const b=document.getElementById('cmsgs');if(!b)return;
  b.innerHTML=S.msgs.map(m=>{
    const me=m.sender_id===S.user.id;
    const del=me?`<button onclick="delPrivMsg('${m.id}')" style="background:none;border:none;cursor:pointer;font-size:.72rem;opacity:.82;margin-left:6px" title="Supprimer">🗑️</button>`:'';
    let body=(m.content||'').replace(/</g,'&lt;');
    if(m.msg_type==='sticker')body=`<span style="font-size:2.4rem;line-height:1">${body}</span>`;
    else if(m.msg_type==='image'&&m.media_url)body=`<img class="chat-pic" src="${m.media_url}" onclick="window.open(this.src)"/>`;
    else if(m.msg_type==='audio'&&m.media_url)body=`<audio controls src="${m.media_url}"></audio>`;
    else if(m.msg_type==='file'&&m.media_url)body=`<a href="${m.media_url}" target="_blank" style="color:#fff;text-decoration:underline">📎 ${m.file_name||'Fichier joint'}</a>`;
    return `<div class="msg ${me?'me':'them'}" style="display:flex;align-items:flex-end;gap:4px"><div>${body}</div>${del}</div>`;
  }).join('');
  b.scrollTop=b.scrollHeight;
}

async function delPrivMsg(id){
  if(!confirm('Supprimer ce message ?'))return;
  const {error}=await sb.from('messages').delete().eq('id',id);
  if(error){toast('❌ '+error.message);return}
  S.msgs=S.msgs.filter(m=>m.id!==id);renderMsgs();toast('🗑️ Message supprimé');
}

async function sendMsg(e){
  e.preventDefault();if(!S.user||!S.chatId)return;
  const inp=document.getElementById('cinput'),t=inp.value.trim();if(!t)return;
  inp.value='';
  const {data}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'text',content:t}).select().single();
  if(data){S.msgs.push(data);renderMsgs()}
}

function toggleStickers(){
  const p=document.getElementById('stk-pop');
  if(!p.innerHTML)p.innerHTML=STICKERS.map(s=>`<button type="button" class="stk-btn" onclick="sendSticker('${s}')">${s}</button>`).join('');
  p.classList.toggle('open');
}
async function sendSticker(s){
  document.getElementById('stk-pop').classList.remove('open');
  if(!S.user||!S.chatId)return;
  const {data}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'sticker',content:s}).select().single();
  if(data){S.msgs.push(data);renderMsgs()}
}

async function sendChatFile(inp,type){
  const f=inp.files[0];if(!f||!S.user||!S.chatId)return;
  toast(type==='image'?'⏳ Envoi photo...':'⏳ Envoi fichier...');
  const url=await uploadChatMedia(f,f.name.split('.').pop()||'bin');if(!url)return;
  const {data}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:type,media_url:url,file_name:f.name}).select().single();
  if(data){S.msgs.push(data);renderMsgs()}
}

async function toggleRec(target){
  if(!S.user){openAuthModal('login');return}
  if(target==='pm'&&!S.chatId){toast('Sélectionne un ami !');return}
  if(target==='clan'&&!S.activeClanId){toast('Ouvre ton clan !');return}
  const btn=document.getElementById(target==='pm'?'pm-rec':'clan-rec');
  if(_rec&&_rec.state==='recording'){_rec.stop();btn.classList.remove('rec-on');return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    _recChunks=[];_recTarget=target;
    _rec=new MediaRecorder(stream);
    _rec.ondataavailable=e=>{if(e.data.size>0)_recChunks.push(e.data)};
    _rec.onstop=async()=>{
      stream.getTracks().forEach(t=>t.stop());
      const blob=new Blob(_recChunks,{type:_rec.mimeType||'audio/webm'});
      toast('⏳ Envoi du message vocal...');
      const url=await uploadChatMedia(blob,'webm');if(!url)return;
      if(_recTarget==='pm'){
        const {data}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'audio',media_url:url}).select().single();
        if(data){S.msgs.push(data);renderMsgs()}
      }else{
        const {data}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'audio',media_url:url}).select().single();
        if(data){S.clanMsgs.push(data);renderClanMsgs()}
      }
    };
    _rec.start();btn.classList.add('rec-on');toast('🎙️ Enregistrement... appuie encore pour envoyer !');
  }catch(e){toast('⚠️ Autorise le micro pour envoyer un vocal.')}
}

async function reportActive(){if(!S.user||!S.chatId)return;await sb.from('reports').insert({reporter_id:S.user.id,reported_id:S.chatId,reason:'Signalement'});toast('🚩 Signalé.')}
async function blockActive(){if(!S.user||!S.chatId)return;await sb.from('friendships').upsert({requester_id:S.user.id,addressee_id:S.chatId,status:'blocked'},{onConflict:'requester_id,addressee_id'});toast('🚫 Bloqué.');S.chatId=null;loadAll()}

function initCallChannel(){
  if(!S.user)return;
  if(_callChan)sb.removeChannel(_callChan);
  _callChan=sb.channel('call-'+S.user.id).on('broadcast',{event:'sig'},async({payload:d})=>{
    if(d.type==='offer'){
      _pendingOffer=d;_callPeer=d.from;
      showCallUI('📞 Appel de '+d.fromName,'Appel vocal entrant...',`<button class="btn btn-p btn-sm" onclick="acceptCall()">✅ Répondre</button><button class="btn btn-a btn-sm" onclick="hangupCall(1)">❌</button>`);
    }else if(d.type==='answer'&&_pc){
      await _pc.setRemoteDescription(new RTCSessionDescription(d.answer));
      document.getElementById('call-st').textContent='🟢 En ligne (Vocal actif)';
    }else if(d.type==='ice'&&_pc&&d.candidate){
      try{await _pc.addIceCandidate(new RTCIceCandidate(d.candidate))}catch(e){}
    }else if(d.type==='hangup'){
      cleanupCall();toast('📵 Appel terminé.');
    }
  }).subscribe();
}

function showCallUI(who,st,acts){
  document.getElementById('call-who').textContent=who;
  document.getElementById('call-st').textContent=st;
  document.getElementById('call-acts').innerHTML=acts;
  document.getElementById('call-bar').classList.add('open');
}

async function sendSig(uid,payload){
  if(!_outChan||_outChan.topic!=='realtime:call-'+uid){
    if(_outChan)sb.removeChannel(_outChan);
    _outChan=sb.channel('call-'+uid);
    await new Promise(r=>_outChan.subscribe(s=>{if(s==='SUBSCRIBED')r()}));
  }
  _outChan.send({type:'broadcast',event:'sig',payload});
}

async function setupPC(peerId){
  _localStream=await navigator.mediaDevices.getUserMedia({audio:true});
  _pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  _localStream.getTracks().forEach(t=>_pc.addTrack(t,_localStream));
  _pc.ontrack=e=>{document.getElementById('remote-audio').srcObject=e.streams[0]};
  _pc.onicecandidate=e=>{if(e.candidate)sendSig(peerId,{type:'ice',candidate:e.candidate})};
}

async function startVoiceCall(){
  if(!S.user||!S.chatId){toast('Sélectionne un ami à appeler !');return}
  const f=S.players.find(p=>p.id===S.chatId);_callPeer=S.chatId;
  try{
    await setupPC(S.chatId);
    const offer=await _pc.createOffer();await _pc.setLocalDescription(offer);
    await sendSig(S.chatId,{type:'offer',from:S.user.id,fromName:S.me.username,offer});
    showCallUI('📞 '+(f?f.username:'Ami'),'Sonnerie en cours...',`<button class="btn btn-s btn-sm" onclick="toggleMute()">🎙️</button><button class="btn btn-a btn-sm" onclick="hangupCall(1)">📵</button>`);
  }catch(e){cleanupCall();toast('⚠️ Autorise le micro pour appeler.')}
}

async function acceptCall(){
  if(!_pendingOffer)return;
  const d=_pendingOffer;_pendingOffer=null;
  try{
    await setupPC(d.from);
    await _pc.setRemoteDescription(new RTCSessionDescription(d.offer));
    const answer=await _pc.createAnswer();await _pc.setLocalDescription(answer);
    await sendSig(d.from,{type:'answer',answer});
    showCallUI('📞 '+d.fromName,'🟢 En ligne (Vocal actif)',`<button class="btn btn-s btn-sm" onclick="toggleMute()">🎙️</button><button class="btn btn-a btn-sm" onclick="hangupCall(1)">📵</button>`);
  }catch(e){hangupCall(1);toast('⚠️ Erreur micro.')}
}

function toggleMute(){if(!_localStream)return;_muted=!_muted;_localStream.getAudioTracks().forEach(t=>t.enabled=!_muted);toast(_muted?'🔇 Micro coupé':'🎙️ Micro activé')}
function hangupCall(notify){if(notify&&_callPeer)sendSig(_callPeer,{type:'hangup'});cleanupCall()}
function cleanupCall(){
  if(_pc){_pc.close();_pc=null}
  if(_localStream){_localStream.getTracks().forEach(t=>t.stop());_localStream=null}
  if(_outChan){sb.removeChannel(_outChan);_outChan=null}
  _callPeer=null;_pendingOffer=null;_muted=false;
  document.getElementById('call-bar').classList.remove('open');
}