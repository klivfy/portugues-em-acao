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

export function novaPartida({ silabas }, sortear = Math.random) {
  let textos = embaralhar(silabas, sortear);
  // Se saiu pronta, gira até ficar diferente.
  while (textos.join('') === silabas.join('')) textos = [...textos.slice(1), textos[0]];
  return {
    silabas,
    pecas: textos.map((texto, id) => ({ id, texto })),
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
  if (certas.every(Boolean)) return { resultado: 'certa', partida };
  return {
    resultado: 'errada',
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
