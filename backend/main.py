import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, reports, titan
from app.api.atlas import router as atlas_router

app = FastAPI(title="TITAN-ATLAS")

default_origins = "http://localhost:5173,http://127.0.0.1:5173"
cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(atlas_router)
app.include_router(titan.router)
app.include_router(reports.router)


@app.get("/")
def root():
    return {"status": "running"}
