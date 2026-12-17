from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .config import get_settings
from .routers import interactions, questions, users, auth


def create_app(*, local_launcher: bool = False) -> FastAPI:
    settings = get_settings()
    if settings.dev_auth and not local_launcher:
        raise RuntimeError("Development auth requires python -m app.local_server.")

    app = FastAPI(title="HUSync API")
    app.state.dev_auth = settings.dev_auth
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[str(settings.frontend_origin).rstrip("/")],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "Authorization"],
    )
    if settings.dev_auth:
        app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
    for router in (users.router, questions.router, interactions.router, auth.router):
        app.include_router(router, prefix="/api")
    return app
