// Os textos da Biblioteca da Bianca, fora as historinhas (js/contos.js). Todo texto novo passa
// pela revisão de um professor.
//
// nivel: a prateleira, de 1 (só sílabas de consoante e vogal) a 5. Os textos do Baú da tradição
// não têm nível. São de autoria desconhecida, passados de boca em boca: ao mexer neles, confira
// uma versão corrente. Os contos da tradição trazem de onde vêm em `origem`.
//
// trechos: [texto, fundo, cena, quem fala nos quadrinhos]. O trecho e a cena seguem o mesmo jeito
// das páginas de js/contos.js, e a quebra de linha vale para poemas e cantigas. capa: o trecho
// que ilustra a lista. Sem fogo, faca nem ida sozinho para a rua: a criança lê sem um adulto.
export const TEXTOS = [
  // ---- prateleira 1: só consoante com vogal
  {
    id: 'poema-1',
    nivel: 1,
    titulo: 'E você?',
    trechos: [
      ['O sapo pula.\nO tatu cava.', 'campo', [['fig-sapo', 8, 6, 34], ['fig-tatu', 54, 6, 38]]],
      ['O pato nada.\nA vaca fala: mu!', 'rio', [['fig-pato', 54, 6, 34], ['fig-vaca', 4, 28, 36]]],
      ['E você?\nDá uma risada!', 'sala', [['capivara-feliz', 30, 6, 44]]],
    ],
    conversa: 'Imite cada bicho para alguém adivinhar!',
  },
  {
    id: 'quadrinho-1',
    nivel: 1,
    titulo: 'Cadê a bola?',
    trechos: [
      ['Cadê a bola?', 'campo', [['fig-gato', 30, 6, 40]], 'gato'],
      ['A bola? Vi na mala!', 'campo', [['fig-rato', 10, 6, 36], ['fig-mala', 56, 4, 32]], 'rato'],
      ['Na mala? Nada, nada…', 'campo', [['fig-gato', 10, 6, 36], ['fig-mala', 56, 4, 32, 'inclina']], 'gato'],
      ['A bola é a cama do sapo!', 'campo', [['fig-bola', 38, 4, 26], ['fig-sapo', 34, 36, 34]], 'rato'],
    ],
    capa: 3,
    conversa: 'Leia de novo e faça a voz de cada bicho!',
  },
  // ---- prateleira 2
  {
    id: 'poema-2',
    nivel: 2,
    titulo: 'Chuva na janela',
    trechos: [
      ['Pinga, pinga, chuva fina,\nna janela da menina.', 'sala', [['fig-janela', 26, 18, 52], ['fig-chuva', 38, 34, 26]]],
      ['Pinga um pingo, pingam dois,\no sol fica para depois.', 'chuva', [['fig-chuva', 30, 40, 38]]],
      ['Se a chuva não quer parar,\nabro um livro para viajar.', 'quarto', [['fig-livro', 32, 8, 38]]],
    ],
    capa: 1,
    conversa: 'O que você gosta de fazer quando chove?',
  },
  {
    id: 'curiosidade-1',
    nivel: 2,
    titulo: 'A capivara',
    trechos: [
      ['A capivara é o maior roedor do mundo.', 'campo', [['capivara-oi', 26, 4, 50]]],
      ['Ela é da mesma turma do rato, só que bem maior!', 'campo', [['fig-rato', 8, 4, 22], ['capivara-feliz', 38, 4, 50]]],
      ['Ela come capim, nada bem e fica vários minutos embaixo da água.', 'rio', [['capivara-feliz', 32, -14, 46]]],
      ['E a Bianca? Ela gosta mesmo é de ler!', 'campo', [['capivara-livro', 28, 2, 48]]],
    ],
    conversa: 'Que outro bicho você quer conhecer? Procure em um livro!',
  },
  {
    id: 'receita-1',
    nivel: 2,
    titulo: 'Banana amassada',
    trechos: [
      ['Você precisa de uma banana, uma colher de aveia e um garfo.', 'sala', [['fig-mesa', 24, 2, 54], ['fig-banana', 38, 48, 28]]],
      ['Lave as mãos e descasque a banana.', 'sala', [['fig-banana', 32, 12, 42]]],
      ['Amasse a banana com o garfo, em um prato.', 'sala', [['fig-prato', 28, 8, 46], ['fig-banana', 38, 24, 24]]],
      ['Misture a aveia. Está pronto!', 'sala', [['fig-prato', 8, 6, 40], ['capivara-feliz', 52, 4, 42]]],
    ],
    conversa: 'Leia a receita para alguém da sua casa e façam juntos!',
  },
  // ---- prateleira 3
  {
    id: 'poema-3',
    nivel: 3,
    titulo: 'A rede da minha avó',
    trechos: [
      ['A rede da minha avó\nvai para lá, vem para cá.', 'campo', [['fig-rede', 18, 6, 62]]],
      ['Cabe o gato, cabe um livro,\ncabe a história que ela contar.', 'campo', [['fig-rede', 4, 4, 50], ['fig-gato', 56, 6, 22], ['fig-livro', 78, 6, 18]]],
      ['Se o sono chegar primeiro,\no livro não vai ligar:', 'noite', [['fig-lua', 60, 54, 26], ['fig-livro', 14, 8, 34]]],
      ['fica aberto no meu peito,\nesperando eu acordar.', 'quarto', [['fig-dormir', 24, 4, 52]]],
    ],
    conversa: 'Onde você mais gosta de ouvir uma história?',
  },
  {
    id: 'quadrinho-2',
    nivel: 3,
    titulo: 'O peixe e a chuva',
    trechos: [
      ['Socorro! Vai chover! Eu vou me molhar todo!', 'chuva', [['fig-peixe', 28, 4, 42]], 'peixe'],
      ['Peixe… você mora dentro da água.', 'chuva', [['fig-sapo', 6, 20, 34], ['fig-peixe', 54, 2, 36]], 'sapo'],
      ['Ah, é mesmo! Então pode chover!', 'chuva', [['fig-peixe', 30, 26, 42, 'inclina']], 'peixe'],
      ['Ei, peixe! Me empresta o seu guarda-chuva?', 'chuva', [['fig-sapo', 32, 14, 38]], 'sapo'],
    ],
    conversa: 'Invente mais um quadrinho: o que o peixe respondeu?',
  },
  {
    id: 'curiosidade-2',
    nivel: 3,
    titulo: 'Por que a pipoca pula?',
    trechos: [
      ['Dentro de cada grão de milho de pipoca mora um pinguinho de água.', 'sala', [['fig-milho', 28, 4, 46]]],
      ['Quando o grão esquenta, a água vira vapor e empurra a casca.', 'sala', [['fig-milho', 10, 4, 36], ['cena-vento', 50, 20, 40]]],
      ['A casca não aguenta e… poc! O grão vira do avesso.', 'sala', [['fig-pipoca', 28, 4, 46]]],
      ['Pipoca é uma palavra do tupi, uma língua dos povos indígenas do Brasil.', 'campo', [['fig-pipoca', 8, 4, 36], ['capivara-livro', 48, 2, 46]]],
    ],
    capa: 2,
    conversa: 'Conte para alguém por que a pipoca pula!',
  },
  {
    id: 'noticia-1',
    nivel: 3,
    titulo: 'Sapo vence corrida de pulos',
    trechos: [
      ['Jornal das Ilhas. O sapo venceu ontem a corrida de pulos da lagoa.', 'rio', [['fig-sapo', 30, 14, 40]]],
      ['O coelho ficou em segundo lugar e deu um abraço no vencedor.', 'campo', [['fig-coelho', 10, 6, 36], ['fig-sapo', 52, 6, 34]]],
      ['“Treinei pulando de folha em folha”, contou o sapo.', 'rio', [['fig-folha', 10, 6, 24], ['fig-folha', 66, 6, 24], ['fig-sapo', 34, 26, 32]]],
      ['No sábado, todos pulam juntos outra vez.', 'campo', [['fig-coelho', 4, 10, 28], ['fig-sapo', 36, 22, 26], ['fig-rato', 66, 8, 28]]],
    ],
    conversa: 'Que notícia da sua casa você contaria no jornal?',
  },
  {
    id: 'receita-2',
    nivel: 3,
    titulo: 'Picolé de suco',
    trechos: [
      ['Você precisa de suco de uva, forminhas e palitos.', 'sala', [['fig-uva', 10, 6, 34], ['fig-picole', 54, 6, 36]]],
      ['Com um adulto, encha as forminhas até quase a borda.', 'sala', [['fig-mesa', 24, 2, 54], ['fig-uva', 40, 48, 24]]],
      ['Ponha um palito em cada uma e leve ao congelador.', 'sala', [['fig-picole', 30, 6, 42]]],
      ['Agora é esperar até amanhã. Que tal ler um livro enquanto isso?', 'quarto', [['capivara-livro', 26, 2, 50]]],
    ],
    conversa: 'De que outra fruta você faria um picolé?',
  },
  // ---- prateleira 4
  {
    id: 'conto-1',
    tipo: 'conto',
    nivel: 4,
    titulo: 'O mais forte do mundo',
    origem: 'Conto popular do Japão',
    trechos: [
      ['Um ratinho queria ser amigo do mais forte do mundo. “Só pode ser o sol!”, pensou ele.', 'campo', [['fig-rato', 10, 6, 32], ['fig-sol', 58, 48, 30]]],
      ['“Eu, não”, disse o sol. “Quando a nuvem passa na minha frente, eu sumo. A nuvem é mais forte.”', 'campo', [['fig-sol', 26, 36, 38], ['fig-nuvem', 46, 34, 40]]],
      ['“Eu, não”, disse a nuvem. “O vento me sopra para onde ele quer.”', 'campo', [['cena-vento', 4, 30, 40], ['fig-nuvem', 52, 38, 40]]],
      ['“Eu, não”, disse o vento. “Posso soprar o dia inteiro, e o muro nem se mexe.”', 'campo', [['cena-vento', 4, 14, 42], ['cena-muro', 50, 4, 46]]],
      ['“Eu, não”, disse o muro. “Tem alguém bem pequeno que rói e faz buracos em mim. Ele mora aqui embaixo.”', 'campo', [['cena-muro', 12, 4, 56], ['fig-rato', 70, 4, 24]]],
      ['O ratinho olhou pelo buraco e viu… outro rato! Os dois riram muito e dividiram um queijo.', 'campo', [['fig-rato', 6, 6, 32], ['fig-queijo', 40, 4, 20], ['fig-rato', 62, 6, 32, 'vira']]],
    ],
    capa: 5,
    conversa: 'Em que você é forte do seu jeito?',
  },
  {
    id: 'poema-4',
    nivel: 4,
    titulo: 'Toda palavra viaja',
    trechos: [
      ['Toda palavra é viagem\npara quem sabe escutar:\numa veio lá da mata,\noutra atravessou o mar.', 'rio', [['fig-tucano', 6, 34, 30], ['fig-jangada', 46, 6, 46]]],
      ['Uma cabe em um bilhete,\noutra mora na canção,\numa pula feito sapo,\noutra dorme no violão.', 'noite', [['fig-violao', 10, 8, 40], ['fig-sapo', 56, 8, 30]]],
      ['Junto uma, junto outra,\nfaço um barco de papel.\nQuem embarca na leitura\nvê o mar e vê o céu.', 'rio', [['cena-barco', 24, 4, 52], ['fig-rato', 38, 36, 24]]],
    ],
    capa: 2,
    conversa: 'Qual é a palavra mais bonita que você conhece?',
  },
  {
    id: 'quadrinho-3',
    nivel: 4,
    titulo: 'O livro mais gostoso',
    trechos: [
      ['Bianca, qual é o livro mais gostoso desta biblioteca?', 'sala', [['fig-rato', 6, 4, 32], ['capivara-livro', 46, 2, 48]], 'rato'],
      ['Gostoso de ler? Todos! Tem de bicho, de planeta, de assombração…', 'sala', [['capivara-feliz', 26, 2, 50]], 'Bianca'],
      ['Ah… Eu estava falando de morder. Com licença, estou com fome.', 'sala', [['fig-livro', 48, 6, 34], ['fig-rato', 12, 6, 36]], 'rato'],
      ['Então leve este aqui: “Cem receitas de queijo”. É para ler, não para roer!', 'sala', [['capivara-oi', 4, 2, 46], ['fig-queijo', 56, 8, 34]], 'Bianca'],
    ],
    conversa: 'Que livro você emprestaria para o rato? Por quê?',
  },
  {
    id: 'curiosidade-3',
    nivel: 4,
    titulo: 'O berimbau',
    trechos: [
      ['O berimbau é um arco de madeira com um arame bem esticado. Nele se amarra uma cabaça, que é um fruto seco e oco. É a cabaça que faz o som crescer.', 'campo', [['fig-berimbau', 26, 4, 50]]],
      ['Quem toca bate no arame com uma vareta. Na mesma mão, balança o caxixi, uma cestinha fechada com sementes dentro.', 'campo', [['fig-berimbau', 10, 4, 46], ['fig-tambor', 60, 6, 28]]],
      ['Na roda de capoeira, o berimbau comanda. Se ele toca devagar, o jogo fica lento. Se toca depressa, o jogo acelera.', 'campo', [['fig-berimbau', 28, 6, 46, 'inclina']]],
      ['A capoeira foi criada no Brasil por africanos escravizados e por seus descendentes. Hoje, a roda de capoeira é patrimônio da humanidade.', 'campo', [['fig-berimbau', 6, 4, 42], ['fig-globo', 56, 8, 34]]],
    ],
    conversa: 'Você já viu uma roda de capoeira? Pergunte a alguém da família.',
  },
  {
    id: 'noticia-2',
    nivel: 4,
    titulo: 'Chega um barco cheio de livros',
    trechos: [
      ['Jornal das Ilhas. Um barco carregado de livros chegou ontem à Ilha das Letras. São contos, poemas, gibis e até um livro sem palavras.', 'rio', [['fig-barco', 24, 6, 54]]],
      ['A fila começou cedo. O jacaré foi o primeiro e saiu com três livros embaixo do braço.', 'campo', [['fig-jacare', 6, 4, 50], ['fig-livro', 60, 6, 28]]],
      ['“Vou ler um deles para o meu vizinho, que ainda está aprendendo”, contou ele.', 'campo', [['fig-jacare', 4, 4, 46], ['fig-tatu', 58, 4, 32]]],
      ['O barco fica até domingo. Para levar um livro emprestado, basta cuidar bem dele e devolver no prazo.', 'rio', [['fig-barco', 6, 6, 48], ['capivara-livro', 56, 2, 42]]],
    ],
    conversa: 'Onde fica a biblioteca mais perto da sua casa?',
  },
  {
    id: 'receita-3',
    nivel: 4,
    titulo: 'Massinha de modelar',
    trechos: [
      ['Você precisa de duas xícaras de farinha de trigo, meia xícara de sal, uma xícara de água e uma colher de óleo.', 'sala', [['fig-mesa', 24, 2, 54], ['fig-prato', 38, 46, 28]]],
      ['Em uma bacia, misture a farinha e o sal. Junte o óleo.', 'sala', [['fig-prato', 26, 6, 50]]],
      ['Ponha a água aos poucos e amasse com as mãos. Se grudar, ponha mais farinha. Se esfarelar, mais um pouquinho de água.', 'sala', [['fig-prato', 8, 6, 42], ['fig-dedo', 56, 8, 32]]],
      ['Agora faça bichos, letras e o seu nome. Guarde em um pote fechado. E atenção: esta receita é para brincar, não para comer!', 'sala', [['capivara-feliz', 4, 2, 44], ['fig-estrela', 54, 12, 32]]],
    ],
    capa: 3,
    conversa: 'Que palavra você vai escrever com a massinha?',
  },
  // ---- prateleira 5
  {
    id: 'conto-2',
    tipo: 'conto',
    nivel: 5,
    titulo: 'A festa no céu',
    origem: 'Conto popular do Brasil',
    trechos: [
      ['Correu pela mata a notícia de uma festa no céu. Só podia ir quem tivesse asas. “Eu também vou!”, disse o sapo. Os outros bichos caíram na risada. Sapo não voa!', 'campo', [['fig-sapo', 8, 4, 32], ['fig-tucano', 58, 36, 32]]],
      ['Mas o sapo teve uma ideia. O urubu ia levar o violão para tocar na festa. Quando ninguém estava olhando, o sapo pulou para dentro dele e ficou quietinho.', 'campo', [['fig-violao', 34, 4, 46], ['fig-sapo', 12, 6, 24]]],
      ['O urubu voou, voou e chegou ao céu reclamando: “Como este violão está pesado hoje!”', 'noite', [['fig-urubu', 8, 26, 44], ['fig-violao', 54, 20, 36]]],
      ['Que festa! O sapo saiu do esconderijo, cantou, dançou e comeu bolo até a lua bocejar. Ninguém entendia como ele tinha chegado lá.', 'noite', [['fig-lua', 60, 54, 24], ['fig-sapo', 12, 10, 34], ['fig-bolo', 52, 8, 28]]],
      ['Na volta, ele entrou de novo no violão. No meio do caminho, o urubu ouviu um ronco. “Tem um sapo no meu violão!” E virou tudo de cabeça para baixo.', 'noite', [['fig-urubu', 8, 40, 40], ['fig-violao', 52, 30, 36, 'tomba']]],
      ['O sapo despencou gritando: “Sai da frente, pedra, senão eu quebro você!”', 'noite', [['fig-sapo', 36, 34, 30, 'tomba'], ['fig-estrela', 8, 56, 16]]],
      ['Ele caiu de barriga no chão, mas ficou bom. Só a pele é que ficou toda manchada. E é por isso, conta o povo, que o sapo tem aquelas manchas até hoje.', 'campo', [['fig-sapo', 28, 4, 46]]],
    ],
    capa: 3,
    conversa: 'Conte esta história para alguém, do seu jeito. Quem conta um conto aumenta um ponto!',
  },
  {
    id: 'conto-3',
    tipo: 'conto',
    nivel: 5,
    titulo: 'Anansi e o baú de histórias',
    origem: 'Conto do povo axânti, de Gana, na África',
    trechos: [
      ['Contam em Gana, na África, que no começo do mundo ninguém tinha histórias. Todas ficavam trancadas em um baú, na casa do rei do céu.', 'noite', [['fig-bau', 32, 30, 36], ['fig-estrela', 10, 58, 16], ['fig-estrela', 74, 60, 14]]],
      ['Anansi, a aranha, subiu pelo próprio fio e pediu o baú. O rei riu: “Só se você me trouxer a cobra mais comprida e as abelhas mais bravas da mata!”', 'noite', [['fig-aranha', 30, 34, 38], ['fig-lua', 72, 58, 20]]],
      ['Anansi pegou uma vara e disse à cobra: “Aposto que esta vara é mais comprida do que você.” “Nunca!”, respondeu a cobra, e se esticou ao lado dela. Zás! Anansi passou o fio e prendeu as duas.', 'campo', [['fig-cobra', 8, 4, 44], ['fig-aranha', 58, 24, 34]]],
      ['Depois, ela molhou as folhas e gritou: “Abelhas, está chovendo! Entrem nesta cabaça, para não molhar as asas!” As abelhas entraram, e Anansi fechou a tampa.', 'chuva', [['fig-abelha', 8, 24, 30], ['fig-abelha', 34, 48, 22], ['fig-aranha', 58, 18, 34]]],
      ['O rei do céu ficou admirado. “Você é tão pequena e venceu usando a cabeça! O baú é seu.” A cobra e as abelhas voltaram para a mata.', 'noite', [['fig-aranha', 8, 18, 38], ['fig-bau', 54, 16, 36]]],
      ['Anansi abriu a tampa, e as histórias se espalharam por todos os cantos do mundo. Uma delas veio parar aqui, e você acabou de ler.', 'espaco', [['cena-terra', 52, 8, 40], ['fig-livro', 12, 28, 32]]],
    ],
    conversa: 'Se você abrisse o baú, que história gostaria de achar?',
  },
  {
    id: 'curiosidade-4',
    nivel: 5,
    titulo: 'O tatu que vira bola',
    trechos: [
      ['Quando um tatu sente perigo, quase sempre corre para um buraco. O tatu-bola faz diferente: ele encaixa a cabeça e o rabo, e o casco se fecha como uma bola.', 'campo', [['fig-tatu', 6, 4, 46], ['fig-bola', 62, 8, 24]]],
      ['Fechado assim, ele fica muito difícil de morder. Quando o perigo vai embora, o tatu-bola abre uma frestinha, espia e só então sai andando.', 'campo', [['fig-tatu', 28, 4, 50]]],
      ['No Brasil vivem dois tipos de tatu-bola. Um deles, o tatu-bola-do-nordeste, só existe aqui: mora na Caatinga e em partes do Cerrado. À noite, ele procura cupins e frutos para comer.', 'noite', [['fig-tatu', 22, 6, 46], ['fig-lua', 72, 58, 20]]],
      ['O tatu-bola corre risco de desaparecer, porque a mata onde ele vive está diminuindo e porque ainda há quem o cace. Quem cuida da mata cuida do tatu.', 'campo', [['fig-tatu', 6, 4, 42], ['fig-planta', 60, 6, 32]]],
    ],
    conversa: 'Que ideia você daria para proteger o tatu-bola?',
  },
  {
    id: 'curiosidade-5',
    nivel: 5,
    titulo: 'Uma folha, muitos bichos',
    trechos: [
      ['Origami é a arte japonesa de dobrar papel. Em japonês, “ori” é dobrar, e “kami” é papel. Sem cola e sem tesoura, uma folha quadrada vira barco, sapo ou passarinho.', 'sala', [['fig-origami', 28, 6, 46]]],
      ['A dobra mais famosa é o tsuru, uma ave de pernas compridas. No Japão, muita gente dá um tsuru de presente para desejar saúde e vida longa.', 'campo', [['fig-origami', 26, 26, 48]]],
      ['Muitas famílias japonesas vieram morar no Brasil há mais de cem anos. Elas trouxeram o origami, o caqui e muitas histórias, e hoje tudo isso também faz parte daqui.', 'rio', [['fig-barco', 4, 6, 46], ['fig-caqui', 58, 8, 30]]],
      ['Quer experimentar? Peça a um adulto para imprimir um livrinho de dobrar. Com uma folha só, você faz um livro de oito páginas.', 'sala', [['capivara-livro', 26, 2, 50]]],
    ],
    conversa: 'Que bicho você quer aprender a dobrar?',
  },
  {
    id: 'noticia-3',
    nivel: 5,
    titulo: 'Chuva estraga piquenique e salva a tarde',
    trechos: [
      ['Jornal das Ilhas. A previsão dizia sol, mas a chuva chegou antes do lanche e molhou a toalha do piquenique da Ilha das Histórias. Os convidados correram para o castelo do leão.', 'chuva', [['fig-castelo', 48, 14, 46], ['fig-zebra', 6, 6, 36]]],
      ['Sem poder brincar lá fora, o macaco teve uma ideia: cada convidado leria uma página em voz alta. O livro tinha sessenta páginas.', 'castelo', [['fig-macaco', 8, 6, 36], ['fig-livro', 54, 8, 32]]],
      ['Ninguém quis ir embora antes do fim. A chuva parou às quatro da tarde, mas só a aranha percebeu. E ficou quieta, porque queria saber o final.', 'castelo', [['fig-leao', 6, 4, 34], ['fig-aranha', 62, 46, 28]]],
      ['“O próximo piquenique vai ser em um dia de chuva”, prometeu a zebra. Quem quiser ir deve levar uma almofada e um livro.', 'castelo', [['fig-zebra', 6, 4, 40], ['fig-almofada', 54, 6, 34]]],
    ],
    capa: 1,
    conversa: 'Já aconteceu de um plano dar errado e o dia ficar melhor?',
  },
  // ---- Baú da tradição
  {
    id: 'parlenda-1',
    titulo: 'Um, dois, feijão com arroz',
    trechos: [
      ['Um, dois,\nfeijão com arroz.\nTrês, quatro,\nfeijão no prato.', 'sala', [['fig-prato', 26, 8, 50]]],
      ['Cinco, seis,\nfeijão inglês.\nSete, oito,\ncomer biscoito.\nNove, dez,\ncomer pastéis.', 'sala', [['fig-mesa', 22, 2, 56], ['fig-prato', 36, 46, 30]]],
    ],
    conversa: 'Bata uma palma em cada número!',
  },
  {
    id: 'parlenda-2',
    titulo: 'Corre, cutia',
    trechos: [
      ['Corre, cutia,\nna casa da tia.\nCorre, cipó,\nna casa da avó.', 'campo', [['fig-casa', 6, 8, 42], ['fig-vovo', 54, 6, 34]]],
      ['Lencinho na mão\ncaiu no chão.\nMoça bonita\ndo meu coração.', 'campo', [['fig-vovo', 30, 6, 40]]],
    ],
    conversa: 'Brinquem em roda: um corre por fora e deixa o lencinho atrás de alguém!',
  },
  {
    id: 'parlenda-3',
    titulo: 'Cadê o toucinho?',
    trechos: [
      ['Cadê o toucinho que estava aqui?\nO gato comeu.', 'sala', [['fig-gato', 28, 6, 44]]],
      ['Cadê o gato?\nFoi para o mato.\nCadê o mato?\nO fogo queimou.', 'campo', [['fig-gato', 8, 6, 34], ['fig-planta', 56, 6, 34]]],
      ['Cadê o fogo?\nA água apagou.\nCadê a água?\nO boi bebeu.', 'chuva', [['fig-chuva', 30, 38, 40]]],
      ['Cadê o boi?\nFoi carregar trigo.\nCadê o trigo?\nA galinha espalhou.\nCadê a galinha?\nFoi botar ovo.', 'campo', [['fig-galinha', 8, 6, 42], ['fig-ovo', 60, 6, 24]]],
    ],
    conversa: 'Um pergunta, e o outro responde. Depois, troquem!',
  },
  {
    id: 'parlenda-4',
    titulo: 'Batatinha quando nasce',
    trechos: [
      ['Batatinha quando nasce\nespalha a rama pelo chão.', 'campo', [['fig-planta', 28, 4, 46]]],
      ['Menininha quando dorme\npõe a mão no coração.', 'quarto', [['fig-dormir', 24, 4, 52]]],
    ],
    conversa: 'Aprenda de cor e recite para alguém!',
  },
  {
    id: 'travalingua-1',
    titulo: 'O rato e o rei',
    trechos: [
      ['O rato roeu a roupa\ndo rei de Roma.', 'castelo', [['fig-rato', 26, 6, 46]]],
      ['A rainha, com raiva,\nresolveu remendar.', 'castelo', [['fig-rato', 8, 6, 30], ['fig-chapeu', 48, 10, 38]]],
    ],
    conversa: 'Leia devagar. Depois, três vezes sem parar!',
  },
  {
    id: 'travalingua-2',
    titulo: 'Três tigres',
    trechos: [['Três pratos de trigo\npara três tigres tristes.', 'sala', [['fig-tigre', 2, 6, 32], ['fig-tigre', 34, 6, 32], ['fig-tigre', 66, 6, 32]]]],
    conversa: 'Quem consegue sem rir?',
  },
  {
    id: 'travalingua-3',
    titulo: 'A aranha e a rã',
    trechos: [
      ['A aranha arranha a rã.\nA rã arranha a aranha.', 'campo', [['fig-aranha', 6, 10, 40], ['fig-sapo', 54, 6, 36]]],
      ['Nem a aranha arranha a rã,\nnem a rã arranha a aranha.', 'campo', [['fig-sapo', 6, 6, 36], ['fig-aranha', 54, 10, 40]]],
    ],
    conversa: 'Leia devagar. Depois, um pouquinho mais depressa!',
  },
  {
    id: 'travalingua-4',
    titulo: 'O tempo e o tempo',
    trechos: [
      ['O tempo perguntou ao tempo\nquanto tempo o tempo tem.', 'campo', [['fig-sol', 30, 36, 38]]],
      ['O tempo respondeu ao tempo\nque o tempo tem tanto tempo\nquanto tempo o tempo tem.', 'noite', [['fig-lua', 30, 36, 38]]],
    ],
    conversa: 'Respire fundo e tente de uma vez só!',
  },
  {
    id: 'adivinha-1',
    titulo: 'Adivinhas da cozinha',
    trechos: [
      ['O que é, o que é?\nTem asa, mas não voa.\nTem bico, mas não bica.', 'sala', [['capivara-pensa', 28, 2, 46]]],
      ['O bule!', 'sala', [['fig-bule', 28, 6, 46]]],
      ['O que é, o que é?\nDá um pulo no ar\ne se veste de noiva.', 'sala', [['capivara-pensa', 28, 2, 46]]],
      ['A pipoca!', 'sala', [['fig-pipoca', 28, 6, 46]]],
      ['O que é, o que é?\nTem coroa, mas não é rei.\nTem casca, mas não é árvore.', 'sala', [['capivara-pensa', 28, 2, 46]]],
      ['O abacaxi!', 'sala', [['fig-abacaxi', 28, 6, 46]]],
    ],
    conversa: 'Faça estas adivinhas para alguém!',
  },
  {
    id: 'adivinha-2',
    titulo: 'Adivinhas do quintal',
    trechos: [
      ['O que é, o que é?\nCai em pé\ne corre deitada.', 'campo', [['capivara-pensa', 28, 2, 46]]],
      ['A chuva!', 'chuva', [['fig-chuva', 28, 30, 44]]],
      ['O que é, o que é?\nQuanto mais se tira,\nmaior fica.', 'campo', [['capivara-pensa', 28, 2, 46]]],
      ['O buraco! O tatu sabe disso muito bem!', 'campo', [['fig-tatu', 26, 6, 50]]],
      ['O que é, o que é?\nTem quatro pernas,\nmas não sai do lugar.', 'sala', [['capivara-pensa', 28, 2, 46]]],
      ['A mesa!', 'sala', [['fig-mesa', 24, 4, 54]]],
    ],
    conversa: 'Invente uma adivinha nova e escreva no papel!',
  },
  {
    id: 'cantiga-1',
    titulo: 'Ciranda, cirandinha',
    trechos: [
      ['Ciranda, cirandinha,\nvamos todos cirandar!\nVamos dar a meia-volta,\nvolta e meia vamos dar.', 'campo', [['capivara-feliz', 26, 4, 50]]],
      ['O anel que tu me deste\nera vidro e se quebrou.\nO amor que tu me tinhas\nera pouco e se acabou.', 'campo', [['fig-anel', 28, 8, 44]]],
    ],
    conversa: 'Chame a família, façam uma roda e cantem!',
  },
  {
    id: 'cantiga-2',
    titulo: 'O sapo não lava o pé',
    trechos: [
      ['O sapo não lava o pé.\nNão lava porque não quer.', 'rio', [['fig-sapo', 28, 14, 42]]],
      ['Ele mora lá na lagoa\ne não lava o pé\nporque não quer.\nMas que chulé!', 'rio', [['fig-sapo', 8, 14, 34], ['capivara-pensa', 50, 2, 44]]],
    ],
    conversa: 'Cante de novo trocando todas as vogais por A!',
  },
  {
    id: 'cantiga-3',
    titulo: 'Peixe vivo',
    trechos: [
      ['Como pode um peixe vivo\nviver fora da água fria?', 'rio', [['fig-peixe', 28, 4, 46]]],
      ['Como poderei viver\nsem a tua companhia?', 'rio', [['fig-peixe', 6, 4, 40], ['fig-peixe', 52, 4, 40, 'vira']]],
    ],
    conversa: 'Pergunte a alguém mais velho se conhece esta cantiga!',
  },
  {
    id: 'cantiga-4',
    titulo: 'A canoa virou',
    trechos: [
      ['A canoa virou,\npor deixarem ela virar.\nFoi por causa da Bianca,\nque não soube remar.', 'rio', [['cena-barco', 8, 2, 46, 'tomba'], ['capivara-oi', 54, -8, 40]]],
      ['Se eu fosse um peixinho\ne soubesse nadar,\neu tirava a Bianca\ndo fundo do mar.', 'rio', [['fig-peixe', 6, 4, 36], ['capivara-feliz', 48, -6, 44]]],
    ],
    conversa: 'Cante de novo com o nome de quem está perto de você!',
  },
].map(({ trechos, capa = 0, ...texto }) => ({
  tipo: texto.id.split('-')[0],
  capa,
  ...texto,
  // O nome da gravação de cada trecho, da Bianca ou da família.
  trechos: trechos.map(([escrito, fundo, cena, quem], n) => ({
    texto: escrito, fundo, cena, audio: `${texto.id}-${n + 1}`, ...(quem && { quem }),
  })),
}));
