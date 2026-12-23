// Tela das historinhas: ler página por página, imaginar o que vem depois, responder como
// detetive do texto e contar de qual parte gostou.
import { criarCena, pintarCena } from './cena.js';
import { acharPalavra } from './conteudo.js';
import { palavraEm, palavrasDe, perguntasDaVez } from './contos.js';
import { novaPergunta, responder } from './escolha.js';
import { mostrarFim } from './fim.js';
import { reagir } from './mascote.js';
import { acompanhar, falar, preparar } from './narracao.js';
import { novaOrdem, porEmOrdem } from './ordem.js';
import { sortearRodada } from './palavra.js';
import { lerFases } from './progresso.js';
import { criarRodada } from './rodada.js';
import { tocarEfeito } from './sons.js';
import { TEMPOS } from './tempos.js';
import { ILHAS } from './trilha.js';

const tela = document.querySelector('[data-tela="historia"]');
const el = (nome) => tela.querySelector(`[data-historia="${nome}"]`);

// Como as respostas aparecem em cada tipo de pergunta.
const FORMAS = { figura: 'opcoes ler', texto: 'opcoes respostas', pista: 'opcoes respostas', ordem: 'opcoes cenas' };

let conto;
let rodada;
let pergunta; // a que está aberta; em 'ordem', também guarda as cenas já postas
let pagina;
let resultado; // a rodada já terminou e só falta a parte favorita
let palpite; // o que a criança imaginou que vai acontecer
let imaginando = false; // a tela mostra a pergunta do palpite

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
    itens: perguntasDaVez(conto),
    nomeDe: (p) => (p.tipo === 'figura' ? acharPalavra(p.certa).audio : null),
    fase,
    treina: false,
  });
  pergunta = null;
  resultado = null;
  palpite = null;
  imaginando = false;
  tela.querySelector('.voltar').href = fase ? '#mapa' : '#jogos';
  tela.querySelector('h1').textContent = conto.titulo;
  tela.querySelector('.capivara').dataset.falar = `instrucao-historia ${conto.id}`;
  // Abrir a historinha já guarda a narração dela no aparelho.
  preparar(conto.id, ...[...conto.paginas, ...conto.perguntas, conto.porque, conto.previsao].map((p) => p.audio));
  adiantarDesenhos();
  abrirPagina(0);
  reagir(tela, 'oi', 'Leia a página. Se quiser ajuda, toque em Ouvir.');
}

// Os desenhos das próximas páginas e das respostas já ficam prontos para aparecer.
function adiantarDesenhos() {
  const respostas = [...conto.previsao.opcoes, ...conto.perguntas.flatMap((p) => [p.certa, ...p.erradas])];
  const enderecos = [
    ...conto.paginas.flatMap((p) => [`img/fundo-${p.fundo}.svg`, ...p.cena.map(([nome]) => `img/${nome}.svg`)]),
    ...respostas.map((r) => acharPalavra(r).figura),
  ];
  for (const endereco of new Set(enderecos)) new Image().src = endereco;
}

function mostrarParte(perguntando) {
  el('leitura').hidden = perguntando;
  el('perguntas').hidden = !perguntando;
}

function abrirPagina(numero) {
  pagina = numero;
  const { texto } = conto.paginas[pagina];
  mostrarParte(false);
  el('contador').textContent = `Página ${pagina + 1} de ${conto.paginas.length}`;
  pintarCena(el('cena'), conto.paginas[pagina]);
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
  if (pagina === conto.previsao.depois && !palpite) abrirPalpite();
  else if (pagina < conto.paginas.length - 1) virar(pagina + 1);
  else abrirPergunta();
});

function virar(numero) {
  falar(); // cala a página anterior
  abrirPagina(numero);
  reagir(tela, 'oi', numero === conto.paginas.length - 1 ? 'Esta é a última página!' : 'E agora, o que aconteceu?');
  el('texto').focus();
}

// ---- o palpite: antes de virar a página, a criança imagina o que vem. Nenhum é errado.

function abrirPalpite() {
  const { frase, audio, opcoes } = conto.previsao;
  imaginando = true;
  mostrarParte(true);
  el('qual').textContent = 'O que você acha?';
  el('frase').textContent = frase;
  el('opcoes').className = FORMAS.figura;
  el('opcoes').replaceChildren(...sortearRodada(opcoes, opcoes.length).map(criarPalpite));
  el('reler').hidden = true;
  el('proxima').hidden = true;
  preparar('boa-ideia', ...opcoes.map((o) => acharPalavra(o).audio));
  reagir(tela, 'pensa', 'O que você acha que vai acontecer?');
  falar(audio);
  el('frase').focus();
}

function criarPalpite(opcao) {
  const { figura, audio } = acharPalavra(opcao);
  const imagem = document.createElement('img');
  imagem.src = figura;
  imagem.alt = opcao;
  const botao = criarBotao('', imagem, () => {
    palpite = opcao;
    for (const outra of el('opcoes').children) outra.setAttribute('aria-pressed', outra === botao);
    reagir(tela, 'feliz', 'Boa ideia! Vire a página para descobrir.');
    falar(audio, 'boa-ideia');
    el('proxima').hidden = false;
    el('proxima').focus();
  });
  botao.dataset.opcao = opcao;
  botao.setAttribute('aria-pressed', false);
  return botao;
}

// ---- as perguntas do detetive

const respondida = () => pergunta.resolvida || pergunta.pronta;

function abrirPergunta() {
  // Quem foi reler volta para a mesma pergunta, com o que já descartou.
  if (!pergunta || respondida()) {
    const { item } = rodada;
    if (item.tipo === 'ordem') pergunta = { ...item, ...novaOrdem(item.paginas) };
    // As frases ficam na ordem da história, para a criança procurar como procura no livro.
    else if (item.tipo === 'pista') pergunta = { ...item, opcoes: conto.paginas.map((p) => p.texto), descartadas: [], resolvida: false };
    else pergunta = novaPergunta(item);
  }
  const { tipo, frase, audio } = pergunta;
  mostrarParte(true);
  el('qual').textContent = `Detetive do texto: ${rodada.posicao} de ${rodada.total}`;
  el('frase').textContent = frase;
  el('opcoes').className = FORMAS[tipo];
  el('opcoes').replaceChildren(...(tipo === 'ordem' ? pergunta.mostradas.map(criarCenaDaOrdem) : pergunta.opcoes.map(criarOpcao)));
  el('reler').hidden = false;
  el('proxima').hidden = true;
  preparar('muito-bem', 'reler', 'ordem-historia', ...(tipo === 'figura' ? pergunta.opcoes.map((o) => acharPalavra(o).audio) : []));
  const convites = {
    figura: 'Você lembra? Toque na figura.',
    texto: 'Pense e toque na resposta.',
    pista: 'Detetive, qual frase dá a pista?',
    ordem: 'O que aconteceu primeiro?',
  };
  reagir(tela, tipo === 'pista' ? 'detetive' : 'oi', rodada.revisao ? 'Vamos rever esta pergunta!' : convites[tipo]);
  falar(audio);
  el('frase').focus();
}

function criarBotao(classe, conteudo, aoTocar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = `opcao ${classe}`;
  botao.append(conteudo);
  botao.addEventListener('click', () => aoTocar(botao));
  return botao;
}

function criarOpcao(opcao) {
  let conteudo = opcao;
  if (pergunta.tipo === 'figura') {
    conteudo = document.createElement('img');
    conteudo.src = acharPalavra(opcao).figura;
    conteudo.alt = opcao;
  }
  const botao = criarBotao('', conteudo, () => escolher(botao, opcao));
  botao.dataset.opcao = opcao;
  if (pergunta.descartadas.includes(opcao)) {
    botao.classList.add('errada');
    botao.disabled = true;
  }
  return botao;
}

function escolher(botao, opcao) {
  const resposta = responder(pergunta, opcao);
  if (!resposta) return;
  pergunta = resposta.pergunta;
  const palavra = pergunta.tipo === 'figura' ? acharPalavra(opcao) : null;
  if (!resposta.acertou) {
    botao.classList.add('errada');
    botao.disabled = true;
    tocarEfeito('erro');
    reagir(tela, 'pensa', `${palavra ? `${palavra.palavra}? ` : ''}Não foi. Você pode reler a história!`);
    falar(...(palavra ? [palavra.audio] : []), 'reler');
    return;
  }
  for (const outra of el('opcoes').children) outra.disabled = outra !== botao;
  botao.classList.add('certa');
  acertou(pergunta.descartadas.length === 0, palavra);
}

function acertou(semErro, palavra) {
  rodada.concluir(semErro);
  tocarEfeito('acerto');
  reagir(tela, 'feliz', palavra ? `Muito bem! ${palavra.palavra}!` : 'Muito bem!');
  falar(...(palavra ? [palavra.audio] : []), 'muito-bem');
  el('reler').hidden = true;
  el('proxima').hidden = false;
  el('proxima').focus();
}

// ---- pôr as cenas em ordem

function criarCenaDaOrdem(numero) {
  const botao = criarBotao('', criarCena(conto.paginas[numero], 'span'), () => porCena(botao, numero));
  botao.setAttribute('aria-label', conto.paginas[numero].texto);
  const lugar = pergunta.feitas.indexOf(numero);
  if (lugar >= 0) marcarCena(botao, lugar + 1);
  return botao;
}

function marcarCena(botao, lugar) {
  botao.classList.add('certa');
  const selo = document.createElement('b');
  selo.textContent = lugar;
  botao.append(selo);
  botao.setAttribute('aria-label', `${lugar}: ${botao.getAttribute('aria-label')}`);
}

function porCena(botao, numero) {
  const jogada = porEmOrdem(pergunta, numero);
  if (!jogada) return;
  pergunta = jogada.ordem;
  if (!jogada.acertou) {
    botao.classList.remove('tremeu');
    void botao.offsetWidth; // recomeça o tremor
    botao.classList.add('tremeu');
    tocarEfeito('erro');
    reagir(tela, 'pensa', 'Não foi. Você pode reler a história!');
    falar('reler');
    return;
  }
  marcarCena(botao, pergunta.feitas.length);
  if (pergunta.pronta) {
    acertou(pergunta.erros === 0);
    return;
  }
  tocarEfeito('encaixe');
  reagir(tela, 'oi', 'Isso! E depois, o que aconteceu?');
}

// ---- a parte favorita: aqui não há resposta errada

function abrirFavorita() {
  resultado = rodada.terminar();
  el('qual').textContent = 'Agora é com você!';
  el('frase').textContent = 'De qual parte você mais gostou?';
  el('opcoes').className = FORMAS.ordem;
  el('opcoes').replaceChildren(
    ...conto.paginas.map((p) => {
      const botao = criarBotao('', criarCena(p, 'span'), () => {
        for (const outra of el('opcoes').children) outra.classList.toggle('certa', outra === botao);
        reagir(tela, 'feliz', 'Conte essa parte para alguém da sua casa!');
        falar('conte-a-parte');
        el('proxima').hidden = false;
        el('proxima').focus();
      });
      botao.setAttribute('aria-label', p.texto);
      return botao;
    }),
  );
  el('proxima').hidden = true;
  preparar('conte-a-parte');
  reagir(tela, 'oi', 'Toque na parte preferida.');
  falar('parte-favorita');
  el('frase').focus();
}

function audioDaPergunta() {
  if (imaginando) return conto.previsao.audio;
  return resultado ? 'parte-favorita' : pergunta.audio;
}

el('ouvir-pergunta').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(audioDaPergunta());
});
el('reler').addEventListener('click', () => virar(0));
el('proxima').addEventListener('click', () => {
  if (imaginando) {
    imaginando = false;
    virar(pagina + 1);
    reagir(tela, 'oi', `Você pensou em ${palpite}. E agora, o que aconteceu?`);
  } else if (resultado) mostrarFim(resultado, conto);
  else if (rodada.avancar()) abrirPergunta();
  else abrirFavorita();
});
