// A trilha: ilhas e fases, sem tela. Fase sem lista de itens usa as palavras que a criança
// menos domina.
import { SONS } from './caca.js';
import { acharPalavra } from './conteudo.js';
import { CONTOS } from './contos.js';
import { COMPLETAR, LER } from './frases.js';
import { acharLetra } from './letras.js';
import { PONTOS } from './pontos.js';
import { trocas } from './troca.js';

const palavras = (nomes) => nomes.split(' ').map(acharPalavra);
const letras = (nomes) => nomes.split(' ').map(acharLetra);
const sons = (letras) => letras.split(' ').map((letra) => SONS.find((s) => s.letra === letra));
const historias = (contos) => contos.map((conto) => ({ jogo: 'historia', conto, itens: conto.perguntas }));
const FACEIS = CONTOS.filter((c) => c.facil); // só com sílabas simples

export const ILHAS = [
  {
    id: 'letras',
    nome: 'Ilha das Letras',
    fases: [
      { jogo: 'cacar', itens: sons('A I O U') },
      { jogo: 'cacar', itens: sons('M F V L S') },
      { jogo: 'cacar', itens: sons('B P T D N') },
      { jogo: 'cacar', itens: sons('C G R CH') },
      // primeiro as letras de traço reto, depois as de curva
      { jogo: 'tracar', itens: letras('I L T E F') },
      { jogo: 'tracar', itens: letras('H A V M N') },
      { jogo: 'tracar', itens: letras('O C U J Q') },
      { jogo: 'tracar', itens: letras('D P B R G S') },
      { jogo: 'tracar', itens: letras('X Z K W Y') },
      // as minúsculas, por movimento: hastes, redondas, arcos, barrigas e as que mudam de lado
      { jogo: 'tracar', itens: letras('l i t j f') },
      { jogo: 'tracar', itens: letras('c o a d g q') },
      { jogo: 'tracar', itens: letras('n m h r u') },
      { jogo: 'tracar', itens: letras('b p k v w') },
      { jogo: 'tracar', itens: letras('e s x y z') },
      // com as palavras novas
      { jogo: 'cacar', itens: sons('J P L R C') },
    ],
  },
  {
    id: 'silabas',
    nome: 'Ilha das Sílabas',
    fases: [
      { jogo: 'montar', itens: palavras('bola gato pato casa sapo') },
      { jogo: 'montar', itens: palavras('bolo vaca lua uva ovo') },
      { jogo: 'montar', itens: palavras('dado sino fogo lobo cama') },
      { jogo: 'montar', itens: palavras('bala mala mesa rato dedo') },
      { jogo: 'montar', itens: palavras('foca galo rede roda vela') },
      { jogo: 'ditar', itens: palavras('lua uva ovo bola gato') },
      { jogo: 'ditar', itens: palavras('pato sapo vaca dedo fogo') },
      ...historias(FACEIS),
      { jogo: 'montar', itens: palavras('pipa copo boca bota luva') },
      { jogo: 'montar', itens: palavras('lupa gota sopa boné') },
      { jogo: 'trocar', itens: trocas('foca-boca boca-bota bota-gota sapo-copo luva-lupa') },
      { jogo: 'ditar', itens: palavras('pipa copo bota luva sopa') },
    ],
  },
  {
    id: 'palavras',
    nome: 'Ilha das Palavras',
    fases: [
      { jogo: 'montar', itens: palavras('macaco banana tomate cavalo') },
      { jogo: 'montar', itens: palavras('jacaré pipoca sapato') },
      { jogo: 'montar', itens: null },
      { jogo: 'montar', itens: palavras('tatu navio janela tucano urubu') },
      { jogo: 'ditar', itens: palavras('macaco pipoca tomate cavalo janela') },
      { jogo: 'montar', itens: palavras('vovó bebê robô baú') },
      { jogo: 'montar', itens: palavras('panela boneca caneca camisa') },
      { jogo: 'montar', itens: palavras('coruja pirata batata coroa piano') },
      { jogo: 'montar', itens: palavras('menino camelo jabuti canoa') },
      { jogo: 'montar', itens: palavras('capivara raposa arara tulipa maracá') },
      { jogo: 'ditar', itens: palavras('panela boneca menino pirata camelo') },
    ],
  },
  {
    id: 'desafios',
    nome: 'Ilha dos Desafios',
    fases: [
      { jogo: 'trocar', itens: trocas('gato-pato bola-bolo cama-casa bala-mala dado-dedo') },
      { jogo: 'montar', itens: palavras('chave chuva chapéu peixe abacaxi') },
      { jogo: 'montar', itens: palavras('folha milho olho ilha coelho') },
      { jogo: 'montar', itens: palavras('ninho galinha aranha abelha queijo') },
      { jogo: 'trocar', itens: trocas('uva-chuva olho-milho foca-folha folha-ilha mesa-casa') },
      { jogo: 'montar', itens: palavras('prato livro zebra cobra tigre') },
      { jogo: 'montar', itens: palavras('globo planta igreja iglu estrela') },
      { jogo: 'montar', itens: palavras('porta torta barco urso carro') },
      { jogo: 'trocar', itens: trocas('pato-prato lobo-globo porta-torta bala-balão rato-gato') },
      { jogo: 'montar', itens: palavras('dente tambor osso castelo foguete') },
      { jogo: 'montar', itens: palavras('balão leão avião limão maçã') },
      { jogo: 'montar', itens: palavras('lápis anel nuvem violão') },
      { jogo: 'ditar', itens: palavras('chuva folha ninho galinha queijo') },
      { jogo: 'ditar', itens: palavras('prato livro porta leão maçã') },
      { jogo: 'montar', itens: palavras('açaí balões lâmpada horta') },
      // o que se faz e como se está: nem toda palavra é nome de coisa
      { jogo: 'montar', itens: palavras('nadar dormir feliz azul') },
      { jogo: 'montar', itens: palavras('unha toalha ovelha bolacha') },
      { jogo: 'montar', itens: palavras('escola escova escada cabra trevo') },
      { jogo: 'montar', itens: palavras('carta cocar porco laço palhaço') },
      { jogo: 'montar', itens: palavras('melão mamão pião camaleão') },
      { jogo: 'trocar', itens: trocas('janela-panela boneca-caneca cobra-cabra barco-porco porta-carta') },
      { jogo: 'montar', itens: palavras('vagalume borboleta jabuticaba') },
      { jogo: 'trocar', itens: trocas('limão-mamão balão-melão leão-pião boca-boné escola-escova') },
      { jogo: 'ditar', itens: palavras('escola ovelha palhaço melão borboleta') },
    ],
  },
  {
    id: 'frases',
    nome: 'Ilha das Frases',
    fases: [
      { jogo: 'ler', itens: LER.slice(0, 6) },
      { jogo: 'completar', itens: COMPLETAR.slice(0, 6) },
      { jogo: 'ler', itens: LER.slice(6, 12) },
      { jogo: 'completar', itens: COMPLETAR.slice(6, 12) },
      { jogo: 'ponto', itens: PONTOS },
      { jogo: 'ler', itens: LER.slice(12, 18) },
      { jogo: 'completar', itens: COMPLETAR.slice(12, 18) },
      { jogo: 'ler', itens: LER.slice(18) },
      { jogo: 'completar', itens: COMPLETAR.slice(18) },
    ],
  },
  {
    id: 'historias',
    nome: 'Ilha das Histórias',
    fases: historias(CONTOS.filter((c) => !c.facil)),
  },
].map((ilha) => ({
  ...ilha,
  fases: ilha.fases.map((fase, i) => ({ ...fase, id: `fase-${ilha.id}-${i + 1}`, numero: i + 1, ilha: ilha.nome })),
}));

const FASES = new Map(ILHAS.flatMap((ilha) => ilha.fases).map((fase) => [fase.id, fase]));
export const acharFase = (id) => FASES.get(id) ?? null;

// Cada ilha abre livre; dentro dela, uma fase abre a seguinte. O caminho de cada criança abre
// outras (liberadas, de js/caminho.js), e a que já foi jogada não volta a trancar.
export function faseAberta(fase, estrelas, liberadas = []) {
  const anterior = fase.id.replace(/\d+$/, fase.numero - 1);
  return fase.numero === 1 || estrelas[anterior] > 0 || estrelas[fase.id] > 0 || liberadas.includes(fase.id);
}

// Um palpite para o primeiro dia, pela série em que a criança costuma estar. Todas as ilhas
// continuam abertas.
const comecoPorIdade = (idade) =>
  ({ 7: 'silabas', 8: 'palavras', 9: 'frases' })[idade] ?? (idade > 9 ? 'historias' : 'letras');

// Onde a Bianca espera. Quem fez a sondagem segue em ordem a partir de onde ela apontou
// (inicio). Sem ela, vale a primeira fase por fazer depois da última feita: quem começou por
// outra ilha, ou já estava longe quando entraram fases novas, não é puxado para trás.
export function faseAtual(estrelas, idade = null, inicio = null) {
  const todas = [...FASES.values()];
  if (inicio) {
    const dali = todas.slice(todas.findIndex((f) => f.id === inicio));
    return [...dali, ...todas].find((f) => !estrelas[f.id]) ?? null;
  }
  if (!todas.some((f) => estrelas[f.id])) return FASES.get(`fase-${comecoPorIdade(idade)}-1`);
  const depois = todas.slice(todas.findLastIndex((f) => estrelas[f.id]) + 1);
  return [...depois, ...todas].find((f) => !estrelas[f.id]) ?? null;
}

export function estrelasDaRodada(acertos, total) {
  if (acertos === total) return 3;
  return acertos / total >= 0.6 ? 2 : 1;
}
