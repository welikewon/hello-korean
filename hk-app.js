window.HKV="2026.12.02-3";
/* Hello, Korean! app layer (phase A): update button + offline (service worker) + progress on this phone + listen-first + romanization fade.
   Added on top of the existing pages: no page ids, anchors (QR deep links) or audio names change. */
(function(){var V=window.HKV||'0';
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
var isHome=/^index(-g)?$/.test(page);
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
/* ---------- offline: service worker ---------- */
var REG=null;
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(function(r){REG=r;}).catch(function(){});
 var reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(window.__hkUpdating&&!reloaded){reloaded=true;location.reload();}});}
/* ---------- app bar ---------- */
var bar=document.createElement('div');bar.id='hkbar';
bar.innerHTML='<button id="hkupd" class="hkb" type="button">✓ Up to date<small>최신</small></button>'+
 '<button id="hklf" class="hkb" type="button" aria-pressed="false">👂 Listen first<small>소리 먼저</small></button>'+
 '<button id="hkrom" class="hkb" type="button">Aa Romanization: Show<small>로마자</small></button>'+
 (isHome?'<button id="hkinst" class="hkb" type="button">📲 Home Screen<small>홈 화면에</small></button>':'<button id="hksave" class="hkb" type="button">⬇ Save offline<small>오프라인 저장</small></button>');
var main=$('main');if(main)main.insertBefore(bar,main.firstChild);else document.body.insertBefore(bar,document.body.firstChild);
var upd=$('#hkupd');
/* ---------- update button ---------- */
function setUpd(state,nv){upd.className='hkb'+(state==='new'?' hknew':'');
 upd.innerHTML=state==='new'?'🔄 Update now<small>새 내용 · '+nv+'</small>':state==='wait'?'⏳ Update on its way<small>몇 분 뒤 다시 · '+nv+'</small>':state==='chk'?'… Checking<small>확인 중</small>':state==='off'?'✓ Offline copy<small>인터넷 없음</small>':'✓ Up to date<small>최신 · '+V+'</small>';
 upd.dataset.state=state;window.__hkUpd=state;}
function check(){setUpd('chk');return fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){window.__hkLatest=j;
  if(j.version&&j.version!==V){var tr=get('hk-updtried',null);   /* just tapped Update but the site's copy of the pages is a few minutes behind: don't stay red */
   if(tr&&tr.v===j.version&&Date.now()-tr.t<15*60e3)setUpd('wait',j.version);else{setUpd('new',j.version);showNews(j);}}else setUpd('ok');}).catch(function(){setUpd(navigator.onLine===false?'off':'ok');});}
function doUpdate(){window.__hkUpdating=1;upd.innerHTML='… Updating<small>업데이트 중</small>';put('hk-updtried',{v:(window.__hkLatest||{}).version,t:Date.now()});
 var done=function(){location.reload();};   /* the old page copy stays until the new version is in place (offline keeps working) */
 Promise.resolve().then(function(){return REG?REG.update():null;}).then(function(){var w=REG&&(REG.waiting||REG.installing);if(w){w.postMessage('skip');setTimeout(done,3000);}else done();}).catch(done);}
upd.onclick=function(){if(upd.dataset.state==='new')doUpdate();else check();};
function showNews(j){if(!j.notes||!j.notes.length||$('#hknews'))return;var d=document.createElement('div');d.id='hknews';
 d.innerHTML='<b>What\'s new · 새 내용 ('+j.version+')</b><ul>'+j.notes.map(function(n){return '<li>'+String(n).replace(/[<&]/g,'')+'</li>';}).join('')+'</ul>';bar.parentNode.insertBefore(d,bar.nextSibling);}
check();document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
/* ---------- progress on this phone (no account) ---------- */
var P=get('hk-prog',{});P[page]=P[page]||{};
/* a line counts as heard when its sound has played (recording: 1 s or the end; phone voice: the end) - not on the tap */
var PEND=null,LASTROW=null,LASTT=0;
function onHeard(row){heard(row);plays[row.id]=(plays[row.id]||0)+1;if(plays[row.id]>=2)row.classList.add('hkshow');window.__hkPlays=plays;}
try{var _pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){var a=this,row=PEND;PEND=null;
 if(row&&!a.__hk){a.__hkRow=row;a.__hk=1;var f=function(){if(a.__hkRow&&(a.currentTime>=Math.min(1,(a.duration||9)*0.6))){var r=a.__hkRow;a.__hkRow=null;onHeard(r);}};a.addEventListener('timeupdate',f);a.addEventListener('ended',function(){if(a.__hkRow){var r=a.__hkRow;a.__hkRow=null;onHeard(r);}});}
 else if(row)a.__hkRow=row;
 if(!a.__hkE){a.__hkE=1;a.addEventListener('error',function(){if(a.__hkRow){PEND=a.__hkRow;a.__hkRow=null;}},true);}   /* no recording -> the page reads it with the phone voice: count that one */
 var pr=_pl.apply(this,arguments);if(pr&&pr.catch)pr.catch(function(){if(a.__hkRow){PEND=a.__hkRow;a.__hkRow=null;}});return pr;};}catch(e){}
try{if(window.speechSynthesis){var _sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=function(u){var row=PEND||(Date.now()-LASTT<5000?LASTROW:null);PEND=null;LASTROW=null;if(row&&u&&u.addEventListener)u.addEventListener('end',function(){onHeard(row);});return _sp(u);};}}catch(e){}
function heard(row){if(!row||!row.id)return;var first=!P[page][row.id];P[page][row.id]=today();put('hk-prog',P);put('hk-last',{page:page,id:row.id,t:Date.now()});row.classList.add('hkheard');
 var days=get('hk-days',[]);if(days.indexOf(today())<0){days.push(today());put('hk-days',days.slice(-60));}if(first)paintCount();}
var rows=$$('.row[id]');rows.forEach(function(r){if(P[page][r.id])r.classList.add('hkheard');});
function paintCount(){var c=$('#hkcount');if(!c||!rows.length)return;var n=rows.filter(function(r){return P[page][r.id];}).length;c.textContent='👂 '+n+' / '+rows.length+' lines heard on this phone · 들은 문장';}
if(rows.length){var cnt=document.createElement('div');cnt.id='hkcount';bar.parentNode.insertBefore(cnt,bar.nextSibling);paintCount();}
/* ---------- listen first: text stays hidden until the line was heard twice ---------- */
var LF=get('hk-lf',false),plays={};
function setLF(on){var qz=$('#qz');if(on&&qz&&qz.getAttribute('aria-pressed')==='true')qz.click();   /* one hide mode at a time: Listen first OR 🙈 Hide Korean */
 LF=on;put('hk-lf',on);document.body.classList.toggle('hklfon',on);var b=$('#hklf');b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('hkon',on);}
$('#hklf').onclick=function(){setLF(!LF);};setLF(LF);
var qzb=$('#qz');if(qzb)qzb.addEventListener('click',function(){setTimeout(function(){if(qzb.getAttribute('aria-pressed')==='true'&&LF)setLF(false);},0);});
/* ---------- romanization: Show -> Tap to see -> Hide ---------- */
var RM=['show','tap','hide'],RL={show:'On',tap:'Tap to see',hide:'Off'},rom=get('hk-rom','show');if(RM.indexOf(rom)<0)rom='show';
function setRom(m){rom=m;put('hk-rom',m);RM.forEach(function(x){document.body.classList.toggle('hkrom-'+x,x===m);});$('#hkrom').innerHTML='Aa '+RL[m]+'<small>Romanization · 로마자</small>';$('#hkrom').setAttribute('aria-label','Romanization: '+RL[m]);}
$('#hkrom').onclick=function(){setRom(RM[(RM.indexOf(rom)+1)%3]);};setRom(rom);
/* clicks: play buttons count as hearing; tapping a hidden line / romanization reveals it */
document.addEventListener('click',function(e){var b=e.target.closest('.row .btn button');
 if(b){PEND=b.closest('.row');LASTROW=PEND;LASTT=Date.now();return;}
 var r=e.target.closest('.row .r');if(r&&rom==='tap'){r.classList.add('hkrv');return;}
 var t=e.target.closest('.row .tx');if(t&&LF&&!t.closest('.row').classList.contains('hkshow')&&!e.target.closest('a')){t.closest('.row').classList.add('hkshow');}},true);
/* ---------- save this page for offline ---------- */
var sv=$('#hksave');if(sv)sv.onclick=function(){if(!('caches' in window)){sv.innerHTML='Not available in this browser<small>이 브라우저는 안 돼요</small>';return;}
 var urls=[location.pathname.split('/').pop()||'index.html'].concat(rows.map(function(r){return r.getAttribute('data-audio');}).filter(Boolean)),n=0;sv.disabled=true;
 caches.open('hk-audio').then(function(c){return Promise.all(urls.map(function(u){return fetch(u).then(function(r){if(r.ok){n++;sv.innerHTML='⬇ '+n+' / '+urls.length+'<small>저장 중</small>';return c.put(u,r.clone());}}).catch(function(){});}));})
 .then(function(){sv.disabled=false;sv.innerHTML=n>=urls.length?'✓ Saved offline<small>저장했어요 · '+n+' / '+urls.length+'</small>':'⚠ Saved '+n+' of '+urls.length+'<small>Wi-Fi에서 다시 · Try again on Wi-Fi</small>';window.__hkSaved=n;var s=get('hk-saved',{});s[page]=today();put('hk-saved',s);});};
/* ---------- home: continue + progress per part + install guide ---------- */
if(isHome){var last=get('hk-last',null),days=get('hk-days',[]);var box=document.createElement('div');box.id='hkhome';
 box.innerHTML=(last?'<a class="hkcont" href="'+last.page+'.html#'+last.id+'">▶ Continue where you left off<small>이어서 공부하기</small></a>':'<p class="hkfirst">Start with <b>Hangul</b>, then Unit 1. Listen first, then read. · 한글부터 시작해요.</p>')+
  '<p class="hkdays">📅 Days you studied on this phone: <b>'+days.length+'</b> · 공부한 날</p>';
 bar.parentNode.insertBefore(box,bar.nextSibling);
 $$('ul.nav a').forEach(function(a){var pg=(a.getAttribute('href')||'').replace(/\.html.*$/,'');var n=Object.keys(P[pg]||{}).length;if(n){var s=document.createElement('span');s.className='hkpg';s.textContent='👂 '+n;a.appendChild(s);}});
 var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;});
 $('#hkinst').onclick=function(){if(dp){dp.prompt();dp=null;return;}var g=$('#hkguide');if(g){g.remove();return;}g=document.createElement('div');g.id='hkguide';
  g.innerHTML='<b>📲 Add to Home Screen · 홈 화면에 추가</b><p><b>iPhone (Safari):</b> tap the Share button □↑ at the bottom, then <b>Add to Home Screen</b>.</p><p><b>Android (Chrome):</b> tap ⋮ at the top right, then <b>Add to Home screen</b> or <b>Install app</b>.</p><p>Then open “Hello, Korean!” from your Home Screen. Pages you’ve opened work offline.</p>';
  bar.parentNode.insertBefore(g,bar.nextSibling);};}
window.__hkReady=1;})();
