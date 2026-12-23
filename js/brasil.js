// "Palavras do Brasil": de onde vêm algumas palavras e como a mesma coisa muda de nome de um
// lugar para outro.
//
// Origens e formas antigas: dicionário Michaelis (michaelis.uol.com.br), conferido em dezembro
// de 2026. Deixamos de fora as que ele dá como desconhecidas ou incertas, como banana e cafuné.
// Nomes por região: Atlas Linguístico do Brasil (tangerina, pipa, bola de gude, macaxeira),
// Michaelis (jerimum, bolita, ximbra, guri, curumim) e fontes de divulgação (semáforo, geladinho
// e amarelinha). Ninguém fala de um jeito só em um estado inteiro, por isso "muita gente".
export const LINGUAS = [
  { id: 'indigena', nome: 'Dos povos indígenas', nota: 'Do tupi, falado no Brasil há muito tempo.' },
  { id: 'africa', nome: 'Da África', nota: 'Do quimbundo e do quicongo, línguas de Angola e do Congo.' },
  { id: 'asia', nome: 'Da Ásia', nota: 'Vieram de navio, de muito longe.' },
  { id: 'arabe', nome: 'Do árabe', nota: 'Chegaram a Portugal antes de chegar ao Brasil.' },
  { id: 'outras', nome: 'De outros cantos', nota: 'Até a neve e o teatro nos deram palavras.' },
];

export const ORIGENS = [
  ['indigena', 'pipoca', 'fig-pipoca', 'pipóka', 'Em tupi, o nome já lembrava a pele do milho que estoura.'],
  ['indigena', 'jacaré', 'fig-jacare', 'iakaré', 'O jacaré já era quase jacaré em tupi.'],
  ['indigena', 'capivara', 'capivara-oi', 'kapii-wára', 'Quer dizer comedora de capim. A Bianca concorda!'],
  ['indigena', 'abacaxi', 'fig-abacaxi', 'ywa-katí', 'Quer dizer fruta cheirosa.'],
  ['indigena', 'tatu', 'fig-tatu', 'tatú', 'Este nome não mudou quase nada.'],
  ['indigena', 'açaí', 'fig-acai', 'ywa-saí', 'O açaí cresce em cachos, no alto da palmeira.'],
  ['indigena', 'caju', 'fig-caju', 'akaiú', 'A castanha do caju fica do lado de fora.'],
  ['indigena', 'peteca', 'fig-peteca', 'petéka', 'Bata com a palma da mão e não deixe cair!'],
  ['africa', 'caçula', 'fig-bebe', 'kasule', 'O caçula é o filho mais novo da família.'],
  ['africa', 'cochilar', 'fig-dormir', 'koxila', 'Depois do almoço, dá vontade de cochilar.'],
  ['africa', 'macaco', 'fig-macaco', 'makaku', 'Veio do quicongo, pulando de galho em galho.'],
  ['africa', 'fubá', 'fig-fuba', 'fuba', 'Com fubá a gente faz bolo e angu.'],
  ['africa', 'marimbondo', 'fig-marimbondo', 'marimbondo', 'Se achar a casa do marimbondo, não mexa!'],
  ['africa', 'berimbau', 'fig-berimbau', 'mbirimbau', 'O berimbau comanda a roda de capoeira.'],
  ['asia', 'chá', 'fig-cha', 'chá', 'Em chinês, também se diz chá.'],
  ['asia', 'caqui', 'fig-caqui', 'kaki', 'O nome e a fruta vieram do Japão.'],
  ['asia', 'origami', 'fig-origami', 'ori-gami', 'Em japonês, quer dizer dobrar papel.'],
  ['asia', 'jangada', 'fig-jangada', 'changádam', 'Veio do sul da Índia e hoje navega no mar do Nordeste.'],
  ['asia', 'bule', 'fig-bule', 'buli', 'Veio do malaio, uma língua do outro lado do mundo.'],
  ['asia', 'azul', 'fig-azul', 'lajvard', 'Era o nome de uma pedra azul, em persa.'],
  ['arabe', 'limão', 'fig-limao', 'laymun', 'Azedo em qualquer língua!'],
  ['arabe', 'tambor', 'fig-tambor', 'tanbur', 'O tambor faz tum, tum, tum.'],
  ['arabe', 'almofada', 'fig-almofada', 'al-mihadda', 'Muitas palavras árabes começam com al.'],
  ['outras', 'robô', 'fig-robo', 'robot', 'Veio do tcheco e ficou famosa em uma peça de teatro.'],
  ['outras', 'iglu', 'fig-iglu', 'iglu', 'Na língua dos inuítes, que vivem na neve, é casa.'],
  ['outras', 'futebol', 'fig-bola', 'football', 'Em inglês, foot é pé, e ball é bola.'],
].map(([lingua, palavra, desenho, antes, frase]) => ({ lingua, palavra, figura: `img/${desenho}.svg`, antes, frase }));

export const JEITOS = [
  ['mandioca', 'fig-mandioca', [['mandioca', 'Em muitos lugares do Brasil'], ['macaxeira', 'No Norte e no Nordeste'], ['aipim', 'No Rio de Janeiro e em partes do Sul']]],
  ['tangerina', 'fig-tangerina', [['tangerina', 'Em quase todo o Brasil'], ['mexerica', 'Em Minas Gerais e no Espírito Santo'], ['bergamota', 'No Rio Grande do Sul e em Santa Catarina'], ['laranja-cravo', 'Em Pernambuco e na Paraíba'], ['mimosa', 'Em Curitiba']]],
  ['pipa', 'fig-pipa', [['pipa', 'No Brasil inteiro'], ['papagaio', 'No Brasil inteiro também'], ['pandorga', 'No Sul, em Mato Grosso e em Mato Grosso do Sul'], ['raia', 'Em São Paulo, no Paraná e na Bahia']]],
  ['bola de gude', 'fig-gude', [['bola de gude', 'Em muitos lugares do Brasil'], ['bila', 'No Ceará'], ['ximbra', 'Em Alagoas'], ['peteca', 'No Maranhão e no Norte'], ['bolita', 'No Rio Grande do Sul']]],
  ['abóbora', 'fig-abobora', [['abóbora', 'No Sul e no Sudeste'], ['jerimum', 'No Norte e no Nordeste']]],
  ['amarelinha', 'fig-amarelinha', [['amarelinha', 'Em muitos lugares do Brasil'], ['maré', 'Em Minas Gerais'], ['sapata', 'No Rio Grande do Sul'], ['macaca', 'Em partes do Nordeste']]],
  ['geladinho', 'fig-geladinho', [['geladinho', 'Em São Paulo e na Bahia'], ['sacolé', 'No Rio de Janeiro'], ['dindim', 'No Ceará e no Norte'], ['chup-chup', 'Em Minas Gerais e no Espírito Santo']]],
  ['semáforo', 'fig-semaforo', [['semáforo', 'No Brasil inteiro'], ['sinal', 'No Rio de Janeiro'], ['farol', 'Em São Paulo'], ['sinaleira', 'No Rio Grande do Sul']]],
  ['menino', 'fig-menino', [['menino', 'No Brasil inteiro'], ['guri', 'No Rio Grande do Sul'], ['piá', 'No Paraná'], ['curumim', 'No Amazonas']]],
].map(([coisa, desenho, nomes]) => ({ coisa, figura: `img/${desenho}.svg`, nomes: nomes.map(([nome, onde]) => ({ nome, onde })) }));
