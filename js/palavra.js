// Regras de "Monte a palavra", sem tela: cada função devolve uma nova partida.
function embaralhar(lista, sortear) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(sortear() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function sortearRodada(lista, quantas, sortear = Math.random) {
  return embaralhar(lista, sortear).slice(0, quantas);
}

// Palavras que a criança não deve montar por acaso no jogo. Uma sílaba a mais não entra se
// completar uma delas com as que já estão na tela. Ao acrescentar palavras, reveja a lista.
export const IMPROPRIAS = [
  'CA-GA', 'CA-RA-LHO', 'FO-DA', 'MA-CO-NHA', 'MI-JO', 'PEI-DO', 'PI-CA', 'PI-RO-CA', 'RA-BO',
  'RA-BÔ', 'RO-LA', 'SA-CA-NA', 'TA-RA-DA', 'TA-RA-DO', 'TE-TA', 'TO-BA', 'VI-A-DO',
].map((p) => p.split('-'));

const completaImpropria = (nova, naTela) =>
  IMPROPRIAS.some((p) => p.includes(nova) && p.every((s) => s === nova || naTela.includes(s)));

// Sílabas que não são da palavra, tiradas das outras. Vêm primeiro as parecidas, com a
// mesma consoante ou a mesma vogal, para a criança precisar ler.
export function sortearIntrusas({ silabas }, lista, quantas, sortear = Math.random) {
  const outras = new Map();
  for (const item of embaralhar(lista, sortear)) {
    item.silabas.forEach((texto, i) => {
      if (!silabas.includes(texto) && !outras.has(texto)) outras.set(texto, `${item.audio}-${i + 1}`);
    });
  }
  const parecida = (texto) => silabas.some((s) => s[0] === texto[0] || s.at(-1) === texto.at(-1));
  const candidatas = [...outras]
    .map(([texto, audio]) => ({ texto, audio }))
    .sort((a, b) => parecida(b.texto) - parecida(a.texto));
  const escolhidas = [];
  for (const candidata of candidatas) {
    if (escolhidas.length === quantas) break;
    const naTela = [...silabas, ...escolhidas.map((e) => e.texto)];
    if (!completaImpropria(candidata.texto, naTela)) escolhidas.push(candidata);
  }
  return escolhidas;
}

export function novaPartida({ silabas, audio }, intrusas = [], sortear = Math.random) {
  const daPalavra = silabas.map((texto, i) => ({ texto, audio: `${audio}-${i + 1}` }));
  return {
    silabas,
    pecas: embaralhar([...daPalavra, ...intrusas], sortear).map((peca, id) => ({ id, ...peca })),
    casas: silabas.map(() => null),
    erros: 0,
  };
}

const textoDe = (partida, id) => partida.pecas.find((p) => p.id === id)?.texto;

export function colocar(partida, id, casa = partida.casas.indexOf(null)) {
  if (casa < 0) return partida;
  const casas = partida.casas.map((x) => (x === id ? null : x));
  casas[casa] = id;
  return { ...partida, casas };
}

export function retirar(partida, casa) {
  return { ...partida, casas: partida.casas.map((x, i) => (i === casa ? null : x)) };
}

export function conferir(partida) {
  if (partida.casas.includes(null)) return { resultado: 'incompleta', partida };
  const certas = partida.casas.map((id, i) => textoDe(partida, id) === partida.silabas[i]);
  if (certas.every(Boolean)) return { resultado: 'certa', certas, partida };
  return {
    resultado: 'errada',
    certas,
    partida: {
      ...partida,
      casas: partida.casas.map((id, i) => (certas[i] ? id : null)),
      erros: partida.erros + 1,
    },
  };
}

export function dica(partida) {
  const casa = partida.casas.indexOf(null);
  if (partida.erros < 2 || casa < 0) return null;
  const livre = partida.pecas.find(
    (p) => !partida.casas.includes(p.id) && p.texto === partida.silabas[casa],
  );
  return livre?.id ?? null;
}
