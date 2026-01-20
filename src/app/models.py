from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class Impianto(Base):
    __tablename__ = "impianti"
    
    id = Column(Integer, primary_key=True, index=True)
    nome_parco = Column(String, nullable=False)
    latitudine = Column(Float, nullable=False)
    longitudine = Column(Float, nullable=False)
    capacita_max_kw = Column(Float, nullable=False)
    
    produzioni = relationship("Produzione", back_populates="impianto")

class Produzione(Base):
    __tablename__ = "produzione"
    
    id = Column(Integer, primary_key=True, index=True)
    id_impianto = Column(Integer, ForeignKey("impianti.id"), nullable=False)
    data = Column(Date, nullable=False)
    kwh_prodotti = Column(Float, nullable=False)
    ore_funzionamento = Column(Float, nullable=False)
    
    impianto = relationship("Impianto", back_populates="produzioni")
