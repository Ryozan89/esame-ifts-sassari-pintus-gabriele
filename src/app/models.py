# Importa i tipi di colonna e le chiavi esterne da SQLAlchemy
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
# Importa relationship per definire le relazioni tra tabelle
from sqlalchemy.orm import relationship
# Importa la classe Base per i modelli ORM
from .database import Base

# Modello ORM per la tabella degli impianti solari
class Impianto(Base):
    # Nome della tabella nel database
    __tablename__ = "impianti"
    
    # Chiave primaria univoca per ogni impianto
    # index=True crea un indice per velocizzare le query
    id = Column(Integer, primary_key=True, index=True)
    
    # Nome del parco solare (campo obbligatorio)
    nome_parco = Column(String, nullable=False)
    
    # Coordinate geografiche dell'impianto (obbligatorie)
    latitudine = Column(Float, nullable=False)
    longitudine = Column(Float, nullable=False)
    
    # Capacità massima di produzione in kilowatt (obbligatoria)
    capacita_max_kw = Column(Float, nullable=False)
    
    # Relazione uno-a-molti con la tabella Produzione
    # Un impianto può avere molte registrazioni di produzione
    # back_populates crea una relazione bidirezionale
    produzioni = relationship("Produzione", back_populates="impianto")


# Modello ORM per la tabella della produzione giornaliera
class Produzione(Base):
    # Nome della tabella nel database
    __tablename__ = "produzione"
    
    # Chiave primaria univoca per ogni registrazione di produzione
    id = Column(Integer, primary_key=True, index=True)
    
    # Chiave esterna che riferisce all'impianto
    # ForeignKey stabilisce la relazione con la tabella impianti
    id_impianto = Column(Integer, ForeignKey("impianti.id"), nullable=False)
    
    # Data della registrazione della produzione (obbligatoria)
    data = Column(Date, nullable=False)
    
    # Energia prodotta in kilowattora (obbligatoria)
    kwh_prodotti = Column(Float, nullable=False)
    
    # Numero di ore di funzionamento dell'impianto (obbligatoria)
    ore_funzionamento = Column(Float, nullable=False)
    
    # Relazione molti-a-uno con la tabella Impianto
    # Ogni produzione appartiene a un singolo impianto
    # back_populates completa la relazione bidirezionale
    impianto = relationship("Impianto", back_populates="produzioni")
