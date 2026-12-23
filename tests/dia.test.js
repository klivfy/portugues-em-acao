import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dataDoDia, diaDeHoje } from '../js/dia.js';

test('o dia guardado volta como data', () => {
  assert.equal(dataDoDia(diaDeHoje(new Date(2026, 11, 23, 23, 59))), '23/12/2026');
  assert.equal(dataDoDia(diaDeHoje(new Date(2027, 0, 5, 0, 1))), '05/01/2027');
});
