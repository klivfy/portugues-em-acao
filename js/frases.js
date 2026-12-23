// Frases de "Leia e escolha" e "Complete a frase". Uma linha por frase:
// [áudio, frase, resposta certa, errada, errada]. Depois de mudar, gere a narração
// com ferramentas/gerar_audios.py. Toda resposta é uma palavra de js/conteudo.js. Em "Leia e
// escolha", as erradas têm escrita parecida com a certa, para a criança precisar ler.
const item = ([audio, frase, certa, ...erradas]) => ({ audio, frase, certa, erradas });

export const LER = [
  ['ler-01', 'O gato bebe leite.', 'gato', 'pato', 'sapo'],
  ['ler-02', 'A vaca come capim.', 'vaca', 'casa', 'cama'],
  ['ler-03', 'O macaco come banana.', 'macaco', 'cavalo', 'jacaré'],
  ['ler-04', 'O pato nada no lago.', 'pato', 'gato', 'sapato'],
  ['ler-05', 'A lua brilha à noite.', 'lua', 'uva', 'sino'],
  ['ler-06', 'O sino faz blim-blom.', 'sino', 'sapo', 'dado'],
  ['ler-07', 'A menina chuta a bola.', 'bola', 'bolo', 'lobo'],
  ['ler-08', 'O bolo tem velas.', 'bolo', 'bola', 'lobo'],
  ['ler-09', 'O jacaré tem dentes grandes.', 'jacaré', 'macaco', 'cavalo'],
  ['ler-10', 'A uva é roxa.', 'uva', 'lua', 'ovo'],
  ['ler-11', 'O sapato fica no pé.', 'sapato', 'sapo', 'pato'],
  ['ler-12', 'O fogo é muito quente.', 'fogo', 'lobo', 'dado'],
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

// Frases que só aparecem no álbum, para palavras sem frase nos jogos: [áudio, frase].
const SO_ALBUM = [
  ['frase-banana', 'A banana é amarela.'],
  ['frase-tomate', 'O tomate é vermelho.'],
  ['frase-dado', 'O dado tem seis lados.'],
];

// A frase de cada palavra no álbum: { audio, frase }.
export function fraseDe({ palavra, audio }) {
  const nome = palavra.toLowerCase();
  const doJogo = [...LER, ...COMPLETAR].find((i) => i.certa === nome);
  if (doJogo) return { audio: doJogo.audio, frase: doJogo.frase.replace('___', nome) };
  const [som, frase] = SO_ALBUM.find(([a]) => a === `frase-${audio}`);
  return { audio: som, frase };
}
