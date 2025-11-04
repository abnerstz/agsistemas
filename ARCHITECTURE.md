# Arquitetura da Plataforma de Gestão de Networking

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Diagrama da Arquitetura](#diagrama-da-arquitetura)
3. [Modelo de Dados](#modelo-de-dados)
4. [Estrutura de Componentes Frontend](#estrutura-de-componentes-frontend)
5. [Definição da API](#definição-da-api)
6. [Fluxos de Dados](#fluxos-de-dados)
7. [Decisões Técnicas](#decisões-técnicas)

---

## Visão Geral

A plataforma foi arquitetada seguindo princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**, com separação clara de responsabilidades entre camadas.

### Stack Tecnológica

**Backend:**
- NestJS: Framework Node.js enterprise-grade com forte typing e arquitetura modular
- Prisma: ORM type-safe com excelente DX e migrations automáticas
- SQLite: Database leve e portável, ideal para MVPs e ambientes de desenvolvimento
- Vitest: Test runner rápido e moderno

**Frontend:**
- Next.js 14+: Framework React com App Router, SSR, e otimizações built-in
- Tailwind CSS: Utility-first CSS para desenvolvimento rápido
- shadcn/ui: Componentes acessíveis e customizáveis
- React Query: State management para server state com cache inteligente
- Zod: Validação type-safe de schemas

---

## Diagrama da Arquitetura

### Visão de Alto Nível

```mermaid
graph TB
    subgraph "Frontend - Next.js"
        UI[UI Components<br/>shadcn/ui + Tailwind]
        Pages[Pages/Routes<br/>App Router]
        Forms[Forms<br/>React Hook Form + Zod]
        Query[React Query<br/>Server State]
        API_Client[API Client<br/>Axios]
    end

    subgraph "Backend - NestJS"
        Controllers[Controllers<br/>REST Endpoints]
        Guards[Guards<br/>JWT + Role-based]
        Services[Services<br/>Business Logic]
        DTOs[DTOs<br/>Validation]
        Auth[Auth Module<br/>JWT + Passport]
        Prisma_Client[Prisma Client<br/>ORM]
    end

    subgraph "Database"
        SQLite[(SQLite<br/>dev.db)]
    end

    UI --> Pages
    Pages --> Forms
    Forms --> Query
    Query --> API_Client
    API_Client -->|HTTP/JSON| Controllers
    Controllers --> Guards
    Controllers --> DTOs
    Controllers --> Services
    Services --> Prisma_Client
    Prisma_Client --> SQLite

    style UI fill:#3B82F6,color:#fff
    style Controllers fill:#10B981,color:#fff
    style SQLite fill:#EF4444,color:#fff
```

### Camadas da Aplicação

```mermaid
graph LR
    subgraph "Presentation Layer"
        A[UI Components]
        B[Pages]
        C[Forms]
    end

    subgraph "Application Layer"
        D[React Query]
        E[API Client + Axios]
        F[Controllers]
        G[JWT Guards + Role Guards]
        Auth_Layer[Auth Context + Token Management]
    end

    subgraph "Business Logic Layer"
        H[Services]
        I[DTOs]
        J[Domain Models]
    end

    subgraph "Data Access Layer"
        K[Prisma ORM]
        L[Repositories]
    end

    subgraph "Infrastructure"
        M[SQLite Database]
    end

    A --> D
    B --> D
    C --> D
    D --> Auth_Layer
    D --> E
    E --> F
    F --> G
    G --> Auth_Layer
    F --> H
    H --> I
    H --> J
    H --> K
    K --> L
    L --> M
```

### Fluxo de Autenticação JWT

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant AuthService as AuthService
    participant JWTGuard as JwtAuthGuard
    participant Controller as Controller
    participant Service as Service
    participant DB as Database

    Note over Client,DB: Login Flow
    Client->>AuthService: POST /api/auth/login {email, password}
    AuthService->>DB: Find user by email
    DB-->>AuthService: User data
    AuthService->>AuthService: Verify password (bcrypt)
    AuthService->>AuthService: Generate JWT tokens
    AuthService-->>Client: {accessToken, refreshToken, user}
    Client->>Client: Store tokens in localStorage

    Note over Client,DB: Authenticated Request Flow
    Client->>Controller: Request with Authorization: Bearer <token>
    Controller->>JWTGuard: Validate JWT token
    JWTGuard->>JWTGuard: Verify token signature
    JWTGuard->>DB: Load user from token payload
    DB-->>JWTGuard: User data with role
    
    alt Valid Token & User
        JWTGuard-->>Controller: ✅ Authorized (user attached)
        Controller->>Service: Execute business logic
        Service->>DB: Query/Mutation
        DB-->>Service: Data
        Service-->>Controller: Result
        Controller-->>Client: 200 OK + Data
    else Invalid/Expired Token
        JWTGuard-->>Controller: ❌ Unauthorized
        Controller-->>Client: 401 Unauthorized
    end

    Note over Client,DB: Token Refresh Flow
    Client->>AuthService: POST /api/auth/refresh {refreshToken}
    AuthService->>AuthService: Verify refresh token
    AuthService->>AuthService: Generate new access token
    AuthService-->>Client: {accessToken, refreshToken?}
```

---

## Modelo de Dados

### Diagrama de Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    User ||--o| Member : "has"
    Intention ||--o| Invitation : "generates"
    Invitation ||--|| Member : "creates"
    Member ||--o{ Referral : "sends"
    Member ||--o{ Referral : "receives"
    Member ||--o{ Attendance : "attends"
    Member ||--o{ OneOnOne : "initiates"
    Member ||--o{ OneOnOne : "receives"
    Member ||--o{ ThankYou : "sends"
    Member ||--o{ ThankYou : "receives"
    Member ||--o{ Subscription : "has"
    Meeting ||--o{ Attendance : "has"
    Subscription ||--o| Payment : "paid_by"

    User {
        uuid id PK
        string email UK
        enum role
        uuid memberId FK
        datetime createdAt
        datetime updatedAt
    }

    Intention {
        uuid id PK
        string fullName
        string email
        string phone
        string businessArea
        enum status
        datetime createdAt
        datetime updatedAt
    }

    Invitation {
        uuid id PK
        string token UK
        string email
        uuid intentionId FK
        datetime expiresAt
        boolean isUsed
        datetime usedAt
        datetime createdAt
    }

    Member {
        uuid id PK
        uuid invitationId FK
        string fullName
        string email UK
        string phone
        string companyName
        string businessArea
        enum status
        datetime joinedAt
        datetime createdAt
    }

    Referral {
        uuid id PK
        uuid fromMemberId FK
        uuid toMemberId FK
        string clientName
        string businessDescription
        enum status
        float estimatedValue
        float closedValue
        datetime createdAt
        datetime closedAt
    }

    Meeting {
        uuid id PK
        string title
        datetime date
        string location
        boolean isVirtual
        datetime createdAt
    }

    Attendance {
        uuid id PK
        uuid meetingId FK
        uuid memberId FK
        boolean isPresent
        datetime checkedInAt
    }

    OneOnOne {
        uuid id PK
        uuid initiatorId FK
        uuid receiverId FK
        datetime scheduledAt
        datetime completedAt
    }

    ThankYou {
        uuid id PK
        uuid fromMemberId FK
        uuid toMemberId FK
        string message
        boolean isPublic
        datetime createdAt
    }

    Subscription {
        uuid id PK
        uuid memberId FK
        string monthYear
        float amount
        datetime dueDate
    }

    Payment {
        uuid id PK
        uuid subscriptionId FK
        float amount
        enum status
        datetime paidAt
    }
```

### Enums

```typescript
// Prisma Enums

enum IntentionStatus {
  PENDING      // Aguardando análise
  APPROVED     // Aprovada pelo admin
  REJECTED     // Recusada pelo admin
}

enum MemberStatus {
  ACTIVE       // Ativo no grupo
  INACTIVE     // Inativo temporariamente
  SUSPENDED    // Suspenso por inadimplência ou violação
}

enum ReferralStatus {
  PENDING      // Aguardando ação
  IN_PROGRESS  // Em negociação
  CLOSED_WON   // Negócio fechado
  CLOSED_LOST  // Oportunidade perdida
}

enum PaymentStatus {
  PENDING      // Aguardando pagamento
  PAID         // Pago
  OVERDUE      // Atrasado
  CANCELLED    // Cancelado
}

enum UserRole {
  ADMIN        // Administrador
  MEMBER       // Membro comum
}
```

### Justificativa: Por que SQLite?

**Vantagens:**
1. ✅ **Zero Configuração**: Não requer servidor de banco de dados separado
2. ✅ **Portabilidade**: Arquivo único `.db` fácil de copiar e fazer backup
3. ✅ **Performance**: Excelente para cargas de trabalho médias (até ~100k registros)
4. ✅ **Desenvolvimento**: Setup instantâneo para novos desenvolvedores
5. ✅ **Custo**: Completamente gratuito, sem custos de hosting

**Quando migrar para PostgreSQL/MySQL:**
- Mais de 10.000 membros ativos
- Necessidade de queries complexas com JOINs pesados
- Múltiplos escritores concorrentes
- Replicação e backup automatizado

### Justificativa: Por que Prisma?

**Vantagens:**
1. ✅ **Type Safety**: Tipos TypeScript gerados automaticamente
2. ✅ **Developer Experience**: Autocomplete e IntelliSense perfeitos
3. ✅ **Migrations**: Sistema de migrations robusto e versionado
4. ✅ **Relations**: Gerenciamento fácil de relacionamentos complexos
5. ✅ **Prisma Studio**: GUI visual para explorar dados
6. ✅ **Performance**: Query engine otimizado em Rust

---

## Estrutura de Componentes Frontend

### Organização de Arquivos

```
frontend/src/
├── app/                          # Next.js App Router
│   ├── (public)/                 # Rotas públicas (sem auth)
│   │   ├── login/                # Página de login
│   │   │   └── page.tsx
│   │   ├── register/            # Registro de usuários
│   │   │   ├── page.tsx          # Registro público
│   │   │   └── [token]/          # Registro via convite
│   │   │       └── page.tsx
│   │   └── intention/            # Formulário de intenção
│   │       └── page.tsx
│   ├── (admin)/                  # Rotas admin (com JWT + Role Guard)
│   │   ├── admin/
│   │   │   ├── dashboard/        # Dashboard administrativo
│   │   │   │   └── page.tsx
│   │   │   ├── intentions/       # Gerenciar intenções
│   │   │   │   └── page.tsx
│   │   │   ├── meetings/         # Gerenciar reuniões
│   │   │   │   └── page.tsx
│   │   │   ├── finances/         # Gestão financeira
│   │   │   │   └── page.tsx
│   │   │   └── announcements/    # Gerenciar avisos
│   │   │       └── page.tsx
│   │   └── layout.tsx            # Layout com sidebar admin
│   ├── (member)/                 # Rotas de membros (com JWT Guard)
│   │   ├── member/
│   │   │   ├── dashboard/        # Dashboard do membro
│   │   │   │   └── page.tsx
│   │   │   ├── profile/          # Perfil do membro
│   │   │   │   └── page.tsx
│   │   │   ├── referrals/        # Sistema de indicações
│   │   │   │   ├── page.tsx      # Listar indicações
│   │   │   │   └── new/          # Criar indicação
│   │   │   │       └── page.tsx
│   │   │   ├── meetings/         # Visualizar reuniões
│   │   │   │   └── page.tsx
│   │   │   └── announcements/     # Visualizar avisos
│   │   │       └── page.tsx
│   │   └── layout.tsx            # Layout com sidebar membro
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Página inicial
│   └── globals.css               # Estilos globais
│
├── components/
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── table.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   ├── tabs.tsx
│   │   ├── toast.tsx
│   │   ├── select.tsx
│   │   └── skeleton.tsx
│   ├── forms/                    # Form components específicos
│   │   ├── intention-form.tsx
│   │   ├── member-registration-form.tsx
│   │   └── referral-form.tsx
│   ├── layouts/                  # Layout components
│   │   ├── sidebar.tsx           # Sidebar com navegação
│   │   └── ... (outros layouts)
│   └── shared/                   # Componentes compartilhados
│       ├── loading-spinner.tsx
│       ├── error-message.tsx
│       └── empty-state.tsx
│
├── contexts/                     # React Contexts
│   └── AuthContext.tsx           # Context de autenticação
│
├── lib/
│   ├── api/                      # API client (Axios)
│   │   ├── client.ts             # Axios instance configurado
│   │   ├── auth.ts               # Auth endpoints
│   │   ├── intentions.ts         # Intentions endpoints
│   │   ├── invitations.ts        # Invitations endpoints
│   │   ├── members.ts            # Members endpoints
│   │   ├── referrals.ts          # Referrals endpoints
│   │   ├── meetings.ts           # Meetings endpoints
│   │   ├── announcements.ts      # Announcements endpoints
│   │   └── finances.ts           # Finances endpoints
│   ├── hooks/                    # Custom hooks
│   │   ├── use-intentions.ts     # React Query hooks
│   │   ├── use-members.ts
│   │   └── use-referrals.ts
│   ├── schemas/                  # Zod schemas
│   │   ├── intention.schema.ts
│   │   ├── member.schema.ts
│   │   └── referral.schema.ts
│   ├── providers/               # Context providers
│   │   └── QueryProvider.tsx    # React Query provider
│   └── utils.ts                  # Utility functions
│
└── types/                        # TypeScript types
    ├── intention.ts
    ├── member.ts
    ├── referral.ts
    └── api.ts
```

### Design System - Atomic Design

**Átomos (Atoms):**
- Button, Input, Label, Badge, Skeleton
- Componentes básicos do shadcn/ui

**Moléculas (Molecules):**
- Form Field (Label + Input + Error)
- Card Header/Body/Footer
- Table Row com Actions

**Organismos (Organisms):**
- IntentionForm
- MemberRegistrationForm
- IntentionsTable
- ReferralsList

**Templates:**
- AdminLayout (Sidebar + Header + Content)
- MemberLayout (Sidebar + Header + Content)
- PublicLayout (Header + Content)

**Pages:**
- Intentions Page
- Register Page
- Dashboard Page
- Referrals Page

### State Management

**Server State (React Query):**
- Fetching de dados da API
- Cache automático
- Refetch em background
- Optimistic updates
- Invalidação inteligente

```typescript
// Exemplo de uso
const { data: intentions, isLoading } = useIntentions({
  status: 'PENDING',
});

const createIntention = useCreateIntention();
```

**UI State (Context API / useState):**
- Estado de modals/dialogs
- Sidebar open/closed
- Theme (dark/light mode)
- Toast notifications

### Form Handling

**React Hook Form + Zod:**
- Validação type-safe
- Schemas reutilizáveis
- Integração com shadcn/ui Form components
- Validação progressiva (on blur, on submit)

```typescript
// Exemplo de schema
export const intentionSchema = z.object({
  fullName: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().regex(/^\d{11}$/, 'Telefone inválido'),
  businessArea: z.string().min(1, 'Área de atuação é obrigatória'),
});

type IntentionFormData = z.infer<typeof intentionSchema>;
```

---

## Definição da API

### Base URL

```
Development: http://localhost:3001/api
Production: https://api.networking-platform.com/api
```

### Headers Padrão

```http
Content-Type: application/json
X-Admin-Secret: <secret-key>  # Apenas para rotas admin
```

---

### 1. Gestão de Intenções

#### POST `/api/intentions`

Criar nova intenção de participação (público).

**Request:**
```typescript
{
  fullName: string;
  email: string;
  phone: string;
  businessArea: string;
  companyName?: string;
  description?: string;
}
```

**Response: 201 Created**
```typescript
{
  id: string;
  fullName: string;
  email: string;
  phone: string;
  businessArea: string;
  companyName: string | null;
  description: string | null;
  status: "PENDING";
  createdAt: string; // ISO 8601
  updatedAt: string;
}
```

**Errors:**
- 400: Validation failed
- 409: Email already exists

---

#### GET `/api/intentions`

Listar intenções (admin only).

**Headers:** `X-Admin-Secret: <secret>`

**Query Params:**
```typescript
{
  status?: "PENDING" | "APPROVED" | "REJECTED";
  page?: number;      // Default: 1
  limit?: number;     // Default: 20
}
```

**Response: 200 OK**
```typescript
{
  data: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    businessArea: string;
    status: IntentionStatus;
    createdAt: string;
    reviewedAt: string | null;
    reviewedBy: string | null;
  }>;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**Errors:**
- 401: Unauthorized (missing or invalid admin secret)

---

#### PATCH `/api/intentions/:id`

Aprovar ou recusar intenção (admin only).

**Headers:** `X-Admin-Secret: <secret>`

**Request:**
```typescript
{
  status: "APPROVED" | "REJECTED";
  reviewedBy?: string;
}
```

**Response: 200 OK**
```typescript
{
  id: string;
  status: "APPROVED" | "REJECTED";
  reviewedAt: string;
  reviewedBy: string;
  // ... outros campos
}
```

**Side Effects:**
- Se `status: "APPROVED"`: Cria um `Invitation` automaticamente
- Retorna o invitation token para o admin copiar o link

**Errors:**
- 401: Unauthorized
- 404: Intention not found
- 400: Invalid status transition

---

### 2. Sistema de Convites

#### GET `/api/invitations/validate/:token`

Validar token de convite antes de mostrar formulário de cadastro.

**Response: 200 OK**
```typescript
{
  valid: boolean;
  email: string;
  intention: {
    fullName: string;
    businessArea: string;
  };
  expiresAt: string;
}
```

**Errors:**
- 404: Token not found
- 410: Token expired or already used

---

#### POST `/api/invitations`

Gerar convite manualmente (admin only).

**Headers:** `X-Admin-Secret: <secret>`

**Request:**
```typescript
{
  intentionId: string;
  expiresInDays?: number; // Default: 7
}
```

**Response: 201 Created**
```typescript
{
  id: string;
  token: string;
  email: string;
  registrationLink: string; // Full URL
  expiresAt: string;
}
```

---

### 3. Gestão de Membros

#### POST `/api/members`

Cadastrar novo membro via token.

**Request:**
```typescript
{
  invitationToken: string;
  
  // Dados Pessoais
  fullName: string;
  email: string;
  phone: string;
  birthDate?: string;
  cpf?: string;
  
  // Dados Profissionais
  companyName: string;
  businessArea: string;
  jobTitle: string;
  companyDescription?: string;
  website?: string;
  
  // Endereço
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  
  // Redes Sociais
  linkedin?: string;
  instagram?: string;
  facebook?: string;
}
```

**Response: 201 Created**
```typescript
{
  id: string;
  fullName: string;
  email: string;
  status: "ACTIVE";
  joinedAt: string;
  // ... outros campos
}
```

**Side Effects:**
- Marca o invitation como usado (`isUsed: true, usedAt: now()`)
- Cria um User associado
- Simula envio de email de boas-vindas: `console.log('Email enviado para:', email)`

**Errors:**
- 400: Validation failed
- 404: Invalid token
- 410: Token expired or already used
- 409: Email already registered

---

#### GET `/api/members`

Listar todos os membros (admin/member).

**Query Params:**
```typescript
{
  status?: MemberStatus;
  businessArea?: string;
  search?: string; // Busca por nome, email ou empresa
}
```

**Response: 200 OK**
```typescript
{
  data: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    businessArea: string;
    jobTitle: string;
    status: MemberStatus;
    photoUrl: string | null;
    joinedAt: string;
  }>;
}
```

---

#### GET `/api/members/:id`

Obter detalhes de um membro.

**Response: 200 OK**
```typescript
{
  id: string;
  fullName: string;
  email: string;
  phone: string;
  // ... todos os campos do membro
  stats: {
    referralsSent: number;
    referralsReceived: number;
    meetingsAttended: number;
  };
}
```

---

### 4. Sistema de Indicações (Referrals)

#### POST `/api/referrals`

Criar nova indicação.

**Request:**
```typescript
{
  fromMemberId: string;
  toMemberId: string;
  clientName: string;
  clientContact?: string;
  businessDescription: string;
  estimatedValue?: number;
}
```

**Response: 201 Created**
```typescript
{
  id: string;
  fromMemberId: string;
  toMemberId: string;
  fromMember: {
    id: string;
    fullName: string;
    businessArea: string;
  };
  toMember: {
    id: string;
    fullName: string;
    businessArea: string;
  };
  clientName: string;
  businessDescription: string;
  status: "PENDING";
  createdAt: string;
}
```

**Errors:**
- 400: Validation failed
- 404: Member not found
- 422: Cannot refer to yourself

---

#### GET `/api/referrals/sent`

Listar indicações enviadas pelo membro logado.

**Query Params:**
```typescript
{
  status?: ReferralStatus;
}
```

**Response: 200 OK**
```typescript
{
  data: Array<{
    id: string;
    toMember: {
      fullName: string;
      businessArea: string;
    };
    clientName: string;
    businessDescription: string;
    status: ReferralStatus;
    estimatedValue: number | null;
    closedValue: number | null;
    createdAt: string;
    closedAt: string | null;
  }>;
}
```

---

#### GET `/api/referrals/received`

Listar indicações recebidas pelo membro logado.

**Response: 200 OK**
```typescript
// Mesmo formato de /sent, mas com fromMember ao invés de toMember
```

---

#### PATCH `/api/referrals/:id/status`

Atualizar status de indicação.

**Request:**
```typescript
{
  status: ReferralStatus;
  notes?: string;
  closedValue?: number; // Obrigatório se status = CLOSED_WON
}
```

**Response: 200 OK**
```typescript
{
  id: string;
  status: ReferralStatus;
  notes: string;
  closedValue: number | null;
  closedAt: string | null;
  updatedAt: string;
}
```

---

### 5. Dashboard e Métricas

#### GET `/api/dashboard/stats`

Estatísticas gerais (admin).

**Headers:** `X-Admin-Secret: <secret>`

**Response: 200 OK**
```typescript
{
  members: {
    total: number;
    active: number;
    inactive: number;
  };
  intentions: {
    pending: number;
    approved: number;
    rejected: number;
  };
  referrals: {
    total: number;
    pending: number;
    inProgress: number;
    closedWon: number;
    closedLost: number;
    totalValue: number; // Soma de closedValue
  };
  meetings: {
    upcoming: number;
    averageAttendance: number;
  };
}
```

---

#### GET `/api/dashboard/metrics`

Métricas de performance individual (member).

**Query Params:**
```typescript
{
  memberId: string;
  period?: "7d" | "30d" | "90d" | "1y"; // Default: 30d
}
```

**Response: 200 OK**
```typescript
{
  referrals: {
    sent: number;
    received: number;
    conversionRate: number; // % de CLOSED_WON
    totalValue: number;
  };
  meetings: {
    attended: number;
    attendanceRate: number; // %
  };
  oneOnOnes: {
    completed: number;
  };
}
```

---

## Fluxos de Dados

### Fluxo Completo de Admissão

```mermaid
sequenceDiagram
    participant User as Visitante
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database
    participant Admin as Admin

    User->>FE: Acessa /intention
    FE->>User: Mostra formulário
    User->>FE: Preenche e envia
    FE->>FE: Valida com Zod
    FE->>API: POST /api/intentions
    API->>API: Valida com class-validator
    API->>DB: Cria Intention (status: PENDING)
    DB-->>API: Intention criada
    API-->>FE: 201 Created
    FE->>User: Mostra sucesso

    Admin->>FE: Acessa /admin/intentions
    FE->>API: GET /api/intentions?status=PENDING
    Note over FE,API: Header: X-Admin-Secret
    API->>API: AdminGuard valida secret
    API->>DB: Busca intentions pendentes
    DB-->>API: Lista de intentions
    API-->>FE: 200 OK + data
    FE->>Admin: Mostra tabela

    Admin->>FE: Clica em "Aprovar"
    FE->>API: PATCH /api/intentions/:id {status: APPROVED}
    API->>DB: Atualiza Intention
    API->>DB: Cria Invitation com token único
    DB-->>API: Invitation criada
    API-->>FE: 200 OK + token
    FE->>Admin: Mostra link de cadastro
    
    Admin->>User: Envia link por email (simulado)
    Note over Admin,User: /register/abc-123-token

    User->>FE: Acessa /register/:token
    FE->>API: GET /api/invitations/validate/:token
    API->>DB: Verifica token válido
    DB-->>API: Token válido
    API-->>FE: 200 OK + dados da intenção
    FE->>User: Mostra formulário de cadastro

    User->>FE: Preenche cadastro completo
    FE->>FE: Valida multi-step form
    FE->>API: POST /api/members
    API->>DB: Cria Member
    API->>DB: Marca Invitation como usado
    API->>DB: Cria User
    DB-->>API: Member criado
    API->>API: console.log('Email enviado para:', email)
    API-->>FE: 201 Created
    FE->>User: Mostra sucesso + próximos passos
```

### Fluxo de Indicação (Referral)

```mermaid
sequenceDiagram
    participant M1 as Membro A
    participant FE as Frontend
    participant API as Backend
    participant DB as Database
    participant M2 as Membro B

    M1->>FE: Acessa /member/referrals/new
    FE->>API: GET /api/members (para popular select)
    API->>DB: Busca membros ativos
    DB-->>API: Lista de membros
    API-->>FE: Membros
    FE->>M1: Mostra formulário

    M1->>FE: Seleciona Membro B e preenche detalhes
    FE->>FE: Valida com Zod
    FE->>API: POST /api/referrals
    API->>DB: Cria Referral (status: PENDING)
    DB-->>API: Referral criada
    API-->>FE: 201 Created
    FE->>M1: Mostra toast de sucesso

    M2->>FE: Acessa /member/referrals
    FE->>API: GET /api/referrals/received
    API->>DB: Busca referrals para M2
    DB-->>API: Lista de referrals
    API-->>FE: Data
    FE->>M2: Mostra card com indicação

    M2->>FE: Clica em "Atualizar Status" > IN_PROGRESS
    FE->>API: PATCH /api/referrals/:id/status
    API->>DB: Atualiza status
    DB-->>API: Atualizado
    API-->>FE: 200 OK
    FE->>M2: Atualiza UI + toast

    Note over M2: Tempo passa... negócio fecha

    M2->>FE: Atualiza para CLOSED_WON + valor
    FE->>API: PATCH /api/referrals/:id/status
    API->>DB: Atualiza status + closedValue + closedAt
    DB-->>API: Atualizado
    API-->>FE: 200 OK
    FE->>M2: Mostra sucesso 🎉

    M1->>FE: Acessa /member/referrals
    FE->>API: GET /api/referrals/sent
    API->>DB: Busca referrals de M1
    DB-->>API: Lista com indicação CLOSED_WON
    API-->>FE: Data
    FE->>M1: Mostra badge verde "Fechado" 💰
```

---

## Decisões Técnicas

### 1. Por que NestJS no Backend?

**Vantagens:**
- ✅ Arquitetura modular e escalável
- ✅ TypeScript first-class support
- ✅ Dependency Injection built-in
- ✅ Decorators para validação e guards
- ✅ CLI poderoso para gerar código
- ✅ Comunidade grande e ativa
- ✅ Fácil de testar (TestingModule)

**Alternativas consideradas:**
- Express.js: Muito baixo nível, requer muita configuração
- Fastify: Performance excelente mas ecossistema menor
- Adonis.js: Bom, mas menos adotado que NestJS

**Decisão:** NestJS pela maturidade, arquitetura enterprise, e TypeScript perfeito.

---

### 2. Por que Next.js 14+ com App Router?

**Vantagens:**
- ✅ App Router: File-based routing moderno
- ✅ Server Components: Melhor performance
- ✅ Route Groups: Organização lógica sem afetar URLs
- ✅ Layouts aninhados: Compartilhar UI entre páginas
- ✅ SEO otimizado: SSR e metadata por página
- ✅ Image optimization built-in
- ✅ TypeScript first-class support

**Alternativas consideradas:**
- Create React App: Deprecated, sem SSR
- Vite + React Router: Bom para SPAs mas sem SSR fácil
- Remix: Excelente mas menos adotado que Next

**Decisão:** Next.js 14 pelo App Router, performance, e DX superior.

---

### 3. Por que Tailwind CSS?

**Vantagens:**
- ✅ Utility-first: Desenvolvimento rápido
- ✅ Sem CSS conflitante: Classes são escopo local
- ✅ Tree-shaking: Apenas CSS usado é incluído
- ✅ Dark mode: Suporte nativo com `dark:`
- ✅ Responsive: Breakpoints fáceis com prefixos
- ✅ Customização: `tailwind.config.ts` poderoso

**Decisão:** Tailwind pela velocidade de desenvolvimento e consistência.

---

### 4. Por que shadcn/ui?

**Vantagens:**
- ✅ Não é uma biblioteca: Você possui o código
- ✅ Acessibilidade: Radix UI por baixo dos panos
- ✅ Customizável: Tailwind + cva para variants
- ✅ TypeScript: Fully typed
- ✅ Composição: Componentes flexíveis
- ✅ Dark mode: Funciona out-of-the-box

**Alternativas consideradas:**
- Material UI: Pesado, difícil de customizar
- Chakra UI: Bom mas CSS-in-JS adiciona overhead
- Ant Design: Muito opinativo, estilo difícil de mudar

**Decisão:** shadcn/ui pela flexibilidade e posse do código.

---

### 5. Por que React Query (TanStack Query)?

**Vantagens:**
- ✅ Cache inteligente: Evita requests desnecessários
- ✅ Refetch automático: Background updates
- ✅ Loading/error states: Built-in
- ✅ Mutations: Com invalidação automática
- ✅ Optimistic updates: UX instantânea
- ✅ DevTools: Debug visual

**Decisão:** React Query elimina 90% do boilerplate de fetching.

---

### 6. Por que Zod para validação?

**Vantagens:**
- ✅ Type inference: Tipos TypeScript automáticos
- ✅ Schema reutilizável: Frontend e backend
- ✅ Error messages: Customizáveis e claros
- ✅ Composição: Schemas complexos a partir de simples
- ✅ Runtime validation: Segurança em runtime

**Decisão:** Zod pela type-safety e integração perfeita com React Hook Form.

---

### 7. Por que Vitest ao invés de Jest?

**Vantagens:**
- ✅ Velocidade: 10x mais rápido que Jest
- ✅ ESM nativo: Sem transpilação
- ✅ Compatibilidade: API similar ao Jest
- ✅ Vite integration: Usa mesma config
- ✅ Watch mode: Super rápido
- ✅ TypeScript: Zero config

**Decisão:** Vitest pela performance e DX moderna.

---

### 8. Autenticação JWT

**Implementação Atual:**
- ✅ JWT com access token e refresh token
- ✅ Passport.js com estratégia JWT
- ✅ Guards para proteção de rotas
- ✅ Role-based access control (ADMIN/MEMBER)
- ✅ Token refresh automático
- ✅ Senhas hasheadas com bcrypt

**Fluxo de Autenticação:**
1. **Login**: Usuário envia email/senha → Backend valida → Retorna accessToken + refreshToken
2. **Requisições Autenticadas**: Frontend inclui `Authorization: Bearer <token>` → Guard valida token → Anexa user ao request
3. **Token Refresh**: Quando accessToken expira → Frontend usa refreshToken → Backend retorna novo accessToken

**Segurança:**
- Tokens assinados com secret keys (JWT_SECRET, REFRESH_TOKEN_SECRET)
- Access token de curta duração (15 minutos)
- Refresh token de longa duração (7 dias)
- Senhas nunca armazenadas em texto plano (bcrypt hash)
- HTTPS obrigatório em produção
- Rate limiting recomendado para endpoints de auth

**Admin Secret (Legado):**
- Ainda utilizado para algumas rotas administrativas específicas
- Header `X-Admin-Secret` para acesso direto
- Pode ser migrado para JWT com role ADMIN no futuro

---

### 9. Estrutura Monorepo vs Multi-repo

**Decisão: Multi-repo (backend/ e frontend/ separados)**

**Vantagens:**
- ✅ Deploy independente
- ✅ Tecnologias diferentes
- ✅ Equipes podem trabalhar separadamente
- ✅ Mais simples para começar

**Quando considerar monorepo:**
- Compartilhar tipos TypeScript entre FE/BE
- CI/CD unificado
- Ferramentas como Turborepo/Nx

---

## Próximos Passos de Arquitetura

### Escalabilidade

1. **Migrar para PostgreSQL**
   - Quando: >10k membros ou alta concorrência
   - Benefícios: JSONB, full-text search, replicação

2. **Adicionar Redis para Cache**
   - Cache de queries pesadas
   - Rate limiting
   - Session storage

3. **Implementar CQRS**
   - Separar Commands e Queries
   - Event Sourcing para auditoria

4. **Adicionar Message Queue**
   - Bull/BullMQ para jobs assíncronos
   - Envio de emails em background
   - Processamento de notificações

### Segurança

1. ✅ **JWT + Refresh Tokens** (Implementado)
2. **Rate Limiting** (express-rate-limit) - Recomendado
3. **Helmet.js** para headers de segurança - Recomendado
4. ✅ **CORS** configurado por ambiente (Implementado)
5. **Validação de CSRF** - Para formulários sensíveis
6. **Audit Logging** de ações sensíveis - Recomendado
7. **2FA (Two-Factor Authentication)** - Futuro

### Observabilidade

1. **Logging estruturado** (Winston/Pino)
2. **Monitoring** (Sentry para errors)
3. **APM** (Application Performance Monitoring)
4. **Health checks** (`/health`, `/metrics`)

### CI/CD

1. **GitHub Actions**:
   - Lint e Type check
   - Tests com coverage
   - Build e deploy automático

2. **Docker**:
   - Containerização de backend e frontend
   - Docker Compose para desenvolvimento

3. **Environments**:
   - Development (local)
   - Staging (pre-production)
   - Production

---

## Conclusão

Esta arquitetura foi projetada para ser:

- ✅ **Simples de começar**: Setup rápido, dependências mínimas
- ✅ **Escalável**: Pode crescer para milhares de usuários
- ✅ **Type-safe**: TypeScript em todo lugar
- ✅ **Testável**: Arquitetura facilita testes unitários e E2E
- ✅ **Manutenível**: Código limpo, separação de responsabilidades
- ✅ **Moderna**: Tecnologias atuais e best practices

A escolha de SQLite + Prisma permite início rápido, enquanto a arquitetura modular do NestJS facilita migração futura para databases mais robustos se necessário.

