from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    fullname: str
    email: EmailStr
    password: str
    role: str


class UserResponse(BaseModel):
    id: int
    fullname: str
    email: str
    role: str

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class JobCreate(BaseModel):
    title: str
    description: str
    skills: str

class JobResponse(BaseModel):
    id: int
    title: str
    description: str
    skills: str
    created_by: str

    class Config:
        from_attributes = True

class ApplyJob(BaseModel):
    job_id: int
    cover_letter: str

class ApplicationResponse(BaseModel):
    id: int
    user_id: str
    job_id: int
    cover_letter: str
    status: str

    class Config:
        from_attributes = True

class VerifyEmailRequest(BaseModel):
    email: str
    code: str

class ResendCodeRequest(BaseModel):
    email: str