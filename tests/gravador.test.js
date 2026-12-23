import { test } from 'node:test';
import assert from 'node:assert/strict';
import { descartarGravacao, gravar, ligarVoz, pararGravacao, vozLigada } from '../js/gravador.js';

let abertos = 0;
let pedir;
const microfone = () => {
  abertos += 1;
  let ligado = true;
  return { getTracks: () => [{ stop: () => { if (ligado) abertos -= 1; ligado = false; } }] };
};
Object.defineProperty(globalThis, 'navigator', { value: { mediaDevices: { getUserMedia: () => pedir() } }, configurable: true });
globalThis.MediaRecorder = class {
  state = 'inactive';
  mimeType = 'audio/webm';
  start() { this.state = 'recording'; }
  stop() {
    this.state = 'inactive';
    setTimeout(() => { this.ondataavailable({ data: 'oi' }); this.onstop(); });
  }
};

test('o microfone começa desligado, até um adulto ligar', () => {
  const dados = new Map();
  const m = { getItem: (k) => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, v) };
  assert.equal(vozLigada(m), false);
  ligarVoz(true, m);
  assert.equal(vozLigada(m), true);
  ligarVoz(false, m);
  assert.equal(vozLigada(m), false);
});

test('grava, devolve o som e solta o microfone', async () => {
  pedir = async () => microfone();
  const som = await gravar(() => { assert.equal(abertos, 1); pararGravacao(); });
  assert.equal(await som.text(), 'oi');
  assert.equal(abertos, 0);
});

test('sair da tela joga a gravação fora e solta o microfone', async () => {
  pedir = async () => microfone();
  const som = await gravar(() => descartarGravacao());
  assert.equal(som, null);
  assert.equal(abertos, 0);
});

test('sair enquanto o aparelho pede a permissão não deixa o microfone aberto', async () => {
  let responder;
  pedir = () => new Promise((r) => { responder = r; });
  const gravacao = gravar(() => assert.fail('não pode gravar'));
  descartarGravacao();
  responder(microfone());
  assert.equal(await gravacao, null);
  assert.equal(abertos, 0);
});

test('permissão negada vira erro, e dá para tentar de novo', async () => {
  pedir = async () => { throw new Error('NotAllowedError'); };
  await assert.rejects(gravar(() => {}));
  pedir = async () => microfone();
  assert.ok(await gravar(() => pararGravacao()));
});

test('a gravação para sozinha no limite de cada tela', async () => {
  pedir = async () => microfone();
  const antes = Date.now();
  const som = await gravar(() => {}, 30);
  assert.equal(await som.text(), 'oi');
  assert.ok(Date.now() - antes < 5000);
  assert.equal(abertos, 0);
});
