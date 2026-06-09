from fastapi import FastAPI

from app.database import engine
from app import models

from app.routes.users import router as user_router

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(user_router)

@app.get("/")
def home():
    return {
        "message":
        "HR Recruitment Portal Running Successfully"
    }

from app.routes import jobs
from app.routes import applications

app.include_router(jobs.router)
app.include_router(applications.router)