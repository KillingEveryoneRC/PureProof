from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.db_setup import create_tables
from auth.routes import router as auth_router
from tests.routes import router as test_router

app = FastAPI()

origins = [
    "http://localhost:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    create_tables()

app.include_router(auth_router, prefix="/auth")
app.include_router(test_router, prefix="/tests")

@app.get("/")
def home():
    return {"message": "FastAPI backend running with SQLite!"}