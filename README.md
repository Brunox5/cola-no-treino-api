# Cola no Treino — API

API do app Cola no Treino: planos de treino, sessões, estatísticas e o chat com o personal trainer de IA.

## Stack

- Node.js 24 + TypeScript
- Fastify 5 + Zod 4
- Prisma 7 + PostgreSQL 16 (Docker)
- Better-Auth (login com Google)
- Vercel AI SDK + Google Gemini

## Como rodar

```bash
cp .env.example .env          # preencha as chaves
docker-compose up -d          # PostgreSQL na porta 5433
pnpm install
pnpm exec prisma migrate dev
pnpm dev                      # http://localhost:3000
```

Documentação da API: http://localhost:3000/docs
