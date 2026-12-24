// Atualiza offline.json, a lista do que o jogo guarda para funcionar sem internet, e o nome da
// cópia guardada, em sw.js. Rode depois de qualquer mudança no jogo: node ferramentas/listar_offline.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { versaoDoJogo } from './versao.mjs';

const raiz = new URL('../', import.meta.url);
const arquivos = [
  'index.html',
  'privacidade.html',
  'manifest.webmanifest',
  ...['audio', 'css', 'historias', 'img', 'js'].flatMap((p) => readdirSync(new URL(p, raiz)).map((f) => `${p}/${f}`)),
].sort();
writeFileSync(new URL('offline.json', raiz), `${JSON.stringify(arquivos, null, 1)}\n`);

const guarda = new URL('sw.js', raiz);
writeFileSync(guarda, readFileSync(guarda, 'utf8').replace(/const CACHE = '[^']*'/, `const CACHE = '${versaoDoJogo()}'`));
