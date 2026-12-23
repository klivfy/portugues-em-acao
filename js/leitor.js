// O texto de uma página, palavra por palavra, e a voz da Bianca destacando a que está sendo lida.
import { palavraEm, palavrasDe } from './contos.js';
import { acompanhar } from './narracao.js';
import { TEMPOS } from './tempos.js';

export function escreverTexto(lugar, texto) {
  lugar.replaceChildren(
    ...palavrasDe(texto).flatMap((palavra) => {
      const parte = document.createElement('span');
      parte.textContent = palavra;
      return [parte, ' '];
    }),
  );
}

function destacar(lugar, qual) {
  [...lugar.querySelectorAll('span')].forEach((parte, i) => parte.classList.toggle('falando', i === qual));
}

// Devolve false se o som não pôde tocar.
export async function lerParaMim(lugar, audio) {
  const nesta = lugar.querySelector('span'); // some quando a criança vira a página
  const deuCerto = await acompanhar(audio, (agora) => {
    if (nesta.isConnected) destacar(lugar, palavraEm(TEMPOS[audio], agora));
  });
  if (nesta.isConnected) destacar(lugar, -1);
  return deuCerto;
}
