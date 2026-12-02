window.HKV="2026.12.02-1";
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
 (isHome?'<button id="hkinst" class="hkb" type="button">📲 Add to Home Screen<small>홈 화면에</small></button>':'<button id="hksave" class="hkb" type="button">⬇ Save this page<small>오프라인 저장</small></button>');
var main=$('main');if(main)main.insertBefore(bar,main.firstChild);else document.body.insertBefore(bar,document.body.firstChild);
var upd=$('#hkupd');
/* ---------- update button ---------- */
function setUpd(state,nv){upd.className='hkb'+(state==='new'?' hknew':'');
 upd.innerHTML=state==='new'?'🔄 Update now<small>새 내용 있어요 · '+nv+'</small>':state==='chk'?'… Checking<small>확인 중</small>':state==='off'?'✓ Offline copy<small>인터넷 없음</small>':'✓ Up to date<small>최신 · '+V+'</small>';
 upd.dataset.state=state;window.__hkUpd=state;}
function check(){setUpd('chk');return fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){window.__hkLatest=j;
  if(j.version&&j.version!==V){setUpd('new',j.version);showNews(j);}else setUpd('ok');}).catch(function(){setUpd(navigator.onLine===false?'off':'ok');});}
function doUpdate(){window.__hkUpdating=1;upd.innerHTML='… Updating<small>업데이트 중</small>';
 var done=function(){location.reload();};
 var clear=('caches' in window)?caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('hk-pages')===0;}).map(function(k){return caches.delete(k);}));}):Promise.resolve();
 clear.then(function(){return REG?REG.update():null;}).then(function(){var w=REG&&(REG.waiting||REG.installing);if(w){w.postMessage('skip');setTimeout(done,3000);}else done();}).catch(done);}
upd.onclick=function(){if(upd.dataset.state==='new')doUpdate();else check();};
function showNews(j){if(!j.notes||!j.notes.length||$('#hknews'))return;var d=document.createElement('div');d.id='hknews';
 d.innerHTML='<b>What\'s new · 새 내용 ('+j.version+')</b><ul>'+j.notes.map(function(n){return '<li>'+String(n).replace(/[<&]/g,'')+'</li>';}).join('')+'</ul>';bar.parentNode.insertBefore(d,bar.nextSibling);}
check();document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
/* ---------- progress on this phone (no account) ---------- */
var P=get('hk-prog',{});P[page]=P[page]||{};
function heard(row){if(!row||!row.id)return;var first=!P[page][row.id];P[page][row.id]=today();put('hk-prog',P);put('hk-last',{page:page,id:row.id,t:Date.now()});row.classList.add('hkheard');
 var days=get('hk-days',[]);if(days.indexOf(today())<0){days.push(today());put('hk-days',days.slice(-60));}if(first)paintCount();}
var rows=$$('.row[id]');rows.forEach(function(r){if(P[page][r.id])r.classList.add('hkheard');});
function paintCount(){var c=$('#hkcount');if(!c||!rows.length)return;var n=rows.filter(function(r){return P[page][r.id];}).length;c.textContent='👂 '+n+' / '+rows.length+' lines heard on this phone · 들은 문장';}
if(rows.length){var cnt=document.createElement('div');cnt.id='hkcount';bar.parentNode.insertBefore(cnt,bar.nextSibling);paintCount();}
/* ---------- listen first: text stays hidden until the line was heard twice ---------- */
var LF=get('hk-lf',false),plays={};
function setLF(on){LF=on;put('hk-lf',on);document.body.classList.toggle('hklfon',on);var b=$('#hklf');b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('hkon',on);}
$('#hklf').onclick=function(){setLF(!LF);};setLF(LF);
/* ---------- romanization: Show -> Tap to see -> Hide ---------- */
var RM=['show','tap','hide'],RL={show:'Show',tap:'Tap to see',hide:'Hide'},rom=get('hk-rom','show');if(RM.indexOf(rom)<0)rom='show';
function setRom(m){rom=m;put('hk-rom',m);RM.forEach(function(x){document.body.classList.toggle('hkrom-'+x,x===m);});$('#hkrom').innerHTML='Aa Romanization: '+RL[m]+'<small>로마자 · '+(m==='show'?'보이기':m==='tap'?'눌러서 보기':'숨기기')+'</small>';}
$('#hkrom').onclick=function(){setRom(RM[(RM.indexOf(rom)+1)%3]);};setRom(rom);
/* clicks: play buttons count as hearing; tapping a hidden line / romanization reveals it */
document.addEventListener('click',function(e){var b=e.target.closest('.row .btn button');
 if(b){var row=b.closest('.row');heard(row);plays[row.id]=(plays[row.id]||0)+1;if(plays[row.id]>=2)row.classList.add('hkshow');window.__hkPlays=plays;return;}
 var r=e.target.closest('.row .r');if(r&&rom==='tap'){r.classList.add('hkrv');return;}
 var t=e.target.closest('.row .tx');if(t&&LF&&!t.closest('.row').classList.contains('hkshow')&&!e.target.closest('a')){t.closest('.row').classList.add('hkshow');}},true);
/* ---------- save this page for offline ---------- */
var sv=$('#hksave');if(sv)sv.onclick=function(){if(!('caches' in window)){sv.innerHTML='Not supported here<small>이 브라우저는 안 돼요</small>';return;}
 var urls=[location.pathname.split('/').pop()||'index.html'].concat(rows.map(function(r){return r.getAttribute('data-audio');}).filter(Boolean)),n=0;sv.disabled=true;
 caches.open('hk-audio').then(function(c){return Promise.all(urls.map(function(u){return fetch(u).then(function(r){if(r.ok){n++;sv.innerHTML='⬇ '+n+' / '+urls.length+'<small>저장 중</small>';return c.put(u,r.clone());}}).catch(function(){});}));})
 .then(function(){sv.disabled=false;sv.innerHTML='✓ Saved for offline<small>저장했어요 · '+n+' / '+urls.length+'</small>';window.__hkSaved=n;var s=get('hk-saved',{});s[page]=today();put('hk-saved',s);});};
/* ---------- home: continue + progress per part + install guide ---------- */
if(isHome){var last=get('hk-last',null),days=get('hk-days',[]);var box=document.createElement('div');box.id='hkhome';
 box.innerHTML=(last?'<a class="hkcont" href="'+last.page+'.html#'+last.id+'">▶ Continue where you stopped<small>이어서 공부하기</small></a>':'<p class="hkfirst">Start with <b>Hangul</b>, then Unit 1. Listen first, then read. · 한글부터 시작해요.</p>')+
  '<p class="hkdays">📅 Days you studied on this phone: <b>'+days.length+'</b> · 공부한 날</p>';
 bar.parentNode.insertBefore(box,bar.nextSibling);
 $$('ul.nav a').forEach(function(a){var pg=(a.getAttribute('href')||'').replace(/\.html.*$/,'');var n=Object.keys(P[pg]||{}).length;if(n){var s=document.createElement('span');s.className='hkpg';s.textContent='👂 '+n;a.appendChild(s);}});
 var dp=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;});
 $('#hkinst').onclick=function(){if(dp){dp.prompt();dp=null;return;}var g=$('#hkguide');if(g){g.remove();return;}g=document.createElement('div');g.id='hkguide';
  g.innerHTML='<b>📲 Add to Home Screen · 홈 화면에 추가</b><p><b>iPhone (Safari):</b> tap the Share button □↑ at the bottom, then <b>Add to Home Screen</b>.</p><p><b>Android (Chrome):</b> tap ⋮ at the top right, then <b>Add to Home screen</b> or <b>Install app</b>.</p><p>Then open “Hello, Korean!” from your home screen. Pages you opened work without internet.</p>';
  bar.parentNode.insertBefore(g,bar.nextSibling);};}
window.__hkReady=1;})();
