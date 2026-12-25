# TaskFlow Roadmap

**Goal:** a job offer in the EU, UK, Ireland or UAE as a **Senior Full-Stack / AI Product Engineer**.

**Positioning:** React (9 years) + TypeScript backend (NestJS) + Python for AI (FastAPI, LLMs).

**Strategy:** one deep, deployed, well-documented project instead of many tutorials, released in versions.
Start applying after **v1**; don't wait until you feel "ready".

---

## Learning rules

1. **Build, don't watch.** No new courses. Use existing courses only as reference when stuck.
2. **I write the code.** Concept → task → build → review → checkpoint questions.
3. **Explain it back.** After each part, write notes in my own words in `notes/phase-N.md`.
4. **Verify, don't guess.** Check the real response, the real logs, `docker inspect`, the debugger.
5. **Re-test old behaviour after every change** (watch for regressions).
6. **Commit at the end of every part.**
7. **One full day off each week.**

---

## v1: Full-stack foundation → start applying for full-stack roles

### Phase 0: Setup ✅
- [x] NestJS project, structure, dependency injection basics
- [x] Docker Compose: Postgres + Redis (volumes, healthchecks)
- [x] Tooling: Bruno, VS Code debugger, Prettier/oxlint

### Phase 1: REST API fundamentals ✅
- [x] Modules, controllers, services, dependency injection
- [x] REST design, status codes, `@HttpCode`
- [x] Exceptions → HTTP responses (`NotFoundException`)
- [x] CRUD + filtering + search
- [x] DTOs + `ValidationPipe` (whitelist, forbidNonWhitelisted, transform)
- [x] Mapped types (`PartialType`)
- [x] Concepts: types vanish at runtime, validate at the boundary, allowlist > blocklist, idempotency, regressions

### Phase 2: Database (Postgres + Prisma)
- [ ] Prisma setup, schema, first migration
- [ ] Replace the in-memory array with real queries
- [ ] Relations: User → Project → Task
- [ ] Pagination (offset vs cursor), sorting, filtering in SQL
- [ ] Transactions
- [ ] Indexes: why queries get slow, and `EXPLAIN`
- [ ] ConfigModule + `.env` (no hard-coded secrets)

### Phase 3: Authentication and authorization
- [ ] Password hashing (bcrypt/argon2)
- [ ] JWT access + refresh tokens
- [ ] Guards, custom decorators (`@CurrentUser`)
- [ ] Roles and ownership checks (users only see their own data)

### Phase 4: Production-grade API
- [ ] Middleware, interceptors, custom exception filters
- [ ] Consistent error format, request IDs
- [ ] Structured logging (pino)
- [ ] Swagger/OpenAPI docs
- [ ] Health checks

### Phase 5: Redis I (caching)
- [ ] Redis data structures and key design
- [ ] Cache-aside, TTLs, invalidation
- [ ] Cache stampede, and measuring the speedup

### Phase 6: Redis II (patterns)
- [ ] Rate limiting (login, API)
- [ ] Refresh-token denylist / sessions
- [ ] Distributed locks
- [ ] Background jobs with BullMQ (due-date reminders, retries)

### Phase 7: Testing
- [ ] Unit tests with mocked providers (Vitest)
- [ ] End-to-end tests with Supertest
- [ ] Testcontainers (real Postgres/Redis in tests)

### Phase 8: Deployment
- [ ] Production Dockerfile (multi-stage)
- [ ] CI/CD with GitHub Actions (lint, test, build)
- [ ] Deploy to AWS (database, Redis, app)
- [ ] Graceful shutdown, readiness/liveness probes

### Phase 9: Next.js frontend
- [ ] Next.js App Router, server vs client components
- [ ] Auth flow against the API (tokens, protected routes)
- [ ] Task board UI, forms with validation, optimistic updates
- [ ] Deployed alongside the API

### v1 release
- [ ] README: features, architecture diagram, how to run locally
- [ ] 2-minute demo video
- [ ] Live URL on CV and LinkedIn
- [ ] **Start applying**

---

## v2: Distributed systems → senior full-stack / backend-leaning roles

### Phase 10: Kafka I (producing)
- [ ] Kafka in Docker (KRaft), Kafka UI
- [ ] Topics, partitions, keys and ordering, replication
- [ ] Producer settings: acks, idempotence
- [ ] Publish domain events: `task.created`, `task.assigned`, `task.status_changed`

### Phase 11: Kafka II (consuming)
- [ ] Consumer groups, offsets, rebalancing
- [ ] `notification-service` and `activity-service`
- [ ] Idempotent consumers (handling duplicate messages)
- [ ] Retries, dead-letter topics
- [ ] Transactional outbox pattern

### Phase 12: Real-time
- [ ] WebSockets in NestJS (gateway)
- [ ] Scaling WebSockets across instances with Redis pub/sub
- [ ] Live task board updates in Next.js

### v2 release
- [ ] Architecture diagram updated, README section on event flow
- [ ] Write-up: "How I made consumers idempotent" (blog post or README)

---

## v3: AI service → AI engineer roles

### Phase 13: Python + FastAPI
- [ ] Python essentials for a TypeScript developer (typing, async, uv/poetry)
- [ ] FastAPI: routes, Pydantic models, dependencies, errors
- [ ] Service-to-service auth with the NestJS API

### Phase 14: LLM fundamentals
- [ ] Tokens, context windows, temperature, cost
- [ ] Structured output: "create a task from this sentence" → validated JSON
- [ ] Tool / function calling: the LLM calls the TaskFlow API
- [ ] Streaming responses (SSE) → Next.js chat UI

### Phase 15: RAG
- [ ] Embeddings and vector search with `pgvector`
- [ ] Kafka-driven embedding worker (`task.created` → embed → store)
- [ ] Chunking, retrieval quality, hybrid search
- [ ] "Ask questions about my tasks" chat

### v3 release
- [ ] Demo video of the AI features
- [ ] **Start applying for AI engineer roles**

---

## v4: Advanced AI engineering → senior AI / AI product engineer

### Phase 16: Agents and MCP
- [ ] LangGraph agent: "plan my week" (multi-step, with state)
- [ ] Human-in-the-loop approval before actions
- [ ] MCP server exposing TaskFlow tools to AI clients

### Phase 17: AI in production
- [ ] Evals: automated test sets for prompts and agents
- [ ] Observability and tracing (Langfuse/LangSmith), token and cost tracking
- [ ] Caching LLM responses in Redis
- [ ] Guardrails: prompt injection, PII, output validation

### Optional
- [ ] Kubernetes basics
- [ ] GraphQL

---

## Alongside the project

### At work (most important for the CV)
- [ ] Ask lead for backend tickets in the team's Node services
- [ ] First backend ticket merged
- [ ] 3 months of regular backend contributions → update CV to "full-stack"

### Interview preparation (evenings)
- [ ] System design basics: load balancing, caching, queues, databases, scaling
- [ ] System design practice: 1 design per week, explained out loud
- [ ] Coding problems: 1 medium-level problem most evenings
- [ ] Behavioural stories (STAR format) from 9 years of experience

### Job search
- [ ] CV rewritten as Senior Full-Stack Engineer
- [ ] LinkedIn updated (headline, about, project links)
- [ ] Target list from official sponsor registers (NL, UK, Ireland)
- [ ] Check Germany's EU Blue Card and Opportunity Card (Chancenkarte) requirements on official sites
- [ ] 5–10 applications per week after v1

Track the numbers. If ~50 applications bring no replies, fix the CV, not the skills.

| Month | Applications | Replies | Interviews | Offers | What I changed |
|---|---|---|---|---|---|
| | | | | | |

---

## Daily routine

| Time | Focus |
|---|---|
| Morning, 6–11 | Deep work: build the next project step |
| Evening | System design or a coding problem · job applications · 15 minutes of notes |
| One day a week | Rest |

---

## Interview stories (fill in as you go)

Real problems from this project to talk about in interviews:

- **Mass assignment:** why I destructure request bodies and use `whitelist: true`.
- **Validate at the boundary:** a title-less task crashed search with a 500, so the fix was DTO validation, not a null check.
- **Regression:** removing an "unused" variable deleted a 404 check, which is why I re-test old behaviour after changes.
- **Silent data loss:** a typo in a Docker volume path meant Postgres data wasn't persisted; caught with `docker inspect`.
