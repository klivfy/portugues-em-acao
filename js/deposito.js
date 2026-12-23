// Onde ficam as gravações da família: um banco do próprio navegador (IndexedDB), porque som não
// cabe no armazenamento do progresso. Nada sai do aparelho.
const BANCO = 'pea-vozes';
const GAVETA = 'vozes';

let aberto;
function abrir() {
  aberto ??= new Promise((resolver, rejeitar) => {
    const pedido = indexedDB.open(BANCO, 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(GAVETA);
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => {
      aberto = undefined; // a próxima vez tenta de novo
      rejeitar(pedido.error);
    };
  });
  return aberto;
}

// Só termina quando o banco confirma a gravação inteira: falta de espaço aparece aqui.
async function usar(modo, agir) {
  const banco = await abrir();
  return new Promise((resolver, rejeitar) => {
    const transacao = banco.transaction(GAVETA, modo);
    const pedido = agir(transacao.objectStore(GAVETA));
    transacao.oncomplete = () => resolver(pedido.result);
    transacao.onabort = () => rejeitar(transacao.error);
  });
}

export const DEPOSITO = {
  guardar: (nome, valor) => usar('readwrite', (gaveta) => gaveta.put(valor, nome)),
  achar: (nome) => usar('readonly', (gaveta) => gaveta.get(nome)),
  nomes: () => usar('readonly', (gaveta) => gaveta.getAllKeys()),
  apagar: (nome) => usar('readwrite', (gaveta) => gaveta.delete(nome)),
};
