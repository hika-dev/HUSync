import sys

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app import models  # Registers the tables on Base.metadata.
from app.config import get_settings
from app.database import Base, get_engine
from .seed_initial import seed_initial
from .seed_test import seed_test


def main() -> int:
    try:
        settings = get_settings()
        with Session(get_engine()) as db, db.begin():
            db.execute(text("SELECT 1"))
            # Serialize initialization for teammates sharing a local test database.
            db.execute(text("SELECT pg_advisory_xact_lock(840212)"))
            Base.metadata.create_all(db.connection())
            seed_initial(db)
            if settings.seed_test:
                seed_test(db)
    except SQLAlchemyError as error:
        original = getattr(error, "orig", None)
        sqlstate = getattr(original, "sqlstate", None)
        # The original DB exception can contain connection settings or user data.
        print(f"DB initialization failed ({type(error).__name__}, SQLSTATE={sqlstate or 'unknown'}).", file=sys.stderr)
        print("Check PostgreSQL, the database URL, and CREATE/INSERT privileges.", file=sys.stderr)
        return 1
    except RuntimeError as error:
        print(str(error), file=sys.stderr)
        return 1
    except ValueError:
        print("Invalid settings. Check backend/.env against backend/.env.example.", file=sys.stderr)
        return 1
    print("Database initialized. Development fixtures: " + ("enabled" if settings.seed_test else "disabled"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
