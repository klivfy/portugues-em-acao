import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = new URL('../ferramentas/assinar_aab.sh', import.meta.url).pathname;
const temJava = !spawnSync('jarsigner', ['-help']).error && !spawnSync('keytool', ['-help']).error;

test('assina o AAB com a chave recebida e não faz nada sem ela', { skip: !temJava && 'sem Java' }, () => {
  const pasta = mkdtempSync(join(tmpdir(), 'pea-'));
  const aab = join(pasta, 'app.aab');
  const jks = join(pasta, 'teste.jks');
  const senha = 'senha-so-de-teste';
  execFileSync('keytool', ['-genkeypair', '-keystore', jks, '-storepass', senha, '-alias', 'upload',
    '-keyalg', 'RSA', '-keysize', '2048', '-validity', '1', '-dname', 'CN=teste'], { stdio: 'ignore' });
  // Um AAB é um zip: basta um zip mínimo, vazio.
  writeFileSync(aab, Buffer.from('504b0506000000000000000000000000000000000000', 'hex'));

  execFileSync('sh', [script, aab], { env: { ...process.env, CHAVE: '', SENHA: '' }, stdio: 'ignore' });
  assert.equal(readFileSync(aab).length, 22);

  const env = { ...process.env, CHAVE: readFileSync(jks).toString('base64'), SENHA: senha };
  execFileSync('sh', [script, aab], { env, stdio: 'ignore' });
  assert.ok(readFileSync(aab).includes('META-INF/UPLOAD.'));
  rmSync(pasta, { recursive: true });
});
