// Conteúdo de "Monte a palavra". Para acrescentar uma palavra, inclua uma linha e gere
// a narração com ferramentas/gerar_audios.py.
export const PALAVRAS = [
  ['BO-LA', '⚽'], ['GA-TO', '🐱'], ['PA-TO', '🦆'], ['CA-SA', '🏠'], ['SA-PO', '🐸'],
  ['BO-LO', '🎂'], ['VA-CA', '🐄'], ['LU-A', '🌙'], ['U-VA', '🍇'], ['O-VO', '🥚'],
  ['DA-DO', '🎲'], ['SI-NO', '🔔'], ['FO-GO', '🔥'], ['LO-BO', '🐺'], ['CA-MA', '🛏️'],
  ['MA-CA-CO', '🐒'], ['BA-NA-NA', '🍌'], ['TO-MA-TE', '🍅'], ['CA-VA-LO', '🐴'],
  ['JA-CA-RÉ', '🐊'], ['PI-PO-CA', '🍿'], ['SA-PA-TO', '👞'],
].map(([divisao, figura]) => {
  const silabas = divisao.split('-');
  const palavra = silabas.join('');
  // Nome do arquivo em audio/: minúsculas e sem acento.
  const audio = palavra.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  return { palavra, silabas, figura, audio };
});
