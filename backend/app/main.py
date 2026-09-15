from fastapi import FastAPI

app = FastAPI(
    title="Origyn API",
    description="AI assignment integrity checker backend",
    version="0.1.0",
)


@app.get("/health")
def health_check():
    """Simple endpoint to confirm the API is running."""
    return {"status": "ok"}