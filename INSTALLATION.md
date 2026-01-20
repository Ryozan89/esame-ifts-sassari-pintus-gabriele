# Guida Installazione - SolarTech Monitor

Guida completa step-by-step per l'installazione e la configurazione del sistema.

## 📋 Prerequisiti

### Software Richiesto

| Software | Versione Minima | Download |
|----------|----------------|----------|
| Python | 3.10+ | https://www.python.org/downloads/ |
| Node.js | 18.0+ | https://nodejs.org/ |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/ |
| Git | 2.0+ | https://git-scm.com/downloads |

**Alternativa Database:** PostgreSQL 12+ invece di MySQL

### Verifica Versioni

\`\`\`bash
python --version
node --version
npm --version
mysql --version
git --version
\`\`\`

---

## 🚀 Installazione Rapida

### Windows

\`\`\`powershell
# 1. Clone repository
git clone https://github.com/Ryozan89/esame-ifts-sassari-pintus-gabriele.git
cd solartech-monitor

# 2. Setup backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt

# 3. Crea .env
cd src
echo DATABASE_URL=mysql+pymysql://root:password@localhost:3306/solartech > .env
echo CORS_ORIGINS=http://localhost:3000 >> .env

# 4. Setup database (esegui comandi SQL separatamente)

# 5. Avvia backend
uvicorn app.main:app --reload

# 6. In nuovo terminale: setup frontend
npm install
echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local
npm run dev
\`\`\`

### Linux/macOS

\`\`\`bash
# 1. Clone repository
git clone https://github.com/your-username/solartech-monitor.git
cd solartech-monitor

# 2. Setup backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 3. Crea .env
cat > .env << EOF
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/solartech
CORS_ORIGINS=http://localhost:3000
EOF

# 4. Setup database (vedi sezione Database)

# 5. Avvia backend
uvicorn app.main:app --reload

# 6. In nuovo terminale: setup frontend
cd ../frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
\`\`\`

---

## 🗄️ Setup Database Dettagliato

### Opzione 1: MySQL

#### 1. Installazione MySQL

**Windows:**
- Scarica MySQL Installer da https://dev.mysql.com/downloads/installer/
- Esegui installer, seleziona "Developer Default"
- Imposta password root durante setup

**Linux (Ubuntu/Debian):**
\`\`\`bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
\`\`\`

**macOS (Homebrew):**
\`\`\`bash
brew install mysql
brew services start mysql
mysql_secure_installation
\`\`\`

#### 2. Creazione Database

\`\`\`bash
# Accedi a MySQL
mysql -u root -p

# In console MySQL:
\`\`\`

\`\`\`sql
CREATE DATABASE solartech CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE solartech;

-- Tabella impianti
CREATE TABLE impianti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_parco VARCHAR(255) NOT NULL,
    latitudine FLOAT NOT NULL,
    longitudine FLOAT NOT NULL,
    capacita_max_kw FLOAT NOT NULL,
    INDEX idx_nome (nome_parco)
) ENGINE=InnoDB;

-- Tabella produzione
CREATE TABLE produzione (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_impianto INT NOT NULL,
    data DATE NOT NULL,
    kwh_prodotti FLOAT NOT NULL,
    ore_funzionamento FLOAT NOT NULL,
    FOREIGN KEY (id_impianto) REFERENCES impianti(id) ON DELETE CASCADE,
    INDEX idx_impianto_data (id_impianto, data),
    UNIQUE KEY unique_impianto_data (id_impianto, data)
) ENGINE=InnoDB;

-- Dati di esempio
INSERT INTO impianti (nome_parco, latitudine, longitudine, capacita_max_kw) VALUES
('ParcoUno', 40.7259, 8.5594, 400),
('ParcoDue', 40.5586, 8.3203, 300),
('ParcoTre', 40.1209, 9.0129, 250),
('ParcoQuattro', 40.7259, 8.5594, 180),
('ParcoCinque', 40.7259, 8.5594, 100);

-- Produzione di esempio (luglio 2025)
INSERT INTO produzione (id_impianto, data, kwh_prodotti, ore_funzionamento) VALUES
(1, '2025-07-30', 4600.00, 13.1),
(1, '2025-07-29', 4520.00, 12.7),
(1, '2025-07-28', 4680.00, 13.6),
(2, '2025-07-30', 3800.00, 13.1),
(2, '2025-07-29', 3650.00, 12.7);

exit;
\`\`\`

#### 3. Configurazione Backend

File \`backend/.env\`:
\`\`\`env
DATABASE_URL=mysql+pymysql://root:LA_TUA_PASSWORD@localhost:3306/solartech
CORS_ORIGINS=http://localhost:3000
\`\`\`

### Opzione 2: PostgreSQL

#### 1. Installazione PostgreSQL

**Windows:**
- Scarica da https://www.postgresql.org/download/windows/
- Esegui installer, imposta password per utente postgres

**Linux (Ubuntu/Debian):**
\`\`\`bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
\`\`\`

**macOS (Homebrew):**
\`\`\`bash
brew install postgresql@14
brew services start postgresql@14
\`\`\`

#### 2. Creazione Database

\`\`\`bash
# Accedi come utente postgres
sudo -u postgres psql

# In console PostgreSQL:
\`\`\`

\`\`\`sql
CREATE DATABASE solartech;
\c solartech

CREATE TABLE impianti (
    id SERIAL PRIMARY KEY,
    nome_parco VARCHAR(255) NOT NULL,
    latitudine FLOAT NOT NULL,
    longitudine FLOAT NOT NULL,
    capacita_max_kw FLOAT NOT NULL
);

CREATE INDEX idx_impianti_nome ON impianti(nome_parco);

CREATE TABLE produzione (
    id SERIAL PRIMARY KEY,
    id_impianto INTEGER NOT NULL REFERENCES impianti(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    kwh_prodotti FLOAT NOT NULL,
    ore_funzionamento FLOAT NOT NULL,
    UNIQUE(id_impianto, data)
);

CREATE INDEX idx_produzione_impianto_data ON produzione(id_impianto, data);

-- Inserisci dati di esempio (come MySQL)

\q
\`\`\`

#### 3. Configurazione Backend

File \`backend/.env\`:
\`\`\`env
DATABASE_URL=postgresql://postgres:LA_TUA_PASSWORD@localhost:5432/solartech
CORS_ORIGINS=http://localhost:3000
\`\`\`

---

## 🐍 Setup Backend Python

### 1. Ambiente Virtuale

\`\`\`bash
cd backend

# Crea ambiente virtuale
python -m venv venv

# Attiva
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
\`\`\`

Verifica attivazione: il prompt deve mostrare \`(venv)\`

### 2. Installazione Dipendenze

\`\`\`bash
pip install --upgrade pip
pip install -r requirements.txt
\`\`\`

**requirements.txt:**
\`\`\`txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
pydantic==2.5.3
python-dotenv==1.0.0
httpx==0.26.0

# MySQL
pymysql==1.1.0
cryptography==41.0.7

# PostgreSQL (alternativa)
# psycopg2-binary==2.9.9
\`\`\`

### 3. Verifica Setup

\`\`\`bash
python -c "import fastapi; import sqlalchemy; print('OK')"
\`\`\`

### 4. Test Connessione Database

\`\`\`bash
python -c "from app.database import engine; engine.connect(); print('DB OK')"
\`\`\`

---

## ⚛️ Setup Frontend Next.js

### 1. Installazione Node.js

Verifica versione Node >= 18:
\`\`\`bash
node --version
\`\`\`

Se versione inferiore, aggiorna da https://nodejs.org/

### 2. Installazione Dipendenze

\`\`\`bash
cd frontend
npm install
\`\`\`

**package.json dipendenze principali:**
\`\`\`json
{
  "dependencies": {
    "next": "16.1.4",
    "react": "19.2.3",
    "react-dom": "19.2.3"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4.1.18",
    "typescript": "^5",
    "@types/react": "^19",
    "@types/node": "^20"
  }
}
\`\`\`

### 3. Configurazione Tailwind

**tailwind.config.js:**
\`\`\`javascript
export default {
  theme: {
    extend: {
      colors: {
        'solar-yellow': '#eab308',
        'solar-gray': '#374151',
        'energy-green': '#22c55e',
      },
    },
  },
}
\`\`\`

**src/app/globals.css:**
\`\`\`css
@import "tailwindcss";

@theme {
  --color-solar-yellow: #eab308;
  --color-solar-gray: #374151;
  --color-energy-green: #22c55e;
}
\`\`\`

### 4. Variabili Ambiente

File \`frontend/.env.local\`:
\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

---

## ✅ Verifica Installazione

### Test Backend

\`\`\`bash
cd backend
source venv/bin/activate  # o .\venv\Scripts\activate su Windows
uvicorn app.main:app --reload
\`\`\`

Apri browser: http://localhost:8000/docs

Dovresti vedere la documentazione Swagger.

**Test endpoint:**
\`\`\`bash
curl http://localhost:8000/impianti
\`\`\`

### Test Frontend

\`\`\`bash
cd frontend
npm run dev
\`\`\`

Apri browser: http://localhost:3000

Dovresti vedere la dashboard con le card degli impianti.

---

## 🐛 Troubleshooting Installazione

### Backend

**Errore: "No module named 'pymysql'"**
\`\`\`bash
pip install pymysql cryptography
\`\`\`

**Errore: "Can't connect to MySQL server"**
- Verifica che MySQL sia in esecuzione: \`sudo systemctl status mysql\`
- Controlla credenziali in \`.env\`
- Verifica porta 3306 disponibile

**Errore: "IndentationError"**
- Converti tab in spazi (4 spazi)
- Usa editor con linting Python (VSCode + Pylance)

### Frontend

**Errore: "npm ERR! code ENOENT"**
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

**Tailwind non funziona:**
\`\`\`bash
rm -rf .next
npm run dev
\`\`\`

**CORS Error:**
Verifica che backend \`.env\` contenga:
\`\`\`env
CORS_ORIGINS=http://localhost:3000
\`\`\`

---

## 🔧 Tool Consigliati

### IDE

- **VSCode** con estensioni:
  - Python
  - Pylance
  - ESLint
  - Tailwind CSS IntelliSense
  - Thunder Client (test API)

### Database

- **DBeaver** (multi-database): https://dbeaver.io/
- **MySQL Workbench**: https://www.mysql.com/products/workbench/
- **pgAdmin** (PostgreSQL): https://www.pgadmin.org/

### API Testing

- **Postman**: https://www.postman.com/
- **Insomnia**: https://insomnia.rest/
- **Thunder Client** (VSCode extension)

---

## 📦 Deploy in Produzione

### Backend (esempio con Gunicorn)

\`\`\`bash
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
\`\`\`

### Frontend (esempio con Vercel)

\`\`\`bash
npm run build
npm start
\`\`\`

O deploy su Vercel:
\`\`\`bash
npm install -g vercel
vercel --prod
\`\`\`

---

**Installazione completata!** 🎉

Per domande: apri un issue su GitHub.
