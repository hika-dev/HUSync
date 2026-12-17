from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .config import get_settings
from .routers import interactions, questions, users, auth


def create_app(*, local_launcher: bool = False) -> FastAPI:
    settings = get_settings()

    if settings.dev_auth and not local_launcher:
        raise RuntimeError(
            "Development auth requires python -m app.local_server."
        )

    app = FastAPI(title="HUSync API")
    app.state.dev_auth = settings.dev_auth

    # 認証APIの入力エラーに機密情報を含めない
    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request,
        exc: RequestValidationError
    ):
        if request.url.path in {
            "/api/auth/register",
            "/api/auth/login"
        }:
            return JSONResponse(
                status_code=422,
                content={
                    "detail": [
                        {
                            "loc": ["body"],
                            "msg": "入力内容を確認してください",
                            "type": "value_error"
                        }
                    ]
                }
            )

        return await request_validation_exception_handler(
            request, exc
        )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            str(settings.frontend_origin).rstrip("/")
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "Authorization"],
    )

    if settings.dev_auth:
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=["127.0.0.1"]
        )

    for router in (
        users.router,
        questions.router,
        interactions.router,
        auth.router
    ):
        app.include_router(router, prefix="/api")

    return app