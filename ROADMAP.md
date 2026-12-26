# TaskFlow Roadmap

**Goal:**
- **Next:** a job offer in the EU, UK, Ireland or UAE as a **Senior Full-Stack Engineer**, then **AI Engineer**.
- **Long term:** **AI Engineer → AI Architect**.

**Positioning:** React (9 years) + TypeScript backend (NestJS) + Python for AI (FastAPI, LLMs) + distributed systems for reliable AI.

**Strategy:** one deep, deployed, well-documented project instead of many tutorials, released in versions.
Start applying after **v1**; don't wait until you feel "ready".

**Edge:** reliable AI is a distributed-systems problem (state, retries, idempotency, events). v1 and v2 teach exactly that, before the AI phases begin.

---

## Timeline at a glance

Assumes ~4–5 focused hours a day, Monday to Saturday, with Sunday off.

| Milestone | Dates | Duration | Outcome |
|---|---|---|---|
| Phase 0–1 ✅ | 24 – 25 Dec 2026 | 2 days | REST API with validation |
| Phase 2: Database | 25 Dec 2026 – 9 Jan 2027 | 2 weeks | Postgres + Drizzle |
| Phase 3: Auth, organizations & roles | 11 – 27 Jan 2027 | 2.5 weeks | JWT, Google login, multi-tenant SaaS |
| Phase 4: Production-grade API + security | 28 Jan – 3 Feb 2027 | 1 week | logging, docs, errors, security headers |
| Phase 5: Redis I | 4 – 10 Feb 2027 | 1 week | caching |
| Phase 6: Redis II | 11 – 20 Feb 2027 | 1.5 weeks | rate limits, locks, jobs |
| Phase 7: Files, email & scheduled jobs | 22 – 27 Feb 2027 | 1 week | S3 uploads, emails, cron |
| Phase 8: Testing | 1 – 6 Mar 2027 | 1 week | unit + e2e tests |
| Phase 9: Deployment | 8 – 17 Mar 2027 | 1.5 weeks | live on AWS |
| Phase 10: Next.js frontend | 18 – 31 Mar 2027 | 2 weeks | full-stack app |
| **🚀 v1 release** | 1 – 7 Apr 2027 | 1 week | **start applying (full-stack)** |
| Buffer | 8 – 14 Apr 2027 | 1 week | catch up |
| Phase 11: Kafka I | 15 – 21 Apr 2027 | 1 week | producing events |
| Phase 12: Kafka II | 22 Apr – 5 May 2027 | 2 weeks | consumers, outbox |
| Phase 13: Real-time | 6 – 12 May 2027 | 1 week | WebSockets |
| Phase 14: Integrations & billing | 13 – 22 May 2027 | 1.5 weeks | webhooks, idempotency keys, Stripe |
| Phase 15: Performance & infrastructure | 24 May – 2 Jun 2027 | 1.5 weeks | load testing, tracing, Terraform |
| **🚀 v2 release** | 3 – 5 Jun 2027 | 3 days | senior full-stack roles |
| Phase 16: Python + FastAPI | 7 – 19 Jun 2027 | 2 weeks | AI service skeleton |
| Phase 17: LLM fundamentals + context engineering | 21 Jun – 7 Jul 2027 | 2.5 weeks | structured output, routing, evals, auto-triage, NL search |
| Phase 18: Production RAG | 8 – 28 Jul 2027 | 3 weeks | hybrid search, reranking, duplicate detection |
| Phase 19: Documents & multimodal | 29 Jul – 7 Aug 2027 | 1.5 weeks | PDFs, images, meeting notes → tasks |
| **🚀 v3 release** | 9 – 14 Aug 2027 | 1 week | **start applying (AI engineer)** |
| Buffer | 16 – 21 Aug 2027 | 1 week | catch up |
| Phase 20: Agents, memory, MCP, A2A | 23 Aug – 11 Sep 2027 | 3 weeks | agent loop, LangGraph, memory, multi-agent |
| Phase 21: Harness engineering + AI in production | 13 Sep – 2 Oct 2027 | 3 weeks | durable execution, evals in CI, prompt management, usage limits |
| Phase 22: Working with coding agents | 4 – 9 Oct 2027 | 1 week | specs, AGENTS.md, reviewing AI code |
| Phase 23: AI architecture | 11 – 23 Oct 2027 | 2 weeks | AI gateway, security, governance, AI system design |
| **🚀 v4 release** | 25 – 30 Oct 2027 | 1 week | senior AI engineer roles |

**Total:** about 10 months. Job applications start after v1 (April 2027) and run alongside everything else.
After v4, the path to **AI Architect** continues on the job (see the end of this file).

### Timeline rules
- **Dates are targets, not deadlines.** Understanding matters more than speed.
- **Behind by a week or less:** use the next buffer week.
- **Behind by more than a week:** skip items marked *(optional)* and move the dates. Never skip checkpoints or tests.
- **Ahead:** don't rush into the next phase. Polish the README, write notes, or practise system design.
- **Every Saturday evening (15 minutes):** tick boxes, update the job-search table, and adjust next week's dates.
- **Before starting v3 (early June 2027):** re-check the AI job market and adjust Phases 16–23. AI tooling changes every few months.
- **If a job offer arrives:** the plan adapts. Finish the current version, then continue at a slower pace.

---

## Learning rules

1. **Build, don't watch.** No new courses. Use existing courses only as reference when stuck.
2. **I write the code.** Concept → task → build → review → checkpoint questions.
   From **Phase 22** on, directing coding agents becomes part of the training. Until then, no AI-written code.
3. **Explain it back.** After each part, write notes in my own words in `notes/phase-N.md`.
4. **Verify, don't guess.** Check the real response, the real logs, `docker inspect`, the debugger.
5. **Re-test old behaviour after every change** (watch for regressions).
6. **Commit at the end of every part.**
7. **One full day off each week.**

---

## v1: Full-stack foundation → start applying for full-stack roles

### Phase 0: Setup ✅
📅 24 Dec 2026
- [x] NestJS project, structure, dependency injection basics
- [x] Docker Compose: Postgres + Redis (volumes, healthchecks)
- [x] Tooling: Bruno, VS Code debugger, Prettier/oxlint

### Phase 1: REST API fundamentals ✅
📅 24 – 25 Dec 2026
- [x] Modules, controllers, services, dependency injection
- [x] REST design, status codes, `@HttpCode`
- [x] Exceptions → HTTP responses (`NotFoundException`)
- [x] CRUD + filtering + search
- [x] DTOs + `ValidationPipe` (whitelist, forbidNonWhitelisted, transform)
- [x] Mapped types (`PartialType`)
- [x] Concepts: types vanish at runtime, validate at the boundary, allowlist > blocklist, idempotency, regressions

### Phase 2: Database (Postgres + Drizzle)
📅 25 Dec 2026 – 9 Jan 2027 · 2 weeks
- [x] Part 1: Raw SQL in psql (CREATE, INSERT, SELECT, UPDATE, DELETE, constraints, BEGIN/ROLLBACK)
- [x] Part 2: Drizzle schema, migrations, never editing applied migrations
- [x] Part 3: Replace the in-memory array with real queries (async/await, `RETURNING`, SQL injection)
- [ ] Part 4: Relations: users → projects → tasks; task fields: assignee, due date, priority, labels (many-to-many)
- [ ] Part 5: Pagination (offset vs cursor), transactions, indexes and `EXPLAIN`
- [ ] Part 6: `ConfigModule` + `.env` validation; one source of truth for task statuses

### Phase 3: Authentication, organizations & roles
📅 11 – 27 Jan 2027 · 2.5 weeks
- [ ] Password hashing (bcrypt/argon2)
- [ ] JWT access + refresh tokens
- [ ] Guards, custom decorators (`@CurrentUser`)
- [ ] **Sign in with Google** (OAuth 2.0 / OpenID Connect), safe account linking
- [ ] **Organizations (workspaces):** a multi-tenant data model where every query is scoped to the user's organization
- [ ] **Roles:** Owner / Admin / Member (role-based access control) + ownership checks
- [ ] **Invitations:** invite links with tokens and expiry (emails are sent for real in Phase 7)

### Phase 4: Production-grade API + security
📅 28 Jan – 3 Feb 2027 · 1 week
- [ ] Middleware, interceptors, custom exception filters
- [ ] Consistent error format, request IDs
- [ ] Structured logging; optionally NestJS Observe
- [ ] Swagger/OpenAPI docs + a **generated, typed API client** for the frontend
- [ ] API versioning
- [ ] **Security:** security headers (Helmet), CORS, request size limits
- [ ] Health checks

### Phase 5: Redis I (caching)
📅 4 – 10 Feb 2027 · 1 week
- [ ] Redis data structures and key design
- [ ] Cache-aside, TTLs, invalidation
- [ ] Cache stampede, and measuring the speedup

### Phase 6: Redis II (patterns)
📅 11 – 20 Feb 2027 · 1.5 weeks
- [ ] Rate limiting (login, API)
- [ ] Refresh-token denylist / sessions
- [ ] Distributed locks
- [ ] Background jobs with BullMQ (retries, backoff, failed jobs)

### Phase 7: Files, email & scheduled jobs
📅 22 – 27 Feb 2027 · 1 week
- [ ] **File attachments on tasks:** S3 uploads with presigned URLs (MinIO or LocalStack locally), type and size checks
- [ ] **Email** through a BullMQ queue: invitations, due-date reminders, templates (Mailpit locally)
- [ ] **Scheduled jobs (cron):** a daily digest email that runs on only one instance (distributed lock)
- [ ] **CSV export** of tasks, streamed (works for 100,000 rows without running out of memory)

### Phase 8: Testing
📅 1 – 6 Mar 2027 · 1 week
- [ ] Unit tests with mocked providers (Vitest)
- [ ] End-to-end tests with Supertest
- [ ] Testcontainers (real Postgres/Redis in tests)

### Phase 9: Deployment
📅 8 – 17 Mar 2027 · 1.5 weeks
- [ ] Production Dockerfile (multi-stage)
- [ ] CI/CD with GitHub Actions (lint, test, build)
- [ ] Deploy to AWS (database, Redis, S3, app)
- [ ] Secrets management (no secrets in code or images)
- [ ] Graceful shutdown, readiness/liveness probes

### Phase 10: Next.js frontend
📅 18 – 31 Mar 2027 · 2 weeks
- [ ] Next.js App Router, server vs client components
- [ ] Auth flow (email + Google), organization switcher, protected routes
- [ ] Task board UI, forms with validation, optimistic updates, file uploads
- [ ] Uses the generated typed API client from Phase 4
- [ ] Deployed alongside the API

### 🚀 v1 release
📅 1 – 7 Apr 2027 · 1 week
- [ ] README: features, architecture diagram, how to run locally
- [ ] 2-minute demo video
- [ ] Live URL on CV and LinkedIn
- [ ] **Start applying**

### Buffer
📅 8 – 14 Apr 2027 · 1 week

---

## v2: Distributed systems → senior full-stack / backend-leaning roles

### Phase 11: Kafka I (producing)
📅 15 – 21 Apr 2027 · 1 week
- [ ] Kafka in Docker (KRaft), Kafka UI
- [ ] Topics, partitions, keys and ordering, replication
- [ ] Producer settings: acks, idempotence
- [ ] Publish domain events: `task.created`, `task.assigned`, `task.status_changed`

### Phase 12: Kafka II (consuming)
📅 22 Apr – 5 May 2027 · 2 weeks
- [ ] Consumer groups, offsets, rebalancing
- [ ] `notification-service` and `activity-service`
- [ ] Idempotent consumers (handling duplicate messages)
- [ ] Retries, dead-letter topics
- [ ] Transactional outbox pattern

### Phase 13: Real-time
📅 6 – 12 May 2027 · 1 week
- [ ] WebSockets in NestJS (gateway)
- [ ] Scaling WebSockets across instances with Redis pub/sub
- [ ] Live task board updates in Next.js

### Phase 14: Integrations & billing
📅 13 – 22 May 2027 · 1.5 weeks
- [ ] **Idempotency keys:** a retried `POST` never creates a task twice
- [ ] **Outgoing webhooks:** signed (HMAC), retried, with a delivery log
- [ ] **Stripe billing:** Free and Pro plans, checkout, incoming webhooks (signature checks, each event applied exactly once), plan limits
- [ ] *(optional)* Slack integration: a `/task` command creates a task

### Phase 15: Performance & infrastructure
📅 24 May – 2 Jun 2027 · 1.5 weeks
- [ ] **Load testing with k6:** find the breaking point, then fix bottlenecks (indexes, N+1 queries, caching)
- [ ] **Distributed tracing with OpenTelemetry:** follow one request through API → Kafka → consumers
- [ ] Metrics, dashboards and alerts (p95 latency, error rate)
- [ ] **Resilience:** timeouts, retries and circuit breakers between services
- [ ] **Infrastructure as Code** with Terraform

### 🚀 v2 release
📅 3 – 5 Jun 2027 · 3 days
- [ ] Architecture diagram updated, README section on event flow
- [ ] Load-test results in the README (requests per second, p95 latency, before/after)
- [ ] Write-up: "How I made consumers idempotent" (blog post or README)

---

## v3: AI service → AI engineer roles

### Phase 16: Python + FastAPI
📅 7 – 19 Jun 2027 · 2 weeks
- [ ] Python essentials for a TypeScript developer: typing, async/await, packaging with `uv`
- [ ] Pydantic models (the Python version of DTOs)
- [ ] FastAPI: routes, dependencies, errors, OpenAPI
- [ ] Testing with pytest
- [ ] Service-to-service auth with the NestJS API (the AI acts *as the user*, never with more access)

### Phase 17: LLM fundamentals + context engineering
📅 21 Jun – 7 Jul 2027 · 2.5 weeks
- [ ] Tokens, context windows, sampling (temperature), pricing
- [ ] A provider-agnostic model layer (switch models without rewriting code)
- [ ] Structured output: "create a task from this sentence" → JSON validated with Pydantic, retry on invalid output
- [ ] Tool / function calling: the LLM calls the TaskFlow API
- [ ] Streaming responses (SSE) → Next.js chat UI
- [ ] **Context engineering:** system prompt design, few-shot examples, assembling context per request, token budgets, summarising long conversations, "lost in the middle"
- [ ] **Model routing:** a cheap model for easy requests, a strong one for hard requests; fallbacks, timeouts, retries
- [ ] **Provider prompt caching** to cut cost and latency
- [ ] **Evals from day one:** a "golden" test set for task parsing, run on every prompt change
- [ ] **AI feature: auto-triage.** Suggest priority, labels and assignee for new tasks; measure accuracy with evals
- [ ] **AI feature: natural-language search.** "Open bugs assigned to Priya due this week" → a validated filter object (never raw SQL); why text-to-SQL is risky
- [ ] *(optional)* Local models with Ollama for free development

### Phase 18: Production RAG
📅 8 – 28 Jul 2027 · 3 weeks
- [ ] Embeddings and vector search with `pgvector` (HNSW index)
- [ ] Kafka-driven embedding worker (`task.created` / `task.updated` / `task.deleted` → keep vectors in sync)
- [ ] Chunking strategies, and how they change answer quality
- [ ] **Hybrid search:** Postgres full-text + vector, combined with reciprocal rank fusion
- [ ] **Reranking** the top results
- [ ] **Query rewriting** (turning vague questions into good searches)
- [ ] **Permission filtering:** retrieval only returns tasks from the user's own organization
- [ ] **Grounding:** citations, and answering "I don't know" when the data doesn't contain the answer
- [ ] **Retrieval evals** (recall@k: did we fetch the right tasks?) and **answer evals** (faithfulness: is the answer supported by them?)
- [ ] **AI feature: duplicate detection.** "This looks similar to task #41" while creating a task
- [ ] **AI feature:** "Ask questions about my tasks" chat

### Phase 19: Documents & multimodal
📅 29 Jul – 7 Aug 2027 · 1.5 weeks
- [ ] **Document ingestion pipeline:** S3 attachment → Kafka → parse PDF/DOCX → chunk → embed, so the chat can answer from attachments too
- [ ] **Vision:** a photo of a whiteboard or a screenshot → suggested tasks (user confirms before saving)
- [ ] **Meeting notes:** a transcript → summary + action items → suggested tasks
- [ ] Evals for extraction quality

### 🚀 v3 release
📅 9 – 14 Aug 2027 · 1 week
- [ ] Demo video of the AI features
- [ ] README section: eval results, cost per request, architecture of the AI service
- [ ] **Start applying for AI engineer roles**

### Buffer
📅 16 – 21 Aug 2027 · 1 week

---

## v4: Advanced AI engineering → senior AI engineer

### Phase 20: Agents, memory, MCP, A2A
📅 23 Aug – 11 Sep 2027 · 3 weeks
- [ ] **An agent loop from scratch** (no framework): plan → call tool → observe → repeat
- [ ] **Tool design:** clear descriptions, validated inputs, error messages the model can recover from
- [ ] LangGraph: state, graphs, checkpointers
- [ ] "Plan my week" agent with **human-in-the-loop** approval before any change
- [ ] **Memory:** short-term (per conversation), long-term (user preferences), summarisation
- [ ] **Multi-agent:** supervisor + sub-agents, and when a single agent is better
- [ ] **MCP server** exposing TaskFlow tools, secured with **OAuth**
- [ ] **MCP client:** the agent uses external MCP servers
- [ ] **A2A protocol:** agent cards, agent-to-agent calls (concepts + a small demo)
- [ ] **Agent evals:** task success rate, tool-call accuracy, trajectory checks

### Phase 21: Harness engineering + AI in production
📅 13 Sep – 2 Oct 2027 · 3 weeks
- [ ] **Durable execution:** persist every step, resume after a crash, idempotent tool calls (reusing the outbox and idempotency lessons from v2)
- [ ] LangGraph checkpointers vs a workflow engine (Temporal or `@nestjs/workflows`): when to use which
- [ ] **Limits:** maximum steps, timeouts, budget per run, loop detection
- [ ] **Evals in CI:** regression suite, **LLM-as-judge** (checked against human labels), error analysis
- [ ] **Online monitoring:** user feedback, turning bad production traces into new eval cases
- [ ] **Tracing:** OpenTelemetry GenAI conventions, Langfuse or LangSmith; tokens, cost and latency per step
- [ ] **Guardrails:** direct and indirect prompt injection (malicious text inside retrieved data or documents), tool permissions, PII redaction, output validation
- [ ] **Prompt management:** versioned prompts, A/B tests, safe rollback
- [ ] **Cost control:** exact and semantic caching in Redis, routing, Batch API for the weekly AI digest
- [ ] **Usage metering:** AI usage per organization, limits per Stripe plan

### Phase 22: Working with coding agents
📅 4 – 9 Oct 2027 · 1 week
- [ ] Workflows with Claude Code, Cursor or Codex: spec → plan → implement → review
- [ ] Writing `AGENTS.md` and agent skills for this repo
- [ ] Splitting work into agent-sized tasks, with tests as the safety net
- [ ] Reviewing AI-written pull requests critically

### Phase 23: AI architecture
📅 11 – 23 Oct 2027 · 2 weeks
- [ ] **AI gateway:** one entry point for all model calls (routing, fallbacks, keys, rate limits, budgets), e.g. LiteLLM
- [ ] **Build vs buy, API vs self-hosted models** (vLLM/Ollama): cost, latency, privacy trade-offs
- [ ] **Cost modelling:** cost per request, per user, per month; latency budgets
- [ ] **Security architecture:** OWASP Top 10 for LLM applications, threat-modelling an agent, least-privilege tools, sandboxing
- [ ] **Data governance:** PII, GDPR, EU data residency, **EU AI Act** basics (important for EU employers)
- [ ] **Multi-tenant AI:** isolating each organization's data in RAG, memory and caches
- [ ] **Architecture Decision Records (ADRs)** for TaskFlow's AI choices, and C4 architecture diagrams
- [ ] **AI system design practice:** 3 full mock designs (e.g. a support chatbot, a document Q&A platform, an agent platform)

### 🚀 v4 release
📅 25 – 30 Oct 2027 · 1 week
- [ ] Final README: architecture, ADRs, eval and cost results, demo video
- [ ] Write-up: "How I made AI agents reliable" (blog post or README)

### Optional (only if ahead of schedule)
- [ ] Kubernetes basics
- [ ] GraphQL
- [ ] Voice input (speech → task)

### Out of scope (by choice)
- Fine-tuning and training models

---

## After v4: path to AI Architect

An AI Architect designs AI systems across teams: which models, which data, what's safe, what it costs. Companies usually hire for it after **2–4 years of building AI systems in production**, so this path continues **on the job**:
- [ ] Own the design of at least one AI feature end to end at work
- [ ] Write ADRs and design docs for AI decisions, and present them to the team
- [ ] Publish write-ups (blog, talks, LinkedIn) about real AI problems you solved
- [ ] Mentor others on evals, RAG and agent reliability
- [ ] Optional: a cloud AI certification (AWS or Azure)

---

## Alongside the project

| By | Task |
|---|---|
| Mon 4 Jan 2027 | Ask lead for backend tickets in the team's Node services |
| Sat 30 Jan 2027 | First backend ticket merged at work |
| from Mon 4 Jan 2027 | Evenings: system design (1 topic per week) and coding problems (1 most evenings) |
| Sat 13 Mar 2027 | CV rewritten as Senior Full-Stack Engineer; LinkedIn updated |
| Sat 27 Mar 2027 | Target list of 50+ companies from official visa sponsor registers |
| Sat 3 Apr 2027 | 3 months of backend work at the job: update CV to "full-stack" |
| from Thu 8 Apr 2027 | 5–10 applications per week (full-stack roles) |
| from Mon 7 Jun 2027 | Evenings: AI system design (1 per week); read 1 AI engineering article or paper summary per week |
| from Mon 16 Aug 2027 | Add AI engineer roles to applications |

### At work (most important for the CV)
- [ ] Ask lead for backend tickets in the team's Node services
- [ ] First backend ticket merged
- [ ] 3 months of regular backend contributions → update CV to "full-stack"

### Interview preparation (evenings)
- [ ] System design basics: load balancing, caching, queues, databases, scaling
- [ ] System design practice: 1 design per week, explained out loud
- [ ] AI system design practice (from v3): RAG platforms, agents, AI gateways
- [ ] Coding problems: 1 medium-level problem most evenings
- [ ] Behavioural stories (STAR format) from 9 years of experience

### Job search
- [ ] CV rewritten as Senior Full-Stack Engineer
- [ ] LinkedIn updated (headline, about, project links)
- [ ] Target list from official sponsor registers (NL, UK, Ireland)
- [ ] Check Germany's EU Blue Card and Opportunity Card (Chancenkarte) requirements on official sites
- [ ] 5–10 applications per week after v1
- [ ] CV updated for AI Engineer roles after v3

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
| Saturday evening | 15-minute weekly review: tick boxes, adjust dates |
| Sunday | Rest |

---

## Interview stories (fill in as you go)

Real problems from this project to talk about in interviews:

- **Mass assignment:** why I destructure request bodies and use `whitelist: true`.
- **Validate at the boundary:** a title-less task crashed search with a 500, so the fix was DTO validation, not a null check.
- **Regression:** removing an "unused" variable deleted a 404 check, which is why I re-test old behaviour after changes.
- **Silent data loss:** a typo in a Docker volume path meant Postgres data wasn't persisted; caught with `docker inspect`.
- **SQL operator precedence:** `AND` binds tighter than `OR`, so a status filter was silently ignored until I added brackets.
- **Migrations are immutable:** wrong constraint names went into an applied migration, so I fixed them with a new migration instead of editing the old one.
