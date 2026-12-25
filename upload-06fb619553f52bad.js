/* Tadreeb app shell service worker v3: opens instantly from cache, refreshes in background */
var C='tdb-shell-v2';
self.addEventListener('install',function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(['./']).catch(function(){}); })); self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf('tdb-shell-')===0 && k!==C; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
function tag(r){ return r ? ((r.headers.get('etag')||'')+'|'+(r.headers.get('last-modified')||'')) : ''; }
self.addEventListener('fetch',function(e){
  var r=e.request; if(r.method!=='GET') return;
  var u=new URL(r.url); if(u.origin!==location.origin) return;
  if(r.headers.get('range') || /\.(pdf|mp3|m4a|wav|ogg)$/i.test(u.pathname)) return;
  var base=new URL('./',self.registration.scope).pathname, isShell=(u.pathname===base||u.pathname===base+'index.html');
  if(r.mode==='navigate' && !isShell) return;
  if(r.mode==='navigate'){
    var noCache=u.search.indexOf('neon_auth')>=0;
    e.respondWith(caches.open(C).then(function(c){
      return c.match('./').then(function(old){
        var net=fetch(r,{cache:'no-cache'}).then(function(res){
          if(res && res.ok && !noCache){
            var cp=res.clone();
            c.put('./',cp).then(function(){
              if(old && tag(old)!==tag(res) && tag(res)!=='|'){
                self.clients.matchAll({type:'window'}).then(function(cl){ cl.forEach(function(w){ w.postMessage({t:'tdb-upd'}); }); });
              }
            });
          }
          return res;
        });
        if(old && !noCache){ e.waitUntil(net.catch(function(){})); return old; }
        return net.catch(function(){ return old || caches.match('./index.html'); });
      });
    }));
    return;
  }
  e.respondWith(fetch(r).then(function(res){ if(res && res.ok && /\.(png|webmanifest|css|js)$/.test(u.pathname)){ var cp=res.clone(); caches.open(C).then(function(c){ c.put(r,cp); }); } return res; }).catch(function(){ return caches.match(r); }));
});
