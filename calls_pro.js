let _curAudio=null,_curBtn=null,_curProg=null,_rec=null,_recChunks=[],_recTarget=null,_recSec=0,_recTimer=null;
let _callChan=null,_roomChan=null,_roomId=null,_pcs={},_iceQs={},_roomPeers=new Map(),_localStream=null,_muted=false,_hand=false,_pendingInv=null,_callConnected=false,_firstCallee=null,_wasCaller=false,_ringInt=null,_ringTimeout=null,_callTimer=null,_callSec=0,_audioCtx=null,_lastSeenInt=null;

function fmtSize(b){return b<1048576?Math.max(1,Math.round(b/1024))+' Ko':(b/1048576).toFixed(1)+' Mo'}
async function downloadMedia(url,name){try{toast('Téléchargement...');const r=await fetch(url),b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name||'playzone_media';document.body.appendChild(a);a.click();a.remove()}catch(e){window.open(url,'_blank')}}
async function uploadChatMedia(blob,ext,barId){
  if(blob.size>50000000){toast('Fichier trop lourd (max 50 Mo)');return null}
  const bar=barId?document.getElementById(barId):null,sz=fmtSize(blob.size);
  if(bar){bar.classList.add('open');bar.innerHTML=`<div>Envoi (${sz}) — <span class="up-pct">0%</span></div><div class="up-track"><div class="up-fill"></div></div>`}
  const {data:{session}}=await sb.auth.getSession(),token=session?.access_token||SB_KEY,path=`${S.user.id}/${Date.now()}.${ext}`,mime=(blob.type||'application/octet-stream').split(';')[0];
  return new Promise(res=>{
    const x=new XMLHttpRequest();x.open('POST',`${SB_URL}/storage/v1/object/chat-media/${path}`);
    x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('apikey',SB_KEY);x.setRequestHeader('x-upsert','true');x.setRequestHeader('Content-Type',mime);
    x.upload.onprogress=e=>{if(e.lengthComputable&&bar){const p=Math.round((e.loaded/e.total)*100),pt=bar.querySelector('.up-pct'),fl=bar.querySelector('.up-fill');if(pt)pt.textContent=`${fmtSize(e.loaded)} / ${sz} (${p}%)`;if(fl)fl.style.width=p+'%'}};
    x.onload=()=>{if(bar)bar.classList.remove('open');if(x.status>=200&&x.status<300)res(sb.storage.from('chat-media').getPublicUrl(path).data.publicUrl);else{toast('Erreur envoi ('+x.status+')');res(null)}};
    x.onerror=()=>{if(bar)bar.classList.remove('open');toast('Erreur réseau');res(null)};x.send(blob);
  });
}

function renderVoiceBubble(url,id,avId){return `<div class="v-msg"><button type="button" class="v-play" onclick="toggleVoicePlay(this,'${url}','vp-${id}')">${ico('play',14)}</button><div class="v-track"><div class="v-prog" id="vp-${id}"></div></div><div style="width:28px;height:28px;border-radius:50%;overflow:hidden;flex-shrink:0">${avHtml(avId)}</div></div>`}
function toggleVoicePlay(btn,url,pid){
  if(_curAudio&&_curBtn===btn){_curAudio.paused?_curAudio.play():_curAudio.pause();btn.innerHTML=_curAudio.paused?ico('play',14):ico('pause',14);return}
  if(_curAudio){_curAudio.pause();if(_curBtn)_curBtn.innerHTML=ico('play',14);if(_curProg)_curProg.style.width='0%'}
  _curAudio=new Audio(url);_curBtn=btn;_curProg=document.getElementById(pid);btn.innerHTML=ico('pause',14);
  _curAudio.ontimeupdate=()=>{if(_curAudio.duration&&_curProg)_curProg.style.width=(_curAudio.currentTime/_curAudio.duration*100)+'%'};
  _curAudio.onended=()=>{btn.innerHTML=ico('play',14);if(_curProg)_curProg.style.width='0%'};
  _curAudio.play().catch(()=>toast('Erreur lecture audio'));
}

async function startRec(target){
  if(!S.user){openAuthModal('login');return}
  if(target==='pm'&&!S.chatId){toast('Sélectionne un ami !');return}
  if(target==='clan'&&!S.activeClanId){toast('Ouvre ton clan !');return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    _recChunks=[];_recTarget=target;_recSec=0;_rec=new MediaRecorder(stream);_rec._send=true;
    _rec.ondataavailable=e=>{if(e.data&&e.data.size>0)_recChunks.push(e.data)};
    _rec.onstop=async()=>{
      clearInterval(_recTimer);stream.getTracks().forEach(t=>t.stop());toggleRecUI(_recTarget,false);
      if(!_rec._send)return;
      const mime=(_rec.mimeType||'audio/webm').split(';')[0],blob=new Blob(_recChunks,{type:mime});
      if(!blob.size){toast('Audio trop court.');return}
      const url=await uploadChatMedia(blob,mime.includes('mp4')?'m4a':'webm',_recTarget==='pm'?'pm-upbar':'clan-upbar');if(!url)return;
      if(_recTarget==='pm'){const {data,error}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'audio',media_url:url}).select().single();if(!error&&data){S.msgs.push(data);S.lastMsgs[S.chatId]=data;renderMsgs()}}
      else{const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'audio',media_url:url}).select().single();if(!error&&data){S.clanMsgs.push(data);renderClanMsgs()}}
    };
    _rec.start(250);toggleRecUI(target,true);
    _recTimer=setInterval(()=>{_recSec++;const el=document.getElementById('rec-tmr');if(el)el.textContent=`${Math.floor(_recSec/60)}:${String(_recSec%60).padStart(2,'0')}`},1000);
  }catch(e){toast('Autorise le micro pour enregistrer.')}
}
function toggleRecUI(t,show){
  const rb=document.getElementById(t+'-recbar'),cb=document.getElementById(t+'-cbar');if(cb)cb.style.display=show?'none':'flex';if(!rb)return;rb.classList.toggle('open',show);
  if(show)rb.innerHTML=`<button type="button" class="btn btn-s btn-sm" style="color:#ff4d6d" onclick="stopRec(0)">${ico('trash',15)}</button><div style="display:flex;align-items:center;gap:8px"><span class="rec-dot"></span><strong id="rec-tmr">0:00</strong><div class="rec-wave"><i></i><i></i><i></i><i></i></div></div><button type="button" class="btn btn-p btn-sm" onclick="stopRec(1)">${ico('send',15)}Envoyer</button>`;
}
function stopRec(send){if(_rec&&_rec.state==='recording'){_rec._send=!!send;_rec.stop()}}

function startRing(){stopRing();const beep=()=>{try{_audioCtx=_audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=_audioCtx.createOscillator(),g=_audioCtx.createGain();o.frequency.value=520;g.gain.value=.06;o.connect(g);g.connect(_audioCtx.destination);o.start();setTimeout(()=>o.stop(),260);if(navigator.vibrate)navigator.vibrate([250,150,250])}catch(e){}};beep();_ringInt=setInterval(beep,2200)}
function stopRing(){if(_ringInt){clearInterval(_ringInt);_ringInt=null}if(_ringTimeout){clearTimeout(_ringTimeout);_ringTimeout=null}}

function initCallChannel(){
  if(!S.user)return;if(_callChan)sb.removeChannel(_callChan);
  _callChan=sb.channel('call-'+S.user.id).on('broadcast',{event:'inv'},({payload:d})=>{
    if(d.type==='invite'){
      if(_roomId){sendCallInvite(d.from,{type:'busy'});return}
      _pendingInv=d;startRing();_roomPeers.clear();
      _roomPeers.set(d.from,{id:d.from,name:d.fromName,avId:d.fromAv||'b1',muted:false,hand:false});
      renderCallPeers();document.getElementById('call-st').textContent='Appel entrant de '+d.fromName;
      document.getElementById('call-acts').innerHTML=`<button class="call-btn" style="background:#10b981" onclick="acceptCall()">${ico('phone',24)}</button><button class="call-btn" style="background:#ef4444" onclick="declineCall()">${ico('x',24)}</button>`;
      document.getElementById('call-screen').classList.add('open');
    }else if(d.type==='busy')toast('Votre ami est déjà en appel.');
  }).subscribe();
}
async function sendCallInvite(uid,payload){const ch=sb.channel('call-'+uid);await new Promise(r=>ch.subscribe(s=>{if(s==='SUBSCRIBED')r()}));ch.send({type:'broadcast',event:'inv',payload});setTimeout(()=>sb.removeChannel(ch),1500)}

function renderCallPeers(){
  const box=document.getElementById('call-peers');if(!box)return;
  box.innerHTML=Array.from(_roomPeers.values()).map(p=>`
    <div class="call-peer">
      <div class="av">${avHtml(p.avId)}${p.muted?`<span style="position:absolute;bottom:0;right:0;background:#ef4444;border-radius:50%;padding:3px">${ico('micOff',11)}</span>`:''}${p.hand?`<span style="position:absolute;top:0;left:0;background:var(--gold);color:#000;border-radius:50%;padding:3px">${ico('hand',11)}</span>`:''}</div>
      <span style="font-size:.75rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80px">${p.name}</span>
    </div>`).join('');
}

function renderActiveCallControls(){
  document.getElementById('call-acts').innerHTML=`
    <button class="call-btn" style="background:var(--elev)" id="btn-mute" onclick="toggleMute()" title="Muet">${ico(_muted?'micOff':'mic',20)}</button>
    <button class="call-btn" style="background:var(--elev)" id="btn-hand" onclick="toggleHand()" title="Lever la main">${ico('hand',20)}</button>
    <button class="call-btn" style="background:var(--pri);color:#04101f" onclick="openCallInvite()" title="Ajouter un ami (max 10)">${ico('plus',22)}</button>
    <button class="call-btn" style="background:var(--elev)" onclick="sendCallReact('👍')">${ico('thumb',20)}</button>
    <button class="call-btn" style="background:var(--elev)" onclick="minCall()" title="Réduire">${ico('min',20)}</button>
    <button class="call-btn" style="background:#ef4444" onclick="hangupCall()" title="Quitter">${ico('x',22)}</button>`;
}

async function joinCallRoom(rid){
  _roomId=rid;_localStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
  const meInfo={id:S.user.id,name:S.me.username,avId:S.me.avatar_id,muted:false,hand:false};
  _roomPeers.set(S.user.id,meInfo);renderCallPeers();
  _roomChan=sb.channel('callroom-'+rid).on('broadcast',{event:'sig'},async({payload:d})=>{
    if(d.from===S.user.id)return;
    if(d.type==='join'){
      _roomPeers.set(d.user.id,d.user);renderCallPeers();
      if(!_callConnected){_callConnected=true;stopRing();startCallTimer()}
      await createOfferTo(d.user.id);
    }else if(d.type==='offer'&&d.to===S.user.id){
      _roomPeers.set(d.from,d.user);renderCallPeers();
      if(!_callConnected){_callConnected=true;stopRing();startCallTimer()}
      await handleOfferFrom(d.from,d.offer);
    }else if(d.type==='answer'&&d.to===S.user.id&&_pcs[d.from]){
      await _pcs[d.from].setRemoteDescription(new RTCSessionDescription(d.answer));
      for(const c of(_iceQs[d.from]||[]))try{await _pcs[d.from].addIceCandidate(new RTCIceCandidate(c))}catch(e){}
      _iceQs[d.from]=[];
    }else if(d.type==='ice'&&d.to===S.user.id&&d.candidate){
      const pc=_pcs[d.from];
      if(pc&&pc.remoteDescription)try{await pc.addIceCandidate(new RTCIceCandidate(d.candidate))}catch(e){}
      else{(_iceQs[d.from]=_iceQs[d.from]||[]).push(d.candidate)}
    }else if(d.type==='state'&&_roomPeers.has(d.from)){
      const p=_roomPeers.get(d.from);p.muted=d.muted;p.hand=d.hand;renderCallPeers();
    }else if(d.type==='react'){
      const rEl=document.getElementById('call-reacts');if(rEl){rEl.textContent=`${d.name} : 👍`;setTimeout(()=>{if(rEl.textContent.includes(d.name))rEl.textContent=''},3000)}
    }else if(d.type==='leave'){
      _roomPeers.delete(d.from);if(_pcs[d.from]){_pcs[d.from].close();delete _pcs[d.from]}
      document.getElementById('aud-'+d.from)?.remove();renderCallPeers();
      if(_roomPeers.size<=1){toast('Appel terminé.');cleanupCall()}
    }
  });
  await new Promise(r=>_roomChan.subscribe(s=>{if(s==='SUBSCRIBED')r()}));
  _roomChan.send({type:'broadcast',event:'sig',payload:{type:'join',from:S.user.id,user:meInfo}});
}

function makePeer(pid){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]});
  _localStream.getTracks().forEach(t=>pc.addTrack(t,_localStream));
  pc.ontrack=e=>{let a=document.getElementById('aud-'+pid);if(!a){a=document.createElement('audio');a.id='aud-'+pid;a.autoplay=true;document.getElementById('remote-audios').appendChild(a)}a.srcObject=e.streams[0]};
  pc.onicecandidate=e=>{if(e.candidate&&_roomChan)_roomChan.send({type:'broadcast',event:'sig',payload:{type:'ice',from:S.user.id,to:pid,candidate:e.candidate}})};
  _pcs[pid]=pc;return pc;
}
async function createOfferTo(pid){const pc=makePeer(pid),offer=await pc.createOffer();await pc.setLocalDescription(offer);_roomChan.send({type:'broadcast',event:'sig',payload:{type:'offer',from:S.user.id,to:pid,user:{id:S.user.id,name:S.me.username,avId:S.me.avatar_id,muted:_muted,hand:_hand},offer}})}
async function handleOfferFrom(pid,offer){const pc=makePeer(pid);await pc.setRemoteDescription(new RTCSessionDescription(offer));for(const c of(_iceQs[pid]||[]))try{await pc.addIceCandidate(new RTCIceCandidate(c))}catch(e){}_iceQs[pid]=[];const answer=await pc.createAnswer();await pc.setLocalDescription(answer);_roomChan.send({type:'broadcast',event:'sig',payload:{type:'answer',from:S.user.id,to:pid,answer}})}

async function startVoiceCall(){
  if(!S.user||!S.chatId){toast('Sélectionne un ami !');return}
  const f=S.players.find(p=>p.id===S.chatId),rid='pz_'+S.user.id.slice(0,8)+'_'+Date.now();
  _wasCaller=true;_firstCallee=S.chatId;_callConnected=false;
  try{
    _roomPeers.clear();if(f)_roomPeers.set(f.id,{id:f.id,name:f.username,avId:f.avatar_id,muted:false,hand:false});
    await joinCallRoom(rid);
    await sendCallInvite(S.chatId,{type:'invite',roomId:rid,from:S.user.id,fromName:S.me.username,fromAv:S.me.avatar_id});
    startRing();_ringTimeout=setTimeout(()=>{if(!_callConnected)hangupCall()},30000);
    document.getElementById('call-st').textContent='Sonnerie...';renderActiveCallControls();
    document.getElementById('call-screen').classList.add('open');
  }catch(e){cleanupCall();toast('Autorise le micro pour appeler.')}
}
async function acceptCall(){
  if(!_pendingInv)return;const d=_pendingInv;_pendingInv=null;stopRing();_wasCaller=false;_callConnected=true;
  try{await joinCallRoom(d.roomId);startCallTimer();renderActiveCallControls()}catch(e){hangupCall();toast('Erreur micro.')}
}
function declineCall(){if(!_pendingInv)return;const d=_pendingInv;_pendingInv=null;cleanupCall();sb.from('messages').insert({sender_id:d.from,receiver_id:S.user.id,msg_type:'missed_call',content:'Appel vocal manqué'})}
function openCallInvite(){
  if(_roomPeers.size>=10){toast('Maximum 10 personnes atteint !');return}
  const av=S.friends.filter(fid=>!_roomPeers.has(fid)).map(fid=>S.players.find(p=>p.id===fid)).filter(Boolean);
  openM(`<h3>Ajouter à l'appel (${_roomPeers.size}/10)</h3><div style="display:grid;gap:8px;margin-top:12px">${av.map(f=>`<button class="btn btn-s" onclick="inviteToCall('${f.id}','${f.username}')">${ico('plus',14)}${f.username}</button>`).join('')||'<p style="color:var(--mut)">Aucun autre ami disponible.</p>'}</div>`);
}
async function inviteToCall(uid,nm){closeM();await sendCallInvite(uid,{type:'invite',roomId:_roomId,from:S.user.id,fromName:S.me.username,fromAv:S.me.avatar_id});toast('Invitation envoyée à '+nm)}
function toggleMute(){if(!_localStream)return;_muted=!_muted;_localStream.getAudioTracks().forEach(t=>t.enabled=!_muted);const b=document.getElementById('btn-mute');if(b){b.innerHTML=ico(_muted?'micOff':'mic',20);b.style.background=_muted?'#fff':'var(--elev)';b.style.color=_muted?'#04101f':'#fff'}const me=_roomPeers.get(S.user.id);if(me){me.muted=_muted;renderCallPeers()}if(_roomChan)_roomChan.send({type:'broadcast',event:'sig',payload:{type:'state',from:S.user.id,muted:_muted,hand:_hand}})}
function toggleHand(){_hand=!_hand;const me=_roomPeers.get(S.user.id);if(me){me.hand=_hand;renderCallPeers()}if(_roomChan)_roomChan.send({type:'broadcast',event:'sig',payload:{type:'state',from:S.user.id,muted:_muted,hand:_hand}});toast(_hand?'Main levée !':'Main baissée')}
function sendCallReact(r){if(_roomChan)_roomChan.send({type:'broadcast',event:'sig',payload:{type:'react',name:S.me.username}});const el=document.getElementById('call-reacts');if(el){el.textContent='Moi : 👍';setTimeout(()=>el.textContent='',2500)}}
function startCallTimer(){clearInterval(_callTimer);_callSec=0;_callTimer=setInterval(()=>{_callSec++;const t=`${String(Math.floor(_callSec/60)).padStart(2,'0')}:${String(_callSec%60).padStart(2,'0')}`;document.getElementById('call-st').textContent=t;document.getElementById('call-mini-txt').textContent=`En appel (${_roomPeers.size}) • `+t},1000)}
function minCall(){document.getElementById('call-screen').classList.remove('open');document.getElementById('call-mini').classList.add('open')}
async function hangupCall(){
  const missed=(_wasCaller&&!_callConnected&&_firstCallee);
  if(_roomChan)_roomChan.send({type:'broadcast',event:'sig',payload:{type:'leave',from:S.user.id}});
  const peer=_firstCallee;cleanupCall();
  if(missed){const {data}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:peer,msg_type:'missed_call',content:'Appel vocal manqué'}).select().single();if(data){S.lastMsgs[peer]=data;if(S.chatId===peer){S.msgs.push(data);renderMsgs()}drawChatList()}}
}
function cleanupCall(){
  stopRing();clearInterval(_callTimer);
  Object.values(_pcs).forEach(pc=>pc.close());_pcs={};_iceQs={};_roomPeers.clear();
  document.getElementById('remote-audios').innerHTML='';
  if(_localStream){_localStream.getTracks().forEach(t=>t.stop());_localStream=null}
  if(_roomChan){sb.removeChannel(_roomChan);_roomChan=null}
  _roomId=null;_pendingInv=null;_muted=false;_hand=false;_callConnected=false;_wasCaller=false;_firstCallee=null;
  document.getElementById('call-screen').classList.remove('open');document.getElementById('call-mini').classList.remove('open');
}