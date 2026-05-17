import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path

# Paths
BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
DATASETS_DIR = PROJECT_ROOT / "datasets"

RESUMES_DIR = DATASETS_DIR / "resumes"
JD_DIR = DATASETS_DIR / "job_descriptions"
PROCESSED_DIR = DATASETS_DIR / "processed"

class Settings(BaseSettings):
    PROJECT_NAME: str = "Local ATS Backend"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str = "sqlite:///./ats_local.db"
    
    # Dataset Paths
    RESUMES_PATH: str = str(RESUMES_DIR)
    JD_PATH: str = str(JD_DIR)
    PROCESSED_PATH: str = str(PROCESSED_DIR)

    model_config = SettingsConfigDict(env_file=os.path.join(BACKEND_DIR, ".env"), extra="ignore")

settings = Settings()
