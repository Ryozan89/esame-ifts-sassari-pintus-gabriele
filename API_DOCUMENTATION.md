# API Documentation - SolarTech Monitor

Documentazione completa delle API REST del backend FastAPI.

## Base URL

\`\`\`
http://localhost:8000
\`\`\`

## Documentazione Interattiva

FastAPI genera automaticamente documentazione interattiva:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Autenticazione

Attualmente non implementata. Per uso in produzione, si consiglia JWT/OAuth2.

---

## Endpoints

### 🏭 Impianti

#### Ottieni tutti gli impianti

\`\`\`http
GET /impianti
\`\`\`

**Response 200:**
\`\`\`json
[
  {
    "id": 1,
    "nome_parco": "ParcoUno",
    "latitudine": 40.7259,
    "longitudine": 8.5594,
    "capacita_max_kw": 400.0
  },
  {
    "id": 2,
    "nome_parco": "ParcoDue",
    "latitudine": 40.5586,
    "longitudine": 8.3203,
    "capacita_max_kw": 300.0
  }
]
\`\`\`

---

#### Ottieni singolo impianto

\`\`\`http
GET /impianti/{impianto_id}
\`\`\`

**Path Parameters:**
- \`impianto_id\` (integer, required): ID dell'impianto

**Response 200:**
\`\`\`json
{
  "id": 1,
  "nome_parco": "ParcoUno",
  "latitudine": 40.7259,
  "longitudine": 8.5594,
  "capacita_max_kw": 400.0
}
\`\`\`

**Response 404:**
\`\`\`json
{
  "detail": "Impianto non trovato"
}
\`\`\`

---

#### Crea nuovo impianto

\`\`\`http
POST /impianti
\`\`\`

**Request Body:**
\`\`\`json
{
  "nome_parco": "ParcoQuattro",
  "latitudine": 41.8919,
  "longitudine": 12.5113,
  "capacita_max_kw": 500.0
}
\`\`\`

**Response 200:**
\`\`\`json
{
  "id": 4,
  "nome_parco": "ParcoQuattro",
  "latitudine": 41.8919,
  "longitudine": 12.5113,
  "capacita_max_kw": 500.0
}
\`\`\`

**Validazione:**
- \`nome_parco\`: stringa, obbligatorio
- \`latitudine\`: float -90 a 90, obbligatorio
- \`longitudine\`: float -180 a 180, obbligatorio
- \`capacita_max_kw\`: float > 0, obbligatorio

---

#### Aggiorna impianto

\`\`\`http
PUT /impianti/{impianto_id}
\`\`\`

**Path Parameters:**
- \`impianto_id\` (integer, required)

**Request Body:** (stesso schema di POST)

**Response 200:** Impianto aggiornato

**Response 404:** Impianto non trovato

---

#### Elimina impianto

\`\`\`http
DELETE /impianti/{impianto_id}
\`\`\`

**Path Parameters:**
- \`impianto_id\` (integer, required)

**Response 200:**
\`\`\`json
{
  "message": "Impianto eliminato"
}
\`\`\`

**⚠️ Nota:** L'eliminazione è a cascata - elimina anche tutte le produzioni associate.

---

### ⚡ Produzione

#### Ottieni produzioni

\`\`\`http
GET /produzione
\`\`\`

**Query Parameters:**
- \`impianto_id\` (integer, optional): Filtra per ID impianto
- \`data_inizio\` (date, optional): Data inizio (formato YYYY-MM-DD)
- \`data_fine\` (date, optional): Data fine (formato YYYY-MM-DD)

**Response 200:**
\`\`\`json
[
  {
    "id": 150,
    "id_impianto": 1,
    "data": "2025-07-30",
    "kwh_prodotti": 4600.00,
    "ore_funzionamento": 13.1
  }
]
\`\`\`

**Esempi:**
\`\`\`bash
# Tutte le produzioni
GET /produzione

# Produzioni di un impianto specifico
GET /produzione?impianto_id=1

# Produzioni in un range di date
GET /produzione?data_inizio=2025-07-01&data_fine=2025-07-31

# Combinazione filtri
GET /produzione?impianto_id=1&data_inizio=2025-07-20
\`\`\`

---

#### Crea nuova produzione

\`\`\`http
POST /produzione
\`\`\`

**Request Body:**
\`\`\`json
{
  "id_impianto": 1,
  "data": "2025-08-01",
  "kwh_prodotti": 4750.50,
  "ore_funzionamento": 13.5
}
\`\`\`

**Response 200:** Produzione creata

**Validazione:**
- \`id_impianto\`: deve esistere in tabella impianti
- \`data\`: formato ISO 8601 (YYYY-MM-DD)
- \`kwh_prodotti\`: float >= 0
- \`ore_funzionamento\`: float >= 0, <= 24

---

#### Aggiorna produzione

\`\`\`http
PUT /produzione/{produzione_id}
\`\`\`

**Path Parameters:**
- \`produzione_id\` (integer, required)

**Request Body:** (stesso schema di POST)

**Response 200:** Produzione aggiornata

---

#### Elimina produzione

\`\`\`http
DELETE /produzione/{produzione_id}
\`\`\`

**Response 200:**
\`\`\`json
{
  "message": "Produzione eliminata con successo"
}
\`\`\`

---

### 📊 Statistiche

#### Statistiche aggregate per impianto

\`\`\`http
GET /produzione/stats
\`\`\`

**Response 200:**
\`\`\`json
[
  {
    "id_impianto": 1,
    "nome_parco": "ParcoUno",
    "totale_kwh": 129770.50,
    "performance_ratio": 0.878
  },
  {
    "id_impianto": 2,
    "nome_parco": "ParcoDue",
    "totale_kwh": 61090.70,
    "performance_ratio": 0.854
  }
]
\`\`\`

**Calcolo Performance Ratio:**
\`\`\`
performance_ratio = Σ(kwh_prodotti) / [Σ(ore_funzionamento) × capacita_max_kw]
\`\`\`

---

### 🌤️ Meteo

#### Dati meteo per impianto

\`\`\`http
GET /produzione/meteo/{impianto_id}
\`\`\`

**Path Parameters:**
- \`impianto_id\` (integer, required)

**Response 200:**
\`\`\`json
{
  "latitude": 40.7259,
  "longitude": 8.5594,
  "daily": {
    "time": ["2025-07-30", "2025-07-31"],
    "shortwave_radiation_sum": [26.61, 28.15]
  }
}
\`\`\`

**Fonte:** Open-Meteo Forecast API

---

#### Storico con dati meteo

\`\`\`http
GET /produzione/storico/{impianto_id}
\`\`\`

**Path Parameters:**
- \`impianto_id\` (integer, required)

**Query Parameters:**
- \`limite\` (integer, default: 30): Numero massimo di record

**Response 200:**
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
      "irraggiamento": 26.61
    },
    {
      "id": 149,
      "data": "2025-07-29",
      "kwh_prodotti": 4520.00,
      "ore_funzionamento": 12.7,
      "performance_ratio": 0.887,
      "irraggiamento": 25.83
    }
  ]
}
\`\`\`

**Logica:**
1. Recupera ultime N produzioni ordinate per data DESC
2. Identifica data_min e data_max
3. Chiama Open-Meteo Archive API per l'intervallo
4. Unisce dati produzione + meteo per data

**Unità di misura irraggiamento:** MJ/m² (megajoule per metro quadro)

---

## Codici di Stato HTTP

| Codice | Descrizione |
|--------|-------------|
| 200 | OK - Richiesta riuscita |
| 404 | Not Found - Risorsa non trovata |
| 422 | Unprocessable Entity - Validazione fallita |
| 500 | Internal Server Error - Errore server |

---

## Esempi di Utilizzo

### cURL

\`\`\`bash
# Crea impianto
curl -X POST http://localhost:8000/impianti \
  -H "Content-Type: application/json" \
  -d '{
    "nome_parco": "ParcoTest",
    "latitudine": 45.4642,
    "longitudine": 9.1900,
    "capacita_max_kw": 350.0
  }'

# Ottieni statistiche
curl http://localhost:8000/produzione/stats

# Crea produzione
curl -X POST http://localhost:8000/produzione \
  -H "Content-Type: application/json" \
  -d '{
    "id_impianto": 1,
    "data": "2025-08-01",
    "kwh_prodotti": 4800.0,
    "ore_funzionamento": 13.8
  }'
\`\`\`

### Python (httpx)

\`\`\`python
import httpx

async with httpx.AsyncClient() as client:
    # Ottieni impianti
    response = await client.get("http://localhost:8000/impianti")
    impianti = response.json()

    # Crea produzione
    nuovo = await client.post(
        "http://localhost:8000/produzione",
        json={
            "id_impianto": 1,
            "data": "2025-08-01",
            "kwh_prodotti": 4800.0,
            "ore_funzionamento": 13.8
        }
    )
\`\`\`

### JavaScript (fetch)

\`\`\`javascript
// Ottieni storico
const response = await fetch('http://localhost:8000/produzione/storico/1?limite=10');
const storico = await response.json();

// Aggiorna impianto
await fetch('http://localhost:8000/impianti/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nome_parco: 'ParcoUno Rinnovato',
    latitudine: 40.7259,
    longitudine: 8.5594,
    capacita_max_kw: 450.0
  })
});
\`\`\`

---

## Rate Limiting

Attualmente non implementato. API Open-Meteo ha limite:
- **10,000 richieste/giorno** (piano gratuito)
- Implementare caching per ridurre chiamate

---

## Estensioni Future

- [ ] Autenticazione JWT
- [ ] Paginazione risultati
- [ ] WebSocket per aggiornamenti real-time
- [ ] Export CSV/PDF
- [ ] Grafici aggregati endpoint
