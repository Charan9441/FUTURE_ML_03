from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from pydantic import BaseModel
import json
import os
from app.models.database import get_db
from app.models import schema
from app.schemas import dto
from app.core.config import settings

from app.services.loader import load_local_job_descriptions, load_local_resumes, process_single_resume
import shutil

router = APIRouter()

@router.post("/jobs/load_local")
def load_local_jobs_endpoint(db: Session = Depends(get_db)):
    """
    Scans the local datasets/job_descriptions folder, reads the files, 
    extracts skills, and saves them to the DB.
    """
    loaded_count = load_local_job_descriptions(db)
    return {"message": f"Successfully loaded {loaded_count} job descriptions."}

@router.post("/candidates/load_local")
def load_local_resumes_endpoint(job_id: int, db: Session = Depends(get_db)):
    """
    Scans the local datasets/resumes folder, extracts text, 
    calculates similarity against the given job_id, and ranks them.
    """
    # Check if job exists
    job = db.query(schema.JobDescription).filter(schema.JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    loaded_count = load_local_resumes(job_id, db)
    return {"message": f"Successfully loaded {loaded_count} resumes for job {job_id}."}

@router.post("/candidates/upload", response_model=dto.CandidateResponse)
async def upload_candidate_resume(job_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Online Mode: Accept a single resume upload, save it temporarily, 
    parse it, score it, and return the result instantly.
    """
    job = db.query(schema.JobDescription).filter(schema.JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    # Save the file temporarily
    temp_path = os.path.join(settings.RESUMES_DIR, file.filename)
    os.makedirs(settings.RESUMES_DIR, exist_ok=True)
    
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Process it using the existing helper
    candidate = process_single_resume(temp_path, job_id, db)
    if not candidate:
        raise HTTPException(status_code=400, detail="Failed to process uploaded file. Ensure it is a valid PDF or TXT.")
        
    return candidate

@router.get("/jobs/", response_model=List[dto.JobDescriptionResponse])
def get_jobs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(schema.JobDescription).offset(skip).limit(limit).all()

@router.get("/candidates/job/{job_id}", response_model=List[dto.CandidateResponse])
def get_candidates_by_job(job_id: int, db: Session = Depends(get_db)):
    return db.query(schema.Candidate).filter(schema.Candidate.job_id == job_id).order_by(schema.Candidate.similarity_score.desc()).all()

@router.get("/candidates/all")
def get_all_candidates(db: Session = Depends(get_db)):
    """Fetch all candidates across the system."""
    return db.query(schema.Candidate).order_by(schema.Candidate.similarity_score.desc()).all()

@router.get("/candidates/{candidate_id}/download")
def download_candidate_resume(candidate_id: int, db: Session = Depends(get_db)):
    """Return the raw resume text as a downloadable text file."""
    candidate = db.query(schema.Candidate).filter(schema.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    headers = {
        "Content-Disposition": f"attachment; filename={candidate.filename}.txt"
    }
    return PlainTextResponse(content=candidate.resume_text, headers=headers)

@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    """Returns aggregation statistics for the dashboard analytics page."""
    total_jobs = db.query(schema.JobDescription).count()
    total_candidates = db.query(schema.Candidate).count()
    avg_score = db.query(func.avg(schema.Candidate.similarity_score)).scalar() or 0.0
    
    return {
        "total_jobs": total_jobs,
        "total_candidates": total_candidates,
        "average_match_score": round(avg_score, 2)
    }

# Settings File Helper
SETTINGS_FILE = os.path.join(settings.BACKEND_DIR, "app", "core", "settings.json")

class SystemSettings(BaseModel):
    strict_matching: bool = False
    offline_mode: bool = True
    auto_scan_startup: bool = False

@router.get("/settings")
def get_settings():
    if not os.path.exists(SETTINGS_FILE):
        return {"strict_matching": False, "offline_mode": True, "auto_scan_startup": False}
    with open(SETTINGS_FILE, "r") as f:
        return json.load(f)

@router.post("/settings")
def update_settings(sys_settings: SystemSettings):
    os.makedirs(os.path.dirname(SETTINGS_FILE), exist_ok=True)
    with open(SETTINGS_FILE, "w") as f:
        json.dump(sys_settings.model_dump(), f)
    return {"message": "Settings updated"}
