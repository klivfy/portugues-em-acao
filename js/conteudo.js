// Conteúdo de "Monte a palavra". Para acrescentar uma palavra, inclua uma linha e gere
// a narração com ferramentas/gerar_audios.py, e desenhe a figura em img/fig-<palavra>.svg.
export const PALAVRAS = [
  'BO-LA', 'GA-TO', 'PA-TO', 'CA-SA', 'SA-PO',
  'BO-LO', 'VA-CA', 'LU-A', 'U-VA', 'O-VO',
  'DA-DO', 'SI-NO', 'FO-GO', 'LO-BO', 'CA-MA',
  'MA-CA-CO', 'BA-NA-NA', 'TO-MA-TE', 'CA-VA-LO',
  'JA-CA-RÉ', 'PI-PO-CA', 'SA-PA-TO',
].map((divisao) => {
  const silabas = divisao.split('-');
  const palavra = silabas.join('');
  // Nome do arquivo em audio/: minúsculas e sem acento.
  const audio = palavra.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  return { palavra, silabas, audio, figura: `img/fig-${audio}.svg` };
});

const porNome = new Map(PALAVRAS.map((p) => [p.palavra.toLowerCase(), p]));
export const acharPalavra = (nome) => porNome.get(nome.toLowerCase());

const porAudio = new Map(PALAVRAS.map((p) => [p.audio, p]));
export const acharPalavraPorAudio = (audio) => porAudio.get(audio);
