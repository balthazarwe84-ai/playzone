const ALL_LANGS=[
  ['fr','Français'],['en','English'],['es','Español'],['pt','Português'],['ar','العربية'],['de','Deutsch'],['it','Italiano'],
  ['ja','日本語'],['ko','한국어'],['zh','中文'],['hi','हिन्दी'],['ru','Русский'],['yo','Yorùbá'],['fon','Fongbé'],
  ['nl','Nederlands'],['sv','Svenska'],['no','Norsk'],['da','Dansk'],['fi','Suomi'],['pl','Polski'],['tr','Türkçe'],
  ['uk','Українська'],['th','ไทย'],['vi','Tiếng Việt'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['tl','Tagalog'],
  ['sw','Swahili'],['ha','Hausa'],['ig','Igbo'],['wo','Wolof'],['bm','Bambara'],['ln','Lingala'],['zu','Zulu'],
  ['el','Ελληνικά'],['cs','Čeština'],['ro','Română'],['hu','Magyar'],['he','עברית'],['fa','فارسی'],['bn','বাংলা'],['ta','தமிழ்'],['ur','اردو']
];

const LANG_MAP={
  fr:['Joueurs','Boutique','Clans','Messages','Profil','Trouve ta squad, domine les tournois','Connecte-toi avec des joueurs du monde entier, en direct.','Mur Victoires','Classement','Partager & Gagner','Paramètres','Langue du site','Nouveau mot de passe','Changer le mot de passe','Joueurs bloqués','Signaler un problème','Envoyer le rapport','Se déconnecter','Supprimer mon compte','Acheter','Offrir','S’inscrire','Cagnotte'],
  en:['Players','Shop','Clans','Messages','Profile','Find your squad, rule tournaments','Connect with gamers worldwide, live.','Victory Feed','Leaderboard','Share & Earn','Settings','Site Language','New password','Update password','Blocked players','Report a problem','Send report','Log out','Delete account','Buy','Gift','Join','Prize Pool'],
  es:['Jugadores','Tienda','Clanes','Mensajes','Perfil','Encuentra tu equipo, domina torneos','Conéctate con jugadores de todo el mundo.','Muro Victorias','Clasificación','Compartir y Ganar','Ajustes','Idioma del sitio','Nueva contraseña','Cambiar contraseña','Bloqueados','Reportar problema','Enviar reporte','Cerrar sesión','Eliminar cuenta','Comprar','Regalar','Unirse','Premio'],
  pt:['Jogadores','Loja','Clãs','Mensagens','Perfil','Encontre seu time, vença torneios','Conecte-se com gamers do mundo todo.','Mural Vitórias','Ranking','Compartilhar e Ganhar','Configurações','Idioma do site','Nova senha','Alterar senha','Bloqueados','Relatar problema','Enviar relatório','Sair','Excluir conta','Comprar','Presentear','Inscrever-se','Prêmio'],
  ar:['اللاعبون','المتجر','الكلانات','الرسائل','حسابي','ابحث عن فريقك وسيطر على البطولات','تواصل مع لاعبين من جميع أنحاء العالم مباشرة.','انتصارات','الترتيب','شارك واربح','الإعدادات','لغة الموقع','كلمة مرور جديدة','تغيير كلمة المرور','المحظورون','إبلاغ عن مشكلة','إرسال البلاغ','تسجيل الخروج','حذف الحساب','شراء','إهداء','انضمام','الجائزة'],
  de:['Spieler','Shop','Clans','Nachrichten','Profil','Finde dein Team, gewinne Turniere','Verbinde dich weltweit mit Gamern.','Siege-Feed','Rangliste','Teilen & Gewinnen','Einstellungen','Sprache','Neues Passwort','Passwort ändern','Blockiert','Problem melden','Bericht senden','Abmelden','Konto löschen','Kaufen','Schenken','Beitreten','Preispool'],
  it:['Giocatori','Negozio','Clan','Messaggi','Profilo','Trova la tua squadra, vinci i tornei','Connettiti con giocatori di tutto il mondo.','Vittorie','Classifica','Condividi e Vinci','Impostazioni','Lingua del sito','Nuova password','Cambia password','Bloccati','Segnala problema','Invia','Esci','Elimina account','Acquista','Regala','Iscriviti','Montepremi'],
  ja:['プレイヤー','ショップ','クラン','メッセージ','プロフィール','仲間を見つけて大会を制覇しよう','世界中のゲーマーとリアルタイムでつながろう。','勝利フィード','ランキング','シェアして獲得','設定','サイトの言語','新しいパスワード','パスワード変更','ブロック中','問題を報告','送信','ログアウト','アカウント削除','購入','ギフト','参加','賞金'],
  ko:['플레이어','상점','클랜','메시지','프로필','스쿼드를 찾고 토너먼트를 지배하세요','전 세계 게이머들과 실시간으로 소통하세요.','승리 피드','순위','공유 및 보상','설정','사이트 언어','새 비밀번호','비밀번호 변경','차단된 유저','문제 신고','신고 보내기','로그아웃','계정 삭제','구매','선물','참가','상금'],
  zh:['玩家','商店','战队','消息','个人资料','寻找队友，称霸锦标赛','与全球玩家实时连线。','胜利动态','排行榜','分享赢奖励','设置','网站语言','新密码','修改密码','已屏蔽玩家','反馈问题','发送报告','退出登录','删除账号','购买','赠送','报名','奖金池'],
  hi:['खिलाड़ी','दुकान','क्लैन','संदेश','प्रोफ़ाइल','अपनी टीम खोजें, टूर्नामेंट जीतें','दुनिया भर के गेमर्स से जुड़ें।','जीत फ़ीड','लीडरबोर्ड','शेयर करें और जीतें','सेटिंग्स','साइट की भाषा','नया पासवर्ड','पासवर्ड बदलें','ब्लॉक किए गए','समस्या बताएं','रिपोर्ट भेजें','लॉग आउट','खाता हटाएं','खरीदें','उपहार','शामिल हों','इनाम'],
  ru:['Игроки','Магазин','Кланы','Чаты','Профиль','Найди команду и побеждай в турнирах','Общайся с геймерами по всему миру.','Победы','Рейтинг','Делись и получай','Настройки','Язык сайта','Новый пароль','Сменить пароль','Черный список','Сообщить о проблеме','Отправить','Выйти','Удалить аккаунт','Купить','Подарить','Участвовать','Приз'],
  tr:['Oyuncular','Mağaza','Klanlar','Mesajlar','Profil','Takımını bul, turnuvaları kazan','Dünyanın her yerinden oyuncularla bağlan.','Zaferler','Sıralama','Paylaş ve Kazan','Ayarlar','Site Dili','Yeni şifre','Şifre değiştir','Engellenenler','Sorun bildir','Rapor gönder','Çıkış yap','Hesabı sil','Satın al','Hediye et','Katıl','Ödül'],
  nl:['Spelers','Winkel','Clans','Berichten','Profiel','Vind je squad, win toernooien','Verbind live met gamers wereldwijd.','Overwinningen','Ranglijst','Deel & Verdien','Instellingen','Taal','Nieuw wachtwoord','Wachtwoord wijzigen','Geblokkeerd','Probleem melden','Versturen','Uitloggen','Account verwijderen','Kopen','Cadeau','Deelnemen','Prijzenpot'],
  pl:['Gracze','Sklep','Klany','Wiadomości','Profil','Znajdź drużynę, wygrywaj turnieje','Połącz się z graczami z całego świata.','Zwycięstwa','Ranking','Udostępnij i Zyskaj','Ustawienia','Język strony','Nowe hasło','Zmień hasło','Zablokowani','Zgłoś problem','Wyślij','Wyloguj','Usuń konto','Kup','Podaruj','Dołącz','Pula nagród'],
  id:['Pemain','Toko','Klan','Pesan','Profil','Temukan timmu, menangkan turnamen','Terhubung langsung dengan gamer seluruh dunia.','Kemenangan','Peringkat','Bagikan & Menang','Pengaturan','Bahasa Situs','Kata sandi baru','Ubah sandi','Diblokir','Laporkan masalah','Kirim laporan','Keluar','Hapus akun','Beli','Hadiah','Gabung','Hadiah'],
  vi:['Người chơi','Cửa hàng','Bang hội','Tin nhắn','Hồ sơ','Tìm đồng đội, thống trị giải đấu','Kết nối trực tiếp với game thủ toàn cầu.','Chiến thắng','Bảng xếp hạng','Chia sẻ & Nhận','Cài đặt','Ngôn ngữ','Mật khẩu mới','Đổi mật khẩu','Đã chặn','Báo lỗi','Gửi báo cáo','Đăng xuất','Xóa tài khoản','Mua','Tặng','Tham gia','Giải thưởng']
};
const KEYS=['nav_p','nav_s','nav_c','nav_m','nav_u','hero_t','hero_s','vic_tab','top_tab','share_btn','set_t','lang_l','pw_l','pw_b','blk_l','bug_l','bug_b','out_b','del_b','buy_b','gift_b','join_b','prize_l'];
let CUR_LANG=localStorage.getItem('pz_lang')||'fr';
function t(k){
  const idx=KEYS.indexOf(k);if(idx<0)return k;
  const arr=LANG_MAP[CUR_LANG]||LANG_MAP[CUR_LANG.slice(0,2)]||LANG_MAP.en||LANG_MAP.fr;
  return arr[idx]||LANG_MAP.fr[idx]||k;
}

const CURRENCIES={'Bénin':{r:655,s:'FCFA',m:'MTN / Moov / Celtiis MoMo'},'Togo':{r:655,s:'FCFA',m:'TMoney / Flooz'},"Côte d'Ivoire":{r:655,s:'FCFA',m:'Orange / MTN / Wave'},'Sénégal':{r:655,s:'FCFA',m:'Wave / Orange Money'},'Cameroun':{r:655,s:'FCFA',m:'MTN / Orange Money'},'Nigeria':{r:1650,s:'₦',m:'Virement / OPay'},'Ghana':{r:16.5,s:'₵',m:'MTN MoMo'},'Kenya':{r:140,s:'KSh',m:'M-Pesa'},'Afrique du Sud':{r:19.5,s:'R',m:'EFT / PayPal'},'Égypte':{r:54,s:'EGP',m:'Vodafone Cash'},'Maroc':{r:10.8,s:'MAD',m:'CIH / CashPlus'},'Algérie':{r:145,s:'DZD',m:'BaridiMob'},'Tunisie':{r:3.4,s:'TND',m:'D17'},'USA':{r:1.08,s:'$',m:'PayPal / CashApp'},'Canada':{r:1.48,s:'CA$',m:'Interac / PayPal'},'Brésil':{r:6.1,s:'R$',m:'PIX'},'Mexique':{r:21,s:'MX$',m:'SPEI'},'Suisse':{r:0.95,s:'CHF',m:'TWINT'},'Royaume-Uni':{r:0.85,s:'£',m:'Bank / PayPal'},'Norvège':{r:11.6,s:'kr',m:'Vipps'},'Suède':{r:11.4,s:'kr',m:'Swish'},'Pologne':{r:4.3,s:'zł',m:'BLIK'},'Turquie':{r:37,s:'₺',m:'Papara'},'Émirats Arabes Unis':{r:3.96,s:'AED',m:'Bank'},'Qatar':{r:3.93,s:'QAR',m:'Bank'},'Arabie Saoudite':{r:4.05,s:'SAR',m:'STC Pay'},'Singapour':{r:1.45,s:'S$',m:'PayNow'},'Australie':{r:1.68,s:'A$',m:'PayID'},'Chine':{r:7.8,s:'¥',m:'Alipay / WeChat'},'Japon':{r:165,s:'¥',m:'PayPay'},'Corée du Sud':{r:1520,s:'₩',m:'KakaoPay'},'Inde':{r:91,s:'₹',m:'UPI'},'Indonésie':{r:17200,s:'Rp',m:'GoPay / OVO'},'Thaïlande':{r:37,s:'฿',m:'PromptPay'},'Vietnam':{r:27300,s:'₫',m:'MoMo'},'Philippines':{r:62,s:'₱',m:'GCash'}};
function fmtLocalMoney(eur){const cn=S.me?.country||'Bénin',c=CURRENCIES[cn]||{r:1,s:'€',m:'PayPal / Carte'};const v=c.r>=10?Math.round(eur*c.r):(eur*c.r).toFixed(2);return `${v} ${c.s}`}
function applySiteLang(code){
  CUR_LANG=ALL_LANGS.find(x=>x[0]===code)?code:'fr';localStorage.setItem('pz_lang',CUR_LANG);
  document.documentElement.dir=(CUR_LANG==='ar'||CUR_LANG==='he'||CUR_LANG==='fa'||CUR_LANG==='ur')?'rtl':'ltr';
  const ks=['nav_p','nav_s','nav_c','nav_m','nav_u'];
  document.querySelectorAll('.dnav .npill').forEach((b,i)=>{const s=b.querySelector('span');if(s)s.textContent=t(ks[i])});
  document.querySelectorAll('.bnav-bar .bnav').forEach((b,i)=>{const s=b.querySelector('span:last-child');if(s)s.textContent=t(ks[i])});
  const ht=document.getElementById('hero-t'),hs=document.getElementById('hero-s'),sh=document.getElementById('btn-share-win');
  if(ht)ht.textContent=t('hero_t');if(hs)hs.textContent=t('hero_s');if(sh)sh.textContent=t('share_btn');
  const vt=document.getElementById('atab-v'),tt=document.getElementById('atab-t');
  if(vt)vt.textContent=t('vic_tab');if(tt)tt.textContent=t('top_tab');
}