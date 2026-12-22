// network first, cached copy when the gym has no signal
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==self.location.origin)return; // never cache GitHub API replies
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{
    if(r.ok){const copy=r.clone();caches.open("upper").then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request)));
});
self.addEventListener("install",e=>e.waitUntil(caches.open("upper").then(c=>c.addAll(["./","icon.png","board.js","plans.js","ranks.js"]))));
