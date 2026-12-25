/* Tadreeb app shell service worker */
var C='tdb-shell-v1';
self.addEventListener('install',function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(['./','./index.html']).catch(function(){}); })); self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf('tdb-shell-')===0 && k!==C; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch',function(e){
  var r=e.request; if(r.method!=='GET') return;
  var u=new URL(r.url); if(u.origin!==location.origin) return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){ if(res && res.ok && u.search.indexOf('neon_auth')<0){ var cp=res.clone(); caches.open(C).then(function(c){ c.put('./index.html',cp); }); } return res; })
      .catch(function(){ return caches.match('./index.html').then(function(m){ return m || caches.match('./'); }); }));
    return;
  }
  e.respondWith(fetch(r).then(function(res){ if(res && res.ok && /\.(png|webmanifest|css|js)$/.test(u.pathname)){ var cp=res.clone(); caches.open(C).then(function(c){ c.put(r,cp); }); } return res; }).catch(function(){ return caches.match(r); }));
});
