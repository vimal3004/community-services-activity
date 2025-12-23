from pydantic import BaseModel
from typing import Optional


# -------------------------
# VOLUNTEER SCHEMAS
# -------------------------

class VolunteerBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    total_hours: int = 0


class VolunteerCreate(VolunteerBase):
    pass


class Volunteer(VolunteerBase):
    id: int

    model_config = {
        "from_attributes": True
    }


# -------------------------
# ACTIVITY SCHEMAS
# -------------------------

class ActivityBase(BaseModel):
    name: str
    description: str
    date: str
    location: str
    spotsAvailable: int
    maxSpots: int


class ActivityCreate(ActivityBase):
    pass


class Activity(ActivityBase):
    id: int

    model_config = {
        "from_attributes": True
    }


# -------------------------
# ENROLLMENT SCHEMAS
# -------------------------

class EnrollmentBase(BaseModel):
    volunteer_id: int
    activity_id: int


class EnrollmentCreate(EnrollmentBase):
    pass


class Enrollment(EnrollmentBase):
    id: int

    model_config = {
        "from_attributes": True
    }
