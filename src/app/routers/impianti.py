# Importa APIRouter per creare un gruppo di route
from fastapi import APIRouter, Depends, HTTPException
# Importa Session per la gestione delle sessioni del database
from sqlalchemy.orm import Session
# Importa List per tipizzare le liste nelle risposte
from typing import List
# Importa i modelli ORM e gli schemi Pydantic
from .. import models, schemas
# Importa la funzione di dependency injection per il database
from ..database import get_db

# Crea un router con prefisso /impianti e tag per la documentazione OpenAPI
# Tutte le route in questo file avranno il prefisso /impianti
router = APIRouter(prefix="/impianti", tags=["impianti"])


# GET /impianti - Restituisce tutti gli impianti
# response_model definisce il formato della risposta (lista di oggetti Impianto)
@router.get("/", response_model=List[schemas.Impianto])
def get_impianti(db: Session = Depends(get_db)):
    # Query al database per recuperare tutti gli impianti
    return db.query(models.Impianto).all()


# GET /impianti/{impianto_id} - Restituisce un singolo impianto per ID
# impianto_id viene estratto dall'URL come parametro di path
@router.get("/{impianto_id}", response_model=schemas.Impianto)
def get_impianto(impianto_id: int, db: Session = Depends(get_db)):
    # Cerca l'impianto nel database filtrando per ID
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    # Se l'impianto non esiste, solleva un errore 404
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    return impianto


# POST /impianti - Crea un nuovo impianto
# Il corpo della richiesta viene validato tramite schemas.ImpiantoCreate
@router.post("/", response_model=schemas.Impianto)
def create_impianto(impianto: schemas.ImpiantoCreate, db: Session = Depends(get_db)):
    # Crea un'istanza del modello ORM dai dati validati
    # **impianto.dict() espande il dizionario come argomenti nominati
    db_impianto = models.Impianto(**impianto.dict())
    # Aggiunge l'oggetto alla sessione del database
    db.add(db_impianto)
    # Salva i cambiamenti nel database (genera l'ID)
    db.commit()
    # Aggiorna l'oggetto con i dati dal database (es. ID generato)
    db.refresh(db_impianto)
    return db_impianto


# PUT /impianti/{impianto_id} - Aggiorna un impianto esistente
# Sostituisce completamente i dati dell'impianto specificato
@router.put("/{impianto_id}", response_model=schemas.Impianto)
def update_impianto(impianto_id: int, impianto: schemas.ImpiantoCreate, db: Session = Depends(get_db)):
    # Cerca l'impianto da aggiornare nel database
    db_impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    # Se non esiste, solleva un errore 404
    if not db_impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    # Itera su tutti i campi del nuovo impianto
    # setattr aggiorna dinamicamente gli attributi dell'oggetto ORM
    for key, value in impianto.dict().items():
        setattr(db_impianto, key, value)
    
    # Salva le modifiche nel database
    db.commit()
    # Aggiorna l'oggetto con eventuali cambiamenti dal database
    db.refresh(db_impianto)
    return db_impianto


# DELETE /impianti/{impianto_id} - Elimina un impianto
# Rimuove permanentemente l'impianto dal database
@router.delete("/{impianto_id}")
def delete_impianto(impianto_id: int, db: Session = Depends(get_db)):
    # Cerca l'impianto da eliminare
    db_impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    # Se non esiste, solleva un errore 404
    if not db_impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    # Elimina l'oggetto dal database
    db.delete(db_impianto)
    # Salva i cambiamenti (esegue la cancellazione)
    db.commit()
    # Restituisce un messaggio di conferma
    return {"message": "Impianto eliminato"}
