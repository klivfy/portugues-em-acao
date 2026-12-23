// Tela do "Conta pra mim": a criança olha os desenhos de uma história, sem o texto, e conta com as
// próprias palavras. Com o microfone ligado por um adulto, ela pode se ouvir. Sem ele, conta para
// quem estiver perto. Nada é guardado nem avaliado.
import { ACERVO, lerLidos } from './biblioteca.js';
import { criarCena, pintarCena } from './cena.js';
import { descartarGravacao, gravar, pararGravacao, vozLigada } from './gravador.js';
import { reagir } from './mascote.js';
import { acompanhar, calar, falar } from './narracao.js';
import { LIMITE, conviteDa, marcar, paginaEm } from './reconto.js';
import { tocarEfeito } from './sons.js';

const HISTORIAS = ACERVO.filter((t) => t.tipo === 'conto');
const tela = document.querySelector('[data-tela="recontar"]');
const el = (nome) => tela.querySelector(`[data-recontar="${nome}"]`);

let historia;
let pagina;
let gravando = false;
let comeco; // quando a gravação começou
let marcas = [];
let som = null; // o endereço da gravação, só na memória

function mostrarParte(qual) {
  for (const parte of ['escolha', 'cenas', 'fim']) el(parte).hidden = parte !== qual;
}

export function iniciarReconto() {
  esquecer();
  historia = null;
  tela.querySelector('h1').textContent = 'Conta pra mim';
  mostrarParte('escolha');
  // As que a criança já leu vêm primeiro: é mais fácil contar o que se conhece.
  const lidos = lerLidos();
  const ordem = [...HISTORIAS].sort((a, b) => lidos.includes(b.id) - lidos.includes(a.id));
  el('historias').replaceChildren(
    ...ordem.map((t) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      const titulo = document.createElement('span');
      titulo.textContent = t.titulo;
      botao.append(criarCena(t.trechos[t.capa], 'span'), titulo);
      botao.addEventListener('click', () => abrirHistoria(t));
      return botao;
    }),
  );
  reagir(tela, 'oi', 'Escolha uma história para contar!');
}

export function pararReconto() {
  if (gravando) descartarGravacao();
  esquecer();
}

function esquecer() {
  if (som) URL.revokeObjectURL(som);
  som = null;
  marcas = [];
  mostrarGravando(false);
}

function abrirHistoria(escolhida) {
  historia = escolhida;
  falar(); // cala a instrução
  esquecer();
  tela.querySelector('h1').textContent = historia.titulo;
  const ligada = vozLigada();
  el('gravar').hidden = !ligada;
  el('desligada').hidden = ligada;
  mostrarParte('cenas');
  abrirCena(0);
  scrollTo(0, 0);
  el('contador').focus({ preventScroll: true });
}

function abrirCena(numero) {
  pagina = numero;
  const total = historia.trechos.length;
  pintarCena(el('cena'), historia.trechos[pagina]);
  el('contador').textContent = `Cena ${pagina + 1} de ${total}`;
  el('anterior').disabled = pagina === 0;
  el('seguinte').textContent = pagina === total - 1 ? 'Terminei' : 'Próxima';
  el('seguinte').disabled = gravando && pagina === total - 1; // antes, é preciso parar de gravar
  reagir(tela, 'oi', conviteDa(pagina, total));
}

function virar(numero) {
  if (!gravando) calar(); // quem estava se ouvindo parou para olhar outra cena
  abrirCena(numero);
  if (gravando) marcas = marcar(marcas, (Date.now() - comeco) / 1000, pagina);
}

el('anterior').addEventListener('click', () => virar(pagina - 1));
el('seguinte').addEventListener('click', () => {
  if (pagina < historia.trechos.length - 1) virar(pagina + 1);
  else terminar();
});

function mostrarGravando(sim) {
  gravando = sim;
  el('gravar').classList.toggle('gravando', sim);
  el('gravar').textContent = sim ? 'Parar' : som ? 'Gravar de novo' : 'Gravar';
  el('ouvir').hidden = sim || !som;
}

el('gravar').addEventListener('click', async () => {
  if (gravando) {
    pararGravacao();
    return;
  }
  calar();
  esquecer();
  abrirCena(0);
  el('gravar').disabled = true; // enquanto o aparelho pede a permissão
  try {
    const gravado = await gravar(() => {
      el('gravar').disabled = false;
      comeco = Date.now();
      marcas = marcar([], 0, 0);
      mostrarGravando(true);
      reagir(tela, 'oi', 'Estou ouvindo! Conte e vire as cenas.');
    }, LIMITE);
    if (!gravado) return;
    som = URL.createObjectURL(gravado);
    mostrarGravando(false);
    abrirCena(pagina);
    tocarEfeito('acerto');
    reagir(tela, 'feliz', 'Que história! Quer se ouvir?');
    el('ouvir').focus();
  } catch {
    mostrarGravando(false);
    reagir(tela, 'pensa', 'Não consegui usar o microfone. Chame um adulto!');
    falar('voz-falhou');
  } finally {
    el('gravar').disabled = false;
  }
});

el('ouvir').addEventListener('click', async () => {
  const este = som;
  const deuCerto = await acompanhar(este, (agora) => {
    const cena = paginaEm(marcas, agora);
    if (som === este && cena !== pagina) abrirCena(cena);
  });
  document.querySelector('#aviso-voz').hidden = deuCerto;
});

function terminar() {
  calar();
  esquecer();
  mostrarParte('fim');
  reagir(tela, 'feliz', 'Adorei a sua história!');
  tocarEfeito('fim');
  el('convite').focus();
}

el('outra').addEventListener('click', () => {
  iniciarReconto();
  tela.querySelector('h1').focus();
});
// No meio de uma história, "Voltar" leva às outras histórias.
tela.querySelector('.voltar').addEventListener('click', (evento) => {
  if (!historia) return;
  evento.preventDefault();
  if (gravando) descartarGravacao();
  calar();
  iniciarReconto();
  tela.querySelector('h1').focus();
});
