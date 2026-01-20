# Importa APIRouter per creare un gruppo di route
from fastapi import APIRouter, Depends, HTTPException
# Importa Session per la gestione delle sessioni del database
from sqlalchemy.orm import Session
# Importa func per utilizzare funzioni SQL aggregate (SUM, AVG, etc.)
from sqlalchemy import func
# Importa List per tipizzare le liste nelle risposte
from typing import List
# Importa tipi per gestire date e calcoli temporali
from datetime import date, timedelta
# Importa httpx per effettuare chiamate HTTP asincrone a API esterne
import httpx
# Importa i modelli ORM e gli schemi Pydantic
from .. import models, schemas
# Importa la funzione di dependency injection per il database
from ..database import get_db

# Crea un router con prefisso /produzione e tag per la documentazione
router = APIRouter(prefix="/produzione", tags=["produzione"])


# GET /produzione - Restituisce le produzioni con filtri opzionali
# Query parameters permettono di filtrare per impianto e intervallo di date
@router.get("/", response_model=List[schemas.Produzione])
def get_produzioni(
    impianto_id: int = None,  # Filtra per ID impianto (opzionale)
    data_inizio: date = None,  # Filtra da una data specifica (opzionale)
    data_fine: date = None,  # Filtra fino a una data specifica (opzionale)
    db: Session = Depends(get_db)
):
    # Inizia la query base
    query = db.query(models.Produzione)
    
    # Applica filtri solo se i parametri sono forniti
    if impianto_id:
        query = query.filter(models.Produzione.id_impianto == impianto_id)
    if data_inizio:
        query = query.filter(models.Produzione.data >= data_inizio)
    if data_fine:
        query = query.filter(models.Produzione.data <= data_fine)
    
    # Esegue la query e restituisce tutti i risultati
    return query.all()


# POST /produzione - Crea una nuova registrazione di produzione
@router.post("/", response_model=schemas.Produzione)
def create_produzione(produzione: schemas.ProduzioneCreate, db: Session = Depends(get_db)):
    # Crea un'istanza del modello ORM dai dati validati
    db_produzione = models.Produzione(**produzione.dict())
    # Aggiunge alla sessione del database
    db.add(db_produzione)
    # Salva nel database
    db.commit()
    # Aggiorna l'oggetto con i dati generati (es. ID)
    db.refresh(db_produzione)
    return db_produzione


# GET /produzione/stats - Restituisce statistiche aggregate per ogni impianto
# Calcola totali di produzione e performance ratio
@router.get("/stats", response_model=List[schemas.ProduzioneStats])
def get_stats(db: Session = Depends(get_db)):
    # Query complessa con aggregazioni e join
    results = db.query(
        models.Produzione.id_impianto,
        models.Impianto.nome_parco,
        # Somma totale dei kWh prodotti
        func.sum(models.Produzione.kwh_prodotti).label("totale_kwh"),
        # Calcola il performance ratio: energia prodotta / (ore funzionamento * capacità massima)
        (func.sum(models.Produzione.kwh_prodotti) / func.sum(models.Produzione.ore_funzionamento) / models.Impianto.capacita_max_kw).label("performance_ratio")
    ).join(models.Impianto).group_by(  # Join con tabella impianti e raggruppa per impianto
        models.Produzione.id_impianto,
        models.Impianto.nome_parco,
        models.Impianto.capacita_max_kw
    ).all()
    
    # Trasforma i risultati in una lista di dizionari
    return [
        {
            "id_impianto": r.id_impianto,
            "nome_parco": r.nome_parco,
            "totale_kwh": r.totale_kwh,
            "performance_ratio": r.performance_ratio
        }
        for r in results
    ]


# GET /produzione/meteo/{impianto_id} - Recupera dati meteo per un impianto
# Endpoint asincrono per chiamate a API esterne
@router.get("/meteo/{impianto_id}")
async def get_meteo_data(impianto_id: int, db: Session = Depends(get_db)):
    # Verifica che l'impianto esista
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    # Costruisce l'URL dell'API Open-Meteo con le coordinate dell'impianto
    # Richiede la radiazione solare a onde corte giornaliera
    url = f"https://api.open-meteo.com/v1/forecast?latitude={impianto.latitudine}&longitude={impianto.longitudine}&daily=shortwave_radiation_sum"
    
    # Effettua la chiamata HTTP asincrona
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=500, detail="Errore API meteo")
        return response.json()


# GET /produzione/storico/{impianto_id} - Recupera lo storico della produzione con dati meteo
# Combina dati di produzione dal database con dati meteo storici da API esterna
@router.get("/storico/{impianto_id}")
async def get_storico_con_meteo(
    impianto_id: int,
    limite: int = 30,  # Numero massimo di record da restituire (default 30)
    db: Session = Depends(get_db)
):
    # Verifica esistenza impianto
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    # Recupera le ultime N produzioni ordinate per data decrescente
    produzioni = db.query(models.Produzione).filter(
        models.Produzione.id_impianto == impianto_id
    ).order_by(models.Produzione.data.desc()).limit(limite).all()
    
    # Se non ci sono produzioni, restituisce struttura vuota
    if not produzioni:
        return {
            "nome_parco": impianto.nome_parco,
            "capacita_max_kw": impianto.capacita_max_kw,
            "storico": []
        }
    
    # Trova l'intervallo di date coperto dalle produzioni
    date_produzioni = [p.data for p in produzioni]
    data_min = min(date_produzioni)
    data_max = max(date_produzioni)
    
    # Utilizza l'API Archive di Open-Meteo per dati storici (gratuita, ultimi 2 anni)
    # Richiede radiazione solare, temperatura massima e precipitazioni
    url = f"https://archive-api.open-meteo.com/v1/archive?latitude={impianto.latitudine}&longitude={impianto.longitudine}&start_date={data_min}&end_date={data_max}&daily=shortwave_radiation_sum,temperature_2m_max,precipitation_sum"
    
    # Log per debugging
    print(f"Chiamata API meteo: {url}")
    
    # Dizionario per memorizzare i dati meteo indicizzati per data
    meteo_data = {}
    # Client HTTP asincrono con timeout di 30 secondi
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(url)
            print(f"Status API meteo: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"Risposta API: {data}")
                
                # Verifica che la risposta contenga i dati attesi
                if 'daily' in data and 'time' in data['daily']:
                    # Itera sulle date e costruisce il dizionario meteo
                    for i, data_str in enumerate(data['daily']['time']):
                        meteo_data[data_str] = {
                            'irraggiamento': data['daily']['shortwave_radiation_sum'][i] if 'shortwave_radiation_sum' in data['daily'] else None,
                            'temperatura': data['daily']['temperature_2m_max'][i] if 'temperature_2m_max' in data['daily'] else None,
                            'precipitazioni': data['daily']['precipitation_sum'][i] if 'precipitation_sum' in data['daily'] else None
                        }
                else:
                    print(f"Formato risposta non valido")
            else:
                print(f"Errore API: {response.text}")
        except Exception as e:
            # Gestisce eventuali eccezioni senza bloccare l'endpoint
            print(f"Eccezione chiamata API: {e}")
    
    # Combina i dati di produzione con i dati meteo
    storico = []
    for prod in produzioni:
        # Converte la data in formato ISO string per il matching
        data_str = prod.data.isoformat()
        # Calcola il performance ratio: energia / (ore * capacità)
        # Evita divisione per zero
        performance_ratio = (prod.kwh_prodotti / prod.ore_funzionamento / impianto.capacita_max_kw) if prod.ore_funzionamento > 0 else 0
        
        # Recupera i dati meteo per la data specifica (se disponibili)
        meteo_info = meteo_data.get(data_str, {})
        
        # Costruisce l'oggetto combinato
        storico.append({
            "id": prod.id,
            "data": prod.data,
            "kwh_prodotti": prod.kwh_prodotti,
            "ore_funzionamento": prod.ore_funzionamento,
            "performance_ratio": performance_ratio,
            "irraggiamento": meteo_info.get('irraggiamento')  # Può essere None
        })
    
    # Restituisce l'oggetto completo con info impianto e storico
    return {
        "nome_parco": impianto.nome_parco,
        "capacita_max_kw": impianto.capacita_max_kw,
        "storico": storico
    }


# DELETE /produzione/{produzione_id} - Elimina una registrazione di produzione
@router.delete("/{produzione_id}")
def delete_produzione(produzione_id: int, db: Session = Depends(get_db)):
    # Cerca la produzione da eliminare
    db_produzione = db.query(models.Produzione).filter(models.Produzione.id == produzione_id).first()
    if not db_produzione:
        raise HTTPException(status_code=404, detail="Produzione non trovata")
    
    # Elimina dal database
    db.delete(db_produzione)
    db.commit()
    return {"message": "Produzione eliminata"}


# PUT /produzione/{produzione_id} - Aggiorna una registrazione di produzione
@router.put("/{produzione_id}", response_model=schemas.Produzione)
def update_produzione(produzione_id: int, produzione: schemas.ProduzioneCreate, db: Session = Depends(get_db)):
    # Cerca la produzione da aggiornare
    db_produzione = db.query(models.Produzione).filter(models.Produzione.id == produzione_id).first()
    if not db_produzione:
        raise HTTPException(status_code=404, detail="Produzione non trovata")
    
    # Aggiorna dinamicamente tutti i campi
    for key, value in produzione.dict().items():
        setattr(db_produzione, key, value)
    
    # Salva le modifiche
    db.commit()
    db.refresh(db_produzione)
    return db_produzione
