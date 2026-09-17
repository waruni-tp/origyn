from fastapi import FastAPI

from app.routers import health, auth

app = FastAPI(
    title="Origyn API",
    description="AI assignment integrity checker backend",
    version="0.1.0",
)

app.include_router(health.router)
app.include_router(auth.router)