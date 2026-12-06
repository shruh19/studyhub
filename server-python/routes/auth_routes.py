from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from database import get_db
from models import User
from auth import create_token, get_current_user_id
from schemas import LoginRequest, LoginResponse, UserOut

router = APIRouter()
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    email = body.email.lower().strip()
    user  = db.query(User).filter(User.email == email).first()

    if user:
        # Existing user — verify password
        if not user.password_hash:
            # Account created before passwords were added — set password now
            user.password_hash = pwd.hash(body.password)
            db.commit()
        elif not pwd.verify(body.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Incorrect password")
    else:
        # New user — register
        if not body.name.strip():
            raise HTTPException(status_code=400, detail="Name is required for new accounts")
        user = User(
            name=body.name.strip(),
            email=email,
            password_hash=pwd.hash(body.password),
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_token(str(user.id))
    return LoginResponse(
        token=token,
        user=UserOut(id=str(user.id), name=user.name, email=user.email, role=user.role),
    )


@router.post("/refresh", response_model=LoginResponse)
def refresh_token(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    """Issue a fresh 90-day token for an already-authenticated user."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    token = create_token(str(user.id))
    return LoginResponse(
        token=token,
        user=UserOut(id=str(user.id), name=user.name, email=user.email, role=user.role),
    )
