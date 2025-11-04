# 🌐 Plataforma de Gestão de Networking

Sistema completo para gestão de grupos de networking, desenvolvido com **NestJS**, **Prisma**, **SQLite**, **Next.js 14**, **Tailwind CSS** e **shadcn/ui**.

---

## 📚 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Stack Tecnológica](#stack-tecnológica)
- [Funcionalidades](#funcionalidades)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Como Rodar](#como-rodar)
- [Testes](#testes)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Decisões Técnicas](#decisões-técnicas)
- [Arquitetura](#arquitetura)

---

## Sobre o Projeto

Esta plataforma permite:

- ✅ **Gestão de Admissão**: Formulário público de intenção, aprovação por admin, convite com token único
- ✅ **Cadastro Completo**: Multi-step form para novos membros
- ✅ **Sistema de Indicações**: Membros podem indicar negócios entre si
- ✅ **Dashboard**: Métricas e estatísticas
- ✅ **Validação Completa**: Frontend (Zod) e Backend (class-validator)
- ✅ **UI Moderna**: Design minimalista com Dark Mode
- ✅ **Type-Safe**: TypeScript em 100% do código
- ✅ **Testado**: Cobertura de testes com Vitest

---

## Stack Tecnológica

### Backend
- **Framework**: NestJS 10
- **ORM**: Prisma 5
- **Database**: SQLite
- **Validação**: class-validator + class-transformer
- **Testes**: Vitest

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Estilização**: Tailwind CSS 3
- **Componentes**: shadcn/ui (Radix UI)
- **Formulários**: React Hook Form + Zod
- **HTTP Client**: Axios
- **State Management**: TanStack Query (React Query)
- **Testes**: Vitest + Testing Library

---

## Funcionalidades

### 1. Sistema de Autenticação (JWT)
- Login seguro com JWT (access token + refresh token)
- Registro de novos usuários
- Proteção de rotas baseada em roles (ADMIN/MEMBER)
- Renovação automática de tokens

### 2. Fluxo de Admissão Completo
1. **Visitante** preenche formulário de intenção (público)
2. **Admin** acessa área administrativa e visualiza intenções pendentes
3. **Admin** aprova ou recusa intenções
4. Sistema gera **convite com token único** para intenções aprovadas
5. **Novo membro** acessa link com token e preenche cadastro completo
6. Sistema cria membro, marca convite como usado, e cria usuário com senha

### 3. Sistema de Indicações (Referrals)
- Membros podem indicar clientes para outros membros
- Acompanhamento de status: PENDING → IN_PROGRESS → CLOSED_WON/LOST
- Estatísticas de indicações enviadas/recebidas
- Valor estimado e valor real fechado

### 4. Gestão de Reuniões (Meetings)
- Criação e gerenciamento de reuniões do grupo
- Controle de presença (attendance)
- Reuniões presenciais e virtuais
- Histórico de participação

### 5. Sistema de Avisos (Announcements)
- Publicação de avisos e comunicados
- Fixação de avisos importantes
- Visualização por admin e membros

### 6. Gestão Financeira (Finances)
- Controle de mensalidades (subscriptions)
- Registro de pagamentos
- Status de pagamento: PENDING, PAID, OVERDUE, CANCELLED
- Histórico financeiro dos membros

### 7. Área Administrativa
- Dashboard com métricas e estatísticas
- Gerenciamento completo de intenções
- Visualização e gestão de membros
- Controle financeiro
- Gerenciamento de reuniões
- Publicação de avisos

### 8. Área do Membro
- Dashboard personalizado
- Perfil completo editável
- Sistema de indicações (enviar/receber)
- Visualização de reuniões
- Acompanhamento de pagamentos
- Visualização de avisos

---

## Pré-requisitos

- **Node.js** 18+ (LTS recomendado)
- **npm** ou **yarn** ou **pnpm**
- **Git**

---

## Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/your-username/networking-platform.git
cd networking-platform
```

### 2. Instale as dependências do backend

```bash
cd backend
npm install
```

### 3. Instale as dependências do frontend

```bash
cd ../frontend
npm install
```

### 4. Configure as variáveis de ambiente

**Backend (`backend/.env`):**
```env
DATABASE_URL="file:./dev.db"
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-change-in-production
REFRESH_TOKEN_EXPIRES_IN=7d
ADMIN_SECRET=your-super-secret-admin-key-change-in-production
CORS_ORIGIN=http://localhost:3000
```

**Frontend (`frontend/.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 5. Execute as migrations do Prisma

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

---

## Como Rodar

### Modo Desenvolvimento

#### Opção 1: Rodar Backend e Frontend Separadamente

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
O backend estará rodando em `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
O frontend estará rodando em `http://localhost:3000`

#### Opção 2: Script Único (se implementado)

```bash
npm run dev
```

### Modo Produção

**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

---

## Testes

### Backend

```bash
cd backend

# Rodar todos os testes
npm test

# Rodar testes em modo watch
npm run test:watch

# Rodar testes com cobertura
npm run test:cov
```

### Frontend

```bash
cd frontend

# Rodar todos os testes
npm test

# Rodar testes em modo watch
npm run test:watch

# Rodar testes com cobertura
npm run test:cov
```

---

## Estrutura do Projeto

```
networking-platform/
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── modules/           # Feature modules
│   │   │   ├── auth/          # Autenticação JWT
│   │   │   ├── intentions/    # Gestão de intenções
│   │   │   ├── invitations/   # Sistema de convites
│   │   │   ├── members/       # Gestão de membros
│   │   │   ├── referrals/     # Sistema de indicações
│   │   │   ├── meetings/       # Gestão de reuniões
│   │   │   ├── announcements/ # Sistema de avisos
│   │   │   ├── finances/      # Gestão financeira
│   │   │   └── dashboard/     # Dashboard e métricas
│   │   ├── common/            # Guards, decorators, filters
│   │   ├── prisma/            # Prisma service
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── test/                  # Test files
│   └── package.json
│
├── frontend/                   # Next.js App
│   ├── src/
│   │   ├── app/               # App Router pages
│   │   │   ├── (public)/      # Rotas públicas
│   │   │   │   ├── login/      # Página de login
│   │   │   │   ├── register/  # Registro de usuários
│   │   │   │   └── intention/ # Formulário de intenção
│   │   │   ├── (admin)/       # Rotas administrativas
│   │   │   │   ├── admin/
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── intentions/
│   │   │   │   │   ├── meetings/
│   │   │   │   │   ├── finances/
│   │   │   │   │   └── announcements/
│   │   │   │   └── layout.tsx
│   │   │   ├── (member)/      # Rotas de membros
│   │   │   │   ├── member/
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── profile/
│   │   │   │   │   ├── referrals/
│   │   │   │   │   ├── meetings/
│   │   │   │   │   └── announcements/
│   │   │   │   └── layout.tsx
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── ui/            # shadcn components
│   │   │   ├── forms/         # Form components
│   │   │   ├── layouts/       # Layout components
│   │   │   └── shared/        # Componentes compartilhados
│   │   ├── contexts/          # React contexts (AuthContext)
│   │   ├── lib/
│   │   │   ├── api/           # API client (Axios)
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── schemas/       # Zod schemas
│   │   │   ├── providers/     # Context providers
│   │   │   └── utils.ts
│   │   └── types/             # TypeScript types
│   ├── tests/                 # Test files
│   └── package.json
│
├── ARCHITECTURE.md             # Documentação da arquitetura
└── README.md                   # Este arquivo
```

---

## Variáveis de Ambiente

### Backend (`backend/.env`)

| Variável                | Descrição                          | Padrão                    |
|-------------------------|------------------------------------|---------------------------|
| DATABASE_URL            | Caminho do banco SQLite            | `file:./dev.db`           |
| PORT                    | Porta do servidor                  | `3001`                    |
| NODE_ENV                | Ambiente de execução               | `development`             |
| JWT_SECRET              | Chave secreta para JWT access token | (definir no ambiente)     |
| JWT_EXPIRES_IN          | Tempo de expiração do access token | `15m`                     |
| REFRESH_TOKEN_SECRET    | Chave secreta para refresh token   | (definir no ambiente)     |
| REFRESH_TOKEN_EXPIRES_IN| Tempo de expiração do refresh token| `7d`                      |
| ADMIN_SECRET            | Chave secreta para acesso admin    | (definir no ambiente)     |
| CORS_ORIGIN             | Origem permitida no CORS           | `http://localhost:3000`   |

### Frontend (`frontend/.env.local`)

| Variável              | Descrição            | Padrão                            |
|-----------------------|----------------------|-----------------------------------|
| NEXT_PUBLIC_API_URL   | URL base da API      | `http://localhost:3001/api`       |

---

## Scripts Disponíveis

### Backend

| Script                 | Descrição                                |
|------------------------|------------------------------------------|
| `npm run dev`          | Inicia servidor em modo watch            |
| `npm run build`        | Compila o projeto                        |
| `npm run start:prod`   | Inicia servidor em modo produção         |
| `npm test`             | Executa todos os testes                  |
| `npm run test:cov`     | Executa testes com cobertura             |
| `npm run lint`         | Executa ESLint                           |
| `npm run prisma:generate` | Gera Prisma Client                    |
| `npm run prisma:migrate`  | Executa migrations                    |
| `npm run prisma:studio`   | Abre Prisma Studio (GUI)              |

### Frontend

| Script                 | Descrição                                |
|------------------------|------------------------------------------|
| `npm run dev`          | Inicia dev server                        |
| `npm run build`        | Build para produção                      |
| `npm start`            | Inicia servidor de produção              |
| `npm test`             | Executa todos os testes                  |
| `npm run test:cov`     | Executa testes com cobertura             |
| `npm run lint`         | Executa ESLint                           |
| `npm run type-check`   | Verifica tipos TypeScript                |

---

## Decisões Técnicas

### 1. Por que SQLite?

**Vantagens:**
- ✅ **Zero Configuração**: Sem necessidade de servidor de banco separado
- ✅ **Portabilidade**: Arquivo único `.db`, fácil de mover e fazer backup
- ✅ **Performance**: Excelente para ~100k registros
- ✅ **Desenvolvimento Rápido**: Setup instantâneo

**Quando migrar para PostgreSQL:**
- Mais de 10.000 membros ativos
- Alta concorrência de escrita
- Necessidade de replicação

### 2. Por que Prisma?

- ✅ Type-safety automático
- ✅ Migrations versionadas
- ✅ Developer Experience excepcional
- ✅ Prisma Studio para visualizar dados

### 3. Por que Next.js 14 App Router?

- ✅ File-based routing moderno
- ✅ Server Components para melhor performance
- ✅ Route Groups para organização lógica
- ✅ SEO optimizado

### 4. Por que shadcn/ui?

- ✅ **Você possui o código**: Não é uma biblioteca npm
- ✅ **Acessibilidade**: Radix UI como base
- ✅ **Customizável**: Tailwind + cva
- ✅ **Dark Mode**: Built-in

### 5. Por que React Query?

- ✅ Cache inteligente
- ✅ Refetch automático
- ✅ Loading/error states built-in
- ✅ Elimina boilerplate

### 6. Autenticação JWT

**Implementação:**
- ✅ JWT com access token e refresh token
- ✅ Proteção de rotas baseada em roles (ADMIN/MEMBER)
- ✅ Renovação automática de tokens
- ✅ Guards para proteger endpoints sensíveis
- ✅ Validação de tokens em todas as requisições autenticadas

**Segurança:**
- Tokens assinados com secret keys
- Access token de curta duração (15 minutos)
- Refresh token de longa duração (7 dias)
- Senhas hasheadas com bcrypt

---

## Arquitetura

Para documentação detalhada da arquitetura, veja [ARCHITECTURE.md](./ARCHITECTURE.md).

**Resumo:**

```
Frontend (Next.js) ↔ API (NestJS) ↔ Database (SQLite + Prisma)
```

- **Separation of Concerns**: Cada módulo tem responsabilidade única
- **Clean Architecture**: Camadas bem definidas
- **Type Safety**: TypeScript end-to-end
- **Validation**: Frontend (Zod) + Backend (class-validator)
- **Testing**: Vitest para ambos

---

## Endpoints Principais da API

### Auth (Autenticação)

```http
POST   /api/auth/login          # Login e obter tokens JWT
POST   /api/auth/register       # Registrar novo usuário
POST   /api/auth/refresh        # Renovar access token
POST   /api/auth/validate       # Validar token
PATCH  /api/auth/change-password # Alterar senha (requer auth)
```

### Intentions (Intenções)

```http
POST   /api/intentions          # Criar intenção (público)
GET    /api/intentions          # Listar intenções (admin)
PATCH  /api/intentions/:id      # Aprovar/Recusar (admin)
```

### Invitations (Convites)

```http
GET    /api/invitations/validate/:token  # Validar token (público)
POST   /api/invitations                  # Criar convite (admin)
```

### Members (Membros)

```http
POST   /api/members             # Cadastrar membro via token (público)
GET    /api/members             # Listar membros
GET    /api/members/:id         # Detalhes do membro
```

### Referrals (Indicações)

```http
POST   /api/referrals                    # Criar indicação
GET    /api/referrals/sent/:memberId     # Indicações enviadas
GET    /api/referrals/received/:memberId # Indicações recebidas
PATCH  /api/referrals/:id/status         # Atualizar status
```

---

## Contas Disponíveis para Login

Para testar a aplicação, utilize as seguintes contas pré-configuradas:

### 👤 Administrador

- **Email**: `admin@example.com`
- **Senha**: `admin123`
- **Acesso**: Dashboard administrativo completo, gerenciamento de intenções, membros, reuniões, finanças e avisos

### 👤 Membro

- **Email**: `member@gmail.com`
- **Senha**: `12345678`
- **Acesso**: Dashboard do membro, perfil, indicações, reuniões e avisos

---

## Fluxo Completo de Uso da Aplicação

### 📋 Para Visitantes (Não Autenticados)

#### 1. Enviar Intenção de Participação

1. Acesse `http://localhost:3000` (página inicial)
2. Clique em "Quero Participar" ou acesse diretamente `/intention`
3. Preencha o formulário com:
   - Nome completo
   - Email
   - Telefone
   - Área de atuação
   - Nome da empresa (opcional)
   - Descrição/motivação (opcional)
4. Clique em "Enviar Intenção"
5. Aguarde a aprovação do administrador

#### 2. Cadastro via Convite (Após Aprovação)

1. Receba o link de cadastro com token (gerado pelo admin após aprovação)
2. Acesse o link: `http://localhost:3000/register/[token]`
3. O sistema valida o token automaticamente
4. Preencha o formulário completo em etapas:
   - **Etapa 1**: Dados pessoais (nome, email, telefone, CPF, data de nascimento)
   - **Etapa 2**: Dados profissionais (empresa, cargo, área, descrição, website)
   - **Etapa 3**: Endereço (rua, cidade, estado, CEP)
   - **Etapa 4**: Redes sociais (LinkedIn, Instagram, Facebook)
   - **Etapa 5**: Senha (defina senha para acesso futuro)
5. Clique em "Finalizar Cadastro"
6. Após o cadastro, você poderá fazer login normalmente

#### 3. Login

1. Acesse `http://localhost:3000/login`
2. Digite seu email e senha
3. Clique em "Entrar"
4. Você será redirecionado automaticamente para seu dashboard (Admin ou Membro)

---

### 👨‍💼 Para Administradores

#### 1. Login e Acesso ao Dashboard

1. Faça login com a conta de administrador
2. Você será redirecionado para `/admin/dashboard`
3. Visualize métricas gerais:
   - Total de membros (ativos/inativos)
   - Intenções pendentes/aprovadas/recusadas
   - Estatísticas de indicações
   - Próximas reuniões

#### 2. Gerenciar Intenções

1. Acesse `/admin/intentions` no menu lateral
2. Visualize todas as intenções com filtros:
   - Status: Pending, Approved, Rejected
   - Busca por nome ou email
3. Para cada intenção, você pode:
   - **Aprovar**: Cria automaticamente um convite com token
   - **Recusar**: Marca a intenção como rejeitada
   - **Ver detalhes**: Visualiza informações completas
4. Após aprovar, copie o link de cadastro gerado e envie ao candidato

#### 3. Gerenciar Membros

1. Acesse a seção de membros (se disponível) ou visualize através do dashboard
2. Veja lista de todos os membros cadastrados
3. Visualize status, área de atuação e informações de contato

#### 4. Gerenciar Reuniões

1. Acesse `/admin/meetings`
2. Visualize reuniões agendadas e passadas
3. Crie novas reuniões com:
   - Título e descrição
   - Data e hora
   - Localização (presencial ou virtual)
   - Link para reunião virtual (se aplicável)
4. Controle de presença:
   - Visualize lista de membros
   - Marque presença/ausência
   - Registre substitutos

#### 5. Gestão Financeira

1. Acesse `/admin/finances`
2. Visualize:
   - Mensalidades de todos os membros
   - Status de pagamentos (PENDING, PAID, OVERDUE)
   - Histórico de pagamentos
3. Registre pagamentos:
   - Selecione o membro e mês
   - Informe valor e método de pagamento
   - Marque como pago

#### 6. Publicar Avisos

1. Acesse `/admin/announcements`
2. Clique em "Novo Aviso"
3. Preencha:
   - Título
   - Conteúdo
   - Fixar como importante (opcional)
4. Publique o aviso (visível para todos os membros)

---

### 👤 Para Membros

#### 1. Login e Acesso ao Dashboard

1. Faça login com sua conta de membro
2. Você será redirecionado para `/member/dashboard`
3. Visualize suas métricas pessoais:
   - Indicações enviadas/recebidas
   - Taxa de conversão
   - Próximas reuniões
   - Status de pagamentos

#### 2. Gerenciar Perfil

1. Acesse `/member/profile`
2. Visualize e edite suas informações:
   - Dados pessoais
   - Dados profissionais
   - Endereço
   - Redes sociais
   - Foto de perfil (se implementado)
3. Altere sua senha, se necessário
4. Salve as alterações

#### 3. Sistema de Indicações

**Enviar Indicação:**
1. Acesse `/member/referrals`
2. Clique em "Nova Indicação" ou acesse `/member/referrals/new`
3. Selecione o membro que receberá a indicação
4. Preencha:
   - Nome do cliente
   - Contato do cliente (opcional)
   - Descrição da oportunidade
   - Valor estimado (opcional)
5. Envie a indicação

**Visualizar Indicações Enviadas:**
- Acesse `/member/referrals` → aba "Enviadas"
- Veja todas as indicações que você enviou
- Acompanhe o status de cada uma
- Visualize valores fechados

**Visualizar Indicações Recebidas:**
- Acesse `/member/referrals` → aba "Recebidas"
- Veja indicações que outros membros enviaram para você
- Atualize o status:
  - **PENDING**: Aguardando ação
  - **IN_PROGRESS**: Em negociação
  - **CLOSED_WON**: Negócio fechado (informe valor real)
  - **CLOSED_LOST**: Oportunidade perdida

#### 4. Visualizar Reuniões

1. Acesse `/member/meetings`
2. Veja:
   - Próximas reuniões agendadas
   - Histórico de reuniões passadas
   - Sua frequência de participação
3. Confirme presença (se a funcionalidade estiver disponível)

#### 5. Visualizar Avisos

1. Acesse `/member/announcements`
2. Veja todos os avisos publicados pelo admin
3. Avisos fixados aparecem primeiro
4. Visualize conteúdo completo de cada aviso

#### 6. Acompanhar Finanças

1. No dashboard ou seção dedicada, visualize:
   - Suas mensalidades
   - Status de pagamento
   - Histórico financeiro
   - Próximos vencimentos

---

## Prisma Studio

Para visualizar e editar dados diretamente:

```bash
cd backend
npx prisma studio
```

Abre em `http://localhost:5555`

---

## Troubleshooting

### Erro: "Cannot find module '@prisma/client'"

**Solução:**
```bash
cd backend
npx prisma generate
```

### Erro: "CORS policy"

**Solução:**
Verifique se `CORS_ORIGIN` no backend está configurado para `http://localhost:3000`

### Erro: "Database does not exist"

**Solução:**
```bash
cd backend
npx prisma migrate dev --name init
```

### Frontend não conecta na API

**Solução:**
1. Verifique se o backend está rodando em `http://localhost:3001`
2. Verifique se `NEXT_PUBLIC_API_URL` está correto no frontend

---
---

## Licença

Este projeto é distribuído sob a licença MIT. Veja `LICENSE` para mais informações.


