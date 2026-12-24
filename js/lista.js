// A lista de textos da biblioteca em um <select>, separada por prateleira.
import { PRATELEIRAS, textosDa } from './biblioteca.js';

export function encherLista(escolha, nomear = (t) => t.titulo) {
  const antes = escolha.value;
  escolha.replaceChildren(
    ...PRATELEIRAS.map(({ id, nome }) => {
      const grupo = document.createElement('optgroup');
      grupo.label = nome;
      grupo.append(...textosDa(id).map((t) => new Option(nomear(t), t.id)));
      return grupo;
    }),
  );
  escolha.value = antes || 'historia-1';
}
