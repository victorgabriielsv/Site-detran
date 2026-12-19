process.env.DB_PATH = ':memory:';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('./index');

let servidor, base;
before(() => new Promise((ok) => {
  servidor = app.listen(0, () => { base = `http://127.0.0.1:${servidor.address().port}`; ok(); });
}));
after(() => servidor.close());

const post = (rota, corpo) => fetch(base + rota, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
});

test('recusa serviço desconhecido', async () => {
  assert.equal((await post('/api/solicitacoes', { servico: 'xyz' })).status, 400);
});

test('recusa placa inválida com mensagem', async () => {
  const r = await post('/api/solicitacoes', { servico: 'licenciamento', placa: 'XX', renavam: '12345678900' });
  assert.equal(r.status, 422);
  const d = await r.json();
  assert.equal(d.erros.placa.ok, false);
  assert.equal(d.erros.renavam.ok, true);
});

test('registra, consulta por protocolo e por placa', async () => {
  const r = await post('/api/solicitacoes', { servico: 'licenciamento', placa: 'bra-2e23', renavam: '12345678900' });
  assert.equal(r.status, 201);
  const { protocolo } = await r.json();
  assert.match(protocolo, /^PE\d{10}$/);

  for (const codigo of [protocolo, 'BRA2E23']) {
    const c = await fetch(`${base}/api/protocolo/${codigo}`);
    assert.equal(c.status, 200);
    const d = await c.json();
    assert.equal(d.protocolo, protocolo);
    assert.equal(d.etapas[0].estado, 'd');
  }
});

test('protocolo desconhecido dá 404', async () => {
  assert.equal((await fetch(`${base}/api/protocolo/NADA999`)).status, 404);
});
