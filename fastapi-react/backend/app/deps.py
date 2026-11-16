import secrets
from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy.orm import Session

from app.cart import Cart
from app.config import settings
from app.database import get_db

DbSession = Annotated[Session, Depends(get_db)]


def get_cart(request: Request, db: DbSession) -> Cart:
    return Cart(request.session, db)


CurrentCart = Annotated[Cart, Depends(get_cart)]

ADMIN_REALM = "Bean & Leaf admin"
basic_auth = HTTPBasic(realm=ADMIN_REALM)


def require_admin(
    credentials: Annotated[HTTPBasicCredentials, Depends(basic_auth)],
) -> None:
    username_ok = secrets.compare_digest(credentials.username.encode(), b"admin")
    password_ok = secrets.compare_digest(
        credentials.password.encode(), settings.admin_password.encode()
    )
    if not (username_ok and password_ok):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={"WWW-Authenticate": f'Basic realm="{ADMIN_REALM}"'},
        )
