from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import User
from auth import create_token
from schemas import LoginRequest, LoginResponse, UserOut

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email.lower().strip()).first()
    if not user:
        user = User(name=body.name.strip(), email=body.email.lower().strip())
        db.add(user)
        db.commit()
        db.refresh(user)
    token = create_token(str(user.id))
    return LoginResponse(
        token=token,
        user=UserOut(id=str(user.id), name=user.name, email=user.email),
    )
