// Guarda o jogo no aparelho para abrir na hora, com internet fraca ou sem ela.
// O nome vem do conteúdo dos arquivos. Quem o escreve é ferramentas/listar_offline.mjs: rode
// depois de qualquer mudança no jogo.
const CACHE = 'pea-e51d6f5e08';

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    (async () => {
      const arquivos = await (await fetch('offline.json', { cache: 'no-cache' })).json();
      const cache = await caches.open(CACHE);
      // As historinhas entram aos poucos, quando a criança abre cada uma. As que ela já tinha
      // aberto passam para a versão nova.
      for (const nome of await caches.keys()) {
        const antigo = await caches.open(nome);
        for (const { url } of nome === CACHE ? [] : await antigo.keys()) {
          if (url.includes('/historias/')) await cache.put(url, await antigo.match(url));
        }
      }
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
      const faixa = request.headers.get('range');
      if (guardado) {
        // Só as historinhas podem ter vindo de uma versão antiga: atualiza por trás.
        if (url.pathname.includes('/historias/')) evento.waitUntil(atualizar(cache, url.href).catch(() => {}));
        return faixa ? recortar(guardado, faixa) : guardado;
      }
      return faixa ? fetch(request) : atualizar(cache, url.href);
    })(),
  );
});
