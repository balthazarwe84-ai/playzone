let _admTab='events';
function openAdminRoom(){if(!isAdmin()){toast('Accès réservé au développeur.');return}go('admin',-1);drawAdminRoom()}
function setAdmTab(t){_admTab=t;drawAdminRoom()}

async function drawAdminRoom(){
  const box=document.getElementById('v-admin');if(!box||!isAdmin())return;
  box.innerHTML=`
    <div class="stitle"><span>${ico('crown',18)}Centre de Contrôle</span><button class="btn btn-s btn-sm" onclick="go('discover',0)">Retour</button></div>
    <div style="display:flex;gap:6px;margin-bottom:15px;overflow-x:auto;padding-bottom:4px">
      <button class="btn ${_admTab==='events'?'btn-p':'btn-s'} btn-sm" style="flex-shrink:0" onclick="setAdmTab('events')">${ico('gift',14)}Boutique & Offres</button>
      <button class="btn ${_admTab==='tour'?'btn-p':'btn-s'} btn-sm" style="flex-shrink:0" onclick="setAdmTab('tour')">${ico('trophy',14)}Tournois & Gains</button>
      <button class="btn ${_admTab==='stats'?'btn-p':'btn-s'} btn-sm" style="flex-shrink:0" onclick="setAdmTab('stats')">${ico('wallet',14)}Revenus & Retraits</button>
      <button class="btn ${_admTab==='mod'?'btn-p':'btn-s'} btn-sm" style="flex-shrink:0" onclick="setAdmTab('mod')">${ico('bug',14)}Bugs & Modération</button>
    </div>
    <div id="adm-body"><p style="color:var(--mut)">Chargement...</p></div>`;

  const body=document.getElementById('adm-body');
  if(_admTab==='events'){
    const custom=S.shop.filter(x=>x.is_limited||x.unlock_by_share||x.id.startsWith('perm_'));
    body.innerHTML=`
      <div class="card" style="padding:16px;margin-bottom:15px">
        <h3 style="margin-bottom:10px">Publier un article ou une offre</h3>
        <div style="display:grid;gap:9px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <select id="ev-mode" onchange="document.getElementById('ev-dur-row').style.display=this.value==='limited'?'flex':'none';document.getElementById('ev-price-row').style.display=this.value==='share'?'none':'grid'">
              <option value="limited">Offre Limitée (Compte à rebours)</option>
              <option value="perm">Article Permanent (Boutique)</option>
              <option value="share">Gratuit par Partage (Mission)</option>
            </select>
            <select id="ev-type" onchange="document.getElementById('ev-gen').style.display=this.value==='avatar'?'block':'none'">
              <option value="banner">Bannière (Image / Vidéo)</option>
              <option value="avatar">Avatar Joueur</option>
              <option value="clan_avatar">Photo de Clan</option>
            </select>
          </div>
          <select id="ev-gen" style="display:none"><option value="all">Tous genres</option><option value="boy">Garçon</option><option value="girl">Fille</option></select>
          <input id="ev-name" placeholder="Nom de l'article (ex: Dragon Céleste)"/>
          <div id="ev-price-row" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input id="ev-eur" type="number" step="0.01" value="2.50" placeholder="Prix € (0 = Gratuit)" oninput="document.getElementById('ev-xof-lbl').textContent=this.value==0?'Gratuit (0 F)':'≈ '+Math.round((+this.value||0)*655)+' FCFA'"/>
            <div style="display:flex;align-items:center;padding:0 10px;background:var(--elev);border-radius:12px;font-size:.82rem;color:#6ee7b7" id="ev-xof-lbl">≈ 1638 FCFA</div>
          </div>
          <div id="ev-dur-row" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span style="font-size:.78rem;color:var(--mut)">Durée :</span>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=24">24h</button>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=72">3j</button>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=96">4j</button>
            <input id="ev-hrs" type="number" value="24" style="width:82px"/>
          </div>
          <label class="btn btn-s btn-sm">${ico('cam',15)}Choisir Image ou Vidéo (.mp4)<input id="ev-file" type="file" accept="image/*,video/*" hidden onchange="document.getElementById('ev-fn').textContent=this.files[0]?.name||''"/></label>
          <div id="ev-fn" style="font-size:.75rem;color:var(--pri)"></div>
          <button class="btn btn-a" id="ev-btn" onclick="createShopOffer()">Publier dans la Boutique</button>
        </div>
      </div>
      <div class="grid">${custom.map(it=>`<div class="card" style="padding:12px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px"><strong>${it.name}</strong><span class="pill">${it.unlock_by_share?'Partage':(it.price_eur==0?'Gratuit':Number(it.price_eur).toFixed(2)+' €')}</span></div>${it.is_limited?`<div style="font-size:.75rem;color:#fda4af;margin-bottom:8px"><span class="cd-tmr" data-exp="${it.expires_at||''}">--</span></div>`:''}<div style="display:flex;gap:6px">${it.is_limited?`<button class="btn btn-p btn-sm" style="flex:1" onclick="extendEvent('${it.id}',24)">+24h</button>`:''}<button class="btn btn-s btn-sm" style="color:#ff4d6d;flex:1" onclick="stopEvent('${it.id}')">Retirer</button></div></div>`).join('')}</div>`;
  }else if(_admTab==='tour'){
    body.innerHTML=`
      <div class="card" style="padding:16px;margin-bottom:15px">
        <h3 style="margin-bottom:9px">Publier un Tournoi (Cagnotte auto -25%)</h3>
        <div style="display:grid;gap:8px">
          <input id="tr-title" placeholder="Titre du tournoi"/>
          <select id="tr-game">${GAMES.map(g=>`<option>${g}</option>`).join('')}</select>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input id="tr-fee" type="number" step="0.1" value="1.00" placeholder="Inscription € (0=Gratuit)"/>
            <input id="tr-min" type="number" value="4" placeholder="Min joueurs"/>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input id="tr-max" type="number" value="32" placeholder="Max équipes"/>
            <input id="tr-prize" placeholder="Texte récompense (optionnel)"/>
          </div>
          <button class="btn btn-g" onclick="createTournament()">Publier le tournoi</button>
        </div>
      </div>
      <div style="display:grid;gap:9px">${S.tournaments.map(t=>`<div class="card" style="padding:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div><strong>${t.title}</strong> (${t.game})<div style="font-size:.75rem;color:#6ee7b7">Cagnotte : ${Number(t.pot_eur||0).toFixed(2)} € • Frais : ${Number(t.entry_fee_eur||0).toFixed(2)} € • Min ${t.min_players||4}</div></div>
        <div style="display:flex;gap:6px"><button class="btn btn-p btn-sm" onclick="openTourWinner('${t.id}')">Inscrits & Payer</button><button class="btn btn-s btn-sm" style="color:#ff4d6d" onclick="delTournament('${t.id}')">${ico('trash',14)}</button></div>
      </div>`).join('')}</div>`;
  }else if(_admTab==='stats'){
    const [{data:txs},{data:wds}]=await Promise.all([sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(40),sb.from('withdrawals').select('*').order('created_at',{ascending:false})]);
    const totX=(txs||[]).reduce((s,t)=>s+(t.amount_xof||0),0);
    body.innerHTML=`
      <div class="grid" style="margin-bottom:14px">
        <div class="card" style="padding:15px"><div style="font-size:.76rem;color:var(--mut)">Total encaissé</div><strong style="font-size:1.35rem;color:var(--gold)">${totX} FCFA</strong><div style="font-size:.76rem;color:#6ee7b7">≈ ${(totX/655).toFixed(2)} €</div></div>
        <div class="card" style="padding:15px"><div style="font-size:.76rem;color:var(--mut)">Joueurs / Clans</div><strong style="font-size:1.35rem;color:var(--pri)">${S.players.length} / ${S.clans.length}</strong></div>
      </div>
      <div class="card" style="padding:14px;margin-bottom:14px"><h4 style="margin-bottom:9px">Demandes de retrait des gagnants (${(wds||[]).length})</h4>
        <div style="display:grid;gap:8px">${(wds||[]).map(w=>{
          const u=S.players.find(p=>p.id===w.user_id);
          return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-size:.8rem"><strong>${u?u.username:'Joueur'}</strong> • ${w.local_amount} (${w.amount_eur} €)<div style="color:var(--mut)">${w.method} : ${w.account_info}</div></div>${w.status==='pending'?`<button class="btn btn-p btn-sm" onclick="markPaid('${w.id}')">Marquer Payé</button>`:`<span class="tag" style="color:#6ee7b7">Payé</span>`}</div>`;
        }).join('')||'<p style="color:var(--mut);font-size:.8rem">Aucune demande.</p>'}</div>
      </div>`;
  }else if(_admTab==='mod'){
    const [{data:reps},{data:bugs}]=await Promise.all([sb.from('reports').select('*').order('created_at',{ascending:false}).limit(25),sb.from('bug_reports').select('*').order('created_at',{ascending:false}).limit(25)]);
    body.innerHTML=`
      <div class="card" style="padding:15px;margin-bottom:14px"><h4 style="margin-bottom:8px">Annonce à tous les joueurs</h4><textarea id="gl-news" rows="2" placeholder="Message important..."></textarea><button class="btn btn-p btn-sm" style="margin-top:8px;width:100%" onclick="sendGlobalNews()">Envoyer à tous (${S.players.length})</button></div>
      <div class="card" style="padding:14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center"><span>Importer photos fixes</span><button class="btn btn-g btn-sm" onclick="openMediaUploader()">Ouvrir</button></div>
      <h4 style="margin-bottom:8px">Rapports de problèmes / Bugs (${(bugs||[]).length})</h4>
      <div style="display:grid;gap:7px;margin-bottom:14px">${(bugs||[]).map(b=>{const u=S.players.find(p=>p.id===b.user_id);return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-size:.81rem"><strong>${u?u.username:'Joueur'}</strong><div style="color:#fde68a">${b.message}</div></div><button class="btn btn-p btn-sm" onclick="delBug('${b.id}')">${ico('check',14)}</button></div>`}).join('')||'<p style="color:var(--mut);font-size:.8rem">Aucun bug signalé.</p>'}</div>
      <h4 style="margin-bottom:8px">Joueurs signalés (${(reps||[]).length})</h4>
      <div style="display:grid;gap:7px">${(reps||[]).map(r=>{const rp=S.players.find(p=>p.id===r.reported_id);return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center"><span><strong>${rp?rp.username:'Joueur'}</strong> : ${r.reason}</span><div style="display:flex;gap:5px"><button class="btn btn-s btn-sm" onclick="warnUser('${r.reported_id}')">Avertir</button><button class="btn btn-p btn-sm" onclick="delReport('${r.id}')">${ico('check',14)}</button></div></div>`}).join('')||'<p style="color:var(--mut);font-size:.8rem">Aucun signalement.</p>'}</div>`;
  }
}

async function createShopOffer(){
  const mode=document.getElementById('ev-mode').value,type=document.getElementById('ev-type').value,gender=type==='avatar'?document.getElementById('ev-gen').value:'all';
  const name=document.getElementById('ev-name').value.trim(),eur=mode==='share'?0:(parseFloat(document.getElementById('ev-eur').value)||0),hrs=parseFloat(document.getElementById('ev-hrs').value)||24;
  const file=document.getElementById('ev-file').files[0];
  if(!name||!file){toast('Remplis le nom et choisis une image/vidéo !');return}
  const btn=document.getElementById('ev-btn');btn.disabled=true;btn.textContent='Envoi...';
  const ts=Date.now(),id=(mode==='perm'?'perm_':(mode==='share'?'shr_':'ev_'))+ts,isVid=file.type.startsWith('video/'),ext=(file.name.split('.').pop()||'jpg').toLowerCase();
  const blob=isVid?file:(type==='banner'?await new Promise(async res=>{const i=await readImg(file),c=document.createElement('canvas');c.width=960;c.height=Math.round(960*(i.height/i.width));c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(res,'image/jpeg',.88)}):await sqBlob(file));
  const path=`events/${id}.${isVid?ext:'jpg'}`;
  const {error:e1}=await sb.storage.from('media').upload(path,blob,{contentType:file.type||'image/jpeg'});
  if(e1){toast(e1.message);btn.disabled=false;return}
  const media_url=sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  const expires_at=mode==='limited'?new Date(Date.now()+hrs*3600000).toISOString():null;
  const {error:e2}=await sb.from('shop_items').insert({id,type,name,gender,media_url,is_video:isVid,price_eur:eur,price_xof:Math.round(eur*655),is_limited:mode==='limited',expires_at,unlock_by_share:mode==='share'});
  if(e2){toast(e2.message);btn.disabled=false;return}
  toast('Publié dans la Boutique !');await loadAll();drawAdminRoom();
}
async function extendEvent(id,hrs){const it=S.shop.find(x=>x.id===id),b=it?.expires_at&&new Date(it.expires_at)>new Date()?new Date(it.expires_at).getTime():Date.now();await sb.from('shop_items').update({expires_at:new Date(b+hrs*3600000).toISOString()}).eq('id',id);toast('+24h ajoutées !');await loadAll();drawAdminRoom()}
async function stopEvent(id){await sb.from('shop_items').update({expires_at:new Date(Date.now()-1000).toISOString(),is_limited:true,unlock_by_share:false}).eq('id',id);toast('Retiré de la Boutique.');await loadAll();drawAdminRoom()}
async function sendGlobalNews(){const msg=document.getElementById('gl-news').value.trim();if(!msg)return;const rows=S.players.map(p=>({user_id:p.id,message:msg}));if(rows.length)await sb.from('notifications').insert(rows);document.getElementById('gl-news').value='';toast('Annonce envoyée à tous !')}
async function createTournament(){
  const title=document.getElementById('tr-title').value.trim(),game=document.getElementById('tr-game').value,fee=parseFloat(document.getElementById('tr-fee').value)||0,min=parseInt(document.getElementById('tr-min').value,10)||4,max=parseInt(document.getElementById('tr-max').value,10)||32,prize=document.getElementById('tr-prize').value.trim()||'Cagnotte 75%';
  if(!title)return;
  await sb.from('tournaments').insert({title,game,prize,entry_fee_eur:fee,entry_fee_xof:Math.round(fee*655),min_players:min,max_teams:max,pot_eur:0});
  toast('Tournoi publié !');await loadAll();drawAdminRoom();
}
async function openTourWinner(tid){
  const {data}=await sb.from('tournament_entries').select('*').eq('tournament_id',tid);
  const t=S.tournaments.find(x=>x.id===tid);
  openM(`<h3>Inscrits — ${t?.title||''} (${(data||[]).length})</h3><p style="font-size:.8rem;color:#6ee7b7;margin:6px 0 12px">Cagnotte à verser : <strong>${Number(t?.pot_eur||0).toFixed(2)} €</strong></p><div style="display:grid;gap:8px">${(data||[]).map(e=>{
    const u=S.players.find(p=>p.id===e.user_id)||(S.me?.id===e.user_id?S.me:null);
    return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center"><span><strong>${u?u.username:e.team_name}</strong></span>${t?.winner_id===e.user_id?'<span class="pill">Gagnant payé</span>':`<button class="btn btn-g btn-sm" onclick="payWinner('${tid}','${e.user_id}')">Payer Gagnant</button>`}</div>`;
  }).join('')||'<p style="color:var(--mut)">Aucun inscrit.</p>'}</div>`);
}
async function payWinner(tid,wid){const {data,error}=await sb.rpc('pay_tournament_winner',{tid,wid});if(error){toast(error.message);return}closeM();toast(`Gagnant payé (+${data} € +1 Victoire +1 Niveau) !`);await loadAll();drawAdminRoom()}
async function delTournament(id){await sb.from('tournaments').delete().eq('id',id);toast('Supprimé.');await loadAll();drawAdminRoom()}
async function markPaid(wid){await sb.from('withdrawals').update({status:'paid'}).eq('id',wid);toast('Retrait marqué payé !');drawAdminRoom()}
async function warnUser(uid){await sb.from('notifications').insert({user_id:uid,message:'Avertissement modération : merci de respecter les règles PlayZone.'});toast('Avertissement envoyé.')}
async function delReport(id){await sb.from('reports').delete().eq('id',id);drawAdminRoom()}
async function delBug(id){await sb.from('bug_reports').delete().eq('id',id);drawAdminRoom()}