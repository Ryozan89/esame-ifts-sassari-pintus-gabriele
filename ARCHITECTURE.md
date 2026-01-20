# Architettura - SolarTech Monitor

Documentazione dell'architettura software e delle scelte progettuali.

## 📐 Panoramica Architettura

SolarTech Monitor segue un'architettura **client-server a 3 livelli**:

\`\`\`
┌─────────────────────────────────────────────┐
│          Frontend (Next.js)                 │
│  - React Components                         │
│  - Tailwind CSS                             │
│  - Client-side State Management             │
└──────────────────┬──────────────────────────┘
                   │ HTTP/REST
                   │ (JSON)
┌──────────────────▼──────────────────────────┐
│        Backend (FastAPI)                    │
│  - REST API Endpoints                       │
│  - Business Logic                           │
│  - Data Validation                          │
└──────────────────┬──────────────────────────┘
                   │ SQLAlchemy ORM
                   │
┌──────────────────▼──────────────────────────┐
│       Database (MySQL/PostgreSQL)           │
│  - Persistent Storage                       │
│  - Relational Data Model                    │
└─────────────────────────────────────────────┘

         ┌────────────────────┐
         │   Open-Meteo API   │ (External)
         └────────────────────┘
                   ▲
                   │ HTTPS
                   │
         ┌─────────┴──────────┐
         │  Backend (httpx)   │
         └────────────────────┘
\`\`\`

---

## 🏗️ Componenti Principali

### 1. Frontend (Next.js 16)

#### Tecnologie

- **Framework**: Next.js 16 con App Router
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **Linguaggio**: TypeScript 5
- **State Management**: React Hooks (useState, useEffect)

#### Struttura Directory

\`\`\`
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Layout globale
│   ├── page.tsx           # Dashboard home
│   ├── globals.css        # Stili Tailwind
│   └── impianti/[id]/     # Route dinamiche
│       └── page.tsx       # Dettaglio impianto
├── components/            # Componenti React riutilizzabili
│   ├── SolarPanelCard.tsx
│   ├── StoricoTable.tsx
│   ├── ProduzioneForm.tsx
│   ├── EditProduzioneForm.tsx
│   └── ImpiantoForm.tsx
└── lib/
    └── api.ts            # API client wrapper
\`\`\`

#### Pattern Utilizzati

**1. Server Components (default in Next.js 16)**
- Rendering lato server per performance
- Fetch dati durante build/request

**2. Client Components (\`'use client'\`)**
- Componenti con interattività (form, modal, state)
- Gestione eventi utente

**3. API Client Wrapper**
\`\`\`typescript
// lib/api.ts - Centralizza chiamate API
export const api = {
  async getImpianti(): Promise<Impianto[]> {
    const res = await fetch(`${API_BASE_URL}/impianti`);
    return res.json();
  },
  // ...
}
\`\`\`

**4. Component Composition**
- SolarPanelCard → Dashboard
- StoricoTable → Dettaglio Impianto
- Form Components → Modal/Inline

---

### 2. Backend (FastAPI)

#### Tecnologie

- **Framework**: FastAPI (async/await support)
- **ORM**: SQLAlchemy 2.0
- **Validazione**: Pydantic v2
- **HTTP Client**: httpx (async)
- **Server**: Uvicorn (ASGI)

#### Struttura Directory

\`\`\`
app/
├── main.py              # Entry point, CORS, router registration
├── database.py          # DB connection, session management
├── models.py            # SQLAlchemy models (ORM)
├── schemas.py           # Pydantic schemas (validation)
└── routers/
    ├── impianti.py      # Impianti endpoints
    └── produzione.py    # Produzione endpoints
\`\`\`

#### Pattern Utilizzati

**1. Dependency Injection**
\`\`\`python
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/impianti")
def get_impianti(db: Session = Depends(get_db)):
    # db iniettato automaticamente
\`\`\`

**2. Schema Separation (Pydantic)**
- \`ImpiantoBase\`: campi comuni
- \`ImpiantoCreate\`: schema input (senza id)
- \`Impianto\`: schema output (con id)

**3. Router Modularization**
\`\`\`python
# main.py
app.include_router(impianti.router)
app.include_router(produzione.router)
\`\`\`

**4. Async Operations**
\`\`\`python
async def get_storico_con_meteo(...):
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
\`\`\`

---

### 3. Database

#### Schema ER

\`\`\`
┌─────────────────────────┐
│      IMPIANTI           │
├─────────────────────────┤
│ PK  id (INT)            │
│     nome_parco (VARCHAR)│
│     latitudine (FLOAT)  │
│     longitudine (FLOAT) │
│     capacita_max_kw     │
└──────────┬──────────────┘
           │ 1
           │
           │ N
┌──────────▼──────────────┐
│      PRODUZIONE         │
├─────────────────────────┤
│ PK  id (INT)            │
│ FK  id_impianto (INT)   │
│     data (DATE)         │
│     kwh_prodotti (FLOAT)│
│     ore_funzionamento   │
└─────────────────────────┘
\`\`\`

#### Relazioni

- **1:N** tra Impianti e Produzione
- **CASCADE DELETE**: eliminare impianto elimina produzioni
- **UNIQUE CONSTRAINT**: (id_impianto, data) per evitare duplicati

#### Indici

\`\`\`sql
-- Ottimizzazione query
CREATE INDEX idx_impianti_nome ON impianti(nome_parco);
CREATE INDEX idx_produzione_impianto_data ON produzione(id_impianto, data);
\`\`\`

---

## 🔄 Flusso Dati

### 1. Visualizzazione Dashboard

\`\`\`
User                Frontend              Backend              Database
  │                     │                     │                     │
  ├──GET /─────────────>│                     │                     │
  │                     │                     │                     │
  │                     ├──GET /impianti─────>│                     │
  │                     │                     │                     │
  │                     │                     ├──SELECT * impianti─>│
  │                     │                     │<────────────────────┤
  │                     │                     │                     │
  │                     ├──GET /stats────────>│                     │
  │                     │                     ├──SELECT SUM(...)──>│
  │                     │<────────────────────┤                     │
  │                     │                     │                     │
  │<────Dashboard───────┤                     │                     │
\`\`\`

### 2. Inserimento Produzione

\`\`\`
User              Frontend            Backend           DB        Open-Meteo
  │                   │                   │              │              │
  ├─Fill Form────────>│                   │              │              │
  │                   │                   │              │              │
  ├─Submit───────────>│                   │              │              │
  │                   │                   │              │              │
  │                   ├─POST /produzione─>│              │              │
  │                   │   (JSON)          │              │              │
  │                   │                   │              │              │
  │                   │                   ├──INSERT──────>│              │
  │                   │                   │<─────id───────┤              │
  │                   │                   │              │              │
  │                   │<──201 Created─────┤              │              │
  │                   │                   │              │              │
  │                   ├─GET /storico/{id}>│              │              │
  │                   │                   │              │              │
  │                   │                   ├──SELECT──────>│              │
  │                   │                   │<──rows────────┤              │
  │                   │                   │              │              │
  │                   │                   ├──GET meteo────┼──────────────>│
  │                   │                   │<──────────────┼──────JSON────┤
  │                   │                   │              │              │
  │                   │<──Storico updated─┤              │              │
  │<──Success─────────┤                   │              │              │
\`\`\`

### 3. Rilevamento Guasto

\`\`\`
┌─────────────────────────────────────────────────┐
│           Backend Logic                         │
│                                                 │
│  1. Recupera produzioni per data range         │
│  2. Chiama Open-Meteo per stesse date          │
│  3. Per ogni record:                           │
│     - Calcola performance_ratio                │
│     - Leggi irraggiamento da API response      │
│     - IF irraggiamento > 20 MJ/m²              │
│        AND performance_ratio < 0.5             │
│        THEN stato = "Possibile Guasto"         │
│  4. Ritorna array con stato per ogni giorno    │
└─────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│           Frontend Rendering                    │
│                                                 │
│  - Colore condizionale (rosso = guasto)        │
│  - Icon warning (⚠️)                            │
│  - Tooltip con dettagli                        │
└─────────────────────────────────────────────────┘
\`\`\`

---

## 🔐 Sicurezza

### Attuale (MVP)

- ❌ **Nessuna autenticazione**
- ✅ **CORS configurato** (whitelist origini)
- ✅ **Validazione input** (Pydantic)
- ✅ **SQL Injection protected** (ORM parametrizzato)

### Raccomandazioni Produzione

1. **Autenticazione JWT**
\`\`\`python
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@router.get("/impianti")
async def get_impianti(token: str = Depends(oauth2_scheme)):
    # Verifica token
\`\`\`

2. **Rate Limiting**
\`\`\`python
from slowapi import Limiter

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.get("/api/")
@limiter.limit("100/minute")
async def api_endpoint():
    ...
\`\`\`

3. **HTTPS Only**
4. **Environment Variables** (mai committare credenziali)
5. **Database Read Replicas** (separa lettura/scrittura)

---

## 📊 Performance

### Ottimizzazioni Attuali

**Backend:**
- Async/await per I/O non bloccante
- Connection pooling SQLAlchemy
- Indici database su colonne filtrate

**Frontend:**
- Server Components per ridurre JS bundle
- Lazy loading componenti pesanti
- Cache fetch Next.js

### Metriche Attese

| Operazione | Tempo Risposta |
|------------|----------------|
| GET /impianti | < 50ms |
| GET /storico (30 record) | < 200ms |
| POST /produzione | < 100ms |
| Open-Meteo API | 500-1000ms |

### Bottleneck Identificati

1. **Open-Meteo API**: lenta (500ms+)
   - **Soluzione**: Redis cache per 24h

2. **Storico con molti record**: query complessa
   - **Soluzione**: paginazione, limite record

---

## 🧪 Testing

### Strategia (da implementare)

**Backend (pytest):**
\`\`\`python
def test_create_impianto():
    response = client.post("/impianti", json={...})
    assert response.status_code == 200
\`\`\`

**Frontend (Jest + React Testing Library):**
\`\`\`typescript
test('renders solar panel card', () => {
  render(<SolarPanelCard impianto={mockData} />);
  expect(screen.getByText('ParcoUno')).toBeInTheDocument();
});
\`\`\`

**E2E (Playwright):**
\`\`\`typescript
test('create new impianto flow', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.click('button:has-text("+ Nuovo Impianto")');
  // ...
});
\`\`\`

---

## 🚀 Scalabilità

### Architettura Futura (Microservizi)

\`\`\`
                    ┌─────────────────┐
                    │   API Gateway   │
                    │   (Kong/NGINX)  │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
    ┌────▼─────┐      ┌──────▼──────┐     ┌─────▼──────┐
    │ Impianti │      │ Produzione  │     │   Meteo    │
    │ Service  │      │   Service   │     │  Service   │
    └────┬─────┘      └──────┬──────┘     └─────┬──────┘
         │                   │                   │
    ┌────▼─────┐      ┌──────▼──────┐     ┌─────▼──────┐
    │ MySQL    │      │  TimescaleDB│     │  Redis     │
    │ (Master) │      │  (Time-series)    │  (Cache)   │
    └──────────┘      └─────────────┘     └────────────┘
\`\`\`

### Horizontal Scaling

- Load balancer (NGINX/HAProxy)
- Stateless backend (JWT, no session)
- Database replication (master-slave)
- CDN per frontend statico

---

## 📝 Design Decisions

### Perché FastAPI?

✅ Async native (performance I/O)
✅ Type hints + validazione automatica
✅ Documentazione auto-generata (Swagger)
✅ Community attiva

### Perché Next.js 16?

✅ Server Components (riduce JS client)
✅ App Router (routing semplificato)
✅ Image optimization built-in
✅ Deploy facile (Vercel)

### Perché Tailwind CSS 4?

✅ Utility-first (rapid prototyping)
✅ Purge CSS automatico (bundle piccolo)
✅ Design system consistente
✅ No CSS globale (maintenance)

### Perché SQLAlchemy ORM?

✅ Astrazione DB (portabilità MySQL/PostgreSQL)
✅ Migrazioni facilitate (Alembic)
✅ Type safety con mypy
✅ Prevenzione SQL injection

---

## 🔮 Roadmap Tecnica

### Short-term (1-2 mesi)

- [ ] Test coverage >80%
- [ ] Redis cache per Open-Meteo
- [ ] Docker Compose setup
- [ ] CI/CD pipeline (GitHub Actions)

### Mid-term (3-6 mesi)

- [ ] Autenticazione JWT
- [ ] WebSocket real-time updates
- [ ] Grafici Chart.js
- [ ] Export CSV/PDF

### Long-term (6-12 mesi)

- [ ] Microservices migration
- [ ] Kubernetes deployment
- [ ] ML prediction guasti
- [ ] Mobile app (React Native)

---

**Architettura progettata per scalabilità e manutenibilità.** 🚀
