"""Gera os áudios de narração em audio/. O jogo não depende deste script: só dos .mp3.

Usa a voz "Carla - Children's Story Narrator", do ElevenLabs. Precisa de ffmpeg, numpy, um
plano pago do ElevenLabs e a chave em ELEVENLABS_API_KEY (nunca a grave no repositório).
Rode ao acrescentar palavras em js/conteudo.js ou frases em js/frases.js, com os nomes dos arquivos novos:

    python ferramentas/gerar_audios.py [nomes...]

Sem nomes, regrava tudo. Cada gravação sai um pouco diferente: ouça antes de publicar.
"""
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
VOZ = "oJebhZNaPllxk6W0LSBA"
TAXA = 24000

FRASES = {
    "muito-bem": "Muito bem!",
    "quase": "Quase! Tente de novo.",
    "fim": "Você montou cinco palavras!",
    "fim-ler": "Você respondeu cinco perguntas!",
    "fim-completar": "Você completou cinco frases!",
    "voce-montou": "Você montou:",
    "voce-escolheu": "Você escolheu:",
    "dica": "Olhe a sílaba verde!",
    # Instruções: a capivara fala em cada tela.
    "instrucao-inicio": "Oi! Eu sou a Bianca. Toque nos blocos para ouvir. Depois, vamos brincar!",
    "instrucao-jogos": "Qual jogo você quer jogar?",
    "instrucao-montar": "Olhe a figura e monte a palavra. Cuidado: tem sílaba sobrando!",
    "instrucao-ler": "Leia a frase e toque na figura certa.",
    "instrucao-completar": "Leia a frase e toque na palavra que falta.",
    "instrucao-mapa": "Para onde vamos hoje? Toque em um número!",
    "instrucao-album": "Este é o seu álbum! Toque em uma figurinha para ouvir.",
    "em-breve": "Esta ilha ainda está sendo construída. Volte depois!",
    "fase-trancada": "Termine a fase anterior primeiro!",
    "rever": "Vamos rever esta palavra!",
    "fim-fase": "Você terminou a fase!",
    "figurinha-nova": "E ganhou figurinha nova!",
    "figurinha-falta": "Acerte esta palavra de primeira para ganhar a figurinha!",
    # Blocos da página inicial.
    "por": "Pôr.",
    "tu": "Tú.",
    "gues": "Guês.",
}

# Sílabas soltas: o acento faz a vogal soar como se escreve.
VOGAIS = {"A": "á", "E": "ê", "I": "í", "O": "ô", "U": "ú"}
# Vogal aberta na palavra, sem acento na escrita: (palavra, posição).
ABERTAS = {("BOLA", 1): "bó", ("PIPOCA", 2): "pó"}


def nome(palavra):
    return re.sub(r"[\u0300-\u036f]", "", unicodedata.normalize("NFD", palavra.lower()))


def falas():
    """Texto falado em cada arquivo."""
    textos = dict(FRASES)
    conteudo = (RAIZ / "js" / "conteudo.js").read_text(encoding="utf-8")
    for divisao in re.findall(r"'([A-ZÀ-Ú]+(?:-[A-ZÀ-Ú]+)+)'", conteudo):
        silabas = divisao.split("-")
        palavra = "".join(silabas)
        textos[nome(palavra)] = f"{palavra.capitalize()}."
        for i, silaba in enumerate(silabas, 1):
            solta = silaba[:-1].lower() + VOGAIS.get(silaba[-1], silaba[-1].lower())
            textos[f"{nome(palavra)}-{i}"] = f"{ABERTAS.get((palavra, i), solta)}.".capitalize()
    frases = (RAIZ / "js" / "frases.js").read_text(encoding="utf-8")
    for arquivo, frase, certa in re.findall(r"\['((?:ler|completar)-\d+)', '([^']+)', '([^']+)'", frases):
        textos[arquivo] = frase.replace("___", certa)
    for arquivo, frase in re.findall(r"\['(frase-\w+)', '([^']+)'\]", frases):
        textos[arquivo] = frase
    return textos


def sintetizar(texto):
    pedido = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}?output_format=pcm_{TAXA}",
        json.dumps({"text": texto, "model_id": "eleven_v3", "language_code": "pt"}).encode(),
        {"Content-Type": "application/json", "xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
    )
    with urllib.request.urlopen(pedido, timeout=60) as resposta:
        return np.frombuffer(resposta.read(), "<i2").astype(np.float32) / 32768


def aparar(audio):
    """Tira o silêncio das pontas, para o som sair logo que a criança toca."""
    quadro = TAXA // 100
    quadros = audio[: len(audio) // quadro * quadro].reshape(-1, quadro)
    volume = np.sqrt((quadros**2).mean(axis=1))
    falados = np.flatnonzero(volume > volume.max() * 0.01)
    inicio = max(falados[0] - 5, 0) * quadro
    trecho = audio[inicio : (falados[-1] + 8) * quadro].copy()
    entrada, saida = TAXA // 200, TAXA // 25
    trecho[:entrada] *= np.linspace(0, 1, entrada)
    trecho[-saida:] *= np.linspace(1, 0, saida)
    return trecho


def gravar(arquivo, audio):
    # Mesmo volume em todos: nível médio da parte falada, sem estourar o pico.
    falado = audio[np.abs(audio) > 0.02]
    audio = audio * min(0.13 / np.sqrt((falado**2).mean()), 0.95 / np.abs(audio).max())
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1",
         "-i", "-", "-b:a", "64k", "-map_metadata", "-1", str(RAIZ / "audio" / f"{arquivo}.mp3")],
        input=audio.astype(np.float32).tobytes(), check=True,
    )


def main(*so_estes):
    # Arquivos com o mesmo texto usam a mesma gravação.
    arquivos = {}
    for arquivo, texto in falas().items():
        if not so_estes or arquivo in so_estes:
            arquivos.setdefault(texto, []).append(arquivo)

    def produzir(texto):
        audio = aparar(sintetizar(texto))
        for arquivo in arquivos[texto]:
            gravar(arquivo, audio)

    with ThreadPoolExecutor(2) as executor:
        list(executor.map(produzir, arquivos))


if __name__ == "__main__":
    main(*sys.argv[1:])
