// Banco das solicitações: SQLite (node:sqlite, Node 22.13+) ou memória como alternativa.
// Só guarda protocolo, serviço, placa e data. CPF e RENAVAM nunca são armazenados.
const path = require('path');
const fs = require('fs');

function criarBanco() {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const arquivo = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'detran.db');
    if (arquivo !== ':memory:') fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    const db = new DatabaseSync(arquivo);
    db.exec(`CREATE TABLE IF NOT EXISTS solicitacoes (
      protocolo TEXT PRIMARY KEY,
      servico   TEXT NOT NULL,
      placa     TEXT,
      criado_em INTEGER NOT NULL
    )`);
    const inserir = db.prepare('INSERT INTO solicitacoes (protocolo, servico, placa, criado_em) VALUES (?, ?, ?, ?)');
    const porProtocolo = db.prepare('SELECT * FROM solicitacoes WHERE protocolo = ?');
    const porPlaca = db.prepare('SELECT * FROM solicitacoes WHERE placa = ? ORDER BY criado_em DESC LIMIT 1');
    return {
      tipo: 'sqlite',
      inserir: (r) => inserir.run(r.protocolo, r.servico, r.placa, r.criado_em),
      buscar: (codigo) => porProtocolo.get(codigo) || porPlaca.get(codigo) || null,
    };
  } catch (erro) {
    console.warn(`SQLite indisponível (${erro.message}). Usando memória: os dados somem ao reiniciar.`);
    const mapa = new Map();
    return {
      tipo: 'memoria',
      inserir: (r) => {
        if (mapa.has(r.protocolo)) throw new Error('protocolo duplicado');
        mapa.set(r.protocolo, r);
      },
      buscar: (codigo) =>
        mapa.get(codigo) ||
        [...mapa.values()].filter((r) => r.placa === codigo).sort((a, b) => b.criado_em - a.criado_em)[0] ||
        null,
    };
  }
}

module.exports = criarBanco();
