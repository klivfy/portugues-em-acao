import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = new URL('../', import.meta.url);

test('o pacote das extensões e apps leva o jogo inteiro, sem a parte só do site', () => {
  const destino = mkdtempSync(join(tmpdir(), 'pea-'));
  execFileSync('node', ['ferramentas/empacotar.mjs', destino], { cwd: raiz });
  for (const pasta of ['web/jogo', 'chromium', 'firefox', 'windows/jogo']) {
    for (const a of ['index.html', 'privacidade.html', 'js/app.js', 'css/estilo.css', 'audio/pista-01.mp3', 'historias/historia-1.mp3']) {
      assert.ok(existsSync(join(destino, pasta, a)), `${pasta}/${a}`);
    }
    assert.ok(!existsSync(join(destino, pasta, 'sw.js')));
  }
  for (const [nome, chave] of [['chromium', 'service_worker'], ['firefox', 'scripts']]) {
    const m = JSON.parse(readFileSync(join(destino, nome, 'manifest.json'), 'utf8'));
    assert.equal(m.manifest_version, 3);
    assert.ok(m.background[chave]);
    assert.equal(m.permissions, undefined, 'não pede nenhuma permissão');
    for (const icone of Object.values(m.icons)) assert.ok(existsSync(join(destino, nome, icone)), icone);
  }
  rmSync(destino, { recursive: true });
});
