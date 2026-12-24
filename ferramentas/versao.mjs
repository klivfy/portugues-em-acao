// A versão do jogo: um resumo do conteúdo de todos os arquivos de offline.json. É o nome da cópia
// guardada no aparelho, então qualquer mudança publicada chega a quem já tem o jogo.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);

export function versaoDoJogo() {
  const resumo = createHash('sha256');
  for (const arquivo of JSON.parse(readFileSync(new URL('offline.json', raiz), 'utf8'))) {
    resumo.update(arquivo).update(readFileSync(new URL(arquivo, raiz)));
  }
  return `pea-${resumo.digest('hex').slice(0, 10)}`;
}
