// Tela dos Bilhetes da Bianca: ler um texto da vida real, responder aqui ou no papel e fazer um de
// verdade para alguém. A Bianca agradece, mas não avalia nem corrige a resposta.
import { BILHETES, RESPOSTA_MAXIMA, guardarResposta, lerRespostas } from './bilhetes.js';
import { reagir } from './mascote.js';
import { falar, preparar } from './narracao.js';
import { tocarEfeito } from './sons.js';

const tela = document.querySelector('[data-tela="bilhetes"]');
const el = (nome) => tela.querySelector(`[data-bilhetes="${nome}"]`);
let bilhete = null;

el('resposta').maxLength = RESPOSTA_MAXIMA;

function mostrarParte(qual) {
  for (const parte of ['escolha', 'leitura', 'fim']) el(parte).hidden = parte !== qual;
}

export function mostrarBilhetes() {
  bilhete = null;
  const respostas = lerRespostas();
  mostrarParte('escolha');
  el('lista').replaceChildren(
    ...BILHETES.map((b) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao envelope';
      const tipo = document.createElement('small');
      tipo.textContent = b.tipo;
      const titulo = document.createElement('span');
      titulo.textContent = b.titulo;
      botao.append(tipo, titulo);
      if (respostas[b.id]) {
        const marca = document.createElement('b');
        marca.setAttribute('role', 'img');
        marca.setAttribute('aria-label', 'Já respondi');
        marca.textContent = '✓';
        botao.append(marca);
      }
      botao.addEventListener('click', () => abrir(b));
      return botao;
    }),
  );
  reagir(tela, 'oi', 'Escrevi para você! Escolha um para ler.');
}

function abrir(escolhido) {
  bilhete = escolhido;
  falar(); // cala a instrução
  mostrarParte('leitura');
  el('tipo').textContent = bilhete.tipo;
  el('texto').textContent = bilhete.texto;
  el('pedido').textContent = bilhete.pedido;
  el('resposta').value = lerRespostas()[bilhete.id] ?? bilhete.comeco;
  el('recado').textContent = '';
  preparar(bilhete.id);
  reagir(tela, 'oi', 'Leia com calma. Depois, responda do seu jeito.');
  scrollTo(0, 0);
  el('texto').focus({ preventScroll: true });
}

function terminar(recado) {
  falar(); // cala o bilhete
  mostrarParte('fim');
  el('de-verdade').textContent = bilhete.deVerdade;
  tocarEfeito('acerto');
  reagir(tela, 'feliz', recado);
  el('de-verdade').focus();
}

el('ouvir').addEventListener('click', async () => {
  document.querySelector('#aviso-voz').hidden = await falar(bilhete.id);
});

el('guardar').addEventListener('click', () => {
  const resposta = el('resposta').value;
  // Só a forma da folha, sem nada escrito, ainda não é resposta.
  if (!resposta.trim() || resposta.trim() === bilhete.comeco.trim()) {
    el('recado').textContent = 'Escreva a sua resposta ou escolha responder no papel.';
    el('resposta').focus();
    return;
  }
  if (!guardarResposta(bilhete.id, resposta)) {
    el('recado').textContent = 'Não coube no aparelho. Que tal responder no papel?';
    return;
  }
  terminar('Obrigada por me escrever!');
});
el('papel').addEventListener('click', () => terminar('Boa! No papel, você ainda pode desenhar.'));

function voltarAosBilhetes() {
  mostrarBilhetes();
  tela.querySelector('h1').focus();
}

el('outro').addEventListener('click', voltarAosBilhetes);
tela.querySelector('.voltar').addEventListener('click', (evento) => {
  if (!bilhete) return;
  evento.preventDefault();
  voltarAosBilhetes();
});
