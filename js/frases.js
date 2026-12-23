// Frases de "Leia e escolha" e "Complete a frase". Uma linha por frase:
// [áudio, frase, resposta certa, errada, errada]. Depois de mudar, gere a narração
// com ferramentas/gerar_audios.py.
const item = ([audio, frase, certa, ...erradas]) => ({ audio, frase, certa, erradas });

export const LER = [
  ['ler-01', 'O gato bebe leite.', '🐱', '🐶', '🐟'],
  ['ler-02', 'A vaca come capim.', '🐄', '🐷', '🐔'],
  ['ler-03', 'O macaco come banana.', '🐒', '🐘', '🐢'],
  ['ler-04', 'O pato nada no lago.', '🦆', '🐝', '🐭'],
  ['ler-05', 'A lua brilha à noite.', '🌙', '☀️', '🌧️'],
  ['ler-06', 'O sino faz blim-blom.', '🔔', '🥁', '🎸'],
  ['ler-07', 'A menina chuta a bola.', '⚽', '🪁', '🧸'],
  ['ler-08', 'O bolo tem velas.', '🎂', '🍕', '🍎'],
  ['ler-09', 'O jacaré tem dentes grandes.', '🐊', '🦋', '🐌'],
  ['ler-10', 'A uva é roxa.', '🍇', '🍊', '🍓'],
  ['ler-11', 'O sapato fica no pé.', '👞', '🧢', '🧤'],
  ['ler-12', 'O fogo é muito quente.', '🔥', '🧊', '🍦'],
].map(item);

export const COMPLETAR = [
  ['completar-01', 'O ___ faz miau.', 'gato', 'pato', 'sino'],
  ['completar-02', 'Eu durmo na ___.', 'cama', 'uva', 'vaca'],
  ['completar-03', 'A galinha bota um ___.', 'ovo', 'lobo', 'dado'],
  ['completar-04', 'O ___ pula na lagoa.', 'sapo', 'bolo', 'sapato'],
  ['completar-05', 'Eu chuto a ___.', 'bola', 'lua', 'casa'],
  ['completar-06', 'No céu, à noite, vejo a ___.', 'lua', 'cama', 'pipoca'],
  ['completar-07', 'Eu moro em uma ___.', 'casa', 'uva', 'banana'],
  ['completar-08', 'O ___ come capim e galopa.', 'cavalo', 'tomate', 'sino'],
  ['completar-09', 'No cinema, eu como ___.', 'pipoca', 'sapato', 'jacaré'],
  ['completar-10', 'O ___ uiva na floresta.', 'lobo', 'bolo', 'ovo'],
  ['completar-11', 'No aniversário tem ___.', 'bolo', 'fogo', 'dado'],
  ['completar-12', 'A ___ dá leite.', 'vaca', 'bola', 'cama'],
].map(item);
