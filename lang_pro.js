const LANG_MAP={
  fr:{nav_p:'Joueurs',nav_s:'Boutique',nav_c:'Clans',nav_m:'Messages',nav_u:'Profil',hero_t:'Trouve ta squad, domine les tournois',hero_s:'Connecte-toi avec des joueurs du monde entier, en direct.',vic_tab:'Mur Victoires',top_tab:'Classement',share_btn:'Partager & Gagner',set_t:'Paramètres',lang_l:'Langue du site',pw_l:'Nouveau mot de passe',pw_b:'Changer le mot de passe',blk_l:'Joueurs bloqués',bug_l:'Signaler un problème au développeur',bug_b:'Envoyer le rapport',out_b:'Se déconnecter',del_b:'Supprimer mon compte',save_b:'Enregistrer mes modifications',buy_b:'Acheter',gift_b:'Offrir',join_b:'S’inscrire',prize_l:'Cagnotte'},
  en:{nav_p:'Players',nav_s:'Shop',nav_c:'Clans',nav_m:'Messages',nav_u:'Profile',hero_t:'Find your squad, rule tournaments',hero_s:'Connect with gamers worldwide, live.',vic_tab:'Victory Feed',top_tab:'Leaderboard',share_btn:'Share & Earn',set_t:'Settings',lang_l:'Site Language',pw_l:'New password',pw_b:'Update password',blk_l:'Blocked players',bug_l:'Report a problem to developer',bug_b:'Send report',out_b:'Log out',del_b:'Delete account',save_b:'Save changes',buy_b:'Buy',gift_b:'Gift',join_b:'Join',prize_l:'Prize Pool'},
  es:{nav_p:'Jugadores',nav_s:'Tienda',nav_c:'Clanes',nav_m:'Mensajes',nav_u:'Perfil',hero_t:'Encuentra tu equipo, domina torneos',hero_s:'Conéctate con jugadores de todo el mundo.',vic_tab:'Muro Victorias',top_tab:'Clasificación',share_btn:'Compartir y Ganar',set_t:'Ajustes',lang_l:'Idioma del sitio',pw_l:'Nueva contraseña',pw_b:'Cambiar contraseña',blk_l:'Bloqueados',bug_l:'Reportar problema',bug_b:'Enviar reporte',out_b:'Cerrar sesión',del_b:'Eliminar cuenta',save_b:'Guardar cambios',buy_b:'Comprar',gift_b:'Regalar',join_b:'Unirse',prize_l:'Premio'},
  pt:{nav_p:'Jogadores',nav_s:'Loja',nav_c:'Clãs',nav_m:'Mensagens',nav_u:'Perfil',hero_t:'Encontre seu time, vença torneios',hero_s:'Conecte-se com gamers do mundo todo.',vic_tab:'Mural Vitórias',top_tab:'Ranking',share_btn:'Compartilhar e Ganhar',set_t:'Configurações',lang_l:'Idioma do site',pw_l:'Nova senha',pw_b:'Alterar senha',blk_l:'Bloqueados',bug_l:'Relatar problema',bug_b:'Enviar relatório',out_b:'Sair',del_b:'Excluir conta',save_b:'Salvar alterações',buy_b:'Comprar',gift_b:'Presentear',join_b:'Inscrever-se',prize_l:'Prêmio'},
  ar:{nav_p:'اللاعبون',nav_s:'المتجر',nav_c:'الكلانات',nav_m:'الرسائل',nav_u:'حسابي',hero_t:'ابحث عن فريقك وسيطر على البطولات',hero_s:'تواصل مع لاعبين من جميع أنحاء العالم مباشرة.',vic_tab:'انتصارات',top_tab:'الترتيب',share_btn:'شارك واربح',set_t:'الإعدادات',lang_l:'لغة الموقع',pw_l:'كلمة مرور جديدة',pw_b:'تغيير كلمة المرور',blk_l:'المحظورون',bug_l:'إبلاغ عن مشكلة',bug_b:'إرسال البلاغ',out_b:'تسجيل الخروج',del_b:'حذف الحساب',save_b:'حفظ التعديلات',buy_b:'شراء',gift_b:'إهداء',join_b:'انضمام',prize_l:'الجائزة'},
  de:{nav_p:'Spieler',nav_s:'Shop',nav_c:'Clans',nav_m:'Nachrichten',nav_u:'Profil',hero_t:'Finde dein Team, gewinne Turniere',hero_s:'Verbinde dich weltweit mit Gamern.',vic_tab:'Siege-Feed',top_tab:'Rangliste',share_btn:'Teilen & Gewinnen',set_t:'Einstellungen',lang_l:'Sprache',pw_l:'Neues Passwort',pw_b:'Passwort ändern',blk_l:'Blockiert',bug_l:'Problem melden',bug_b:'Bericht senden',out_b:'Abmelden',del_b:'Konto löschen',save_b:'Speichern',buy_b:'Kaufen',gift_b:'Schenken',join_b:'Beitreten',prize_l:'Preispool'},
  it:{nav_p:'Giocatori',nav_s:'Negozio',nav_c:'Clan',nav_m:'Messaggi',nav_u:'Profilo',hero_t:'Trova la tua squadra, vinci i tornei',hero_s:'Connettiti con giocatori di tutto il mondo.',vic_tab:'Vittorie',top_tab:'Classifica',share_btn:'Condividi e Vinci',set_t:'Impostazioni',lang_l:'Lingua del sito',pw_l:'Nuova password',pw_b:'Cambia password',blk_l:'Bloccati',bug_l:'Segnala un problema',bug_b:'Invia segnalazione',out_b:'Esci',del_b:'Elimina account',save_b:'Salva modifiche',buy_b:'Acquista',gift_b:'Regala',join_b:'Iscriviti',prize_l:'Montepremi'}
};
let CUR_LANG=localStorage.getItem('pz_lang')||'fr';
const t=k=>(LANG_MAP[CUR_LANG]||LANG_MAP.fr)[k]||LANG_MAP.fr[k]||k;

const CURRENCIES={
  'Bénin':{r:655,s:'FCFA',m:'MTN / Moov / Celtiis MoMo'},'Togo':{r:655,s:'FCFA',m:'TMoney / Flooz'},
  "Côte d'Ivoire":{r:655,s:'FCFA',m:'Orange / MTN / Wave'},'Sénégal':{r:655,s:'FCFA',m:'Wave / Orange Money'},
  'Cameroun':{r:655,s:'FCFA',m:'MTN / Orange Money'},'Nigeria':{r:1650,s:'₦',m:'Virement / OPay / PalmPay'},
  'Ghana':{r:16.5,s:'₵',m:'MTN MoMo / Telecel'},'Kenya':{r:140,s:'KSh',m:'M-Pesa'},
  'Afrique du Sud':{r:19.5,s:'R',m:'EFT / PayPal'},'Égypte':{r:54,s:'EGP',m:'Vodafone Cash / InstaPay'},
  'Maroc':{r:10.8,s:'MAD',m:'CIH / CashPlus'},'Algérie':{r:145,s:'DZD',m:'BaridiMob / CCP'},
  'Tunisie':{r:3.4,s:'TND',m:'D17 / Virement'},'USA':{r:1.08,s:'$',m:'PayPal / CashApp / Zelle'},
  'Canada':{r:1.48,s:'CA$',m:'Interac / PayPal'},'Brésil':{r:6.1,s:'R$',m:'PIX'},
  'Mexique':{r:21,s:'MX$',m:'SPEI / MercadoPago'},'Suisse':{r:0.95,s:'CHF',m:'TWINT / Virement'},
  'Royaume-Uni':{r:0.85,s:'£',m:'Bank / PayPal'},'Norvège':{r:11.6,s:'kr',m:'Vipps / Bank'},
  'Suède':{r:11.4,s:'kr',m:'Swish / Bank'},'Danemark':{r:7.45,s:'kr',m:'MobilePay / Bank'},
  'Pologne':{r:4.3,s:'zł',m:'BLIK / Bank'},'Turquie':{r:37,s:'₺',m:'Papara / IBAN'},
  'Émirats Arabes Unis':{r:3.96,s:'AED',m:'Bank / PayPal'},'Qatar':{r:3.93,s:'QAR',m:'Bank / PayPal'},
  'Arabie Saoudite':{r:4.05,s:'SAR',m:'STC Pay / Bank'},'Singapour':{r:1.45,s:'S$',m:'PayNow / Bank'},
  'Australie':{r:1.68,s:'A$',m:'PayID / PayPal'},'Chine':{r:7.8,s:'¥',m:'Alipay / WeChat'},
  'Japon':{r:165,s:'¥',m:'PayPay / Bank'},'Corée du Sud':{r:1520,s:'₩',m:'KakaoPay / Toss'},
  'Inde':{r:91,s:'₹',m:'UPI'},'Indonésie':{r:17200,s:'Rp',m:'GoPay / OVO / DANA'},
  'Thaïlande':{r:37,s:'฿',m:'PromptPay'},'Vietnam':{r:27300,s:'₫',m:'MoMo / VietQR'},'Philippines':{r:62,s:'₱',m:'GCash / Maya'}
};
function fmtLocalMoney(eur){
  const cn=S.me?.country||'Bénin',c=CURRENCIES[cn]||{r:1,s:'€',m:'PayPal / Carte'};
  const v=c.r>=10?Math.round(eur*c.r):(eur*c.r).toFixed(2);
  return `${v} ${c.s}`;
}
function applySiteLang(code){
  CUR_LANG=LANG_MAP[code]?code:'fr';localStorage.setItem('pz_lang',CUR_LANG);
  document.documentElement.dir=CUR_LANG==='ar'?'rtl':'ltr';
  const keys=['nav_p','nav_s','nav_c','nav_m','nav_u'];
  document.querySelectorAll('.dnav .npill').forEach((b,i)=>{const s=b.querySelector('span');if(s)s.textContent=t(keys[i])});
  document.querySelectorAll('.bnav-bar .bnav').forEach((b,i)=>{const s=b.querySelector('span:last-child');if(s)s.textContent=t(keys[i])});
  const ht=document.getElementById('hero-t'),hs=document.getElementById('hero-s'),sh=document.getElementById('btn-share-win');
  if(ht)ht.textContent=t('hero_t');if(hs)hs.textContent=t('hero_s');if(sh)sh.textContent=t('share_btn');
  const vt=document.getElementById('atab-v'),tt=document.getElementById('atab-t');
  if(vt)vt.textContent=t('vic_tab');if(tt)tt.textContent=t('top_tab');
}