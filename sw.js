/* Hello, Korean! offline: pages network-first (updates show at once, cached copy when offline); audio cache-first (saved after the first play) */
var V='2026.12.02-2',PAGES='hk-pages-'+V,AUDIO='hk-audio';
var CORE=["everyday.html", "food.html", "gospel.html", "hangul.html", "index-g.html", "index.html", "living.html", "numbers.html", "ourweeks.html", "patterns-g.html", "patterns.html", "reading.html", "sounds.html", "talk-g.html", "talk.html", "travel.html", "u1.html", "u2.html", "u3.html", "u4.html", "u5.html", "u6.html", "u7.html", "verses.html", "words.html", "hk-app.js?v=2026.12.02-2", "hk-app.css?v=2026.12.02-2", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(PAGES).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:'reload'});}));}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('hk-pages-')===0&&k!==PAGES;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('message',function(e){if(e.data==='skip')self.skipWaiting();});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/version\.json$/.test(u.pathname))return;
 if(/\/audio2?\//.test(u.pathname)||/\.mp3$/.test(u.pathname)){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||fetch(e.request).then(function(n){if(n.ok&&n.status===200){var c=n.clone();caches.open(AUDIO).then(function(ca){ca.put(e.request,c);});}return n;});}));return;}
 var req=e.request.mode==='navigate'?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request);   /* pages: ask the server (revalidate), not the browser's 10-minute copy */
 e.respondWith(req.then(function(n){if(n.ok){var c=n.clone();caches.open(PAGES).then(function(ca){ca.put(e.request,c);});}return n;}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('index.html');});}));});
