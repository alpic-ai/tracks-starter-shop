from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.sessions import SessionMiddleware

from app.config import settings
from app.routers import admin, cart, catalog, orders

FRIENDLY_MESSAGES = {
    "missing": "This field is required.",
    "string_too_short": "This field is required.",
    "string_pattern_mismatch": "Use lowercase letters, digits and dashes.",
}

app = FastAPI(title="Bean & Leaf")
app.add_middleware(
    SessionMiddleware, secret_key=settings.secret_key, session_cookie="shop_session"
)

app.include_router(catalog.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(admin.router)


@app.exception_handler(RequestValidationError)
async def validation_error(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    errors: dict[str, str] = {}
    for error in exc.errors():
        field = ".".join(str(part) for part in error["loc"][1:])
        message = FRIENDLY_MESSAGES.get(
            error["type"], error["msg"].removeprefix("Value error, ")
        )
        errors.setdefault(field, message)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={"detail": "Check the highlighted fields.", "errors": errors},
    )
