
import os
from datetime import datetime, timedelta, timezone
from typing import Literal

import jwt
from dotenv import load_dotenv
from fastapi import HTTPException, status
from fastapi.security import HTTPBearer
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field


# ==============================
# ENVIRONMENT CONFIGURATION
# ==============================

load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

if not JWT_SECRET_KEY:
    raise RuntimeError(
        "JWT_SECRET_KEY is missing from the Backend .env file."
    )


# ==============================
# AUTHENTICATION CONFIGURATION
# ==============================

ACCESS_TOKEN_EXPIRE_MINUTES = 60

password_hasher = PasswordHash.recommended()

bearer_scheme = HTTPBearer(
    scheme_name="JWT Bearer Authentication",
    description=(
        "Enter the JWT access token received from "
        "POST /api/auth/login."
    )
)


# ==============================
# USER ROLES
# ==============================

UserRole = Literal["Administrator", "Staff"]


# ==============================
# PASSWORD HASHING
# ==============================

def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    if not hashed_password:
        return False

    try:
        return password_hasher.verify(
            plain_password,
            hashed_password
        )
    except Exception:
        return False


# ==============================
# JWT TOKEN GENERATION
# ==============================

def create_access_token(
    user_id: str,
    role: str
) -> str:

    expiration = (
        datetime.now(timezone.utc)
        + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    payload = {
        "sub": user_id,
        "role": role,
        "exp": expiration
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


# ==============================
# JWT TOKEN VALIDATION
# ==============================

def decode_access_token(token: str) -> dict:

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token."
            )

        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "Your session has expired. "
                "Please log in again."
            )
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token."
        )


# ==============================
# LOGIN REQUEST MODEL
# ==============================

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=128
    )


# ==============================
# STAFF ACCOUNT CREATION MODEL
# ==============================

class CreateStaffRequest(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


# ==============================
# USER RESPONSE MODEL
# ==============================

class UserResponse(BaseModel):
    user_id: str
    full_name: str
    email: EmailStr
    role: UserRole
    is_active: bool


# ==============================
# LOGIN RESPONSE MODEL
# ==============================

class LoginResponse(BaseModel):
    status: str
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
