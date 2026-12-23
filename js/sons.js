// Efeitos sonoros curtos, criados na hora com Web Audio. A narração fica em narracao.js.
const CHAVE = 'pea-sons';
// Cada nota: [frequência em Hz, início em s, duração em s].
const EFEITOS = {
  encaixe: [[520, 0, 0.07], [780, 0.05, 0.08]],
  acerto: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.22]],
  erro: [[330, 0, 0.12], [262, 0.12, 0.18]],
  fim: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.4]],
};
const VOLUME = 0.12; // baixo, para a voz ficar por cima

let contexto;

export function sonsLigados(memoria) {
  try {
    return (memoria ?? localStorage).getItem(CHAVE) !== 'nao';
  } catch {
    return true;
  }
}

export function ligarSons(ligar, memoria) {
  try {
    (memoria ?? localStorage).setItem(CHAVE, ligar ? 'sim' : 'nao');
  } catch {
    // sem espaço ou navegação privada
  }
}

export function tocarEfeito(nome) {
  if (!sonsLigados() || !globalThis.AudioContext) return;
  contexto ??= new AudioContext();
  if (contexto.state === 'suspended') contexto.resume().catch(() => {});
  for (const [frequencia, inicio, duracao] of EFEITOS[nome]) {
    const comeco = contexto.currentTime + inicio;
    const nota = contexto.createOscillator();
    const volume = contexto.createGain();
    nota.type = 'triangle';
    nota.frequency.value = frequencia;
    volume.gain.setValueAtTime(0, comeco);
    volume.gain.linearRampToValueAtTime(VOLUME, comeco + 0.01);
    volume.gain.linearRampToValueAtTime(0, comeco + duracao);
    nota.connect(volume).connect(contexto.destination);
    nota.start(comeco);
    nota.stop(comeco + duracao);
  }
}
