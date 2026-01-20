# Importazione del framework FastAPI per creare l'applicazione web
from fastapi import FastAPI
# Middleware per gestire le richieste CORS (Cross-Origin Resource Sharing)
from fastapi.middleware.cors import CORSMiddleware
# Importazione del motore database e della classe Base per i modelli ORM
from .database import engine, Base
# Importazione dei router per gestire gli endpoint specifici
from .routers import impianti, produzione
import os
# Libreria per caricare variabili d'ambiente da file .env
from dotenv import load_dotenv

# Carica le variabili d'ambiente dal file .env
load_dotenv()

# Crea tutte le tabelle del database definite nei modelli SQLAlchemy
# Viene eseguito all'avvio dell'applicazione
Base.metadata.create_all(bind=engine)

# Inizializza l'applicazione FastAPI con un titolo personalizzato
app = FastAPI(title="SolarTech Monitor API")

# Legge le origini CORS permesse dalla variabile d'ambiente
# Default: http://localhost:3000 (tipicamente il frontend in sviluppo)
# Supporta origini multiple separate da virgola
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

# Aggiunge il middleware CORS all'applicazione
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Lista delle origini permesse
    allow_credentials=True,  # Permette l'invio di cookie e credenziali
    allow_methods=["*"],  # Permette tutti i metodi HTTP (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Permette tutti gli header nelle richieste
)

# Registra i router per gestire le route relative agli impianti
app.include_router(impianti.router)
# Registra i router per gestire le route relative alla produzione
app.include_router(produzione.router)

# Endpoint root che restituisce un messaggio di benvenuto
# Utile per verificare che l'API sia attiva e funzionante
@app.get("/")
def root():
    return {"message": "SolarTech Monitor API"}
