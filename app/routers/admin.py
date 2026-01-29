from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import User, Role
from ..core.deps import require_admin, require_csrf

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard")
def dashboard(admin_user: User = Depends(require_admin)):
    return {"message": f"Welcome admin {admin_user.first_name}"}


@router.get("/users")
def list_users(db: Session = Depends(get_db), admin_user: User = Depends(require_admin)):
    users = db.query(User).order_by(User.id.asc()).all()
    return [
        {"id": u.id, "email": u.email, "role": u.role, "phone_number": u.phone_number}
        for u in users
    ]


@router.post("/users/{user_id}/promote", dependencies=[Depends(require_csrf)])
def promote_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == Role.admin:
        return {"message": f"{user.email} is already admin"}

    user.role = Role.admin
    db.commit()
    return {"message": f"{user.email} promoted to admin"}


@router.post("/users/{user_id}/demote", dependencies=[Depends(require_csrf)])
def demote_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.id == admin_user.id:
        raise HTTPException(status_code=400, detail="You cannot demote yourself")

    if user.role == Role.user:
        return {"message": f"{user.email} is already user"}

    user.role = Role.user
    db.commit()
    return {"message": f"{user.email} demoted to user"}
