import random
import uuid
from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Depends, HTTPException, APIRouter
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import UserCreate, VerifyEmailRequest, ResendCodeRequest
from app.email_utils import send_verification_email

from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

router = APIRouter()


# -------------------------
# REGISTER USER
# -------------------------
@router.post("/register")
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = hash_password(user.password)
    code = f"{random.randint(100000, 999999)}"

    new_user = User(
        id=str(uuid.uuid4()),
        fullname=user.fullname,
        email=user.email,
        password_hash=hashed_password,
        role=user.role,
        is_verified=False,
        verification_code=code
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Trigger SMTP email send (falls back to console output if unconfigured)
    send_verification_email(new_user.email, code)

    return {
        "message": "User registered successfully. Verification code sent.",
        "id": new_user.id,
        "email": new_user.email
    }


# -------------------------
# VERIFY EMAIL
# -------------------------
@router.post("/verify-email")
def verify_email(
    data: VerifyEmailRequest,
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(User.email == data.email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if db_user.is_verified:
        return {"success": True, "message": "Email already verified"}
        
    if db_user.verification_code == data.code:
        db_user.is_verified = True
        db_user.verification_code = None
        db.commit()
        return {"success": True, "message": "Email verified successfully"}
    else:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code")


# -------------------------
# RESEND VERIFICATION CODE
# -------------------------
@router.post("/resend-code")
def resend_code(
    data: ResendCodeRequest,
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(User.email == data.email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if db_user.is_verified:
        return {"success": True, "message": "Email already verified"}
        
    code = f"{random.randint(100000, 999999)}"
    db_user.verification_code = code
    db.commit()
    
    send_verification_email(db_user.email, code)
    return {"success": True, "message": "Verification code resent successfully"}


# -------------------------
# LOGIN USER
# -------------------------
@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(
        User.email == form_data.username
    ).first()

    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid Email")

    if not verify_password(form_data.password, db_user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid Password")

    # Check if user is verified
    if not db_user.is_verified:
        raise HTTPException(status_code=403, detail="Email not verified")

    token = create_access_token(
        data={
            "sub": db_user.email,
            "role": db_user.role,
            "user_id": db_user.id
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# -------------------------
# PROTECTED ROUTE
# -------------------------
@router.get("/me")
def read_me(
    current_user=Depends(get_current_user)
):
    return current_user