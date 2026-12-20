let _admTab='events';

function openAdminRoom(){
  if(!isAdmin()){toast('⛔ Accès réservé au développeur.');return}
  go('admin',-1);
  drawAdminRoom();
}

function setAdmTab(t){_admTab=t;drawAdminRoom()}

async function drawAdminRoom(){
  const box=document.getElementById('v-admin');if(!box||!isAdmin())return;
  box.innerHTML=`
    <div class="stitle"><span>👑 Salle de Contrôle Développeur</span><button class="btn btn-s btn-sm" onclick="go('discover',0)">← Retour au site</button></div>
    <div style="display:flex;gap:7px;margin-bottom:15px;flex-wrap:wrap">
      <button class="btn ${_admTab==='events'?'btn-p':'btn-s'} btn-sm" onclick="setAdmTab('events')">⏰ Offres Limitées</button>
      <button class="btn ${_admTab==='stats'?'btn-p':'btn-s'} btn-sm" onclick="setAdmTab('stats')">💰 Revenus & Stats</button>
      <button class="btn ${_admTab==='news'?'btn-p':'btn-s'} btn-sm" onclick="setAdmTab('news')">📢 Annonces & Tournois</button>
      <button class="btn ${_admTab==='mod'?'btn-p':'btn-s'} btn-sm" onclick="setAdmTab('mod')">🚨 Modération & Photos</button>
    </div>
    <div id="adm-body"><p style="color:var(--mut)">Chargement...</p></div>`;

  const body=document.getElementById('adm-body');
  if(_admTab==='events'){
    const lims=S.shop.filter(x=>x.is_limited);
    body.innerHTML=`
      <div class="card" style="padding:16px;margin-bottom:16px">
        <h3 style="margin-bottom:10px">✨ Ajouter une Offre à Durée Limitée</h3>
        <div style="display:grid;gap:9px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <select id="ev-type" onchange="document.getElementById('ev-gen').style.display=this.value==='avatar'?'block':'none'">
              <option value="banner">🖼️ Bannière (Image / Vidéo)</option>
              <option value="avatar">🎭 Avatar Joueur</option>
              <option value="clan_avatar">🛡️ Photo de Clan</option>
            </select>
            <select id="ev-gen" style="display:none"><option value="all">Tous genres</option><option value="boy">👦 Garçon</option><option value="girl">👧 Fille</option></select>
          </div>
          <input id="ev-name" placeholder="Nom de l'offre (ex: Dragon Céleste)"/>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <input id="ev-eur" type="number" step="0.01" placeholder="Prix en € (ex: 2.99)" oninput="document.getElementById('ev-xof-lbl').textContent='≈ '+Math.round((+this.value||0)*655)+' FCFA'"/>
            <div style="display:flex;align-items:center;padding:0 10px;background:var(--elev);border-radius:12px;font-size:.82rem;color:#6ee7b7" id="ev-xof-lbl">≈ 0 FCFA</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span style="font-size:.78rem;color:var(--mut)">Durée :</span>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=24">24h</button>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=72">3 jours</button>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=96">4 jours</button>
            <button type="button" class="btn btn-s btn-sm" onclick="document.getElementById('ev-hrs').value=168">7 jours</button>
            <input id="ev-hrs" type="number" value="24" style="width:90px" placeholder="Heures"/>
          </div>
          <label class="btn btn-s btn-sm">📸 Choisir Image ou Vidéo (.mp4)<input id="ev-file" type="file" accept="image/*,video/*" hidden onchange="document.getElementById('ev-fn').textContent=this.files[0]?this.files[0].name:''"/></label>
          <div id="ev-fn" style="font-size:.75rem;color:var(--pri)"></div>
          <button class="btn btn-a" id="ev-btn" onclick="createLimitedEvent()">🚀 Publier l’offre limitée</button>
        </div>
      </div>
      <h3 style="margin-bottom:10px">⏳ Offres limitées créées (${lims.length})</h3>
      <div class="grid">${lims.map(it=>`
        <div class="card" style="padding:13px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong>${it.name}</strong><span class="pill">${Number(it.price_eur).toFixed(2)} €</span>
          </div>
          <div style="font-size:.76rem;color:#fda4af;margin-bottom:10px">⏳ <span class="cd-tmr" data-exp="${it.expires_at||''}">--</span></div>
          <div style="display:flex;gap:7px">
            <button class="btn btn-p btn-sm" style="flex:1" onclick="extendEvent('${it.id}',24)">➕ +24h</button>
            <button class="btn btn-s btn-sm" style="color:#f87171" onclick="stopEvent('${it.id}')">⏹️ Arrêter</button>
          </div>
        </div>`).join('')||'<p style="color:var(--mut)">Aucune offre limitée pour le moment.</p>'}</div>`;
  }else if(_admTab==='stats'){
    const {data:txs}=await sb.from('transactions').select('*').order('created_at',{ascending:false}).limit(30);
    const totalXof=(txs||[]).reduce((s,t)=>s+(t.amount_xof||0),0),totalEur=(totalXof/655).toFixed(2);
    body.innerHTML=`
      <div class="grid" style="margin-bottom:16px">
        <div class="card" style="padding:16px"><div style="font-size:.78rem;color:var(--mut)">💰 Total encaissé</div><strong style="font-size:1.4rem;color:var(--gold)">${totalXof} FCFA</strong><div style="font-size:.78rem;color:#6ee7b7">≈ ${totalEur} €</div></div>
        <div class="card" style="padding:16px"><div style="font-size:.78rem;color:var(--mut)">👥 Joueurs inscrits</div><strong style="font-size:1.4rem;color:var(--pri)">${S.players.length}</strong></div>
        <div class="card" style="padding:16px"><div style="font-size:.78rem;color:var(--mut)">🛡️ Clans créés</div><strong style="font-size:1.4rem;color:var(--sec)">${S.clans.length}</strong></div>
      </div>
      <div class="card" style="padding:15px"><strong>🧾 Derniers paiements (${(txs||[]).length})</strong>
        <div style="display:grid;gap:7px;margin-top:10px">${(txs||[]).map(t=>`<div style="display:flex;justify-content:space-between;font-size:.82rem;padding:7px;background:var(--elev);border-radius:9px"><span>${t.kind} • ${t.item_id||'-'}</span><strong style="color:var(--gold)">+${t.amount_xof} F</strong></div>`).join('')||'<p style="color:var(--mut);font-size:.82rem">Aucune transaction.</p>'}</div>
      </div>`;
  }else if(_admTab==='news'){
    body.innerHTML=`
      <div class="card" style="padding:16px;margin-bottom:16px">
        <h3 style="margin-bottom:8px">📢 Envoyer une actualité à TOUS les joueurs</h3>
        <textarea id="gl-news" rows="2" placeholder="Ex: 🔥 Nouveau tournoi Free Fire 500 € ce samedi !"></textarea>
        <button class="btn btn-p" style="margin-top:8px;width:100%" onclick="sendGlobalNews()">🚀 Diffuser à tous (${S.players.length} joueurs)</button>
      </div>
      <div class="card" style="padding:16px;margin-bottom:14px">
        <h3 style="margin-bottom:8px">🏆 Créer un nouveau Tournoi</h3>
        <div style="display:grid;gap:8px">
          <input id="tr-title" placeholder="Titre du tournoi"/>
          <select id="tr-game">${GAMES.map(g=>`<option>${g}</option>`).join('')}</select>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input id="tr-prize" placeholder="Récompense (ex: 300 €)"/><input id="tr-max" type="number" value="32" placeholder="Max équipes"/></div>
          <button class="btn btn-g" onclick="createTournament()">🏆 Publier le tournoi</button>
        </div>
      </div>
      <div style="display:grid;gap:8px">${S.tournaments.map(t=>`<div class="card" style="padding:11px;display:flex;justify-content:space-between;align-items:center"><span><strong>${t.title}</strong> (${t.game})</span><button class="btn btn-s btn-sm" style="color:#f87171" onclick="delTournament('${t.id}')">🗑️</button></div>`).join('')}</div>`;
  }else if(_admTab==='mod'){
    const {data:reps}=await sb.from('reports').select('*').order('created_at',{ascending:false}).limit(30);
    body.innerHTML=`
      <div class="card" style="padding:16px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div><strong>🖼️ Photos fixes Boutique</strong><div style="font-size:.78rem;color:var(--mut)">10 Bannières, 10 Avatars, 30 Photos de Clans</div></div>
        <button class="btn btn-g btn-sm" onclick="openMediaUploader()">👑 Ouvrir l'importateur</button>
      </div>
      <h3 style="margin-bottom:10px">🚨 Signalements reçus (${(reps||[]).length})</h3>
      <div style="display:grid;gap:8px">${(reps||[]).map(r=>{
        const rp=S.players.find(p=>p.id===r.reported_id);
        return `<div class="card" style="padding:12px;display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div style="font-size:.82rem"><strong>🚩 ${rp?rp.username:'Joueur'}</strong><div style="color:var(--mut)">${r.reason}</div></div>
          <div style="display:flex;gap:5px">
            <button class="btn btn-s btn-sm" onclick="warnUser('${r.reported_id}')">⚠️ Avertir</button>
            <button class="btn btn-p btn-sm" onclick="delReport('${r.id}')">✔</button>
          </div></div>`;
      }).join('')||'<p style="color:var(--mut)">Aucun signalement.</p>'}</div>`;
  }
}

async function createLimitedEvent(){
  const type=document.getElementById('ev-type').value,gender=type==='avatar'?document.getElementById('ev-gen').value:'all';
  const name=document.getElementById('ev-name').value.trim(),eur=parseFloat(document.getElementById('ev-eur').value),hrs=parseFloat(document.getElementById('ev-hrs').value)||24;
  const file=document.getElementById('ev-file').files[0];
  if(!name||!eur||!file){toast('⚠️ Remplis le nom, le prix et choisis une image/vidéo !');return}
  const btn=document.getElementById('ev-btn');btn.disabled=true;btn.textContent='⏳ Envoi en cours...';
  const ts=Date.now(),id='ev_'+ts,isVid=file.type.startsWith('video/'),ext=(file.name.split('.').pop()||'jpg').toLowerCase();
  const blob=isVid?file:(type==='banner'?await new Promise(async res=>{const i=await readImg(file),c=document.createElement('canvas');c.width=960;c.height=Math.round(960*(i.height/i.width));c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(res,'image/jpeg',.88)}):await sqBlob(file));
  const path=`events/${id}.${isVid?ext:'jpg'}`;
  const {error:e1}=await sb.storage.from('media').upload(path,blob,{contentType:file.type||'image/jpeg'});
  if(e1){toast('❌ '+e1.message);btn.disabled=false;btn.textContent='🚀 Publier';return}
  const media_url=sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  const expires_at=new Date(Date.now()+hrs*3600000).toISOString();
  const {error:e2}=await sb.from('shop_items').insert({id,type,name,gender,media_url,is_video:isVid,price_eur:eur,price_xof:Math.round(eur*655),is_limited:true,expires_at});
  if(e2){toast('❌ '+e2.message);btn.disabled=false;btn.textContent='🚀 Publier';return}
  toast('🔥 Offre limitée publiée dans la Boutique !');await loadAll();drawAdminRoom();
}
async function extendEvent(id,hrs){
  const it=S.shop.find(x=>x.id===id);const base=it?.expires_at&&new Date(it.expires_at)>new Date()?new Date(it.expires_at).getTime():Date.now();
  await sb.from('shop_items').update({expires_at:new Date(base+hrs*3600000).toISOString()}).eq('id',id);
  toast('⏳ +24h ajoutées !');await loadAll();drawAdminRoom();
}
async function stopEvent(id){
  await sb.from('shop_items').update({expires_at:new Date(Date.now()-1000).toISOString()}).eq('id',id);
  toast('⏹️ Offre retirée de la Boutique (les acheteurs la gardent à vie !).');await loadAll();drawAdminRoom();
}
async function sendGlobalNews(){
  const msg=document.getElementById('gl-news').value.trim();if(!msg)return;
  const rows=S.players.map(p=>({user_id:p.id,message:'📢 '+msg}));
  if(rows.length)await sb.from('notifications').insert(rows);
  document.getElementById('gl-news').value='';toast('📢 Annonce envoyée à tous les joueurs !');
}
async function createTournament(){
  const title=document.getElementById('tr-title').value.trim(),game=document.getElementById('tr-game').value,prize=document.getElementById('tr-prize').value.trim()||'Trophée',max_teams=parseInt(document.getElementById('tr-max').value,10)||32;
  if(!title)return;
  await sb.from('tournaments').insert({title,game,prize,max_teams});toast('🏆 Tournoi publié !');await loadAll();drawAdminRoom();
}
async function delTournament(id){await sb.from('tournaments').delete().eq('id',id);toast('Tournoi supprimé.');await loadAll();drawAdminRoom()}
async function warnUser(uid){await sb.from('notifications').insert({user_id:uid,message:'⚠️ Avertissement modération : merci de respecter les règles PlayZone.'});toast('⚠️ Avertissement envoyé.')}
async function delReport(id){await sb.from('reports').delete().eq('id',id);drawAdminRoom()}