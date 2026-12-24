// O mapa das ilhas: a trilha que a criança segue.
import { lerCaminho, liberadasDaVez, passoDaVez } from './caminho.js';
import { PALAVRAS } from './conteudo.js';
import { criarEstrelas } from './fim.js';
import { lerFormatura } from './formatura.js';
import { idadeDe, lerJogadores } from './jogadores.js';
import { reagir } from './mascote.js';
import { lerFases, lerPalavras } from './progresso.js';
import { ILHAS, faseAberta, faseAtual } from './trilha.js';

const tela = document.querySelector('[data-tela="mapa"]');
const PEQUENOS = 5; // anos: até aqui, o mapa mostra menos lugares de cada vez

function criar(marca, classe, atributos = {}) {
  const novo = document.createElement(marca);
  novo.className = classe;
  for (const [nome, valor] of Object.entries(atributos)) novo.setAttribute(nome, valor);
  return novo;
}

function criarFase(fase, estrelas, atual, liberadas) {
  const feitas = estrelas[fase.id] ?? 0;
  const nome = `${fase.ilha}, fase ${fase.numero}`;
  const aberta = faseAberta(fase, estrelas, liberadas);
  const lugar = aberta
    ? criar('a', 'fase', { href: `#${fase.id}`, 'aria-label': `${nome}, ${feitas} de 3 estrelas` })
    : criar('button', 'fase trancada', {
        type: 'button',
        'aria-label': `${nome}, trancada`,
        'data-falar': 'fase-trancada',
        'data-recado': 'Termine a fase anterior primeiro!',
        'data-humor': 'pensa',
      });
  lugar.classList.toggle('atual', fase === atual);
  const numero = criar('span', 'numero');
  numero.textContent = fase.numero;
  const fileira = criar('span', 'estrelas');
  if (aberta) fileira.append(...criarEstrelas(feitas));
  lugar.append(numero, fileira);
  return lugar;
}

function criarIlha(ilha, estrelas, atual, liberadas) {
  const item = criar('li', 'ilha');
  const titulo = criar('h2', '');
  titulo.textContent = ilha.nome;
  const desenho = criar('div', 'desenho');
  desenho.append(criar('img', 'terra', { src: `img/ilha-${ilha.id}.svg`, alt: '' }));
  if (ilha.fases.includes(atual)) desenho.append(criar('img', 'aqui', { src: 'img/capivara-feliz.svg', alt: '' }));
  const fases = criar('div', 'fases');
  fases.append(...ilha.fases.map((f) => criarFase(f, estrelas, atual, liberadas)));
  item.append(desenho, titulo, fases);
  return item;
}

// A sugestão da Bianca para agora: um toque só, para quem ainda não sabe escolher no mapa.
const nomes = (fase) =>
  fase.itens
    .slice(0, 3)
    .map((item) => (item.alvo ?? item.palavras?.[0] ?? item).palavra.toLowerCase())
    .join(', ');
const SUGESTOES = {
  sondagem: () => ['#sondagem', 'capivara-feliz', 'Brincar com a Bianca', 'Ela descobre por onde você começa.'],
  treino: (fase) => ['#treino', 'capivara-pensa', 'Vamos treinar de novo?', nomes(fase)],
  revisao: (fase) => ['#rever', 'capivara-pensa', 'Você ainda lembra?', nomes(fase)],
  historia: (fase) => [`#${fase.id}`, 'capivara-livro', `Ler: ${fase.conto.titulo}`, 'Esta história você já consegue ler!'],
  fase: (fase) => [`#${fase.id}`, 'capivara-feliz', 'Continuar', `${fase.ilha}, fase ${fase.numero}`],
  formado: () => ['#livro', 'capivara-livro', 'Que livro você vai ler hoje?', 'Você já lê por conta própria. O jogo continua aqui, se quiser.'],
  livre: () => ['#livro', 'capivara-livro', 'Você fez todas as fases!', 'Agora é a vez dos livros.'],
};

function criarSugestao({ tipo, fase }) {
  const [endereco, desenho, titulo, detalhe] = SUGESTOES[tipo](fase);
  const forte = criar('strong', '');
  forte.textContent = titulo;
  const pequeno = criar('small', '');
  pequeno.textContent = detalhe;
  const texto = criar('span', '');
  texto.append(forte, pequeno);
  const lugar = criar('a', 'sugestao', { href: endereco });
  lugar.append(criar('img', '', { src: `img/${desenho}.svg`, alt: '' }), texto);
  return lugar;
}

export function mostrarMapa() {
  const estrelas = lerFases();
  const liberadas = liberadasDaVez();
  const passo = passoDaVez();
  const idade = idadeDe(lerJogadores().atual);
  const atual = faseAtual(estrelas, idade, lerCaminho().inicio);
  tela.querySelector('[data-mais-lugares]').open = !(idade <= PEQUENOS);
  tela.querySelector('[data-sugestao]').replaceChildren(criarSugestao(lerFormatura() ? { tipo: 'formado' } : passo));
  tela.querySelector('[data-ilhas]').replaceChildren(...ILHAS.map((i) => criarIlha(i, estrelas, atual, liberadas)));
  const ganhas = Object.values(lerPalavras()).filter((p) => p.figurinha).length;
  tela.querySelector('[data-figurinhas]').textContent = `${ganhas}/${PALAVRAS.length}`;
  reagir(tela, 'oi', 'Para onde vamos hoje? Toque em um número!');
}
