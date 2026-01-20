from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/impianti", tags=["impianti"])

@router.get("/", response_model=List[schemas.Impianto])
def get_impianti(db: Session = Depends(get_db)):
    return db.query(models.Impianto).all()

@router.get("/{impianto_id}", response_model=schemas.Impianto)
def get_impianto(impianto_id: int, db: Session = Depends(get_db)):
    impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    return impianto


@router.post("/", response_model=schemas.Impianto)
def create_impianto(impianto: schemas.ImpiantoCreate, db: Session = Depends(get_db)):
    db_impianto = models.Impianto(**impianto.dict())
    db.add(db_impianto)
    db.commit()
    db.refresh(db_impianto)
    return db_impianto

@router.put("/{impianto_id}", response_model=schemas.Impianto)
def update_impianto(impianto_id: int, impianto: schemas.ImpiantoCreate, db: Session = Depends(get_db)):
    db_impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not db_impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    for key, value in impianto.dict().items():
        setattr(db_impianto, key, value)
    
    db.commit()
    db.refresh(db_impianto)
    return db_impianto

@router.delete("/{impianto_id}")
def delete_impianto(impianto_id: int, db: Session = Depends(get_db)):
    db_impianto = db.query(models.Impianto).filter(models.Impianto.id == impianto_id).first()
    if not db_impianto:
        raise HTTPException(status_code=404, detail="Impianto non trovato")
    
    db.delete(db_impianto)
    db.commit()
    return {"message": "Impianto eliminato"}