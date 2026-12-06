from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import User
from schemas import UserAdminOut
from auth import get_current_user_id

router = APIRouter()


def _require_admin(user_id: str, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    return user


def _out(u: User) -> UserAdminOut:
    return UserAdminOut(id=str(u.id), name=u.name, email=u.email, role=u.role, created_at=u.created_at)


@router.get("/", response_model=List[UserAdminOut])
def list_users(
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    """Admin — list all users sorted newest first."""
    _require_admin(user_id, db)
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [_out(u) for u in users]


@router.delete("/{target_id}", status_code=204)
def delete_user(
    target_id: str,
    user_id:   str = Depends(get_current_user_id),
    db:        Session = Depends(get_db),
):
    """Admin — hard-delete a user and all their content (CASCADE)."""
    admin = _require_admin(user_id, db)
    if str(admin.id) == target_id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    target = db.query(User).filter(User.id == target_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.role == 'admin':
        raise HTTPException(status_code=403, detail="Cannot delete another admin account")
    db.delete(target)
    db.commit()
