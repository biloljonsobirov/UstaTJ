import os
from pathlib import Path

TEST_DB = Path(__file__).resolve().parent / "test_ustatj.db"
if TEST_DB.exists():
    TEST_DB.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"
os.environ["SECRET_KEY"] = "test-secret-key-for-ustatj"
os.environ["ADMIN_EMAIL"] = "admin@ustatj.local"
os.environ["ADMIN_PASSWORD"] = "change-me-admin-password"
os.environ["CORS_ORIGINS"] = "http://localhost:3000"

import pytest
from fastapi.testclient import TestClient

from app.db import Base, engine
from app.main import app, limiter

limiter.enabled = False


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as test_client:
        yield test_client
    Base.metadata.drop_all(bind=engine)
