from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class JobDescriptionBase(BaseModel):
    title: str
    description_text: str

class JobDescriptionCreate(JobDescriptionBase):
    pass

class JobDescriptionResponse(JobDescriptionBase):
    id: int
    extracted_skills: str
    created_at: datetime

    class Config:
        from_attributes = True

class CandidateBase(BaseModel):
    name: str
    filename: str
    job_id: int

class CandidateCreate(CandidateBase):
    resume_text: str

class CandidateResponse(CandidateBase):
    id: int
    similarity_score: float
    extracted_skills: str
    missing_skills: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
