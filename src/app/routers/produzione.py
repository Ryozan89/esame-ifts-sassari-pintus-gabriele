from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import date, timedelta
import httpx
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/produzione", tags=["produzione"])

@router.get("/", response_model=List[schemas.Produzione])
def get_produzioni(
    impianto_id: int = None,
    data_inizio: date = None,
    data_fine: date = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Produzione)
    
    if impianto_id:
        query = query.filter(models.Produzione.id_impianto == impianto_id)
    if data_inizio:
        query = query.filter(models.Produzione.data >= data_inizio)
    if data_fine:
        query = query.filter(models.Produzione.data <= data_fine)
    
    return query.all()

@router.post("/", response_model=schemas.Produzione)
def create_produzione(produzione: schemas.ProduzioneCreate, db: Session = Depends(get_db)):
    db_produzione = models.Produzione(**produzione.dict())
    db.add(db_produzione)
    db.commit()
    db.refresh(db_produzione)
    return db_produzione

@router.get("/stats", response_model=List[schemas.ProduzioneStats])
def get_stats(db: Session = Depends(get_db)):
    results = db.query(
        models.Produzione.id_impianto,
        models.Impianto.nome_parco,
        func.sum(models.Produzione.kwh_prodotti).label("totale_kwh"),
        (func.sum(models.Produzione.kwh_prodotti) / func.sum(models.Produzione.ore_funzionamento) / models.Impianto.capacita_max_kw).label("performance_ratio")
    ).join(models.Impianto).group_by(
        models.Produzione.id_impianto,
        models.Impianto.nome_parco,
        models.Impianto.capacita_max_kw
    ).all()
    
    return [
        {
            "id_impianto": r.id_impianto,
            "nome_parco": r.nome_parco,
            "totale_kwh": r.totale_kwh,
            "performance_ratio": r.performance_ratio
        }
        for r in results
    ]

@router.get("/meteo/{impianto_id}")
async def get_meteo_data(impianto_id: int, db: Session = Depends(get_db)):
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    url = f"https://api.open-meteo.com/v1/forecast?latitude={impianto.latitudine}&longitude={impianto.longitudine}&daily=shortwave_radiation_sum"
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=500, detail="Errore API meteo")
        return response.json()

@router.get("/storico/{impianto_id}")
async def get_storico_con_meteo(
    impianto_id: int,
    limite: int = 30,
    db: Session = Depends(get_db)
):
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    # Recupera le ultime N produzioni
    produzioni = db.query(models.Produzione).filter(
        models.Produzione.id_impianto == impianto_id
    ).order_by(models.Produzione.data.desc()).limit(limite).all()
    
    if not produzioni:
        return {
            "nome_parco": impianto.nome_parco,
            "capacita_max_kw": impianto.capacita_max_kw,
            "storico": []
        }
    
    # Trova data minima e massima
    date_produzioni = [p.data for p in produzioni]
    data_min = min(date_produzioni)
    data_max = max(date_produzioni)
    
    # USA L'API ARCHIVE per dati STORICI (gratuita, ultimi 2 anni)
    url = f"https://archive-api.open-meteo.com/v1/archive?latitude={impianto.latitudine}&longitude={impianto.longitudine}&start_date={data_min}&end_date={data_max}&daily=shortwave_radiation_sum,temperature_2m_max,precipitation_sum"
    
    print(f"Chiamata API meteo: {url}")
    
    meteo_data = {}
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(url)
            print(f"Status API meteo: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"Risposta API: {data}")
                
                if 'daily' in data and 'time' in data['daily']:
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
            print(f"Eccezione chiamata API: {e}")
    
    # Combina dati produzione e meteo
    storico = []
    for prod in produzioni:
        data_str = prod.data.isoformat()
        performance_ratio = (prod.kwh_prodotti / prod.ore_funzionamento / impianto.capacita_max_kw) if prod.ore_funzionamento > 0 else 0
        
        meteo_info = meteo_data.get(data_str, {})
        
        storico.append({
            "id": prod.id,
            "data": prod.data,
            "kwh_prodotti": prod.kwh_prodotti,
            "ore_funzionamento": prod.ore_funzionamento,
            "performance_ratio": performance_ratio,
            "irraggiamento": meteo_info.get('irraggiamento')
        })
    
    return {
        "nome_parco": impianto.nome_parco,
        "capacita_max_kw": impianto.capacita_max_kw,
        "storico": storico
    }

@router.delete("/{produzione_id}")
def delete_produzione(produzione_id: int, db: Session = Depends(get_db)):
    db_produzione = db.query(models.Produzione).filter(models.Produzione.id == produzione_id).first()
    if not db_produzione:
        raise HTTPException(status_code=404, detail="Produzione non trovata")
    
    db.delete(db_produzione)
    db.commit()
    return {"message": "Produzione eliminata"}

@router.put("/{produzione_id}", response_model=schemas.Produzione)
def update_produzione(produzione_id: int, produzione: schemas.ProduzioneCreate, db: Session = Depends(get_db)):
    db_produzione = db.query(models.Produzione).filter(models.Produzione.id == produzione_id).first()
    if not db_produzione:
        raise HTTPException(status_code=404, detail="Produzione non trovata")
    
    for key, value in produzione.dict().items():
        setattr(db_produzione, key, value)
    
    db.commit()
    db.refresh(db_produzione)
    return db_produzione
