from pydantic import BaseModel
from datetime import date
from typing import Optional, List

class ImpiantoBase(BaseModel):
    nome_parco: str
    latitudine: float
    longitudine: float
    capacita_max_kw: float

class ImpiantoCreate(ImpiantoBase):
    pass

class Impianto(ImpiantoBase):
    id: int
    
    class Config:
        from_attributes = True

class ProduzioneBase(BaseModel):
    id_impianto: int
    data: date
    kwh_prodotti: float
    ore_funzionamento: float

class ProduzioneCreate(ProduzioneBase):
    pass

class Produzione(ProduzioneBase):
    id: int
    
    class Config:
        from_attributes = True

class ProduzioneStats(BaseModel):
    id_impianto: int
    nome_parco: str
    totale_kwh: float
    performance_ratio: Optional[float]
    
class WeatherData(BaseModel):
    latitude: float
    longitude: float
    shortwave_radiation: float
    data: date

class ProduzioneConMeteo(BaseModel):
    data: date
    kwh_prodotti: float
    ore_funzionamento: float
    performance_ratio: float
    irraggiamento: Optional[float] = None
    
class StoricoDettagliato(BaseModel):
    nome_parco: str
    capacita_max_kw: float
    storico: List[ProduzioneConMeteo]