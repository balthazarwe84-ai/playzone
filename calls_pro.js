let _curAudio=null,_curBtn=null,_curProg=null;
let _rec=null,_recChunks=[],_recTarget=null,_recSec=0,_recTimer=null;
let _callChan=null,_outChan=null,_pc=null,_localStream=null,_callPeer=null,_muted=false,_pendingOffer=null,_callConnected=false,_iceQ=[],_ringInt=null,_ringTimeout=null,_callTimer=null,_callSec=0,_audioCtx=null;

function fmtSize(b){return b<1048576?Math.max(1,Math.round(b/1024))+' Ko':(b/1048576).toFixed(1)+' Mo'}
async function downloadMedia(url,name){try{toast('Téléchargement...');const r=await fetch(url),b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name||'playzone_media';document.body.appendChild(a);a.click();a.remove()}catch(e){window.open(url,'_blank')}}
async function uploadChatMedia(blob,ext,barId){
  if(blob.size>50000000){toast('Fichier trop lourd (max 50 Mo)');return null}
  const bar=document.getElementById(barId),sz=fmtSize(blob.size);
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

function renderVoiceBubble(url,id,avId){
  return `<div class="v-msg"><button type="button" class="v-play" onclick="toggleVoicePlay(this,'${url}','vp-${id}')">${ico('play',14)}</button><div class="v-track"><div class="v-prog" id="vp-${id}"></div></div><div style="width:28px;height:28px;border-radius:50%;overflow:hidden;flex-shrink:0">${avHtml(avId)}</div></div>`;
}
function toggleVoicePlay(btn,url,pid){
  if(_curAudio&&_curBtn===btn){_curAudio.paused?_curAudio.play():_curAudio.pause();btn.innerHTML=_curAudio.paused?ico('play',14):ico('pause',14);return}
  if(_curAudio){_curAudio.pause();if(_curBtn)_curBtn.innerHTML=ico('play',14);if(_curProg)_curProg.style.width='0%'}
  _curAudio=new Audio(url);_curBtn=btn;_curProg=document.getElementById(pid);
  btn.innerHTML=ico('pause',14);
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
      if(_recTarget==='pm'){
        const {data,error}=await sb.from('messages').insert({sender_id:S.user.id,receiver_id:S.chatId,msg_type:'audio',media_url:url}).select().single();
        if(!error&&data){S.msgs.push(data);S.lastMsgs[S.chatId]=data;renderMsgs()}
      }else{
        const {data,error}=await sb.from('clan_messages').insert({clan_id:S.activeClanId,sender_id:S.user.id,msg_type:'audio',media_url:url}).select().single();
        if(!error&&data){S.clanMsgs.push(data);renderClanMsgs()}
      }
    };
    _rec.start(250);toggleRecUI(target,true);
    _recTimer=setInterval(()=>{_recSec++;const el=document.getElementById('rec-tmr');if(el)el.textContent=`${Math.floor(_recSec/60)}:${String(_recSec%60).padStart(2,'0')}`},1000);
  }catch(e){toast('Autorise le micro pour enregistrer.')}
}
function toggleRecUI(t,show){
  const rb=document.getElementById(t+'-recbar'),cb=document.getElementById(t+'-cbar');
  if(cb)cb.style.display=show?'none':'flex';
  if(!rb)return;rb.classList.toggle('open',show);
  if(show)rb.innerHTML=`<button type="button" class="btn btn-s btn-sm" style="color:#ff4d6d" onclick="stopRec(0)">${ico('trash',15)}</button><div style="display:flex;align-items:center;gap:8px"><span class="rec-dot"></span><strong id="rec-tmr">0:00</strong><div class="rec-wave"><i></i><i></i><i></i><i></i></div></div><button type="button" class="btn btn-p btn-sm" onclick="stopRec(1)">${ico('send',15)}Envoyer</button>`;
}
function stopRec(send){if(_rec&&_rec.state==='recording'){_rec._send=!!send;_rec.stop()}}

function startRing(){
  stopRing();
  const beep=()=>{try{_audioCtx=_audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=_audioCtx.createOscillator(),g=_audioCtx.createGain();o.frequency.value=520;g.gain.value=0.06;o.connect(g);g.connect(_audioCtx.destination);o.start();setTimeout(()=>o.stop(),260);if(navigator.vibrate)navigator.vibrate([250,150,250])}catch(e){}};
  beep();_ringInt=setInterval(beep,2200);
}
function stopRing(){if(_ringInt){clearInterval(_ringInt);_ringInt=null}if(_ringTimeout){clearTimeout(_ringTimeout);_ringTimeout=null}}

function initCallChannel(){
  if(!S.user)return;if(_callChan)sb.removeChannel(_callChan);
  _callChan=sb.channel('call-'+S.user.id).on('broadcast',{event:'sig'},async({payload:d})=>{
    if(d.type==='offer'){
      if(_pc){sendSig(d.from,{type:'busy'});return}
      _pendingOffer=d;_callPeer=d.from;_callConnected=false;_iceQ=[];
      const f=S.players.find(p=>p.id===d.from);startRing();
      showCallUI(d.fromName,f?f.avatar_id:'b1','Appel vocal entrant...',`<button class="call-btn" style="background:#10b981" onclick="acceptCall()">${ico('phone',24)}</button><button class="call-btn" style="background:#ef4444" onclick="hangupCall(1,0)">${ico('x',24)}</button>`);
    }else if(d.type==='answer'&&_pc){
      stopRing();_callConnected=true;await _pc.setRemoteDescription(new RTCSessionDescription(d.answer));
      for(const c of _iceQ)try{await _pc.addIceCandidate(new RTCIceCandidate(c))}catch(e){}
      _iceQ=[];startCallTimer();
    }else if(d.type==='ice'&&_pc&&d.candidate){
      if(_pc.remoteDescription)try{await _pc.addIceCandidate(new RTCIceCandidate(d.candidate))}catch(e){}else _iceQ.push(d.candidate);
    }else if(d.type==='busy'){cleanupCall();toast('Votre ami est déjà en appel.')}
    else if(d.type==='hangup'){cleanupCall();toast('Appel terminé.')}
  }).subscribe();
}

function showCallUI(who,avId,st,acts){document.getElementById('call-who').textContent=who;document.getElementById('call-st').textContent=st;document.getElementById('call-av').innerHTML=avHtml(avId);document.getElementById('call-acts').innerHTML=acts;document.getElementById('call-screen').classList.add('open');document.getElementById('call-mini').classList.remove('open')}
function startCallTimer(){clearInterval(_callTimer);_callSec=0;_callTimer=setInterval(()=>{_callSec++;const t=`${String(Math.floor(_callSec/60)).padStart(2,'0')}:${String(_callSec%60).padStart(2,'0')}`;document.getElementById('call-st').textContent=t;document.getElementById('call-mini-txt').textContent='En appel • '+t},1000)}
function minCall(){document.getElementById('call-screen').classList.remove('open');document.getElementById('call-mini').classList.add('open')}
async function sendSig(uid,payload){if(!_outChan||_outChan.topic!=='realtime:call-'+uid){if(_outChan)sb.removeChannel(_outChan);_outChan=sb.channel('call-'+uid);await new Promise(r=>_outChan.subscribe(s=>{if(s==='SUBSCRIBED')r()}))}_outChan.send({type:'broadcast',event:'sig',payload})}
async function setupPC(peerId){_localStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});_pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}]});_localStream.getTracks().forEach(t=>_pc.addTrack(t,_localStream));_pc.ontrack=e=>{document.getElementById('remote-audio').srcObject=e.streams[0]};_pc.onicecandidate=e=>{if(e.candidate)sendSig(peerId,{type:'ice',candidate:e.candidate})}}

async function startVoiceCall(){
  if(!S.user||!S.chatId){toast('Sélectionne un ami !');return}
  const f=S.players.find(p=>p.id===S.chatId);_callPeer=S.chatId;_callConnected=false;_iceQ=[];
  try{
    await setupPC(S.chatId);const offer=await _pc.createOffer();await _pc.setLocalDescription(offer);
    await sendSig(S.chatId,{type:'offer',from:S.user.id,fromName:S.me.username,offer});
    startRing();_ringTimeout=setTimeout(()=>{if(!_callConnected)hangupCall(1,1)},30000);
    showCallUI(f?f.username:'Ami',f?f.avatar_id:'b1','Sonnerie en cours...',`<button class="call-btn" style="background:var(--elev)" id="btn-mute" onclick="toggleMute()">${ico('mic',22)}</button><button class="call-btn" style="background:var(--elev)" onclick="minCall()">${ico('min',22)}</button><button class="call-btn" style="background:#ef4444" onclick="hangupCall(1,1)">${ico('x',24)}</button>`);
  }catch(e){cleanupCall();toast('Autorise le micro pour appeler.')}
}
async function acceptCall(){
  if(!_pendingOffer)return;const d=_pendingOffer;_pendingOffer=null;stopRing();_callConnected=true;const f=S.players.find(p=>p.id===d.from);
  try{
    await setupPC(d.from);await _pc.setRemoteDescription(new RTCSessionDescription(d.offer));
    for(const c of _iceQ)try{await _pc.addIceCandidate(new RTCIceCandidate(c))}catch(e){}
    _iceQ=[];const answer=await _pc.createAnswer();await _pc.setLocalDescription(answer);
    await sendSig(d.from,{type:'answer',answer});startCallTimer();
    showCallUI(d.fromName,f?f.avatar_id:'b1','00:00',`<button class="call-btn" style="background:var(--elev)" id="btn-mute" onclick="toggleMute()">${ico('mic',22)}</button><button class="call-btn" style="background:var(--elev)" onclick="minCall()">${ico('min',22)}</button><button class="call-btn" style="background:#ef4444" onclick="hangupCall(1,0)">${ico('x',24)}</button>`);
  }catch(e){hangupCall(1,0);toast('Erreur micro.')}
}
function toggleMute(){if(!_localStream)return;_muted=!_muted;_localStream.getAudioTracks().forEach(t=>t.enabled=!_muted);const b=document.getElementById('btn-mute');if(b){b.innerHTML=ico(_muted?'micOff':'mic',22);b.style.background=_muted?'#fff':'var(--elev)';b.style.color=_muted?'#04101f':'#fff'}}
async function hangupCall(notify,wasCaller){const peer=_callPeer,missed=(notify&&!_callConnected&&peer);if(notify&&peer)sendSig(peer,{type:'hangup'});cleanupCall();if(missed){const sId=wasCaller?S.user.id:peer,rId=wasCaller?peer:S.user.id;const {data}=await sb.from('messages').insert({sender_id:sId,receiver_id:rId,msg_type:'missed_call',content:'Appel vocal manqué'}).select().single();if(data){S.lastMsgs[peer]=data;if(S.chatId===peer){S.msgs.push(data);renderMsgs()}drawChatList()}}}
function cleanupCall(){stopRing();clearInterval(_callTimer);if(_pc){_pc.close();_pc=null}if(_localStream){_localStream.getTracks().forEach(t=>t.stop());_localStream=null}if(_outChan){sb.removeChannel(_outChan);_outChan=null}_callPeer=null;_pendingOffer=null;_muted=false;_callConnected=false;_iceQ=[];document.getElementById('call-screen').classList.remove('open');document.getElementById('call-mini').classList.remove('open')}