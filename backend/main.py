from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import crud
from database import SessionLocal
from schemas import VolunteerCreate
from crud import create_volunteer, get_volunteers
from routes.activities import router as activities_router

app = FastAPI(
    title="Creator Assist Backend",
    description="Volunteer Activities API",
    version="1.0"
)

# -----------------------------------
# DATABASE SESSION
# -----------------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# -----------------------------------
# CORS POLICY
# -----------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------------
# ROUTERS
# -----------------------------------
app.include_router(
    activities_router,
    prefix="/activities",
    tags=["Activities"]
)


# -----------------------------------
# ROUTES
# -----------------------------------

@app.get("/")
def home():
    return {"message": "FastAPI backend running successfully!"}


# ---- VOLUNTEER CREATE ----
@app.post("/volunteers")
def add_volunteer(data: VolunteerCreate, db: Session = Depends(get_db)):
    return create_volunteer(db, data)


# ---- VOLUNTEER LIST ----
@app.get("/volunteers")
def list_volunteers(db: Session = Depends(get_db)):
    return get_volunteers(db)


# ---- ACTIVITIES LIST ----
@app.get("/all_activities")
def list_activities(db: Session = Depends(get_db)):
    return crud.get_activities(db)


# ---- ENROLLMENT ----
@app.post("/enroll/{activity_id}/{volunteer_id}")
def enroll(activity_id: int, volunteer_id: int, db: Session = Depends(get_db)):
    return crud.enroll_user(db, volunteer_id, activity_id)

from database import engine
from models import Base

Base.metadata.create_all(bind=engine)
