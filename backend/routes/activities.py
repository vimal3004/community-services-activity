from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Activity

router = APIRouter()

@router.get("/activities")
def get_activities(db: Session = Depends(get_db)):
    return db.query(Activity).all()
