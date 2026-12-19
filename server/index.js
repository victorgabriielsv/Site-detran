const express = require('express');
const path = require('path');
const { spawn } = require('child_process');
const { randomInt } = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const ETAPA_SEGUNDOS = Number(process.env.ETAPA_SEGUNDOS) || 20;
const PUBLIC = path.join(__dirname, '..', 'public');
const VALIDADOR = path.join(__dirname, '..', 'python', 'validador.py');
const CAMPOS = ['placa', 'renavam', 'cpf'];
const SERVICOS = new Set(['licenciamento', 'crlv', '2via', 'debitos', 'restricoes', 'transferencia',
  'comunicavenda', 'cnh', 'cnh2', 'recurso', 'agendamento', 'app']);

app.use(express.json({ limit: '10kb' }));
app.use(express.static(PUBLIC));
app.get('/', (req, res) => res.sendFile(path.join(PUBLIC, 'detran_do_amor.html')));

// Chama o validador em Python (sem shell, com tempo limite)
function validarComPython(dados) {
  return new Promise((resolve, reject) => {
    const proc = spawn(PYTHON, [VALIDADOR], { timeout: 3000 });
    let saida = '';
    proc.stdout.on('data', (d) => (saida += d));
    proc.on('error', reject);
    proc.on('close', (codigo) => {
      if (codigo !== 0) return reject(new Error('validador saiu com código ' + codigo));
      try { resolve(JSON.parse(saida)); } catch (e) { reject(e); }
    });
    proc.stdin.end(JSON.stringify(dados));
  });
}

function pegarCampos(corpo) {
  const dados = {};
  for (const campo of CAMPOS) {
    if (typeof corpo?.[campo] === 'string') dados[campo] = corpo[campo].slice(0, 30);
  }
  return dados;
}

const limpar = (v) => String(v).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
const novoProtocolo = () => 'PE' + new Date().getFullYear() + String(randomInt(0, 1000000)).padStart(6, '0');

app.get('/api/saude', (req, res) => res.json({ ok: true, banco: db.tipo }));

app.post('/api/validar', async (req, res) => {
  const dados = pegarCampos(req.body);
  if (!Object.keys(dados).length) return res.status(400).json({ erro: 'Envie placa, renavam ou cpf.' });
  try {
    res.json(await validarComPython(dados));
  } catch (erro) {
    console.error('Falha no validador Python:', erro.message);
    res.status(503).json({ erro: 'Validador indisponível no momento.' });
  }
});

// Registra uma solicitação: valida (Python), gera protocolo e grava no banco
app.post('/api/solicitacoes', async (req, res) => {
  const corpo = req.body || {};
  if (!SERVICOS.has(corpo.servico)) return res.status(400).json({ erro: 'Serviço desconhecido.' });
  const dados = pegarCampos(corpo);
  let resultado = {};
  if (Object.keys(dados).length) {
    try {
      resultado = await validarComPython(dados);
    } catch (erro) {
      console.error('Falha no validador Python:', erro.message);
      return res.status(503).json({ erro: 'Validador indisponível no momento.' });
    }
  }
  if (Object.values(resultado).some((x) => !x.ok)) return res.status(422).json({ erros: resultado });

  const placa = dados.placa ? dados.placa.replace(/[^0-9A-Za-z]/g, '').toUpperCase() : null;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const protocolo = novoProtocolo();
    try {
      db.inserir({ protocolo, servico: corpo.servico, placa, criado_em: Date.now() });
      return res.status(201).json({ protocolo });
    } catch (e) { /* protocolo repetido: tenta outro */ }
  }
  res.status(500).json({ erro: 'Não foi possível registrar a solicitação.' });
});

const ETAPAS = [
  ['Solicitação recebida', 'Seus dados foram registrados'],
  ['Documentos verificados', 'Os documentos foram conferidos'],
  ['Aguardando pagamento da taxa', 'Aguardando confirmação da taxa'],
  ['Documento emitido', 'Documento disponível para download'],
];

// Consulta por protocolo ou placa. O andamento é simulado pelo tempo desde o registro.
app.get('/api/protocolo/:codigo', (req, res) => {
  const codigo = limpar(req.params.codigo);
  if (!codigo) return res.status(400).json({ erro: 'Informe o protocolo ou a placa.' });
  const r = db.buscar(codigo);
  if (!r) return res.status(404).json({ erro: `Nenhuma solicitação encontrada para ${codigo}.` });
  const atual = Math.min(4, 1 + Math.floor((Date.now() - r.criado_em) / 1000 / ETAPA_SEGUNDOS));
  res.json({
    protocolo: r.protocolo,
    servico: r.servico,
    simulado: true,
    etapas: ETAPAS.map(([titulo, desc], i) => ({ titulo, desc, estado: i < atual ? 'd' : i === atual ? 'a' : '' })),
  });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`DetranFácil rodando em http://localhost:${PORT} (banco: ${db.tipo})`));
}
module.exports = app;
