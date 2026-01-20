# Importa create_engine per creare la connessione al database
from sqlalchemy import create_engine
# Importa declarative_base per definire i modelli ORM
from sqlalchemy.ext.declarative import declarative_base
# Importa sessionmaker per creare sessioni del database
from sqlalchemy.orm import sessionmaker
import os
# Libreria per caricare variabili d'ambiente da file .env
from dotenv import load_dotenv

# Carica le variabili d'ambiente dal file .env
load_dotenv()

# Legge l'URL di connessione al database dalla variabile d'ambiente
# Esempio: "postgresql://user:password@localhost/dbname" o "sqlite:///./database.db"
DATABASE_URL = os.getenv("DATABASE_URL")

# Crea il motore del database che gestisce la connessione
engine = create_engine(DATABASE_URL)

# Crea una factory per le sessioni del database
# autocommit=False: le transazioni devono essere committate manualmente
# autoflush=False: i cambiamenti non vengono inviati automaticamente al database
# bind=engine: collega la sessione al motore del database creato
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Classe base per tutti i modelli ORM
# Tutte le tabelle del database erediteranno da questa classe
Base = declarative_base()

# Dependency injection per FastAPI
# Fornisce una sessione del database per ogni richiesta HTTP
def get_db():
    # Crea una nuova sessione del database
    db = SessionLocal()
    try:
        # Yield permette a FastAPI di iniettare la sessione nelle route
        yield db
    finally:
        # Chiude sempre la sessione dopo l'uso per evitare memory leak
        # Viene eseguito anche in caso di errori durante la richiesta
        db.close()
