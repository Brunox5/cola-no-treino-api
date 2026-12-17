<h1 align="center">Cola no Treino · API</h1>

<p align="center">
  API REST que gera planos de treino personalizados, controla as sessões de treino e calcula a evolução do usuário.
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" />
  <img alt="Fastify" src="https://img.shields.io/badge/Fastify-5-000000?logo=fastify&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/Brunox5/cola-no-treino-web/main/docs/screenshots/hero.jpg" alt="Aplicativo Cola no Treino consumindo esta API" />
</p>

> Este repositório é o **backend**. O app que consome a API está em
> [cola-no-treino-web](https://github.com/Brunox5/cola-no-treino-web).

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Projeto de estudo](#projeto-de-estudo)
- [Arquitetura](#arquitetura)
- [Como o plano de treino é gerado](#como-o-plano-de-treino-é-gerado)
- [Modelo de dados](#modelo-de-dados)
- [Endpoints](#endpoints)
- [Autenticação](#autenticação)
- [Stack](#stack)
- [Como rodar localmente](#como-rodar-localmente)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Decisões de projeto](#decisões-de-projeto)
- [Próximos passos](#próximos-passos)
- [Autor](#autor)

## Sobre o projeto

A API sustenta o aplicativo Cola no Treino, voltado a quem está começando a treinar. Ela é responsável por:

- guardar o perfil de treino do usuário (experiência, objetivo, rotina, local, lesões e medidas);
- **gerar um plano de 4 semanas** a partir de um catálogo de 119 exercícios, respeitando o perfil;
- controlar as sessões de treino (iniciar, registrar o resultado de cada exercício e a sensação final);
- calcular sequência de dias, consistência, taxa de conclusão e tempo total de treino;
- autenticar usuários com Google e proteger todas as rotas de dados.

Toda a documentação dos endpoints é gerada a partir dos schemas Zod e fica disponível em
`/docs` (interface Scalar) e em `/swagger.json` (OpenAPI).

## Projeto de estudo

O Cola no Treino foi feito **com fins de estudo**. A base veio do bootcamp Full Stack Club, e o objetivo
foi conhecer e se atualizar em ferramentas e versões recentes do ecossistema Node, aplicando todas elas em
um produto completo, com API, banco de dados e frontend.

Ferramentas e tecnologias exploradas nesta API:

- **Fastify 5** com tipagem de ponta a ponta a partir de schemas **Zod 4**.
- **Prisma 7** com PostgreSQL 16: modelagem, migrations e seed de um catálogo de exercícios.
- **Better Auth** com Google OAuth: sessão por cookie e proteção das rotas de dados.
- **Scalar** e OpenAPI: documentação gerada a partir dos próprios schemas.
- **Vercel AI SDK** com Gemini: rota opcional de chat com assistente de treino.
- **TypeScript** estrito, **pnpm**, **dayjs** e **Docker Compose** para o banco local.

O app que consome esta API está em [cola-no-treino-web](https://github.com/Brunox5/cola-no-treino-web).

## Arquitetura

```mermaid
flowchart LR
  Web["Frontend<br/>Next.js 16"] -->|HTTP + cookie de sessão| Routes

  subgraph API["API · Fastify 5"]
    Routes["Rotas<br/>validação com Zod"] --> UseCases["Casos de uso"]
    UseCases --> Builder["Gerador de planos<br/>(workout-builder)"]
    Auth["Better Auth"]
  end

  UseCases --> DB[("PostgreSQL 16<br/>Prisma 7")]
  Auth --> DB
  Auth <-->|OAuth| Google["Google"]
  Routes -.->|opcional| AI["Chat com IA<br/>(Gemini)"]
```

As rotas apenas validam a entrada e delegam para um **caso de uso** (`src/usecases`), onde fica a regra
de negócio. O acesso a dados é feito pelo Prisma e a geração do plano é uma biblioteca isolada em
`src/lib/workout-builder`, sem dependência de HTTP.

## Como o plano de treino é gerado

O gerador é **determinístico e baseado em regras**: o mesmo perfil e a mesma semente produzem o mesmo plano,
o que torna o comportamento previsível e fácil de testar.

1. **Perfil de entrada**: nível de experiência, objetivo (hipertrofia, mobilidade, emagrecimento,
   reabilitação ou performance), foco, dias por semana, duração da sessão, local de treino e regiões com lesão.
2. **Distribuição da semana**: de 2 a 6 dias de treino, com os dias de descanso espalhados entre eles.
3. **Modelos de sessão**: cada objetivo tem uma sequência de sessões (por exemplo, corpo inteiro A/B,
   superior/inferior ou push/pull/legs) formadas por *slots* de movimento (agachar, empurrar, puxar, core etc.).
4. **Seleção de exercícios**: para cada slot o seletor filtra o catálogo por nível, equipamento disponível
   (academia, casa com equipamentos ou peso do corpo) e **contraindicações** das regiões lesionadas, evita
   repetir exercícios no plano e usa uma semente pseudoaleatória para variar de forma reproduzível.
5. **Prescrição**: séries, repetições, tempo e descanso dependem do objetivo, do nível e do tipo de exercício
   (composto, isolado, cardio ou mobilidade). A sessão é preenchida até cerca de 90% do tempo informado.
6. **Progressão em 4 semanas**: o plano passa por fases (adaptação, volume, intensidade e recuperação;
   iniciantes têm duas semanas de adaptação), ajustando séries, repetições e descanso semana a semana.

O catálogo (`prisma/data/catalog-exercises.json`) traz, para cada exercício, descrição, passo a passo,
dicas, vídeo, grupo muscular, equipamento, dificuldade e contraindicações. Ele é carregado no banco pelo seed.

## Modelo de dados

```mermaid
erDiagram
  USER ||--o{ WORKOUT_PLAN : possui
  WORKOUT_PLAN ||--|{ WORKOUT_DAY : "7 dias"
  WORKOUT_DAY ||--o{ WORKOUT_EXERCISE : contém
  CATALOG_EXERCISE ||--o{ WORKOUT_EXERCISE : "origem"
  WORKOUT_DAY ||--o{ WORKOUT_SESSION : registra
  WORKOUT_SESSION ||--o{ WORKOUT_EXERCISE_RESULT : resultados
  WORKOUT_EXERCISE ||--o{ WORKOUT_EXERCISE_RESULT : "feito ou não"

  USER {
    string id PK
    string email
    enum experienceLevel
    enum trainingGoal
    int trainingDaysPerWeek
    int sessionDurationInMinutes
    enum trainingLocation
    enum_array injuries
  }
  WORKOUT_PLAN {
    uuid id PK
    boolean isActive
    int durationInWeeks
    datetime startsAt
  }
  WORKOUT_DAY {
    uuid id PK
    enum weekDay
    boolean isRest
    int estimatedDurationInSeconds
  }
  WORKOUT_SESSION {
    uuid id PK
    datetime startedAt
    datetime completedAt
    enum feeling
  }
  CATALOG_EXERCISE {
    string id PK
    enum primaryMuscle
    enum movementPattern
    enum difficulty
    string videoUrl
  }
```

As tabelas de autenticação (`session`, `account`, `verification`) são gerenciadas pelo Better Auth.

## Endpoints

Todas as rotas abaixo exigem usuário autenticado.

| Método  | Rota                                                         | Descrição                                           |
| ------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `GET`   | `/home/:date`                                                | Treino de hoje, sequência e consistência da semana  |
| `GET`   | `/me`                                                        | Perfil de treino do usuário                         |
| `PUT`   | `/me`                                                        | Atualiza o perfil de treino                         |
| `PUT`   | `/me/onboarding`                                             | Conclui o onboarding                                |
| `GET`   | `/stats`                                                     | Estatísticas e consistência em um intervalo de datas |
| `GET`   | `/workout-plans`                                             | Lista os planos do usuário                          |
| `POST`  | `/workout-plans`                                             | Cria um plano manualmente                           |
| `POST`  | `/workout-plans/generate`                                    | Gera o plano de 4 semanas a partir do perfil        |
| `GET`   | `/workout-plans/:workoutPlanId`                              | Detalha um plano e seus dias                        |
| `GET`   | `/workout-plans/:workoutPlanId/days/:workoutDayId`           | Detalha um dia (exercícios, instruções e sessões)   |
| `POST`  | `/workout-plans/:workoutPlanId/days/:workoutDayId/sessions`  | Inicia uma sessão de treino                         |
| `PATCH` | `/workout-plans/:workoutPlanId/days/:workoutDayId/sessions/:sessionId` | Conclui a sessão com resultados e sensação |
| `POST`  | `/ai`                                                        | Chat com assistente de treino (Gemini, opcional)    |

Regras de negócio importantes:

- um treino só pode ser iniciado no dia da semana a que pertence;
- apenas o dono do plano acessa ou altera seus dados;
- a consistência semanal considera as sessões iniciadas e concluídas em cada dia.

## Autenticação

O login usa [Better Auth](https://www.better-auth.com) com Google OAuth. A sessão é mantida em cookie e
validada em cada rota protegida. O endpoint `/api/auth/*` é exposto para o frontend.

## Stack

| Área            | Tecnologias                                          |
| --------------- | ---------------------------------------------------- |
| Runtime         | Node.js 24, TypeScript 5.9                           |
| Servidor        | Fastify 5, `fastify-type-provider-zod`, CORS         |
| Validação       | Zod 4                                                |
| Banco de dados  | PostgreSQL 16 (Docker), Prisma 7 com adapter `pg`    |
| Autenticação    | Better Auth (Google OAuth)                           |
| Documentação    | OpenAPI (`@fastify/swagger`) + Scalar API Reference  |
| IA (opcional)   | Vercel AI SDK + Google Gemini                        |
| Qualidade       | ESLint, Prettier, TypeScript                         |

## Como rodar localmente

### Pré-requisitos

- Node.js 24 e [pnpm](https://pnpm.io)
- Docker (para o PostgreSQL)
- Credenciais OAuth do Google ([console do Google Cloud](https://console.cloud.google.com/apis/credentials))

### Passo a passo

```bash
# 1. variáveis de ambiente
cp .env.example .env            # preencha as chaves (veja a tabela abaixo)

# 2. banco de dados (PostgreSQL na porta 5433)
docker compose up -d

# 3. dependências
pnpm install

# 4. tabelas e catálogo de exercícios
pnpm db:migrate
pnpm db:seed

# 5. servidor em http://localhost:3000
pnpm dev
```

A documentação interativa fica em <http://localhost:3000/docs>.

### Variáveis de ambiente

| Variável                       | Descrição                                           |
| ------------------------------ | --------------------------------------------------- |
| `PORT`                         | Porta da API (padrão `3000`)                        |
| `DATABASE_URL`                 | String de conexão do PostgreSQL                     |
| `BETTER_AUTH_SECRET`           | Segredo usado pelo Better Auth                      |
| `BETTER_AUTH_URL`              | URL pública da API                                  |
| `GOOGLE_CLIENT_ID`             | Client ID do OAuth do Google                        |
| `GOOGLE_CLIENT_SECRET`         | Client secret do OAuth do Google                    |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Chave do Gemini (só para a rota `/ai`)              |

No Google Cloud, cadastre `http://localhost:3000/api/auth/callback/google` como URI de redirecionamento autorizada.

### Scripts

| Comando           | O que faz                                    |
| ----------------- | -------------------------------------------- |
| `pnpm dev`        | Servidor em modo de desenvolvimento          |
| `pnpm db:migrate` | Aplica as migrações do Prisma                |
| `pnpm db:seed`    | Carrega o catálogo de exercícios             |
| `pnpm typecheck`  | Verificação de tipos                         |
| `pnpm lint`       | Verificação com o ESLint                     |

## Estrutura de pastas

```text
prisma/
├── schema.prisma        # modelos e enums
├── migrations/          # histórico de migrações
├── data/                # catálogo com 119 exercícios
└── seed.ts              # carga do catálogo
src/
├── index.ts             # servidor, CORS, OpenAPI e rotas
├── routes/              # rotas HTTP (home, me, stats, workout-plan, ai)
├── usecases/            # regras de negócio, um caso de uso por arquivo
├── schemas/             # schemas Zod compartilhados
├── errors/              # erros de domínio
└── lib/
    ├── auth.ts          # configuração do Better Auth
    ├── db.ts            # cliente Prisma
    └── workout-builder/ # geração e progressão do plano de treino
```

## Decisões de projeto

- **Casos de uso isolados.** Cada operação de negócio é uma classe com `execute`, independente do Fastify.
  Isso facilita leitura, reuso e testes.
- **Schemas Zod como contrato.** O mesmo schema valida a entrada, tipa o código e gera o OpenAPI, que por sua
  vez gera o cliente tipado do frontend.
- **Gerador de planos sem estado oculto.** Regras explícitas e semente pseudoaleatória deixam o resultado
  reproduzível e auditável.
- **Catálogo versionado.** Os exercícios ficam em JSON validado por Zod no seed, e o plano guarda a referência
  ao exercício do catálogo.
- **Datas tratadas em UTC com tolerância de fuso**, para que o treino do dia e a consistência não mudem de dia
  por causa do horário do cliente.

## Próximos passos

- Testes automatizados dos casos de uso e do gerador de planos.
- Ajuste de carga e repetições com base na sensação registrada em cada treino.
- Renovação automática do plano ao fim das 4 semanas.
- Pipeline de CI e publicação em produção.

## Autor

**Bruno Ribeiro** · desenvolvedor full-stack

[LinkedIn](https://www.linkedin.com/in/bruno-ribeiro-8a861a13b/) ·
[GitHub](https://github.com/Brunox5) ·
[brunoribeirox5@gmail.com](mailto:brunoribeirox5@gmail.com)
