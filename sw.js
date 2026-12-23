// Guarda o jogo no aparelho para funcionar sem internet.
const CACHE = 'pea-v12';

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    (async () => {
      const arquivos = await (await fetch('offline.json', { cache: 'no-cache' })).json();
      const cache = await caches.open(CACHE);
      // As historinhas entram aos poucos, quando a criança abre cada uma.
      const agora = arquivos.filter((a) => !a.startsWith('historias/'));
      await cache.addAll(['./', ...agora].map((a) => new Request(a, { cache: 'no-cache' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) if (nome !== CACHE) await caches.delete(nome);
      await self.clients.claim();
    })(),
  );
});

// Devolve só o trecho pedido de um arquivo guardado.
async function recortar(resposta, faixa) {
  const dados = await resposta.arrayBuffer();
  const [, de, ate] = /bytes=(\d*)-(\d*)/.exec(faixa) ?? [];
  const inicio = de ? Number(de) : Math.max(dados.byteLength - Number(ate), 0);
  const fim = de && ate ? Math.min(Number(ate), dados.byteLength - 1) : dados.byteLength - 1;
  if (!(inicio <= fim)) return new Response(null, { status: 416 });
  const cabecalhos = new Headers(resposta.headers);
  cabecalhos.set('content-range', `bytes ${inicio}-${fim}/${dados.byteLength}`);
  cabecalhos.set('content-length', String(fim - inicio + 1));
  return new Response(dados.slice(inicio, fim + 1), { status: 206, headers: cabecalhos });
}

async function atualizar(cache, url) {
  const resposta = await fetch(url, { cache: 'no-cache' });
  if (resposta.status === 200) await cache.put(url, resposta.clone());
  return resposta;
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  url.search = '';
  url.hash = '';

  evento.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const guardado = await cache.match(url.href);
      // Áudio: toca o que está guardado e atualiza por trás. O resto: rede primeiro.
      if (url.pathname.endsWith('.mp3') && guardado) {
        evento.waitUntil(atualizar(cache, url.href).catch(() => {}));
        const faixa = request.headers.get('range');
        return faixa ? recortar(guardado, faixa) : guardado;
      }
      if (request.headers.has('range')) return fetch(request);
      try {
        return await atualizar(cache, url.href);
      } catch (erro) {
        if (guardado) return guardado;
        throw erro;
      }
    })(),
  );
});
