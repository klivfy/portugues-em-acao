// Toca a "Voz da família" pelo mesmo tocador da Bianca. O que ninguém gravou fica com a voz dela.
import { falar } from './narracao.js';
import { acharVoz } from './vozes.js';

export async function ouvirFamilia(nomes, achar = acharVoz) {
  const enderecos = nomes.map(async (nome) => {
    const som = await achar(nome);
    return som ? URL.createObjectURL(som) : nome;
  });
  const deuCerto = await falar(...enderecos);
  for (const endereco of await Promise.all(enderecos)) if (endereco.startsWith('blob:')) URL.revokeObjectURL(endereco);
  return deuCerto;
}
