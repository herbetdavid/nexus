/**
 * MindCare – Backend API
 * Node.js + Express + SQLite (better-sqlite3)
 */

const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const Database = require('better-sqlite3');
const path    = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'mindcare_secret_change_in_prod';

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve o HTML

// ── Banco de Dados ────────────────────────────────────────────────────────────
const db = new Database(path.join(__dirname, 'mindcare.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS psychologists (
    id        TEXT PRIMARY KEY,
    nome      TEXT NOT NULL,
    email     TEXT UNIQUE NOT NULL,
    senha     TEXT NOT NULL,
    crp       TEXT,
    telefone  TEXT
  );

  CREATE TABLE IF NOT EXISTS patients (
    id            TEXT PRIMARY KEY,
    psi_id        TEXT NOT NULL,
    nome          TEXT NOT NULL,
    nascimento    TEXT,
    genero        TEXT,
    civil         TEXT,
    profissao     TEXT,
    telefone      TEXT,
    email         TEXT,
    status        TEXT DEFAULT 'Em andamento',
    queixa        TEXT,
    historicofam  TEXT,
    medicamentos  TEXT,
    tratamentos   TEXT,
    expectativas  TEXT,
    observacoes   TEXT,
    FOREIGN KEY(psi_id) REFERENCES psychologists(id)
  );

  CREATE TABLE IF NOT EXISTS historico (
    id        TEXT PRIMARY KEY,
    pat_id    TEXT NOT NULL,
    data      TEXT,
    descricao TEXT,
    FOREIGN KEY(pat_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS consultas (
    id         TEXT PRIMARY KEY,
    psi_id     TEXT NOT NULL,
    pat_id     TEXT NOT NULL,
    data       TEXT,
    hora       TEXT,
    status     TEXT DEFAULT 'Agendada',
    pagamento  TEXT DEFAULT 'Pendente',
    FOREIGN KEY(psi_id) REFERENCES psychologists(id),
    FOREIGN KEY(pat_id) REFERENCES patients(id)
  );
`);

// ── Helpers ───────────────────────────────────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2,10) + Date.now().toString(36);
}

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Token não fornecido.' });
  const token = header.split(' ')[1];
  try {
    req.psi = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

// ── Seed demo ─────────────────────────────────────────────────────────────────
function seedDemo() {
  const exists = db.prepare('SELECT id FROM psychologists WHERE email = ?').get('herbet@email.com');
  if (exists) return;

  const psiId  = uid();
  const pat1Id = uid();
  const pat2Id = uid();
  const hash   = bcrypt.hashSync('Senha@123', 10);

  db.prepare(`INSERT INTO psychologists(id,nome,email,senha,crp,telefone) VALUES(?,?,?,?,?,?)`)
    .run(psiId,'Herbet Santos','herbet@email.com',hash,'07860-065','(41) 98888-1234');

  db.prepare(`INSERT INTO patients(id,psi_id,nome,nascimento,genero,civil,profissao,telefone,email,status,queixa,historicofam,medicamentos,tratamentos,expectativas,observacoes)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(pat1Id,psiId,'Maria Silva','1990-05-14','Feminino','Solteiro(a)','Professora','(41) 99123-4567','maria@email.com','Em andamento',
      'Ansiedade generalizada com crises frequentes, dificuldade de dormir e pensamentos intrusivos.',
      'Mãe com diagnóstico de depressão. Pai com transtorno de ansiedade.',
      'Sertralina 50mg. Clonazepam 0,5mg (uso esporádico).',
      'Psicoterapia cognitivo-comportamental por 1 ano (2020-2021).',
      'Reduzir crises de ansiedade, melhorar qualidade do sono.', '');

  db.prepare(`INSERT INTO patients(id,psi_id,nome,nascimento,genero,civil,profissao,telefone,email,status,queixa,historicofam,medicamentos,tratamentos,expectativas,observacoes)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(pat2Id,psiId,'João Santos','1985-11-30','Masculino','Casado(a)','Engenheiro','(41) 99876-5432','joao@email.com','Em andamento',
      'Depressão leve a moderada, perda de prazer em atividades, baixa autoestima.',
      'Pai com alcoolismo. Histórico de conflitos familiares na infância.',
      'Nenhum medicamento no momento.',
      'Nunca fez terapia anteriormente.',
      'Recuperar motivação, melhorar relacionamento com cônjuge.',
      'Paciente demonstra resistência emocional típica. Observar possível alexitimia.');

  [
    { id: uid(), patId: pat1Id, data: '2024-09-10', desc: 'Primeira sessão. Melhora discreta no sono. Trabalhamos técnica de respiração diafragmática.' },
    { id: uid(), patId: pat1Id, data: '2024-09-24', desc: 'Segunda sessão. Exercício de registro de pensamentos automáticos. Boa adesão.' },
    { id: uid(), patId: pat2Id, data: '2024-10-01', desc: 'Sessão inicial. Estabelecemos vínculo terapêutico e explicamos o processo de TCC.' },
  ].forEach(h => {
    db.prepare('INSERT INTO historico(id,pat_id,data,descricao) VALUES(?,?,?,?)').run(h.id, h.patId, h.data, h.desc);
  });

  const d1 = new Date(); d1.setDate(d1.getDate()+2);
  const d2 = new Date(); d2.setDate(d2.getDate()+4);

  db.prepare('INSERT INTO consultas(id,psi_id,pat_id,data,hora,status,pagamento) VALUES(?,?,?,?,?,?,?)')
    .run(uid(), psiId, pat1Id, d1.toISOString().split('T')[0], '09:00', 'Agendada', 'Pendente');
  db.prepare('INSERT INTO consultas(id,psi_id,pat_id,data,hora,status,pagamento) VALUES(?,?,?,?,?,?,?)')
    .run(uid(), psiId, pat2Id, d2.toISOString().split('T')[0], '14:30', 'Confirmada', 'Pago');
}

seedDemo();

// ══════════════════════════════════════════════════════════════════════════════
// ROTAS AUTH
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { nome, email, senha, crp, telefone } = req.body;
  if (!nome || !email || !senha || !crp) return res.status(400).json({ error: 'Campos obrigatórios faltando.' });

  const exists = db.prepare('SELECT id FROM psychologists WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'E-mail já cadastrado.' });

  const hash = bcrypt.hashSync(senha, 10);
  const id   = uid();
  db.prepare('INSERT INTO psychologists(id,nome,email,senha,crp,telefone) VALUES(?,?,?,?,?,?)')
    .run(id, nome, email, hash, crp || '', telefone || '');

  const token = jwt.sign({ id, nome, email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id, nome, email, crp, telefone } });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, senha } = req.body;
  const psi = db.prepare('SELECT * FROM psychologists WHERE email = ?').get(email);
  if (!psi || !bcrypt.compareSync(senha, psi.senha))
    return res.status(401).json({ error: 'E-mail ou senha incorretos.' });

  const token = jwt.sign({ id: psi.id, nome: psi.nome, email: psi.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: psi.id, nome: psi.nome, email: psi.email, crp: psi.crp, telefone: psi.telefone } });
});

// ══════════════════════════════════════════════════════════════════════════════
// ROTAS PATIENTS
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/patients
app.get('/api/patients', auth, (req, res) => {
  const patients = db.prepare('SELECT * FROM patients WHERE psi_id = ?').all(req.psi.id);
  // Attach historico to each patient
  patients.forEach(p => {
    p.historico = db.prepare('SELECT * FROM historico WHERE pat_id = ? ORDER BY data ASC').all(p.id);
  });
  res.json(patients);
});

// POST /api/patients
app.post('/api/patients', auth, (req, res) => {
  const { nome, nascimento, genero, civil, profissao, telefone, email,
          queixa, historicofam, medicamentos, tratamentos, expectativas } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome obrigatório.' });
  const id = uid();
  db.prepare(`INSERT INTO patients(id,psi_id,nome,nascimento,genero,civil,profissao,telefone,email,status,queixa,historicofam,medicamentos,tratamentos,expectativas,observacoes)
    VALUES(?,?,?,?,?,?,?,?,?,'Em andamento',?,?,?,?,?,?)`)
    .run(id, req.psi.id, nome, nascimento||'', genero||'', civil||'', profissao||'', telefone||'', email||'',
         queixa||'', historicofam||'', medicamentos||'', tratamentos||'', expectativas||'', '');
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  patient.historico = [];
  res.json(patient);
});

// PUT /api/patients/:id
app.put('/api/patients/:id', auth, (req, res) => {
  const pat = db.prepare('SELECT * FROM patients WHERE id = ? AND psi_id = ?').get(req.params.id, req.psi.id);
  if (!pat) return res.status(404).json({ error: 'Paciente não encontrado.' });

  const fields = ['nome','nascimento','genero','civil','profissao','telefone','email',
                  'status','queixa','historicofam','medicamentos','tratamentos','expectativas','observacoes'];
  const updates = {};
  fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const setClause = Object.keys(updates).map(k => `${k} = ?`).join(', ');
  db.prepare(`UPDATE patients SET ${setClause} WHERE id = ?`).run(...Object.values(updates), req.params.id);

  const updated = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  updated.historico = db.prepare('SELECT * FROM historico WHERE pat_id = ? ORDER BY data ASC').all(req.params.id);
  res.json(updated);
});

// ── Histórico ─────────────────────────────────────────────────────────────────

// POST /api/patients/:id/historico
app.post('/api/patients/:patId/historico', auth, (req, res) => {
  const pat = db.prepare('SELECT id FROM patients WHERE id = ? AND psi_id = ?').get(req.params.patId, req.psi.id);
  if (!pat) return res.status(404).json({ error: 'Paciente não encontrado.' });

  const { data, descricao } = req.body;
  const id = uid();
  db.prepare('INSERT INTO historico(id,pat_id,data,descricao) VALUES(?,?,?,?)').run(id, req.params.patId, data, descricao);
  res.json({ id, pat_id: req.params.patId, data, descricao });
});

// ══════════════════════════════════════════════════════════════════════════════
// ROTAS CONSULTAS
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/consultas
app.get('/api/consultas', auth, (req, res) => {
  const consultas = db.prepare(`
    SELECT c.*, p.nome as pat_nome
    FROM consultas c
    LEFT JOIN patients p ON c.pat_id = p.id
    WHERE c.psi_id = ?
    ORDER BY c.data ASC, c.hora ASC
  `).all(req.psi.id);
  res.json(consultas);
});

// POST /api/consultas
app.post('/api/consultas', auth, (req, res) => {
  const { pat_id, data, hora, status, pagamento } = req.body;
  if (!pat_id || !data || !hora) return res.status(400).json({ error: 'Paciente, data e hora obrigatórios.' });

  const id = uid();
  db.prepare('INSERT INTO consultas(id,psi_id,pat_id,data,hora,status,pagamento) VALUES(?,?,?,?,?,?,?)')
    .run(id, req.psi.id, pat_id, data, hora, status||'Agendada', pagamento||'Pendente');

  const consulta = db.prepare(`
    SELECT c.*, p.nome as pat_nome FROM consultas c
    LEFT JOIN patients p ON c.pat_id = p.id WHERE c.id = ?
  `).get(id);
  res.json(consulta);
});

// PATCH /api/consultas/:id/cancel
app.patch('/api/consultas/:id/cancel', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM consultas WHERE id = ? AND psi_id = ?').get(req.params.id, req.psi.id);
  if (!c) return res.status(404).json({ error: 'Consulta não encontrada.' });
  db.prepare("UPDATE consultas SET status = 'Cancelada' WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// ── SPA fallback ──────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`MindCare rodando na porta ${PORT}`));
