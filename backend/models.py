from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


class Volunteer(Base):
    __tablename__ = "volunteers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=True)
    total_hours = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    enrollments = relationship("Enrollment", back_populates="volunteer")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    date = Column(String, nullable=False)
    location = Column(String, nullable=False)
    spotsAvailable = Column(Integer, default=0)
    maxSpots = Column(Integer, default=0)

    enrollments = relationship("Enrollment", back_populates="activity")


class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True, index=True)
    volunteer_id = Column(Integer, ForeignKey("volunteers.id"))
    activity_id = Column(Integer, ForeignKey("activities.id"))

    volunteer = relationship("Volunteer", back_populates="enrollments")
    activity = relationship("Activity", back_populates="enrollments")
