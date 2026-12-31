const GAMES=['Free Fire','PUBG Mobile','COD Mobile','Car Parking Multiplayer','Payback 2','Payback 3','FC 25','eFootball','Fortnite','Valorant','Brawl Stars','Clash Royale','Mobile Legends','League of Legends','Counter-Strike 2','Apex Legends','Rocket League','GTA Online','Minecraft','Roblox','Genshin Impact','Rainbow Six Siege','Overwatch 2','Tekken 8','Street Fighter 6','NBA 2K25','Warframe','Among Us','Stumble Guys','Fall Guys','Warzone Mobile','Blood Strike','Farlight 84','Arena Breakout','Delta Force','Standoff 2','Critical Ops','Wild Rift','Honor of Kings','Dota 2','Teamfight Tactics','Chess.com','Ludo King','8 Ball Pool','Asphalt Legends Unite','Need for Speed Unbound','Forza Horizon 5','Gran Turismo 7','F1 24','EA Sports UFC 5','WWE 2K24','Mortal Kombat 1','Dragon Ball Sparking Zero','Super Smash Bros Ultimate','Mario Kart 8','Splatoon 3','Helldivers 2','Destiny 2','Call of Duty Warzone','Escape from Tarkov','Rust','ARK Survival Ascended','DayZ','Sea of Thieves','Dead by Daylight','Phasmophobia','Left 4 Dead 2','Palworld','Monster Hunter Wilds','Diablo IV','Path of Exile 2','World of Warcraft','Final Fantasy XIV','Black Desert','Marvel Rivals','Brawlhalla','Garena Undawn','Subway Surfers'];

function arenaTab(tab,btn){
  ['players','victories','top'].forEach(k=>document.getElementById('ar-'+k).style.display=k===tab?'block':'none');
  document.querySelectorAll('#arena-tabs button').forEach(b=>{b.className='btn btn-s btn-sm';b.style.flexShrink='0'});
  btn.className='btn btn-p btn-sm';btn.style.flexShrink='0';
  if(tab==='victories')drawVictories();if(tab==='top')drawLeaderboard();
}

async function giveGG(uid){
  if(!S.user){openAuthModal('login');return}
  const {data,error}=await sb.rpc('give_gg',{target_id:uid});
  if(error){toast(error.message);return}
  if(!data){toast('Tu as déjà donné un 👍 à ce joueur !');return}
  await sb.from('notifications').insert({user_id:uid,message:`${S.me.username} t’a envoyé un J’aime !`});
  toast('👍 Envoyé !');await loadAll();
}

function drawVictories(){
  const box=document.getElementById('ar-victories');if(!box)return;
  box.innerHTML=`
    <div class="stitle"><span>${ico('trophy',18)}Mur des Victoires</span><button class="btn btn-p btn-sm" onclick="openNewVictory()">+ Publier ma victoire</button></div>
    <div class="grid">${S.posts.map(p=>{
      const u=S.players.find(x=>x.id===p.user_id)||(S.me&&S.me.id===p.user_id?S.me:null),nm=u?u.username:'Joueur',av=u?u.avatar_id:'b1',me=S.user&&p.user_id===S.user.id;
      return `<div class="card" style="padding:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px">
          <div style="display:flex;align-items:center;gap:9px;cursor:pointer" onclick="openPlayerProfile('${p.user_id}')">
            <div class="av" style="width:40px;height:40px;border-radius:12px;border-width:2px">${avHtml(av)}</div>
            <div><strong style="display:flex;align-items:center;gap:5px">${nm} ${badgeHtml(u?.badge)}</strong><div style="font-size:.71rem;color:var(--pri)">${p.game}</div></div>
          </div>
          ${me?`<button class="msg-del" onclick="delPost('${p.id}')">${ico('trash',13)}</button>`:''}
        </div>
        ${p.image_url?`<img src="${p.image_url}" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:8px"/>`:''}
        <p style="font-size:.85rem;color:#e2e8f0;margin-bottom:10px">${(p.content||'').replace(/</g,'&lt;')}</p>
        <div style="display:flex;gap:7px">
          <button class="btn btn-s btn-sm" style="flex:1" onclick="likePost('${p.id}')">${ico('heart',14)}${p.likes_count||0}</button>
          <button class="btn btn-s btn-sm" style="flex:1" onclick="openPostComments('${p.id}')">${ico('msg',14)}Commenter</button>
          <button class="btn btn-s btn-sm" onclick="shareAppLink('Victoire de ${nm} sur PLAYZONE !')">${ico('share',14)}</button>
        </div>
      </div>`;
    }).join('')||'<p style="color:var(--mut)">Aucune victoire publiée.</p>'}</div>`;
}

function openNewVictory(){if(!S.user){openAuthModal('login');return}openM(`<h3>Publier ma victoire</h3><div style="display:grid;gap:9px;margin-top:12px"><select id="vp-game">${GAMES.map(g=>`<option>${g}</option>`).join('')}</select><textarea id="vp-txt" rows="3" placeholder="Raconte ta victoire..."></textarea><label class="btn btn-s btn-sm">${ico('cam',15)}Ajouter une capture<input id="vp-img" type="file" accept="image/*" hidden onchange="document.getElementById('vp-fn').textContent=this.files[0]?.name||''"/></label><div id="vp-fn" style="font-size:.74rem;color:var(--pri)"></div><button class="btn btn-p" onclick="postVictory()">Publier</button></div>`)}
async function postVictory(){const txt=document.getElementById('vp-txt').value.trim(),game=document.getElementById('vp-game').value,f=document.getElementById('vp-img').files[0];if(!txt&&!f){toast('Écris un texte ou ajoute une image !');return}closeM();let url=null;if(f){toast('Envoi image...');url=await uploadChatMedia(f,f.name.split('.').pop()||'jpg','')}const {error}=await sb.from('posts').insert({user_id:S.user.id,content:txt,image_url:url,game});if(error){toast(error.message);return}toast('Victoire publiée !');loadAll()}
async function likePost(pid){if(!S.user){openAuthModal('login');return}await sb.rpc('toggle_post_like',{pid});loadAll()}
function delPost(pid){askConfirm('Supprimer définitivement cette victoire ?',async()=>{await sb.from('posts').delete().eq('id',pid);loadAll()})}
async function openPostComments(pid){const {data}=await sb.from('post_comments').select('*').eq('post_id',pid).order('created_at');openM(`<h3>Commentaires (${(data||[]).length})</h3><div style="display:grid;gap:7px;margin:10px 0;max-height:240px;overflow-y:auto">${(data||[]).map(c=>{const u=S.players.find(x=>x.id===c.user_id)||(S.me?.id===c.user_id?S.me:null);return `<div class="card" style="padding:8px 10px;font-size:.82rem"><strong>${u?u.username:'Joueur'} :</strong> ${c.content.replace(/</g,'&lt;')}</div>`}).join('')||'<p style="color:var(--mut);font-size:.82rem">Aucun commentaire.</p>'}</div><div style="display:flex;gap:6px"><input id="pc-inp" placeholder="Écrire un commentaire..."/><button class="btn btn-p btn-sm" onclick="addPostComment('${pid}')">${ico('send',14)}</button></div>`)}
async function addPostComment(pid){if(!S.user){openAuthModal('login');return}const t=document.getElementById('pc-inp').value.trim();if(!t)return;await sb.from('post_comments').insert({post_id:pid,user_id:S.user.id,content:t});openPostComments(pid)}

function drawLeaderboard(){
  const box=document.getElementById('ar-top');if(!box)return;
  const topP=[...S.players].sort((a,b)=>(b.wins||0)+(b.gg_count||0)-(a.wins||0)-(a.gg_count||0)).slice(0,10),topC=[...S.clans].sort((a,b)=>(b.xp||0)-(a.xp||0)).slice(0,10);
  box.innerHTML=`<div class="grid">
    <div class="card" style="padding:15px"><h3 style="margin-bottom:10px;display:flex;align-items:center;gap:7px">${ico('trophy',18)}Top Joueurs</h3><div style="display:grid;gap:8px">${topP.map((p,i)=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px;background:var(--elev);border-radius:11px;cursor:pointer" onclick="openPlayerProfile('${p.id}')"><div style="display:flex;align-items:center;gap:8px"><strong>#${i+1}</strong><div class="av" style="width:34px;height:34px;border-radius:10px;border-width:2px">${avHtml(p.avatar_id)}</div><span>${flagOf(p.country)} ${p.username}</span>${badgeHtml(p.badge)}</div><span class="pill">Niv.${p.level} • ${ico('thumb',12)} ${p.gg_count||0}</span></div>`).join('')}</div></div>
    <div class="card" style="padding:15px"><h3 style="margin-bottom:10px;display:flex;align-items:center;gap:7px">${ico('crown',18)}Top Clans</h3><div style="display:grid;gap:8px">${topC.map((c,i)=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px;background:var(--elev);border-radius:11px"><div style="display:flex;align-items:center;gap:8px"><strong>#${i+1}</strong><div style="width:34px;height:34px;border-radius:9px;overflow:hidden">${clanAvHtml(c.avatar_id||'cf1')}</div><span>[${c.tag}] ${c.name}</span></div><span class="pill">${c.xp||100} XP</span></div>`).join('')}</div></div>
  </div>`;
}

function shareAppLink(msg){const url=window.location.origin+(S.user?`/?ref=${S.user.id}`:'');if(navigator.share){navigator.share({title:'PLAYZONE',text:msg||'Rejoins-moi sur PLAYZONE !',url}).catch(()=>{})}else{navigator.clipboard?.writeText(url);toast('Lien copié : '+url)}}
function openShareCenter(){
  if(!S.user){openAuthModal('login');return}
  const url=`${window.location.origin}/?ref=${S.user.id}`,rewards=S.shop.filter(s=>s.unlock_by_share);
  openM(`<h3 style="display:flex;align-items:center;gap:7px">${ico('share',18)}Partager & Gagner</h3><p style="font-size:.82rem;color:#cbd5e1;margin:8px 0">Partage PLAYZONE à tes amis pour débloquer automatiquement ces récompenses :</p><input readonly value="${url}" style="margin-bottom:9px;font-size:.78rem" onclick="this.select()"/><button class="btn btn-p" style="width:100%;margin-bottom:14px" onclick="doShareMission()">${ico('share',15)}Partager maintenant</button><div style="font-size:.85rem;font-weight:700;margin-bottom:8px">Récompenses (${rewards.length}) :</div><div style="display:grid;gap:8px">${rewards.map(r=>{const own=S.inv.includes(r.id);return `<div class="card" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span><strong>${r.name}</strong></span>${own?`<span class="tag" style="color:#6ee7b7">${ico('check',13)} Débloqué</span>`:`<span class="tag">${ico('lock',13)} À partager</span>`}</div>`}).join('')||'<p style="color:var(--mut);font-size:.8rem">Aucune mission active.</p>'}</div>`);
}
async function doShareMission(){
  const url=`${window.location.origin}/?ref=${S.user.id}`,msg='Rejoins-moi sur PLAYZONE pour jouer et gagner des tournois !';
  try{
    if(navigator.share){await navigator.share({title:'PLAYZONE',text:msg,url})}
    else{navigator.clipboard?.writeText(url);window.open('https://wa.me/?text='+encodeURIComponent(msg+' '+url),'_blank')}
    const locked=S.shop.filter(s=>s.unlock_by_share&&!S.inv.includes(s.id));
    for(const r of locked){await sb.rpc('claim_share_reward',{item_id_arg:r.id})}
    toast(locked.length?'Partage réussi ! Récompense débloquée !':'Merci pour ton partage !');await loadAll();openShareCenter();
  }catch(e){toast('Partage annulé. Partage vraiment à un ami !')}
}