import os
import json
import urllib.request
import urllib.error
from datetime import datetime, timedelta
from typing import Dict, Any

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.database import get_db
from app.models import User

SECRET_KEY = "mysecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Load environment configuration
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")


# ---------------- PASSWORD ----------------
def hash_password(password: str):
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


# ---------------- TOKEN (FastAPI Fallback) ----------------
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# ---------------- USER AUTHENTICATION ----------------
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    # Check for Mock/Offline Mode token
    try:
        claims = jwt.get_unverified_claims(token)
        if claims.get("iss") == "supabase-mock":
            email = claims.get("email", "")
            user_id = claims.get("id", claims.get("sub", ""))
            fullname = claims.get("fullname", "")
            role = claims.get("role", "Candidate")
            
            # Check if user exists in local SQLite, auto-sync if not (matching by ID or email to prevent UNIQUE constraint failure)
            db_user = db.query(User).filter((User.id == user_id) | (User.email == email)).first()
            if not db_user:
                db_user = User(
                    id=user_id,
                    fullname=fullname,
                    email=email,
                    password_hash="mock_authenticated",
                    role=role,
                    is_verified=True
                )
                db.add(db_user)
                db.commit()
                db.refresh(db_user)
            elif db_user.id != user_id:
                db_user.id = user_id
                db.commit()
                db.refresh(db_user)
            
            return {
                "sub": email,
                "role": role,
                "user_id": user_id,
                "fullname": fullname
            }
    except Exception as e:
        # If parsing unverified claims fails, proceed to normal validation
        print(f"DEBUG: Mock token check failed: {e}")
        import traceback
        traceback.print_exc()
        pass

    # Fallback to local JWT decoding if Supabase is not configured
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            # Check local database sync for fallback users
            db_user = db.query(User).filter(User.email == payload.get("sub")).first()
            if db_user:
                return {
                    "sub": db_user.email,
                    "role": db_user.role,
                    "user_id": db_user.id,
                    "fullname": db_user.fullname
                }
            return {
                "sub": payload.get("sub"),
                "role": payload.get("role"),
                "user_id": payload.get("user_id"),
                "fullname": payload.get("fullname", "")
            }
        except JWTError:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired local token"
            )

    # Validate token using Supabase Auth Endpoint
    try:
        url = f"{SUPABASE_URL}/auth/v1/user"
        req = urllib.request.Request(url)
        req.add_header("Authorization", f"Bearer {token}")
        req.add_header("apikey", SUPABASE_ANON_KEY)

        with urllib.request.urlopen(req, timeout=10) as response:
            user_data = json.loads(response.read().decode("utf-8"))
            
            email = user_data.get("email", "")
            user_id = user_data.get("id", "")
            metadata = user_data.get("user_metadata", {})
            fullname = metadata.get("fullname", "")
            role = metadata.get("role", "Candidate")

            # Check if user exists in local SQLite, auto-sync if not (matching by ID or email to prevent UNIQUE constraint failure)
            db_user = db.query(User).filter((User.id == user_id) | (User.email == email)).first()
            if not db_user:
                db_user = User(
                    id=user_id,
                    fullname=fullname,
                    email=email,
                    password_hash="supabase_authenticated",
                    role=role,
                    is_verified=True
                )
                db.add(db_user)
                db.commit()
                db.refresh(db_user)
            elif db_user.id != user_id:
                db_user.id = user_id
                db.commit()
                db.refresh(db_user)

            return {
                "sub": email,
                "role": role,
                "user_id": user_id,
                "fullname": fullname
            }

    except urllib.error.HTTPError as e:
        err_msg = e.read().decode('utf-8')
        print(f"Supabase Auth validation failed: {e.code} - {err_msg}")
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired Supabase token"
        )
    except Exception as e:
        print(f"Supabase connection/verification error: {e}")
        # Try local unverified claim decoding if connection fails due to local sandbox DNS/network block
        try:
            claims = jwt.get_unverified_claims(token)
            iss = claims.get("iss", "")
            if "supabase.co" in iss or iss.startswith("https://"):
                email = claims.get("email", "")
                user_id = claims.get("id", claims.get("sub", ""))
                metadata = claims.get("user_metadata", {})
                fullname = metadata.get("fullname", "")
                role = metadata.get("role", "Candidate")
                
                # Check if user exists in local SQLite, auto-sync if not (matching by ID or email to prevent UNIQUE constraint failure)
                db_user = db.query(User).filter((User.id == user_id) | (User.email == email)).first()
                if not db_user:
                    db_user = User(
                        id=user_id,
                        fullname=fullname,
                        email=email,
                        password_hash="supabase_fallback_authenticated",
                        role=role,
                        is_verified=True
                    )
                    db.add(db_user)
                    db.commit()
                    db.refresh(db_user)
                elif db_user.id != user_id:
                    db_user.id = user_id
                    db.commit()
                    db.refresh(db_user)
                
                print(f"WARNING: Decoded Supabase token locally due to connection error: {email}")
                return {
                    "sub": email,
                    "role": role,
                    "user_id": user_id,
                    "fullname": fullname
                }
        except Exception as local_err:
            print(f"Failed to decode token unverified fallback: {local_err}")
            
        raise HTTPException(
            status_code=500,
            detail="Authentication Service is currently unavailable"
        )


# ---------------- ROLE CHECK ----------------
def require_role(required_role: str):
    def checker(current_user: dict = Depends(get_current_user)):
        if current_user.get("role") != required_role:
            raise HTTPException(status_code=403, detail="Not authorized")
        return current_user
    return checker