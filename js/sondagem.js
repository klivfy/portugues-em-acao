// Regras da sondagem, sem tela: uma brincadeira curta que descobre por onde começar. A criança
// não vê nota nem certo e errado. Três acertos em um nível levam ao seguinte; dois erros, ao
// anterior. O começo é o primeiro nível que ela ainda não sabe.
import { SONS } from './caca.js';
import { LER } from './frases.js';
import { sortearRodada } from './palavra.js';

const ACERTOS = 3;
const ERROS = 2;
const DEPOIS_DE_TUDO = 'fase-historias-1';

// A figura e a palavra falada pedem a primeira; as outras diferem em uma letra ou um pedaço.
const escritas = (linhas) =>
  linhas.split(' ').map((linha) => {
    const [certa, ...erradas] = linha.split('/');
    return { chave: certa, alvo: certa, certa, opcoes: [certa, ...erradas] };
  });

const SIMPLES = escritas('gato/pato/galo bola/bolo/bala mala/bala/mesa casa/cama/vaca dedo/dado/rede foca/fogo/vaca sapo/pato/sapato lobo/bolo/lua');
const DIFICEIS = escritas('chuva/uva/chave folha/foca/ilha prato/pato/rato ninho/sino/milho porta/torta/pato coelho/olho/queijo balão/bala/leão cobra/zebra/coelho');

// Os sons que se ouvem melhor no começo da palavra.
const OUVIDOS = SONS.slice(0, 14);
const LETRAS = [...'AEIOUBCDFLMPRSTV'];

const nome = (p) => p.palavra.toLowerCase();

function itensDeSom(sortear) {
  return OUVIDOS.map(({ letra, palavras }) => {
    const [alvo, certa] = sortearRodada(palavras, 2, sortear).map(nome);
    const outros = sortearRodada(SONS.filter((s) => s.letra[0] !== letra[0]), 2, sortear);
    return { chave: letra, alvo, certa, opcoes: [certa, ...outros.map((s) => nome(sortearRodada(s.palavras, 1, sortear)[0]))] };
  });
}

function itensDeLetra(sortear) {
  return LETRAS.map((letra) => ({
    chave: letra,
    alvo: letra,
    certa: letra,
    opcoes: [letra, ...sortearRodada(LETRAS.filter((l) => l !== letra), 3, sortear)],
  }));
}

const itensDeFrase = () => LER.map(({ audio, frase, certa, erradas }) => ({ chave: audio, frase, certa, opcoes: [certa, ...erradas] }));

export const NIVEIS = [
  { id: 'sons', inicio: 'fase-letras-1', itens: itensDeSom },
  { id: 'letras', inicio: 'fase-letras-5', itens: itensDeLetra },
  { id: 'simples', inicio: 'fase-silabas-1', itens: () => SIMPLES },
  { id: 'dificeis', inicio: 'fase-palavras-1', itens: () => DIFICEIS },
  { id: 'frases', inicio: 'fase-frases-1', itens: itensDeFrase },
];

// Por onde perguntar primeiro, para a brincadeira ser curta. Errou, ela desce sozinha.
const nivelDaIdade = (idade) => ({ 6: 1, 7: 2, 8: 2 })[idade] ?? (idade > 8 ? 3 : 0);

export const novaSondagem = (idade) => ({ nivel: nivelDaIdade(idade), certas: 0, erradas: 0, sabe: null, naoSabe: null, inicio: null });

// Quando acaba, inicio traz a fase de onde a criança parte.
export function responderSondagem(sondagem, acertou) {
  const { nivel, sabe, naoSabe } = sondagem;
  const certas = sondagem.certas + acertou;
  const erradas = sondagem.erradas + !acertou;
  const ir = (outro) => ({ nivel: outro, certas: 0, erradas: 0 });
  if (certas === ACERTOS) {
    const seguinte = nivel + 1;
    if (seguinte === NIVEIS.length) return { ...sondagem, sabe: nivel, inicio: DEPOIS_DE_TUDO };
    if (seguinte === naoSabe) return { ...sondagem, sabe: nivel, inicio: NIVEIS[seguinte].inicio };
    return { ...sondagem, ...ir(seguinte), sabe: nivel };
  }
  if (erradas === ERROS) {
    if (nivel === 0 || sabe === nivel - 1) return { ...sondagem, naoSabe: nivel, inicio: NIVEIS[nivel].inicio };
    return { ...sondagem, ...ir(nivel - 1), naoSabe: nivel };
  }
  return { ...sondagem, certas, erradas };
}

// usados: as chaves do que já foi perguntado.
export function novoItem(nivel, usados, sortear = Math.random) {
  const livres = NIVEIS[nivel].itens(sortear).filter((i) => !usados.includes(i.chave));
  const [item] = sortearRodada(livres, 1, sortear);
  return { ...item, opcoes: sortearRodada(item.opcoes, item.opcoes.length, sortear) };
}
