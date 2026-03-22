from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, seed_data
from app.routers import auth, children, lessons, progress

app = FastAPI(title="KidLearn - Kids Education Platform")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Initialize database and seed data on startup
@app.on_event("startup")
async def startup():
    init_db()
    seed_data()

# Include routers
app.include_router(auth.router)
app.include_router(children.router)
app.include_router(lessons.router)
app.include_router(progress.router)


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}
