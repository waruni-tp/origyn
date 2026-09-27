from app.database import Base, engine
from app.models import user, assignment, passage  # noqa: F401 -- imports needed so SQLAlchemy registers the models

def init_db():
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    init_db()