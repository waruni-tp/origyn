from fastapi import FastAPI

from app.routers import health

app = FastAPI(
    title="Origyn API",
    description="AI assignment integrity checker backend",
    version="0.1.0",
)

app.include_router(health.router)