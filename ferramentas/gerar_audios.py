"""Gera os áudios de narração em audio/. O jogo não depende deste script: só dos .mp3.

Precisa de ffmpeg, `pip install kokoro-onnx onnx` e dos arquivos do modelo Kokoro-82M
(Apache 2.0). Rode de novo ao acrescentar palavras em js/conteudo.js:

    python ferramentas/gerar_audios.py modelo.onnx vozes.npz [nomes...]
"""
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import onnx
import onnxruntime
from kokoro_onnx import Kokoro

RAIZ = Path(__file__).resolve().parent.parent
VOZ = "pf_dora"
TAXA = 24000
RITMO = 0.7  # palavras e sílabas mais lentas, para a criança acompanhar
QUADRO = 600  # amostras por unidade de duração do modelo

FRASES = {
    "quase": "Quase! Tente de novo.",
    "fim": "Você montou cinco palavras!",
    "jogo-ler": "Leia e escolha. Leia e ache a figura. Em breve.",
    "jogo-completar": "Complete a frase. Ache a palavra que falta. Em breve.",
}

# "Muito bem!" em fonemas: a conversão automática soa como "bang".
MUITO_BEM = "mwˈiɲtʊ bˈeɲ!"

# Sílabas soltas em fonemas: a vogal soa como se escreve.
CONSOANTES = {"C": "k", "G": "ɡ", "J": "ʒ", "R": "ɾ"}
VOGAIS = {"É": "ɛ", "Ê": "e"}
# Vogal aberta na palavra, sem acento na escrita: (palavra, posição).
ABERTAS = {("BOLA", 1): "bˈɔ", ("PIPOCA", 2): "pˈɔ"}
INICIO = {"por": "pˈoɾ", "tu": "tˈu", "gues": "ɡˈes"}


def fonemas(silaba):
    *consoante, vogal = silaba
    inicio = "".join(CONSOANTES.get(c, c.lower()) for c in consoante)
    return f"{inicio}ˈ{VOGAIS.get(vogal, vogal.lower())}"


def nome(palavra):
    return palavra.lower().replace("é", "e")


def com_duracoes(modelo):
    """O modelo calcula a duração de cada fonema, mas não a devolve: expõe essa saída."""
    grafo = onnx.load(modelo)
    saida = next(n for n in grafo.graph.node if n.op_type == "Round").output[0]
    grafo.graph.output.append(onnx.ValueInfoProto(name=saida))
    opcoes = onnxruntime.SessionOptions()
    opcoes.intra_op_num_threads = 1
    return onnxruntime.InferenceSession(grafo.SerializeToString(), opcoes)


def main(modelo, vozes, *so_estes):
    tokenizador = Kokoro(modelo, vozes).tokenizer
    estilos = np.load(vozes)[VOZ]
    sessao = com_duracoes(modelo)
    texto = lambda t: tokenizador.phonemize(t, "pt-br")

    def sintetizar(fala, ritmo):
        fala = "".join(c for c in fala if c in tokenizador.vocab)
        simbolos = tokenizador.tokenize(fala)
        audio, duracoes = sessao.run(None, {
            "input_ids": [[0, *simbolos, 0]],
            "style": estilos[len(simbolos)].astype(np.float32),
            "speed": np.array([ritmo], np.float32),
        })
        return fala, audio.ravel(), duracoes.ravel().astype(int)

    # Sozinha, uma palavra curta sai com ruído nas pontas. Por isso ela é falada no
    # meio de uma frase e recortada pelas durações.
    antes, depois = texto("Preste atenção"), texto("e tente de novo")

    def recortar(alvo, ritmo):
        fala, audio, duracoes = sintetizar(f"{antes}, {alvo}, {depois}.", ritmo)
        inicio = fala.index(", ") + 2
        fim = fala.index(",", inicio)
        return cortar(audio, duracoes, inicio, fim)

    def frase(fala):
        fala, audio, duracoes = sintetizar(fala, 0.9)
        # Sem a pontuação final, onde o modelo costuma deixar um chiado.
        return cortar(audio, duracoes, 0, len(fala) - 1)

    def cortar(audio, duracoes, inicio, fim):
        limites = np.concatenate([[0], np.cumsum(duracoes)]) * QUADRO
        # +1: a sequência começa com um símbolo de silêncio.
        comeco = max(limites[inicio], limites[inicio + 1] - 2 * QUADRO)
        trecho = audio[comeco : limites[fim + 1] + QUADRO].copy()
        entrada, saida = TAXA // 200, TAXA // 25
        trecho[:entrada] *= np.linspace(0, 1, entrada)
        trecho[-saida:] *= np.linspace(1, 0, saida)
        return trecho

    def gravar(arquivo, audio):
        # Mesmo volume em todos: nível médio da parte falada, sem estourar o pico.
        falado = audio[np.abs(audio) > 0.02]
        audio = audio * min(0.13 / np.sqrt((falado**2).mean()), 0.95 / np.abs(audio).max())
        margem = np.zeros(TAXA // 20)
        audio = np.concatenate([margem, audio, margem]).astype(np.float32)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1",
             "-i", "-", "-b:a", "48k", "-map_metadata", "-1", str(RAIZ / "audio" / f"{arquivo}.mp3")],
            input=audio.tobytes(), check=True,
        )

    tarefas = [(arq, lambda f=f: frase(texto(f))) for arq, f in FRASES.items()]
    tarefas.append(("muito-bem", lambda: frase(MUITO_BEM)))
    alvos = dict(INICIO)
    conteudo = (RAIZ / "js" / "conteudo.js").read_text(encoding="utf-8")
    for divisao in re.findall(r"\['([^']+)', '", conteudo):
        silabas = divisao.split("-")
        palavra = "".join(silabas)
        alvos[nome(palavra)] = texto(palavra.lower())
        for i, silaba in enumerate(silabas, 1):
            alvos[f"{nome(palavra)}-{i}"] = ABERTAS.get((palavra, i)) or fonemas(silaba)
    tarefas += [(arq, lambda a=alvo: recortar(a, RITMO)) for arq, alvo in alvos.items()]
    with ThreadPoolExecutor() as executor:
        list(executor.map(lambda t: gravar(t[0], t[1]()), (t for t in tarefas if not so_estes or t[0] in so_estes)))


if __name__ == "__main__":
    main(*sys.argv[1:])
