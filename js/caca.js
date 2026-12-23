// Regras de "Caça ao som", sem tela. Cada grupo reúne palavras que começam com o mesmo som.
// Ficam de fora as que confundem o ouvido: "estrela" soa com I, "queijo" com o som de C, e o T
// de "tigre" muda de uma região para outra.
import { acharPalavra } from './conteudo.js';
import { sortearRodada } from './palavra.js';

export const SONS = [
  ['A', 'abacaxi abelha anel aranha avião'],
  ['I', 'igreja iglu ilha'],
  ['O', 'ovo olho osso'],
  ['U', 'uva urso urubu'],
  ['M', 'macaco maçã mala mesa milho'],
  ['F', 'fogo foca foguete folha'],
  ['V', 'vaca vela violão'],
  ['L', 'lua lobo lápis leão limão livro'],
  ['S', 'sapo sino sapato'],
  ['B', 'bola bolo banana bala balão barco'],
  ['P', 'pato pipoca peixe planta porta prato'],
  ['T', 'tomate tambor tatu torta tucano'],
  ['D', 'dado dedo dente'],
  ['N', 'navio ninho nuvem'],
  ['C', 'casa cama cavalo carro castelo cobra coelho'],
  ['G', 'gato galinha galo globo'],
  ['R', 'rato rede roda'],
  ['CH', 'chave chuva chapéu'],
].map(([letra, nomes]) => ({ letra, palavras: nomes.split(' ').map(acharPalavra) }));

const FIGURAS = 6;
const MAXIMO_DE_CERTAS = 3;

// Uma pergunta: a palavra que a criança ouve e seis figuras, com duas ou três certas.
export function novaCaca({ letra, palavras }, sortear = Math.random) {
  const [alvo, ...resto] = sortearRodada(palavras, palavras.length, sortear);
  const certas = resto.slice(0, MAXIMO_DE_CERTAS);
  const outros = sortearRodada(SONS.filter((s) => s.letra !== letra), FIGURAS - certas.length, sortear);
  const erradas = outros.map((s) => sortearRodada(s.palavras, 1, sortear)[0]);
  return { letra, alvo, certas, figuras: sortearRodada([...certas, ...erradas], FIGURAS, sortear), achadas: [], erros: 0 };
}

// Devolve null quando a figura já foi tocada.
export function tocarFigura(caca, palavra) {
  if (caca.achadas.includes(palavra)) return null;
  if (!caca.certas.includes(palavra)) return { acertou: false, caca: { ...caca, erros: caca.erros + 1 } };
  return { acertou: true, caca: { ...caca, achadas: [...caca.achadas, palavra] } };
}

export const faltam = ({ certas, achadas }) => certas.length - achadas.length;
