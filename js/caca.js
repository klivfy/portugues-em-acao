// Regras de "Caça ao som", sem tela. Cada grupo reúne palavras que começam com o mesmo som.
// Ficam de fora as que confundem o ouvido: "estrela" soa com I, "queijo" com o som de C, e o T
// de "tigre" muda de uma região para outra.
import { acharPalavra } from './conteudo.js';
import { sortearRodada } from './palavra.js';

export const SONS = [
  ['A', 'abacaxi abelha anel aranha avião arara'],
  ['I', 'igreja iglu ilha'],
  ['O', 'ovo olho osso ovelha'],
  ['U', 'uva urso urubu unha'],
  ['M', 'macaco maçã mala mesa milho mamão melão menino'],
  ['F', 'fogo foca foguete folha'],
  ['V', 'vaca vela violão vagalume'],
  ['L', 'lua lobo lápis leão limão livro laço lupa luva'],
  ['S', 'sapo sino sapato sopa'],
  ['B', 'bola bolo banana bala balão barco batata bolacha boné borboleta bota'],
  ['P', 'pato pipoca peixe planta porta prato palhaço panela pião pipa pirata porco'],
  ['T', 'tomate tambor tatu torta tucano toalha trevo tulipa'],
  ['D', 'dado dedo dente'],
  ['N', 'navio ninho nuvem'],
  ['C', 'casa cama cavalo carro castelo cobra coelho cabra camelo caneca canoa carta copo coroa coruja'],
  ['G', 'gato galinha galo globo gota'],
  ['R', 'rato rede roda raposa robô'],
  ['J', 'jabuti jabuticaba jacaré janela'],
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
