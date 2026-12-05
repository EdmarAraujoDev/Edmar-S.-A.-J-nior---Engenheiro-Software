# Portfólio Profissional — Edmar Araújo

Plataforma profissional full-stack em **Dark Engineering** para apresentar a trajetória na Engenharia de Software, projetos, experiências, stack tecnológica, **Learning & Development**, **Career Roadmap (2026–2030+)**, **Developer Workspace** e **Painel Administrativo** protegido por autenticação.

---

## Stack & Arquitetura

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Backend:** Node.js, Express, REST API, Zod (validação), Multer (uploads de PDF/imagens)
- **Banco de Dados:**
  - **PostgreSQL** (`DATABASE_URL` via `.env` ou `docker-compose.yml`)
  - **SQLite nativo do Node.js 22** (`node:sqlite`) automaticamente quando `DATABASE_URL` não está definido, garantindo execução local imediata com persistência real em `server/data/portfolio.db`.
- **Autenticação:** Usuário administrativo com hash `scrypt` + token HMAC-SHA256 em cookie `HttpOnly`.

---

## Como executar localmente

### 1. Instalar dependências

```bash
npm install
```

*(No Windows PowerShell com política de execução restrita, utilize `npm.cmd install`.)*

### 2. Configurar variáveis de ambiente (opcional em desenvolvimento)

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

Variáveis disponíveis:

- `PORT` (padrão: `3001`)
- `DATABASE_URL` (opcional; quando omitida, usa SQLite persistente local em `server/data/portfolio.db`)
- `ADMIN_USERNAME` (padrão de desenvolvimento: `edmar`)
- `ADMIN_PASSWORD` (padrão de desenvolvimento: `dev-edmar-admin` — **altere antes de publicar em produção!**)
- `JWT_SECRET` (segredo de assinatura de sessão — **altere em produção!**)

### 3. Executar em modo desenvolvimento (Frontend + API)

```bash
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- API REST (Express): `http://localhost:3001/api/health`

## Publicar no Vercel

O frontend e a API são publicados juntos. O `vercel.json` já preserva `/api/*` para a função serverless (`api/[...path].ts`) e direciona as demais rotas para o SPA (`dist/index.html`).

- Mesmo sem variáveis de ambiente iniciais, o site e a API inicializam com os dados reais pré-cadastrados em `/tmp`.
- Para **persistência permanente em produção**, configure em **Project → Settings → Environment Variables**:
  - `DATABASE_URL`: URL de conexão de um PostgreSQL gerenciado (por exemplo, Neon ou Supabase; SSL é habilitado automaticamente na Vercel).
  - `JWT_SECRET`: segredo aleatório forte para assinar as sessões.
  - `ADMIN_USERNAME`: usuário do painel administrativo.
  - `ADMIN_PASSWORD`: senha inicial forte do painel.
  - `BLOB_READ_WRITE_TOKEN`: conecte um Vercel Blob Store ao projeto para upload permanente de currículos em PDF, imagens e certificados (limite de 4 MB por função serverless).

### 4. Build e execução em produção

```bash
npm run build
npm start
```

Em produção, o servidor Express serve automaticamente os arquivos estáticos compilados de `dist/`, a API em `/api/*` e os arquivos enviados em `/uploads/*` na mesma porta (`3001`).

---

## Como usar com PostgreSQL (Docker)

1. Suba o banco PostgreSQL:

```bash
docker compose up -d
```

2. Defina no `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/edmar_portfolio
```

3. Inicie a aplicação (`npm run dev` ou `npm start`). O schema em `server/src/db/schema.sql` e os dados iniciais são aplicados automaticamente.

---

## Como administrar o portfólio

1. Acesse `/admin` no menu lateral (**Painel Admin**).
2. Faça login com as credenciais configuradas no `.env` (padrão inicial local: usuário `edmar`, senha `dev-edmar-admin`).
3. Após autenticado:
   - **Perfil & Currículo:** edite biografia, links e envie seu **Currículo em PDF** (o botão de download aparece automaticamente na barra lateral, na página *Sobre mim* e em *Contato*).
   - **Formação / Experiências / Projetos / Tecnologias / Cursos / Career Roadmap / Pilares / Conquistas:** adicione, edite e exclua registros sem alterar código-fonte.
   - **Developer Workspace (`/workspace`):** alterne entre **Lista**, **Kanban**, **Calendário**, **Timeline** e **Histórico**, filtre por categoria/projeto/prioridade/status/período e atualize tarefas diretamente.
   - **Mídia & Segurança:** gerencie imagens/documentos enviados e altere a senha administrativa.

---

## Testes automatizados

```bash
npm run test:api
```
