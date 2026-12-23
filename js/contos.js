// As historinhas da Ilha das Histórias, das mais fáceis às mais longas. Depois de mudar um
// texto, gere a narração com ferramentas/gerar_audios.py, que também marca o tempo de cada
// palavra em js/tempos.js.
//
// perguntas: sobre um fato; toda resposta é uma palavra de js/conteudo.js, e cada leitura traz
// uma delas. porque: a resposta é uma frase, e nem sempre está escrita na história. ordem: as
// páginas (a primeira é 0) que a criança põe em ordem. capa: a página que ilustra a capa do
// livrinho de dobrar.
//
// cena: [desenho, esquerda, base, largura, efeito], em porcentagem do quadro. O desenho é um
// arquivo de img/. Efeitos: 'vira' (espelha), 'tomba' (de cabeça para baixo), 'inclina'.
export const CONTOS = [
  {
    titulo: 'O ovo da galinha',
    capa: 1,
    paginas: [
      { texto: 'A galinha fez um ninho.', fundo: 'campo', cena: [['cena-ninho', 14, 2, 32], ['fig-galinha', 48, 6, 36]] },
      { texto: 'No ninho tem um ovo grande.', fundo: 'campo', cena: [['fig-ovo', 39, 25, 23], ['cena-ninho', 31, 2, 38]] },
      { texto: 'O galo olha o ovo e canta: cocoricó!', fundo: 'campo', cena: [['fig-ovo', 17, 22, 19], ['cena-ninho', 10, 2, 33], ['fig-galo', 52, 6, 38]] },
      { texto: 'Crec, crec! O ovo abriu!', fundo: 'campo', cena: [['cena-casca', 37, 24, 27], ['cena-ninho', 31, 2, 38]] },
      { texto: 'Saiu um pato! A galinha deu um beijo nele.', fundo: 'campo', cena: [['cena-patinho', 18, 5, 24], ['fig-galinha', 46, 6, 38]] },
    ],
    perguntas: [
      { frase: 'Quem fez o ninho?', certa: 'galinha', erradas: ['foca', 'tucano'] },
      { frase: 'O que saiu do ovo?', certa: 'pato', erradas: ['galo', 'tatu'] },
    ],
    porque: { frase: 'Por que a galinha deu um beijo no pato?', certa: 'Porque ela gostou dele.', erradas: ['Porque ela estava com sono.', 'Porque ele fez um bolo.'] },
    ordem: [0, 2, 4],
  },
  {
    titulo: 'O bolo da Bianca',
    capa: 1,
    paginas: [
      { texto: 'Bianca fez um bolo de banana.', fundo: 'sala', cena: [['capivara-feliz', 8, 5, 38], ['fig-mesa', 54, 3, 38], ['fig-bolo', 63, 38, 21], ['fig-banana', 86, 8, 12]] },
      { texto: 'Ela pôs o bolo na janela.', fundo: 'sala', cena: [['fig-janela', 50, 20, 46], ['fig-bolo', 61, 28, 23], ['capivara-oi', 8, 5, 38]] },
      { texto: 'O tucano sentiu o cheiro e chegou.', fundo: 'sala', cena: [['fig-janela', 6, 20, 46], ['fig-bolo', 17, 28, 23], ['fig-tucano', 57, 26, 34, 'vira']] },
      { texto: 'O tatu também chegou, bem devagar.', fundo: 'sala', cena: [['fig-tatu', 50, 3, 34], ['fig-tucano', 12, 22, 34], ['fig-bolo', 82, 6, 16]] },
      { texto: 'Bianca deu bolo para todos. Que festa boa!', fundo: 'sala', cena: [['fig-tucano', 2, 30, 28], ['capivara-feliz', 30, 8, 36], ['fig-tatu', 68, 3, 30], ['fig-bolo', 20, 2, 18]] },
    ],
    perguntas: [
      { frase: 'De que fruta era o bolo?', certa: 'banana', erradas: ['maçã', 'limão'] },
      { frase: 'Onde Bianca pôs o bolo?', certa: 'janela', erradas: ['cama', 'barco'] },
    ],
    porque: { frase: 'Por que o tucano foi até a janela?', certa: 'Porque sentiu o cheiro do bolo.', erradas: ['Porque queria dormir.', 'Porque perdeu o chapéu.'] },
    ordem: [0, 2, 4],
  },
  {
    titulo: 'O barco do rato',
    capa: 1,
    paginas: [
      { texto: 'O rato fez um barco com uma folha.', fundo: 'rio', cena: [['fig-rato', 14, 14, 32], ['fig-folha', 54, 14, 30]] },
      { texto: 'Ele foi passear no rio.', fundo: 'rio', cena: [['fig-rato', 38, 24, 25], ['cena-barco', 30, 0, 42]] },
      { texto: 'Caiu uma chuva forte, e o barco virou!', fundo: 'chuva', cena: [['cena-barco', 12, 0, 36, 'tomba'], ['fig-rato', 56, 6, 26, 'inclina']] },
      { texto: 'Um peixe levou o rato até a ilha.', fundo: 'rio', cena: [['fig-ilha', 2, 18, 38], ['fig-peixe', 50, 2, 36], ['fig-rato', 56, 34, 23]] },
      { texto: 'O rato deu um abraço no peixe. Agora eles são amigos.', fundo: 'rio', cena: [['fig-peixe', 48, 12, 36], ['fig-rato', 20, 14, 31]] },
    ],
    perguntas: [
      { frase: 'Com o que o rato fez o barco?', certa: 'folha', erradas: ['livro', 'osso'] },
      { frase: 'Quem ajudou o rato?', certa: 'peixe', erradas: ['gato', 'leão'] },
    ],
    porque: { frase: 'Por que o barco virou?', certa: 'Porque caiu uma chuva forte.', erradas: ['Porque o peixe empurrou.', 'Porque o rato dormiu.'] },
    ordem: [0, 2, 3],
  },
  {
    titulo: 'A estrela no lago',
    capa: 0,
    paginas: [
      { texto: 'De noite, o sapo viu uma estrela no lago.', fundo: 'noite', cena: [['fig-sapo', 6, 24, 27], ['fig-estrela', 50, 6, 20]] },
      { texto: 'Ele pulou na água para pegar a estrela.', fundo: 'noite', cena: [['fig-sapo', 28, 34, 27, 'inclina'], ['fig-estrela', 56, 6, 20]] },
      { texto: 'Mas a estrela sumiu, e o sapo ficou triste.', fundo: 'noite', cena: [['cena-sapo-triste', 36, 8, 28]] },
      { texto: 'O tatu falou: olhe para o céu!', fundo: 'noite', cena: [['cena-sapo-triste', 14, 8, 27], ['fig-tatu', 64, 33, 30], ['fig-estrela', 40, 66, 14]] },
      { texto: 'A estrela estava lá no alto, brilhando ao lado da lua.', fundo: 'noite', cena: [['fig-lua', 44, 56, 24], ['fig-estrela', 22, 60, 18], ['fig-sapo', 8, 6, 25], ['fig-tatu', 68, 30, 28]] },
    ],
    perguntas: [
      { frase: 'O que o sapo viu no lago?', certa: 'estrela', erradas: ['navio', 'bola'] },
      { frase: 'Quem falou para olhar o céu?', certa: 'tatu', erradas: ['leão', 'galinha'] },
    ],
    porque: { frase: 'Por que o sapo não pegou a estrela?', certa: 'Porque ela estava no céu.', erradas: ['Porque o tatu pegou primeiro.', 'Porque ele não sabia nadar.'] },
    ordem: [0, 2, 4],
  },
  {
    titulo: 'A chave do leão',
    capa: 0,
    paginas: [
      { texto: 'O leão morava em um castelo. Um dia, ele perdeu a chave.', fundo: 'campo', cena: [['fig-castelo', 44, 14, 48], ['fig-leao', 10, 4, 34]] },
      { texto: 'Ele procurou na mala, na mesa e até na cama. Nada!', fundo: 'castelo', cena: [['fig-cama', 62, 14, 34], ['fig-mesa', 34, 10, 28], ['fig-mala', 2, 2, 22], ['fig-leao', 18, 22, 26]] },
      { texto: 'A aranha desceu pelo fio e disse: olhe no seu chapéu!', fundo: 'castelo', cena: [['fig-leao', 12, 4, 36], ['fig-chapeu', 16, 46, 28], ['fig-aranha', 62, 54, 26]] },
      { texto: 'O leão tirou o chapéu, e a chave caiu no chão.', fundo: 'castelo', cena: [['fig-leao', 10, 8, 36], ['fig-chapeu', 58, 40, 30, 'tomba'], ['fig-chave', 62, 4, 22]] },
      { texto: 'Ele riu muito e convidou a aranha para um lanche.', fundo: 'castelo', cena: [['fig-mesa', 34, 2, 34], ['fig-torta', 42, 36, 18], ['fig-leao', 2, 6, 34], ['fig-aranha', 70, 40, 26]] },
    ],
    perguntas: [
      { frase: 'O que o leão perdeu?', certa: 'chave', erradas: ['sapato', 'dado'] },
      { frase: 'Onde estava a chave?', certa: 'chapéu', erradas: ['mala', 'cama'] },
    ],
    porque: { frase: 'Por que o leão não achava a chave?', certa: 'Porque ela estava no chapéu.', erradas: ['Porque a aranha levou.', 'Porque ela caiu no rio.'] },
    ordem: [1, 2, 3],
  },
  {
    titulo: 'O foguete do macaco',
    capa: 1,
    paginas: [
      { texto: 'O macaco queria conhecer a lua. Ele achou uma caixa e teve uma ideia.', fundo: 'quarto', cena: [['fig-macaco', 12, 6, 34], ['cena-caixa', 52, 4, 32]] },
      { texto: 'Três, dois, um! A caixa virou um foguete e subiu.', fundo: 'espaco', cena: [['fig-foguete', 34, 12, 40, 'inclina'], ['cena-terra', 4, 0, 24]] },
      { texto: 'Na lua, o macaco abriu a mala e comeu uma banana.', fundo: 'lua', cena: [['fig-macaco', 14, 14, 34], ['fig-mala', 52, 10, 24], ['fig-banana', 76, 16, 16]] },
      { texto: 'De lá, ele viu a Terra, azul e redonda como uma bola.', fundo: 'lua', cena: [['cena-terra', 56, 46, 28], ['fig-macaco', 14, 10, 34]] },
      { texto: 'Hora de dormir, disse a mãe. O macaco guardou a caixa e foi para a cama.', fundo: 'quarto', cena: [['fig-cama', 6, 8, 44], ['fig-macaco', 11, 30, 18], ['cena-caixa', 62, 4, 26]] },
    ],
    perguntas: [
      { frase: 'O que o macaco queria conhecer?', certa: 'lua', erradas: ['ilha', 'igreja'] },
      { frase: 'O que o macaco comeu?', certa: 'banana', erradas: ['pipoca', 'torta'] },
    ],
    porque: { frase: 'Como o macaco foi até a lua?', certa: 'Brincando com uma caixa.', erradas: ['Voando de avião.', 'Andando de carro.'] },
    ordem: [0, 2, 4],
  },
].map((conto, i) => {
  const id = `historia-${i + 1}`;
  return {
    ...conto,
    id,
    paginas: conto.paginas.map((p, n) => ({ ...p, audio: `${id}-${n + 1}` })),
    perguntas: conto.perguntas.map((p, n) => ({ ...p, audio: `${id}-p${n + 1}` })),
    porque: { ...conto.porque, audio: `${id}-p3` },
  };
});

// Um fato, um porquê e a ordem do que aconteceu. Quem relê pode encontrar outro fato.
export function perguntasDaVez({ perguntas, porque, ordem }, sortear = Math.random) {
  return [
    { ...perguntas[Math.floor(sortear() * perguntas.length)], tipo: 'figura' },
    { ...porque, tipo: 'texto' },
    { frase: 'Toque nas cenas na ordem da história!', audio: 'ordem-historia', paginas: ordem, tipo: 'ordem' },
  ];
}

export const palavrasDe = (texto) => texto.split(' ');

// Qual palavra está sendo falada, pelo começo de cada uma. -1 antes da primeira.
export function palavraEm(tempos, agora) {
  return tempos.findLastIndex((comeco) => comeco <= agora);
}
