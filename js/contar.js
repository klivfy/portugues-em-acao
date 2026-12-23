// Tela das historinhas: ler página por página e depois responder a duas perguntas.
import { acharPalavra } from './conteudo.js';
import { CONTOS, palavraEm, palavrasDe } from './contos.js';
import { novaPergunta, responder } from './escolha.js';
import { mostrarFim } from './fim.js';
import { reagir } from './mascote.js';
import { acompanhar, falar, preparar } from './narracao.js';
import { sortearRodada } from './palavra.js';
import { lerFases } from './progresso.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';
import { TEMPOS } from './tempos.js';
import { ILHAS } from './trilha.js';

const tela = document.querySelector('[data-tela="historia"]');
const el = (nome) => tela.querySelector(`[data-historia="${nome}"]`);

let conto;
let rodada;
let pergunta;
let pagina;

// No jogo livre, vem a primeira historinha ainda não lida; depois de todas, qualquer uma.
function escolherConto() {
  const estrelas = lerFases();
  const fases = ILHAS.flatMap((ilha) => ilha.fases).filter((f) => f.jogo === 'historia');
  return (fases.find((f) => !estrelas[f.id]) ?? sortearRodada(fases, 1)[0]).conto;
}

export function iniciarHistoria(fase) {
  conto = fase?.conto ?? escolherConto();
  rodada = criarRodada({
    jogo: 'historia',
    itens: conto.perguntas,
    nomeDe: (p) => acharPalavra(p.certa).audio,
    fase,
    treina: false,
  });
  pergunta = null;
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  tela.querySelector('h1').textContent = conto.titulo;
  tela.querySelector('.capivara').dataset.falar = `instrucao-historia ${conto.id}`;
  // Abrir a historinha já guarda a narração dela no aparelho.
  preparar(conto.id, ...conto.paginas.map((p) => p.audio), ...conto.perguntas.map((p) => p.audio));
  adiantarDesenhos();
  abrirPagina(0);
  reagir(tela, 'oi', 'Leia a página. Se quiser ajuda, toque em Ouvir.');
}

// Os desenhos das próximas páginas e das respostas já ficam prontos para aparecer.
function adiantarDesenhos() {
  const respostas = conto.perguntas.flatMap((p) => [p.certa, ...p.erradas]);
  const enderecos = [
    ...conto.paginas.flatMap((p) => [`img/fundo-${p.fundo}.svg`, ...p.cena.map(([nome]) => `img/${nome}.svg`)]),
    ...respostas.map((r) => acharPalavra(r).figura),
  ];
  for (const endereco of new Set(enderecos)) new Image().src = endereco;
}

function criarDesenho([nome, esquerda, base, largura, efeito]) {
  const imagem = document.createElement('img');
  imagem.src = `img/${nome}.svg`;
  imagem.alt = '';
  imagem.className = efeito ?? '';
  imagem.style.cssText = `left:${esquerda}%;bottom:${base}%;width:${largura}%`;
  return imagem;
}

function mostrarParte(perguntando) {
  el('leitura').hidden = perguntando;
  el('perguntas').hidden = !perguntando;
}

function abrirPagina(numero) {
  pagina = numero;
  const { texto, fundo, cena } = conto.paginas[pagina];
  mostrarParte(false);
  el('contador').textContent = `Página ${pagina + 1} de ${conto.paginas.length}`;
  el('cena').style.backgroundImage = `url("img/fundo-${fundo}.svg")`;
  el('cena').replaceChildren(...cena.map(criarDesenho));
  el('texto').replaceChildren(
    ...palavrasDe(texto).flatMap((palavra) => {
      const parte = document.createElement('span');
      parte.textContent = palavra;
      return [parte, ' '];
    }),
  );
  el('anterior').disabled = pagina === 0;
  el('seguinte').textContent = pagina === conto.paginas.length - 1 ? 'Perguntas' : 'Próxima';
}

function destacar(qual) {
  [...el('texto').children].forEach((parte, i) => parte.classList.toggle('falando', i === qual));
}

el('ouvir').addEventListener('click', async () => {
  const { audio } = conto.paginas[pagina];
  const nesta = el('texto').firstElementChild;
  const deuCerto = await acompanhar(audio, (agora) => {
    if (nesta.isConnected) destacar(palavraEm(TEMPOS[audio], agora));
  });
  if (nesta.isConnected) destacar(-1);
  document.querySelector('#aviso-voz').hidden = deuCerto;
});

el('anterior').addEventListener('click', () => virar(pagina - 1));
el('seguinte').addEventListener('click', () => {
  if (pagina < conto.paginas.length - 1) virar(pagina + 1);
  else abrirPergunta();
});

function virar(numero) {
  falar(); // cala a página anterior
  abrirPagina(numero);
  reagir(tela, 'oi', numero === conto.paginas.length - 1 ? 'Esta é a última página!' : 'E agora, o que aconteceu?');
  el('texto').focus();
}

function abrirPergunta() {
  // Quem foi reler volta para a mesma pergunta, com o que já descartou.
  if (!pergunta || pergunta.resolvida) pergunta = novaPergunta(rodada.item);
  mostrarParte(true);
  el('qual').textContent = `Pergunta ${rodada.posicao} de ${rodada.total}`;
  el('frase').textContent = pergunta.frase;
  el('opcoes').replaceChildren(...pergunta.opcoes.map(criarOpcao));
  el('reler').hidden = false;
  el('proxima').hidden = true;
  preparar('muito-bem', 'reler', ...pergunta.opcoes.map((o) => acharPalavra(o).audio));
  reagir(tela, 'oi', rodada.revisao ? 'Vamos rever esta pergunta!' : 'Você lembra? Toque na figura.');
  falar(pergunta.audio);
  el('frase').focus();
}

function criarOpcao(opcao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'opcao';
  botao.dataset.opcao = opcao;
  const imagem = document.createElement('img');
  imagem.src = acharPalavra(opcao).figura;
  imagem.alt = opcao;
  botao.append(imagem);
  if (pergunta.descartadas.includes(opcao)) {
    botao.classList.add('errada');
    botao.disabled = true;
  }
  botao.addEventListener('click', () => escolher(botao, opcao));
  return botao;
}

function escolher(botao, opcao) {
  const resposta = responder(pergunta, opcao);
  if (!resposta) return;
  pergunta = resposta.pergunta;
  const { palavra, audio } = acharPalavra(opcao);
  if (!resposta.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    tocarEfeito('erro');
    reagir(tela, 'pensa', `${palavra}? Não foi. Você pode reler a história!`);
    falar(audio, 'reler');
    return;
  }
  rodada.concluir(pergunta.descartadas.length === 0);
  for (const outra of el('opcoes').children) outra.disabled = outra !== botao;
  botao.classList.add('certa');
  tocarEfeito('acerto');
  reagir(tela, 'feliz', `Muito bem! ${palavra}!`);
  falar(audio, 'muito-bem');
  el('reler').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

el('ouvir-pergunta').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(pergunta.audio);
});
el('reler').addEventListener('click', () => virar(0));
el('proxima').addEventListener('click', () => {
  if (rodada.avancar()) abrirPergunta();
  else mostrarFim(rodada.terminar());
});
