from sqlalchemy.orm import Session

from backend.models import User
import backend.modules.auth.repository as repository


def create_user(session: Session, **kwargs):
    password = kwargs.pop('password', None)
    user = User(**kwargs)

    if password:
        user.set_password(password)
        
    user = repository.add_user(session, user)
    session.commit()
    return user