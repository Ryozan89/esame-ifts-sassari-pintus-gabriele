# SolarTech Monitor

Dashboard completa per il monitoraggio di parchi fotovoltaici con integrazione meteo e rilevamento automatico guasti.

## 📋 Indice

- [Descrizione](#descrizione)
- [Caratteristiche](#caratteristiche)
- [Stack Tecnologico](#stack-tecnologico)
- [Requisiti](#requisiti)
- [Installazione](#installazione)
- [Configurazione](#configurazione)
- [Utilizzo](#utilizzo)
- [API Reference](#api-reference)
- [Struttura del Progetto](#struttura-del-progetto)
- [Screenshots](#screenshots)
- [Troubleshooting](#troubleshooting)
- [Licenza](#licenza)

## 🎯 Descrizione

SolarTech Monitor è una piattaforma web full-stack per la gestione e il monitoraggio di impianti fotovoltaici. Il sistema permette di:

- Gestire anagrafiche degli impianti (CRUD completo)
- Registrare la produzione energetica giornaliera
- Correlare i dati di produzione con l'irraggiamento solare
- Identificare automaticamente possibili guasti attraverso l'analisi dei dati meteo

## ✨ Caratteristiche

### Dashboard Impianti
- Visualizzazione card con dati aggregati per impianto
- Performance Ratio in tempo reale
- Navigazione rapida allo storico dettagliato
- Azioni CRUD (Create, Read, Update, Delete)

### Gestione Produzione
- Form di inserimento manuale letture contatore
- Storico dettagliato con filtri temporali (10/30/tutti i record)
- Statistiche aggregate (totale, media giornaliera, performance media)
- Modifica ed eliminazione singole letture

### Integrazione Meteo
- Recupero dati da Open-Meteo API (irraggiamento solare)
- Correlazione automatica produzione/meteo per data
- Classificazione automatica stato impianto:
  - ✅ **Ottimale**: Performance > 70%
  - ⚡ **Normale**: Performance media con condizioni standard
  - ☁️ **Nuvoloso**: Irraggiamento < 15 MJ/m²
  - ⚠️ **Possibile Guasto**: Alta radiazione ma bassa produzione

### Rilevamento Guasti
Algoritmo di analisi che confronta:
- Irraggiamento solare effettivo (MJ/m²)
- Performance ratio dell'impianto
- Segnalazione automatica quando irraggiamento > 20 MJ/m² ma performance < 50%

## 🛠 Stack Tecnologico

### Backend
- **Python 3.14**
- **FastAPI** - Framework web asincrono
- **SQLAlchemy** - ORM per gestione database
- **Pydantic** - Validazione dati
- **httpx** - Client HTTP asincrono per API esterne
- **MySQL/PostgreSQL** - Database (configurabile)

### Frontend
- **Next.js 16** - Framework React con App Router
- **React 19** - Libreria UI
- **TypeScript 5** - Linguaggio tipizzato
- **Tailwind CSS 4** - Framework CSS utility-first
- **Palette personalizzata "Energy"**: Giallo (#eab308), Grigio (#374151), Verde (#22c55e)

### API Esterne
- **Open-Meteo Archive API** - Dati storici irraggiamento solare

## 📦 Requisiti

### Backend
- Python 3.10 o superiore
- pip (gestore pacchetti Python)
- MySQL 8.0+

### Frontend
- Node.js 18.0+ 
- npm o yarn

## 🚀 Installazione

### 1. Clone del Repository

\`\`\`bash
git clone https://github.com/Ryozan89/esame-ifts-sassari-pintus-gabriele.git
cd esame-ifts-sassari-pintus-gabriele
\`\`\`

### 2. Setup Backend

\`\`\`bash
# Naviga nella cartella backend
cd src

# Crea ambiente virtuale
python -m venv venv

# Attiva ambiente virtuale
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Installa dipendenze
pip install -r requirements.txt
\`\`\`

### 3. Setup Database

#### MySQL
\`\`\`sql
CREATE DATABASE solartech;
USE solartech;

CREATE TABLE impianti (
    id SERIAL PRIMARY KEY,
    nome_parco VARCHAR(100),
    latitudine DECIMAL(9,6),
    longitudine DECIMAL(9,6),
    capacita_max_kw DECIMAL(10, 2)
);

CREATE TABLE produzione (
    id SERIAL PRIMARY KEY,
    id_impianto INTEGER REFERENCES impianti(id),
    data DATE NOT NULL,
    kwh_prodotti DECIMAL(12, 2),
    ore_funzionamento DECIMAL(4, 2)
);

-- Inserisci dati di esempio
INSERT INTO impianti (nome_parco, latitudine, longitudine, capacita_max_kw) VALUES
('ParcoUno', 40.7259, 8.5594, 400),
('ParcoDue', 40.5586, 8.3203, 300),
('ParcoTre', 40.1209, 9.0129, 250);
\`\`\`


### 4. Setup Frontend

\`\`\`bash
# Naviga nella cartella frontend
cd src

# Installa dipendenze
npm install
\`\`\`

## ⚙️ Configurazione

### Backend: .env

Crea file \`.env\` in \`src/\`:

\`\`\`env
# MySQL
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/solartech

# CORS (frontend URL)
CORS_ORIGINS=http://localhost:3000
\`\`\`

### Frontend: .env.local

Crea file \`.env.local\` in \`src/\`:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

## 🎮 Utilizzo

### Avvio Backend

\`\`\`bash
cd src
uvicorn app.main:app --reload
\`\`\`

Server disponibile su: **http://localhost:8000**

Documentazione API interattiva: **http://localhost:8000/docs**

### Avvio Frontend

\`\`\`bash
npm run dev
\`\`\`

Applicazione disponibile su: **http://localhost:3000**

## 📚 API Reference

### Impianti

#### GET /impianti
Lista tutti gli impianti

**Response:**
\`\`\`json
[
  {
    "id": 1,
    "nome_parco": "ParcoUno",
    "latitudine": 40.7259,
    "longitudine": 8.5594,
    "capacita_max_kw": 400.0
  }
]
\`\`\`

#### GET /impianti/{id}
Dettaglio singolo impianto

#### POST /impianti
Crea nuovo impianto

**Request Body:**
\`\`\`json
{
  "nome_parco": "ParcoQuattro",
  "latitudine": 41.8919,
  "longitudine": 12.5113,
  "capacita_max_kw": 500.0
}
\`\`\`

#### PUT /impianti/{id}
Aggiorna impianto esistente

#### DELETE /impianti/{id}
Elimina impianto (e tutte le produzioni associate)

### Produzione

#### GET /produzione
Lista produzioni (opzionale filtro per impianto)

**Query Parameters:**
- \`impianto_id\` (optional): Filtra per ID impianto

#### POST /produzione
Registra nuova produzione

**Request Body:**
\`\`\`json
{
  "id_impianto": 1,
  "data": "2025-07-30",
  "kwh_prodotti": 4600.00,
  "ore_funzionamento": 13.1
}
\`\`\`

#### PUT /produzione/{id}
Aggiorna produzione esistente

#### DELETE /produzione/{id}
Elimina produzione

#### GET /produzione/stats
Statistiche aggregate per impianto

**Response:**
\`\`\`json
[
  {
    "id_impianto": 1,
    "nome_parco": "ParcoUno",
    "totale_kwh": 129770.50,
    "performance_ratio": 0.859
  }
]
\`\`\`

#### GET /produzione/storico/{impianto_id}
Storico produzione con dati meteo correlati

**Query Parameters:**
- \`limite\` (default: 30): Numero massimo di record

**Response:**
\`\`\`json
{
  "nome_parco": "ParcoUno",
  "capacita_max_kw": 400.0,
  "storico": [
    {
      "id": 150,
      "data": "2025-07-30",
      "kwh_prodotti": 4600.00,
      "ore_funzionamento": 13.1,
      "performance_ratio": 0.878,
      "irraggiamento": 26.61\ù
    }
  ]
}
\`\`\`

#### GET /produzione/meteo/{impianto_id}
Dati meteo Open-Meteo per le coordinate dell'impianto

## 📁 Struttura del Progetto

\`\`\`
solartech-monitor/
├── public/
├── src/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # Entry point FastAPI
│   │   ├── database.py          # Configurazione DB
│   │   ├── models.py            # Modelli SQLAlchemy
│   │   ├── schemas.py           # Schemi Pydantic
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── impianti.py      # Endpoint impianti
│   │       └── produzione.py    # Endpoint produzione
│   │   ├── layout.tsx       # Layout principale
│   │   ├── page.tsx         # Dashboard home
│   │   ├── globals.css      # Stili globali
│   │   └── impianti/
│   │        └── [id]/
│   │             └── page.tsx # Pagina dettaglio impianto
│   │   ├── components/
│   │   │   ├── SolarPanelCard.tsx        # Card impianto
│   │   │   ├── StoricoTable.tsx          # Tabella storico
│   │   │   ├── ProduzioneForm.tsx        # Form inserimento produzione
│   │   │   ├── EditProduzioneForm.tsx    # Modal modifica produzione
│   │   │   └── ImpiantoForm.tsx          # Modal crea/modifica impianto
│   │   └── lib/
│   │       └── api.ts           # Client API wrapper
|   ├──.env
├── .env.local
├── tailwind.config.js
├── tsconfig.json
├── package.json
├── requirements.txt
└── README.md                     # Questo file
\`\`\`

## 📸 Screenshots

### Dashboard Principale
Visualizzazione card impianti con statistiche aggregate e performance ratio.

![alt text]({78082118-4ACA-4E0F-81EF-DDCE3C29B20F}.png)

### Storico Dettagliato
Tabella con correlazione produzione/irraggiamento e classificazione automatica stato.

![alt text]({6C49843A-0C11-41BE-8523-09AEDEA4C73A}.png)

### Form CRUD
Modal per inserimento/modifica dati impianti e produzioni.

![alt text]({BA4F7E0F-64EC-4DB3-99D6-4818D0901498}.png)
![alt text]({C9541B06-0DE3-42A7-A45E-23643539F79F}.png)

## 🔧 Troubleshooting

### Backend non si avvia

**Problema:** \`ModuleNotFoundError: No module named 'app'\`

**Soluzione:** Assicurati di eseguire uvicorn dalla cartella corretta:
\`\`\`bash
cd src
uvicorn app.main:app --reload
\`\`\`

**Problema:** \`sqlalchemy.exc.ArgumentError: Expected string or URL object, got None\`

**Soluzione:** Verifica che il file \`.env\` esista e contenga \`DATABASE_URL\`

### Frontend - Errori Tailwind

**Problema:** Classi Tailwind non applicate

**Soluzione:** 
1. Verifica che \`globals.css\` contenga \`@import "tailwindcss";\`
2. Riavvia il server Next.js dopo modifiche a \`tailwind.config.js\`
3. Cancella cache: \`rm -rf .next\` (Windows: \`rmdir /s .next\`)

### API meteo non restituisce dati

**Problema:** Irraggiamento sempre "N/A"

**Soluzione:** 
- Verifica connessione internet
- Controlla che le date nel database siano negli ultimi 2 anni (limite API gratuita)
- Verifica coordinate valide (latitudine: -90 a 90, longitudine: -180 a 180)

### CORS Error

**Problema:** \`Access to fetch at 'http://localhost:8000/...' has been blocked by CORS policy\`

**Soluzione:** Verifica che \`CORS_ORIGINS\` nel backend \`.env\` includa l'URL del frontend

## 📄 Licenza

MIT License

Copyright (c) 2026 SolarTech Monitor

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

**Sviluppato per la prova tecnico-professionale IFTS SASSARI**
