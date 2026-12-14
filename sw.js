// Terra Cognita offline support: the whole app is kept on the phone, so it opens instantly and works without a connection.
// The build fills in FILES with each file's content hash. A new version only downloads the files that changed,
// and each one is fetched with its hash in the URL, so no stale copy from a browser or CDN cache can sneak in.
const FILES={"index.html":"973b3e1de754","world.json":"e6ad35fbda27","cities.txt":"2fac12256475","earth-night.jpg":"355ab23dd132","lib/globe.gl.min.js":"2c3e445c04d1","lib/topojson-client.min.js":"25cd02ae486c","manifest.webmanifest":"0c3363717ec0","icon-192.png":"6c7833177316","icon-512.png":"98aa25a2667a","apple-touch-icon.png":"c70943a5c304"};
const V='terra-cognita-'+"a0992322b62b";
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);
  await Promise.all(Object.entries(FILES).map(async([u,h])=>{
    const old=await caches.match(u);
    if(old&&old.headers.get('x-tc')===h)return c.put(u,old);
    const res=await fetch(u+'?v='+h,{cache:'no-store'});
    if(!res.ok)throw new Error('Could not download '+u);
    const body=await res.blob();
    await c.put(u,new Response(body,{headers:{'Content-Type':res.headers.get('Content-Type')||body.type||'application/octet-stream','x-tc':h}}));
  }));
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope).pathname;
  const page=r.mode==='navigate'&&(u.pathname===scope||u.pathname===scope+'index.html');
  // The app page and its files come from this version's copy; anything else goes to the network.
  e.respondWith(caches.open(V).then(c=>c.match(page?'index.html':r)).then(m=>m||fetch(r)));
});
