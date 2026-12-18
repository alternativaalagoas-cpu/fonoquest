// FonoQuest PWA — offline app shell v13 (hub vivo, classes de Fono, craft, eventos, herói blocky direcional, equipamentos dropáveis; HUD horizontal + correções). Nunca apaga localStorage (save do jogo).
const CACHE="fonoquest-pwa-v13";
const ASSETS=["./", "./index.html", "./manifest.webmanifest", "./capa-fonoquest.webp", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png", "./arte/lia.webp", "./arte/maestro-tom.webp", "./arte/mestre-silaba.webp", "./arte/doutora-vocalis.webp", "./arte/eco-maior.webp", "./arte/ruido-grave.webp", "./arte/silaba-quebrada.webp", "./arte/o-silencio.webp", "./arte/cristal-linguagem.webp", "./arte/pena-escuta.webp", "./arte/medalhao-comunicacao.webp", "./arte/coroa-voz.webp", "./arte/regiao-floresta.webp", "./arte/regiao-montanhas.webp", "./arte/regiao-vila.webp", "./arte/regiao-castelo.webp", "./arte/cenario-floresta.webp", "./arte/cenario-montanha.webp", "./arte/cenario-vila.webp", "./arte/cenario-castelo.webp", "./arte/sprite-heroi.webp", "./arte/sprite-lia.webp", "./arte/sprite-maestro-tom.webp", "./arte/sprite-mestre-silaba.webp", "./arte/sprite-doutora-vocalis.webp", "./arte/sprite-slime.webp", "./arte/sprite-morcego.webp", "./arte/sprite-golem.webp", "./arte/sprite-feiticeiro.webp", "./arte/sprite-eco-maior.webp", "./arte/sprite-o-silencio.webp", "./arte/heroi-blocky-atlas.webp", "./arte/sprite-heroi-blocky.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE)
  // resiliente: um asset faltando não derruba o service worker inteiro
  .then(c=>Promise.allSettled(ASSETS.map(u=>c.add(u))))
  .then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  const isPage=e.request.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("/index.html");
  if(isPage){
    // página: rede primeiro (atualização chega na hora), cache só como reserva offline
    e.respondWith(fetch(e.request).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put("./index.html",cp))}
      return res}).catch(()=>caches.match("./index.html",{ignoreSearch:true})));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res}).catch(()=>hit);
    return hit||net; // assets: cache-first p/ offline, rede atualiza em segundo plano
  }));
});
