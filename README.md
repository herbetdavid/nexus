# 🧠 MindCare – Gestão Clínica para Psicólogos

Sistema web completo para psicólogos gerenciarem pacientes, consultas e prontuários.

---

## 📁 Estrutura do projeto

```
mindcare-backend/
├── server.js          ← API REST (Node.js + Express)
├── package.json       ← Dependências
├── mindcare.db        ← Banco SQLite (criado automaticamente)
└── public/
    └── index.html     ← Frontend completo
```

---

## 🖥️ Rodar localmente

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar o servidor
```bash
npm start
```

### 3. Abrir no navegador
```
http://localhost:3000
```

**Login demo:** `herbet@email.com` / `Senha@123`

---

## ☁️ Deploy no Render (gratuito)

### Passo 1 — Suba o código para o GitHub

1. Crie uma conta em [github.com](https://github.com) se não tiver
2. Crie um repositório novo (ex: `mindcare`)
3. No terminal, dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/mindcare.git
git push -u origin main
```

---

### Passo 2 — Criar o serviço no Render

1. Acesse [render.com](https://render.com) e crie uma conta gratuita
2. Clique em **"New +"** → **"Web Service"**
3. Conecte sua conta GitHub e selecione o repositório `mindcare`
4. Preencha as configurações:

| Campo | Valor |
|-------|-------|
| **Name** | mindcare |
| **Region** | Ohio (US East) |
| **Branch** | main |
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

5. Clique em **"Create Web Service"**

---

### Passo 3 — Configurar variável de ambiente

No painel do Render, vá em **Environment** e adicione:

| Key | Value |
|-----|-------|
| `JWT_SECRET` | uma string secreta longa (ex: `minha_chave_super_secreta_2024`) |
| `NODE_ENV` | `production` |

---

### Passo 4 — Acessar o sistema

Após o deploy (2-3 minutos), o Render fornece uma URL como:
```
https://mindcare-xxxx.onrender.com
```

✅ Seu sistema estará no ar!

---

## ⚠️ Observações importantes sobre o plano gratuito do Render

- O servidor **hiberna após 15 minutos** sem uso — a primeira requisição pode demorar ~30s para "acordar"
- O banco SQLite fica **no próprio servidor** — se o serviço for recriado, os dados são perdidos
- Para dados permanentes em produção real, considere usar **PostgreSQL** (o Render oferece plano gratuito de banco também)

---

## 🔒 Segurança

- Senhas salvas com **bcrypt** (hash seguro)
- Autenticação via **JWT** (token expira em 7 dias)
- Cada psicólogo acessa **apenas seus próprios dados**

---

## 🗄️ Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastrar psicólogo |
| POST | `/api/auth/login` | Login |
| GET | `/api/patients` | Listar pacientes |
| POST | `/api/patients` | Criar paciente |
| PUT | `/api/patients/:id` | Editar paciente |
| POST | `/api/patients/:id/historico` | Adicionar histórico |
| GET | `/api/consultas` | Listar consultas |
| POST | `/api/consultas` | Criar consulta |
| PATCH | `/api/consultas/:id/cancel` | Cancelar consulta |

---

## 🛠️ Tecnologias

- **Backend:** Node.js, Express, better-sqlite3, bcryptjs, jsonwebtoken
- **Frontend:** HTML, CSS, JavaScript vanilla, jsPDF
- **Banco:** SQLite (arquivo local)
- **Deploy:** Render.com
