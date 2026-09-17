from app.database import Base, engine
from app.models import user  # noqa: F401 -- import needed so SQLAlchemy registers the model

def init_db():
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    init_db()