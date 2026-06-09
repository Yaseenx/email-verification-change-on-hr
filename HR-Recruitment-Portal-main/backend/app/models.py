from sqlalchemy import Column, Integer, String, TIMESTAMP, Boolean, ForeignKey
from sqlalchemy.sql import func

from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(100), primary_key=True, index=True)

    fullname = Column(String(100), nullable=False)

    email = Column(String(150), unique=True, nullable=False)

    password_hash = Column(String, nullable=False)

    role = Column(String(20), nullable=False)

    is_verified = Column(Boolean, default=False, server_default="false")

    verification_code = Column(String(6), nullable=True)

    created_at = Column(
        TIMESTAMP,
        server_default=func.now()
    )

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(String)
    skills = Column(String)

    created_by = Column(String(100), ForeignKey("users.id"))

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(String(100), ForeignKey("users.id"))
    job_id = Column(Integer, ForeignKey("jobs.id"))

    cover_letter = Column(String)
    status = Column(String, default="Applied")