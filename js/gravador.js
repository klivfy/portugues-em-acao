// O microfone. Nos jogos da criança ("Fale comigo" e "Conta pra mim") só funciona depois que um
// adulto liga, na área dos responsáveis, e a gravação fica na memória da página: não é guardada
// nem enviada. Na "Voz da família" quem grava é o adulto, e quem guarda é js/vozes.js.
const CHAVE = 'pea-voz';
const LIMITE = 10000; // milissegundos: uma frase
const QUALIDADE = 48000; // bits por segundo: boa para voz e leve para guardar

let vez = 0;
let gravador = null;
let microfone = null;
let relogio;

export function vozLigada(memoria) {
  try {
    return (memoria ?? localStorage).getItem(CHAVE) === 'sim';
  } catch {
    return false;
  }
}

export function ligarVoz(ligar, memoria) {
  try {
    (memoria ?? localStorage).setItem(CHAVE, ligar ? 'sim' : 'nao');
  } catch {
    // sem espaço ou navegação privada
  }
}

function soltarMicrofone() {
  clearTimeout(relogio);
  for (const faixa of microfone?.getTracks() ?? []) faixa.stop();
  microfone = null;
  gravador = null;
}

// Grava até pararGravacao() ou o limite. aoComecar avisa que o microfone abriu.
// Devolve o som, ou null se a gravação foi jogada fora. Rejeita se não há microfone.
export async function gravar(aoComecar, limite = LIMITE) {
  descartarGravacao();
  const minha = vez;
  const aberto = await navigator.mediaDevices.getUserMedia({ audio: true });
  if (vez !== minha) {
    // A criança saiu da tela enquanto o aparelho pedia a permissão.
    for (const faixa of aberto.getTracks()) faixa.stop();
    return null;
  }
  microfone = aberto;
  try {
    gravador = new MediaRecorder(microfone, { audioBitsPerSecond: QUALIDADE });
  } catch (erro) {
    soltarMicrofone();
    throw erro;
  }
  const partes = [];
  const atual = gravador;
  return new Promise((resolver) => {
    atual.ondataavailable = (e) => partes.push(e.data);
    atual.onstop = () => {
      const valeu = vez === minha;
      if (valeu) soltarMicrofone();
      resolver(valeu ? new Blob(partes, { type: atual.mimeType }) : null);
    };
    atual.start();
    relogio = setTimeout(pararGravacao, limite);
    aoComecar();
  });
}

export function pararGravacao() {
  if (gravador?.state === 'recording') gravador.stop();
}

export function descartarGravacao() {
  vez += 1;
  pararGravacao();
  soltarMicrofone();
}
