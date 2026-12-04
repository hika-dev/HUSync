import uvicorn

from .config import get_settings
from .main import create_app


def create_local_app():
    if get_settings().env != "local":
        raise RuntimeError("The local launcher requires HUSYNC_ENV=local.")
    return create_app(local_launcher=True)


if __name__ == "__main__":
    uvicorn.run(
        "app.local_server:create_local_app",
        factory=True,
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=["app"],
        proxy_headers=False,
    )
