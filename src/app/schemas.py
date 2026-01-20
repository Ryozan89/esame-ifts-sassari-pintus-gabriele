# Importa BaseModel da Pydantic per validare e serializzare i dati
from pydantic import BaseModel
# Importa il tipo date per gestire le date
from datetime import date
# Importa Optional per campi opzionali e List per liste tipizzate
from typing import Optional, List

# Schema base per gli impianti (campi comuni)
# Utilizzato come classe padre per evitare duplicazione del codice
class ImpiantoBase(BaseModel):
    nome_parco: str  # Nome del parco solare
    latitudine: float  # Coordinata latitudine
    longitudine: float  # Coordinata longitudine
    capacita_max_kw: float  # Capacità massima in kilowatt


# Schema per la creazione di un nuovo impianto
# Eredita tutti i campi da ImpiantoBase
# Non include l'id perché viene generato automaticamente dal database
class ImpiantoCreate(ImpiantoBase):
    pass


# Schema per la risposta dell'API quando si legge un impianto
# Include l'id generato dal database
class Impianto(ImpiantoBase):
    id: int  # Chiave primaria dell'impianto
    
    # Configurazione Pydantic per compatibilità con SQLAlchemy ORM
    # from_attributes=True permette di creare il modello da oggetti ORM
    class Config:
        from_attributes = True


# Schema base per la produzione (campi comuni)
class ProduzioneBase(BaseModel):
    id_impianto: int  # Riferimento all'impianto
    data: date  # Data della registrazione
    kwh_prodotti: float  # Energia prodotta in kilowattora
    ore_funzionamento: float  # Ore di funzionamento


# Schema per la creazione di una nuova registrazione di produzione
# Eredita tutti i campi da ProduzioneBase
class ProduzioneCreate(ProduzioneBase):
    pass


# Schema per la risposta dell'API quando si legge una produzione
# Include l'id generato dal database
class Produzione(ProduzioneBase):
    id: int  # Chiave primaria della produzione
    
    # Configurazione per compatibilità con SQLAlchemy ORM
    class Config:
        from_attributes = True


# Schema per le statistiche aggregate di produzione
# Utilizzato per restituire dati analitici sugli impianti
class ProduzioneStats(BaseModel):
    id_impianto: int  # ID dell'impianto
    nome_parco: str  # Nome del parco
    totale_kwh: float  # Totale energia prodotta
    performance_ratio: Optional[float]  # Rapporto di performance (può essere None)
    

# Schema per i dati meteorologici
# Utilizzato per integrare dati di irraggiamento solare
class WeatherData(BaseModel):
    latitude: float  # Latitudine della rilevazione meteo
    longitude: float  # Longitudine della rilevazione meteo
    shortwave_radiation: float  # Radiazione solare a onde corte
    data: date  # Data della rilevazione


# Schema per la produzione arricchita con dati meteorologici
# Combina dati di produzione e condizioni meteo
class ProduzioneConMeteo(BaseModel):
    data: date  # Data della registrazione
    kwh_prodotti: float  # Energia prodotta
    ore_funzionamento: float  # Ore di funzionamento
    performance_ratio: float  # Rapporto di performance
    irraggiamento: Optional[float] = None  # Irraggiamento solare (opzionale, default None)
    

# Schema per lo storico dettagliato di un impianto
# Restituisce informazioni complete sull'impianto e il suo storico
class StoricoDettagliato(BaseModel):
    nome_parco: str  # Nome del parco solare
    capacita_max_kw: float  # Capacità massima
    storico: List[ProduzioneConMeteo]  # Lista di tutte le produzioni con dati meteo

