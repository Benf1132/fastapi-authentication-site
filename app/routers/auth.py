from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import User
from ..models.refresh_token import RefreshToken  
from ..schemas.auth import LoginRequest, Message
from ..core.security import (
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_token,
    create_csrf_token,
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    CSRF_COOKIE_NAME,
    decode_token,
)
from ..core.deps import require_csrf

router = APIRouter(prefix="/auth", tags=["Auth"])


def _set_auth_cookies(response: Response, access_jwt: str, refresh_jwt: str, csrf_token: str) -> None:
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_jwt,
        httponly=True,
        samesite="lax",
        secure=False,
        path="/",
        max_age=60 * 60,  
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_jwt,
        httponly=True,
        samesite="lax",
        secure=False,
        path="/",
        max_age=60 * 60 * 24 * 7,  
    )
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        httponly=False, 
        samesite="lax",
        secure=False,
        path="/",
        max_age=60 * 60 * 24 * 7,
    )


@router.post("/login", response_model=Message)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid credentials")

    access_jwt = create_access_token({"user_id": user.id, "role": user.role})
    refresh_jwt = create_refresh_token({"user_id": user.id}, expires_days=7)

    token_hash = hash_token(refresh_jwt)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)

    db.add(RefreshToken(user_id=user.id, token_hash=token_hash, expires_at=expires_at))
    db.commit()

    csrf = create_csrf_token()
    _set_auth_cookies(response, access_jwt, refresh_jwt, csrf)
    return {"message": "logged in"}


@router.post("/refresh", response_model=Message, dependencies=[Depends(require_csrf)])
def refresh(request: Request, response: Response, db: Session = Depends(get_db)):
    refresh_jwt = request.cookies.get(REFRESH_COOKIE_NAME)
    if not refresh_jwt:
        raise HTTPException(status_code=401, detail="Missing refresh token")

    token_hash = hash_token(refresh_jwt)

    token_row = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if not token_row:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    if token_row.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Refresh token expired")

    try:
        payload = decode_token(refresh_jwt)
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    db.delete(token_row)
    db.commit()

    new_access = create_access_token({"user_id": user.id, "role": user.role})
    new_refresh = create_refresh_token({"user_id": user.id}, expires_days=7)
    new_hash = hash_token(new_refresh)
    new_expires_at = datetime.now(timezone.utc) + timedelta(days=7)

    db.add(RefreshToken(user_id=user.id, token_hash=new_hash, expires_at=new_expires_at))
    db.commit()

    csrf = create_csrf_token()
    _set_auth_cookies(response, new_access, new_refresh, csrf)
    return {"message": "refreshed"}


@router.post("/logout", response_model=Message, dependencies=[Depends(require_csrf)])
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    refresh_jwt = request.cookies.get(REFRESH_COOKIE_NAME)
    if refresh_jwt:
        token_hash = hash_token(refresh_jwt)
        row = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
        if row:
            db.delete(row)
            db.commit()

    response.delete_cookie(ACCESS_COOKIE_NAME, path="/")
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/")
    response.delete_cookie(CSRF_COOKIE_NAME, path="/")
    return {"message": "logged out"}
