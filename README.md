# DevOps Basic — End-to-End CI/CD & Docker Learning Project

[![DevOps CI/CD Pipeline](https://github.com/RavinduPK/devops-basic/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/RavinduPK/devops-basic/actions/workflows/ci-cd.yml)

Meka **sampoorna DevOps theory** (Code → Lint → Test → Security Audit → Docker Multi-Stage Build → Container Security Scan → Registry Push → Multi-Container Orchestration → CI/CD) mula idan agata practically igena ganna hadapu mini-project ekak.

---

## 1. Project Eka Mokakda? (Big Picture)

Me project eke thiyenne **Node.js (Express) + Redis** use karana **Visit Counter & Health Dashboard** web app ekak:
- Browser eken `http://localhost:3000/` open kalama dark-mode Dashboard UI ekak penawa.
- Button eka click karaddi ho page eka load weddi **Redis** database eke `visits` count eka `1` kin wadi wela save wenawa.
- `/health` endpoint eken app eka alive da kiyala monitor karanawa.
- Code eka GitHub ekata push karapu gaman **GitHub Actions** pipeline eka auto run wela test, security scan, Docker build, saha GHCR (GitHub Container Registry) ekata push karanawa.

### Sampoorna Architecture & Workflow Diagram

```text
Developer (Local Code + Git Push to main)
        │
        ▼
GitHub Actions CI/CD (.github/workflows/ci-cd.yml)
  ├── Job 1 (CI): npm ci ─► ESLint ─► Jest Tests ─► npm audit (Security)
  ├── Job 2 (Build & DevSecOps): Docker Build ─► Trivy CVE Scan ─► Push to GHCR
  └── Job 3 (CD): Deploy Summary / Ready for Server SSH Deploy
        │
        ▼
Docker Compose Runtime (docker-compose.yml)
  ├── [devops-app]   (Node.js Express API + Dashboard UI) ──► Port 3000
  │       │  (Internal Docker Network: redis://redis:6379)
  │       ▼
  └── [devops-redis] (Redis 7 Alpine DB) ──► Persistent Volume (redis_data)
```

---

## 2. Project Structure Eka

```text
devops-basic/
├── .github/
│   └── workflows/
│       └── ci-cd.yml       # GitHub Actions CI/CD pipeline
├── public/
│   └── index.html          # Browser Dashboard UI
├── src/
│   ├── app.js              # Express routes, static UI & API logic
│   └── server.js           # App entry point, Redis connection & graceful shutdown
├── tests/
│   └── app.test.js         # Automated unit/integration tests (Jest + Supertest)
├── .dockerignore           # Docker image ekata copy nowiya yuthu files
├── .env.example            # Environment variables sample template
├── .eslintrc.json          # ESLint code quality rules
├── .gitignore              # Git ekata upload nowiya yuthu files
├── docker-compose.yml      # Multi-container orchestration (App + Redis)
├── Dockerfile              # Multi-stage Docker image recipe
├── package.json            # Dependencies & npm scripts
├── package-lock.json       # Exact locked dependency versions
└── README.md               # Project documentation
```

---

## 3. Hama File Ekakinma Wenne Mokakda? (Assak Mullak Naarama)

### A. Application & UI Files

#### 1. `src/app.js` (Application Logic & Routes)
- **Meken wenne:** Express web server eka create karala routes tika define karanawa:
  - `express.static(...)` → `public/` folder eke thiyena HTML UI eka serve karanawa (`GET /`).
  - `GET /health` → App eka wada karanawada (`status: "UP"`, `uptime`, `timestamp`) kiyala JSON ekak denawa. Docker, Load Balancers, saha Kubernetes app eke health eka check karanne me endpoint eken (**Observability**).
  - `GET /api/visits` → Redis eke `visits` key eka `incr` (increment) karala aluth count eka JSON widiyata denawa. Redis down unoth `500` error ekak return karala error eka log karanawa.
- **DevOps Theory:** Server port eka listen karana code eka meke naththe `createApp(redisClient)` function ekata fake/mock Redis ekak pass karala lesiyenma **Unit Test** karanna puluwan wenna (**Testability & Separation of Concerns**).

#### 2. `src/server.js` (Entry Point & Lifecycle)
- **Meken wenne:**
  - `process.env.PORT` saha `process.env.REDIS_URL` environment variables walin kiyawanawa (**12-Factor App** theory — config/secrets code eke hardcode karanne na).
  - Redis client eka connect karala `app.listen(PORT)` walin server eka start karanawa.
  - **Graceful Shutdown (`SIGTERM` & `SIGINT`):** Docker container ekak stop karaddi OS eka `SIGTERM` signal ekak ewanawa. E welawata running HTTP requests iwara karala, Redis connection eka cleanly close karala (`redisClient.quit()`) app eka exit wenawa (data corruption wenne na).

#### 3. `public/index.html` (Frontend Dashboard UI)
- **Meken wenne:** Browser eke `http://localhost:3000/` open kalama penena dark-mode UI eka.
- Page eka load weddima JavaScript walin `/health` saha `/api/visits` APIs dekata call karala live uptime, health badge (`UP`/`DOWN`), saha Redis visits count eka display karanawa.
- **Record Visit (+1)** button eken count eka increment karannath, **Refresh Health** button eken health eka aye check karannath puluwan.

#### 4. `.env.example` (Environment Config Template)
- **Meken wenne:** App eka run wenna ona environment variables (`PORT=3000`, `REDIS_URL=redis://redis:6379`) monawada kiyala anith developerslata pennana template ekak. Real `.env` file ekak haduwoth eke passwords thiyena nisa `.gitignore` walin block karanawa; habai `.env.example` eke secrets nathi nisa Git ekata commit karanawa.

---

### B. Dependencies, Code Quality & Testing Files

#### 5. `package.json` & `package-lock.json`
- **`package.json`:** Project eke name, version, scripts (`npm start`, `npm test`, `npm run lint`), production libraries (`express`, `redis`), saha dev/test tools (`eslint`, `jest`, `supertest`) list karanawa.
- **`package-lock.json`:** Install wena hama sub-package ekakama exact version hash eka lock karanawa. CI/CD pipeline eke `npm install` wenuwata **`npm ci`** use karaddi me file eka balala 100% same versions install karana nisa builds predictable wenawa.

#### 6. `.eslintrc.json` (Static Code Analysis / Linting)
- **Meken wenne:** Code eka **run karanne nathuwa** syntax mistakes, unused variables (`no-unused-vars`), saha missing semicolons (`;`) wage style errors allanawa.
- `npm run lint` gahuwama `src/` saha `tests/` okkoma scan karala error ekak thibboth pipeline eka block karanawa (**Quality Gate**).

#### 7. `tests/app.test.js` (Automated Unit Tests)
- **Meken wenne:** **Shift-Left Testing** — bugs production ekata yanna kalin code level ekedima allaganna Jest & Supertest walin tests 4k run karanawa:
  1. `GET /` eka HTML Dashboard UI eka `200 OK` widiyata denawada.
  2. `GET /health` eka `200` saha `status: "UP"` denawada.
  3. `GET /api/visits` eka mock Redis ekak ekka count eka increment karanawada.
  4. Redis fail unoth app eka crash nowi `500 Database connection error` denawada.

---

### C. Containerization & Orchestration Files

#### 8. `Dockerfile` (Docker Image Recipe)
App eka production Docker image ekak widiyata package karana step-by-step recipe eka. Me file eke production DevOps best practices okkoma thiyenawa:
- **Multi-Stage Build (`deps` → `runner`):**
  - *Stage 1 (`deps`):* `node:20-alpine` image eka aran `npm ci --omit=dev` walin production packages (`express`, `redis`) witharak install karanawa (`jest`, `eslint` ganna epa).
  - *Stage 2 (`runner`):* Aluth clean `node:20-alpine` ekak aran Stage 1 eken `node_modules` tikai, `src/` tikai, `public/` tikai witharak copy karanawa. Image size eka ~143MB wage podi wenawa!
- **Layer Caching:** `COPY package*.json ./` saha `RUN npm ci` mulinma karana nisa code ho UI wenas kalata dependencies aye download wenne na (`CACHED` wenawa).
- **DevSecOps Hardening:**
  - Production stage eke `npm`, `npx`, `corepack`, `yarn` wage unused package managers `rm -rf` karala ain karanawa (attack surface adu karanna saha package-manager CVEs nathi karanna).
  - `USER node` damala container eka `root` nathuwa non-root user kenek widiyata run karanawa.
- **`HEALTHCHECK`:** Every 30 seconds built-in `wget` walin `http://localhost:3000/health` check karanawa.
- **`CMD ["node", "src/server.js"]`:** `npm start` wenuwata kelinma `node` PID 1 widiyata run karana nisa Docker ewana `SIGTERM` signal eka kelinma `server.js` eke graceful shutdown ekata yanawa.

#### 9. `.dockerignore`
- **Meken wenne:** `docker build` karaddi image eka athulata copy **nowiya yuthu** files (`node_modules`, `.git`, `.env`, `tests`, `coverage`, `*.md`, `.eslintrc.json`) ignore karanawa. Meken build eka fast wenawa saha `.git`/`.env` image eka athulata leak wena eka nawaththanawa.

#### 10. `docker-compose.yml` (Multi-Container Orchestration)
App container ekai Redis database container ekai dekama eka thanakin run karana config eka:
- **`app` service:** `Dockerfile` eken image eka build karala port `3000:3000` host ekata expose karanawa. `PORT` & `REDIS_URL=redis://redis:6379` env vars denawa.
- **`redis` service:** Official `redis:7-alpine` image eka run karanawa.
- **Service Discovery & Internal Network:** Compose auto bridge network (`devops-basic_default`) ekak hadana nisa `app` eka IP addresses nathuwa `redis` kiyana service name ekenma database ekata connect wenawa (Redis port `6379` host ekata expose nokara secure widiyata athulenma wada).
- **`depends_on` (`condition: service_healthy`):** Redis `redis-cli ping` healthcheck eka pass unata passe witharak `app` container eka start wenawa.
- **Persistent Volume (`redis_data:/data`):** Container eka stop ho delete kalath Redis data nathi nowenna host disk eke save karanawa.
- **`restart: unless-stopped`:** App eka crash unoth ho PC eka reboot unoth containers auto restart wenawa.

---

### D. Version Control & CI/CD Pipeline Files

#### 11. `.gitignore`
- **Meken wenne:** `node_modules/`, `.env` secrets, logs, `coverage/`, saha OS/editor files GitHub ekata commit wena eka block karanawa.

#### 12. `.github/workflows/ci-cd.yml` (Automated CI/CD Pipeline)
Code eka `main` branch ekata push kalama ho Pull Request (PR) ekak dammama GitHub cloud servers wala automatically run wena pipeline eka:

1. **Job 1 — `test-and-quality` (Continuous Integration):**
   - Repo eka checkout karala Node.js 20 setup karanawa.
   - `npm ci` → `npm run lint` → `npm test` → `npm audit --audit-level=high` run karanawa.
   - Code style waradi nam, test ekak fail nam, ho high/critical dependency vulnerability ekak thibboth **pipeline eka methanin nawaththanawa**.

2. **Job 2 — `build-and-push` (Packaging, DevSecOps & Registry):**
   - Job 1 pass unama saha `main` branch ekata `push` unama witharak run wenawa.
   - **Lowercase Normalization:** Docker registry (`ghcr.io`) lowercase names witharak ganna nisa `RavinduPK/devops-basic` eka `ghcr.io/ravindupk/devops-basic` widiyata convert karanawa.
   - **GHCR Login:** Password hardcode nokara GitHub auto dena `secrets.GITHUB_TOKEN` walin login wenawa.
   - **Metadata & Immutable Tagging:** Image ekata `latest` tag ekath ekka commit `sha-xxxxxxx` tag ekakuth hadanawa (rollback karanna oni unoth parana commit image ekakata maru wenna).
   - **Build & Trivy Scan:** Image eka build karala `aquasecurity/trivy-action` walin `CRITICAL` OS/Node CVEs scan karanawa (`exit-code: '1'`).
   - **Push:** Trivy scan pass unama witharak `ghcr.io` (GitHub Container Registry) ekata image eka push karanawa.

3. **Job 3 — `deploy` (Continuous Delivery / Deployment):**
   - Image eka registry ekata giyata passe run wenawa. Deploy summary eka print karanawa, saha real VPS / AWS EC2 server ekakata SSH walin `docker compose pull && docker compose up -d` karanna ready template ekak meke thiyenawa.

---

## 4. Meka Karama Wenne Mokakda? (Behind the Scenes Flow)

### A. Local Machine Eke `docker compose up -d --build` Gahuwama Wenne:
1. Docker Compose `.dockerignore` balala `src/`, `public/`, `package*.json` tika builder ekata gannawa.
2. `Dockerfile` eke Stage 1 (`deps`) production packages install karala, Stage 2 (`runner`) non-root `node` user ekka `devops-basic-app` image eka hadanawa.
3. Internal network (`devops-basic_default`) saha volume (`redis_data`) hadanawa.
4. `devops-redis` start wela `redis-cli ping` = `PONG` dena thuru wait wenawa.
5. Redis healthy unama `devops-app` start wela port `3000` bind karanawa.
6. Browser eke `http://localhost:3000/` giyama UI eka load wela `/health` & `/api/visits` call karanawa; data Redis volume eke save wenawa.

### B. `git push origin main` Gahuwama GitHub Actions Eke Wenne:
1. GitHub Ubuntu runner ekak boot wela code eka gannawa.
2. **CI:** Lint + Jest Tests + `npm audit` pass wenawada balanawa.
3. **DevSecOps:** Docker image eka build karala Trivy walin vulnerability scan karanawa.
4. **Release:** Safe image eka `ghcr.io/ravindupk/devops-basic:latest` (saha `:sha-...`) widiyata store wenawa.
5. **CD:** Deploy stage eka run wela release eka ready kiyala confirm karanawa.

---

## 5. Real-World DevSecOps Issues Api Fix Karapu Hati (Lessons Learned)

Me project eka hadaddi real production wala ena security gates dekak CI pipeline eken ahuwela api fix kala:

1. **Trivy Container Scan Failure (`CVE-2026-59873`):**
   - *Prashnaya:* Ape app dependencies clean unath, `node:20-alpine` base image eka athule pre-installed thibba `npm` CLI eke `tar@6.2.1` package ekaka `CRITICAL` CVE ekak Trivy alluwa.
   - *Fix Eka:* Production container (`runner`) eka app eka run karanne `node src/server.js` walin nisa `npm`, `corepack`, `yarn` ain karala **Minimal Attack Surface** haduwa. CVE eka nathi wela scan eka pass wuna!
2. **`npm audit` Failure (`GHSA-ghv9-86vm-4v8m` on `cross-spawn`):**
   - *Prashnaya:* Dev dependencies wala thibba `cross-spawn@7.0.6` ekata critical advisory ekak awilla CI gate eka fail wuna.
   - *Fix Eka:* `npm audit fix` run karala `package-lock.json` patch kalama audit eka pass wuna.

---

## 6. Complete DevOps Theory Summary (Exam / Interview Cheat Sheet)

| DevOps Concept | Theoriya Mokakda? | Me Project Eke Koheda Thiyenne? |
|---|---|---|
| **Version Control & Git Flow** | Code history track kirima, `main` clean thiyaganna branches/PRs | `.gitignore`, `main` branch + `ci-cd.yml` PR triggers |
| **12-Factor App** | Config env vars wala thiyagima, stateless processes, port binding | `src/server.js` (`PORT`, `REDIS_URL`), `.env.example` |
| **Shift-Left Quality** | Bugs & style errors merge karanna kalin allagima | `.eslintrc.json`, `tests/app.test.js`, CI Job 1 |
| **Containerization** | App + runtime eka light-weight, portable image ekak kirima | `Dockerfile` (Multi-stage, Alpine, Layer cache), `.dockerignore` |
| **Orchestration (Local)** | Multiple containers connect kirima, health ordering & storage | `docker-compose.yml` (App + Redis, Network, Volume) |
| **CI/CD Automation** | Manual build/test/deploy nathuwa auto pipeline run kirima | `.github/workflows/ci-cd.yml` (3-stage pipeline) |
| **DevSecOps** | Security pipeline eka mul idanma integrate kirima | Non-root `USER node`, `npm` strip, `npm audit`, Trivy scan, `GITHUB_TOKEN` |
| **Artifact Registry** | Built Docker images version tags ekka store kirima | GHCR (`ghcr.io/ravindupk/devops-basic:latest` & `:sha-...`) |
| **Observability & Lifecycle** | App health monitor kirima saha clean shutdown | `GET /health`, Docker `HEALTHCHECK`, `SIGTERM` handler |

---

## 7. Quick Commands Reference

```zsh
# Local Docker Compose walin run karanna (rebuild + background start)
docker compose up -d --build

# Running containers & health status balanna
docker compose ps

# Live container logs balanna
docker compose logs -f

# Containers stop karanna (Redis data volume eka thiyenawa)
docker compose down

# Containers + saved Redis data volume dekama clean karanna
docker compose down -v

# Local code quality & unit tests run karanna
npm run lint
npm test
```

### Browser Links (Local Run Weddi)
- **Dashboard UI:** http://localhost:3000/
- **Health Check JSON:** http://localhost:3000/health
- **Visit Counter API JSON:** http://localhost:3000/api/visits
