from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from models import Volunteer, Activity, Enrollment
from schemas import VolunteerCreate


# ---------------------------
# CREATE VOLUNTEER
# ---------------------------
def create_volunteer(db: Session, data: VolunteerCreate):
    try:
        volunteer = Volunteer(**data.dict())
        db.add(volunteer)
        db.commit()
        db.refresh(volunteer)
        return {"message": "Volunteer added successfully", "volunteer_id": volunteer.id}

    except IntegrityError:
        db.rollback()
        return {"error": "Email already exists"}


# ---------------------------
# GET VOLUNTEERS
# ---------------------------
def get_volunteers(db: Session):
    return db.query(Volunteer).all()


# ---------------------------
# GET ACTIVITIES
# ---------------------------
def get_activities(db: Session):
    return db.query(Activity).all()


# ---------------------------
# ENROLL USER
# ---------------------------
def enroll_user(db: Session, volunteer_id: int, activity_id: int):

    # Check volunteer exists
    volunteer = db.query(Volunteer).filter(Volunteer.id == volunteer_id).first()
    if not volunteer:
        return {"error": "Volunteer not found"}

    # Check activity exists
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not activity:
        return {"error": "Activity not found"}

    # Check duplicate enrollment
    existing = db.query(Enrollment).filter(
        Enrollment.volunteer_id == volunteer_id,
        Enrollment.activity_id == activity_id
    ).first()

    if existing:
        return {"message": "Already enrolled"}

    # Create enrollment
    enroll = Enrollment(volunteer_id=volunteer_id, activity_id=activity_id)
    db.add(enroll)

    # Reduce available seats
    if activity.spotsAvailable > 0:
        activity.spotsAvailable -= 1

    db.commit()

    return {
        "message": "User enrolled successfully",
        "volunteer_id": volunteer_id,
        "activity_id": activity_id
    }
