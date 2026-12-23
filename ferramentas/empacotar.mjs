// Monta as pastas que viram extensões e apps: node ferramentas/empacotar.mjs [destino]
// Sem destino: dist/ e, para os apps, as pastas dentro de android/ e windows/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const destino = process.argv[2] ? resolve(process.argv[2]) : null;
// offline.json já é a lista de todos os arquivos do jogo.
const jogo = JSON.parse(readFileSync(join(raiz, 'offline.json'), 'utf8'));

function copiar(pasta) {
  rmSync(pasta, { recursive: true, force: true });
  for (const arquivo of jogo) {
    mkdirSync(dirname(join(pasta, arquivo)), { recursive: true });
    cpSync(join(raiz, arquivo), join(pasta, arquivo));
  }
}

const saida = destino ?? join(raiz, 'dist');
const manifesto = JSON.parse(readFileSync(join(raiz, 'extensao/manifest.json'), 'utf8'));
const fundos = { chromium: { service_worker: 'fundo.js' }, firefox: { scripts: ['fundo.js'] } };

for (const [nome, background] of Object.entries(fundos)) {
  const pasta = join(saida, nome);
  copiar(pasta);
  cpSync(join(raiz, 'extensao/fundo.js'), join(pasta, 'fundo.js'));
  cpSync(join(raiz, 'extensao/icones'), join(pasta, 'icones'), { recursive: true });
  const m = { ...manifesto, background };
  if (nome === 'chromium') delete m.browser_specific_settings;
  writeFileSync(join(pasta, 'manifest.json'), `${JSON.stringify(m, null, 2)}\n`);
}

copiar(destino ? join(destino, 'web/jogo') : join(raiz, 'android/app/src/main/assets/jogo'));
copiar(destino ? join(destino, 'windows/jogo') : join(raiz, 'windows/jogo'));
