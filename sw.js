const C='operadores-matematicos-v9';
/* Red primero (así cada mejora llega al recargar); sin internet, usa la copia guardada. */
const FUENTES=['baloo-2','bangers','boogaloo','bungee','caveat-brush','chewy','fredoka','gochi-hand','lilita-one','luckiest-guy','pacifico','permanent-marker','press-start-2p','rubik-bubbles','rubik-wet-paint','shrikhand','sniglet','titan-one'];
const ARCHIVOS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','css/app.css','css/fuentes.css',
  'js/util.js','js/dibujos.js','js/solucion.js','js/temas.js','js/taller.js','js/casillas.js','js/division.js','js/multiplica.js','js/juegos.js','js/informe.js','js/contrarreloj.js','js/drive.js','js/app.js'].concat(FUENTES.map(f=>'fonts/'+f+'.woff2'));

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()));
});
/* Borra solo versiones viejas de esta app: las otras apps comparten esta misma dirección. */
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('operadores-matematicos-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  e.respondWith(
    fetch(r).then(res=>{
      if(res.ok){const copia=res.clone(); caches.open(C).then(c=>c.put(r,copia));}
      return res;
    }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')))
  );
});
