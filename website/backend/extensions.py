from pathlib import Path

from sqlalchemy.orm import DeclarativeBase
from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate


class Base(DeclarativeBase):
    pass


BASE_PATH = Path(__file__).resolve().parent
MIGRATIONS_PATH = BASE_PATH / 'migrations'

db = SQLAlchemy(model_class=Base)
migrate = Migrate(db=db, directory=MIGRATIONS_PATH)
jwt = JWTManager()