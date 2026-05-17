import os
import pandas as pd
from sqlalchemy.orm import Session
from app.utils.file_handler import get_files_in_dir, move_to_processed
from app.core.config import settings
from app.models.schema import JobDescription, Candidate
from app.nlp.parser import DocumentParser
from app.nlp.processor import TextProcessor
from app.nlp.extractor import SkillExtractor
from app.nlp.scorer import SimilarityScorer
import logging
import json

logger = logging.getLogger(__name__)

processor = TextProcessor()
extractor = SkillExtractor()
scorer = SimilarityScorer()

def load_local_job_descriptions(db: Session):
    """
    Scans the local datasets/job_descriptions directory.
    Loads CSV files in chunks (to handle huge datasets) and inserts into DB.
    """
    files = get_files_in_dir(settings.JD_PATH, extensions=[".csv", ".txt"])
    loaded_count = 0
    
    for file_path in files:
        if file_path.endswith(".csv"):
            try:
                # Read large CSVs in chunks of 500 rows to prevent memory crashes
                chunksize = 500
                for chunk in pd.read_csv(file_path, chunksize=chunksize):
                    for _, row in chunk.iterrows():
                        # Assuming the CSV has 'title' and 'description' columns
                        title = str(row.get("title", "Untitled Job"))
                        desc = str(row.get("description", ""))
                        
                        if not desc or desc.lower() == "nan":
                            continue
                            
                        # NLP Processing
                        clean_desc = processor.clean_text(desc)
                        skills = extractor.extract_skills(clean_desc)
                            
                        db_job = JobDescription(
                            title=title,
                            description_text=desc,
                            extracted_skills=json.dumps(skills)
                        )
                        db.add(db_job)
                        loaded_count += 1
                        
                    db.commit()
            except Exception as e:
                logger.error(f"Error processing CSV {file_path}: {e}")
                db.rollback()
        
        elif file_path.endswith(".txt"):
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    desc = f.read()
                    
                # NLP Processing
                clean_desc = processor.clean_text(desc)
                skills = extractor.extract_skills(clean_desc)
                    
                filename = file_path.split(os.sep)[-1]
                db_job = JobDescription(
                    title=filename.replace(".txt", ""),
                    description_text=desc,
                    extracted_skills=json.dumps(skills)
                )
                db.add(db_job)
                db.commit()
                loaded_count += 1
            except Exception as e:
                logger.error(f"Error processing TXT {file_path}: {e}")
                db.rollback()
                
        # Move the file to processed folder to prevent re-processing
        move_to_processed(file_path)
        
    return loaded_count

def process_single_resume(file_path: str, job_id: int, db: Session):
    """Processes a single resume file and returns the Candidate object."""
    filename = file_path.split(os.sep)[-1]
    
    # 1. Parse Document
    raw_text = DocumentParser.extract_text(file_path)
    if not raw_text:
        return None
        
    # 2. Clean Text
    clean_text = processor.clean_text(raw_text)
    
    # 3. Extract Skills
    resume_skills = extractor.extract_skills(clean_text)
    
    # Get JD for scoring
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    jd_skills = json.loads(job.extracted_skills) if job.extracted_skills else []
    
    # 4. Calculate Similarity
    clean_jd_text = processor.clean_text(job.description_text)
    sim_score = scorer.calculate_similarity(clean_jd_text, clean_text)
    
    # 5. Gap Analysis
    missing_skills = SimilarityScorer.identify_missing_skills(jd_skills, resume_skills)
    
    db_candidate = Candidate(
        job_id=job_id,
        name=filename.split(".")[0],
        filename=filename,
        resume_text=raw_text,
        extracted_skills=json.dumps(resume_skills),
        similarity_score=sim_score,
        missing_skills=json.dumps(missing_skills)
    )
    db.add(db_candidate)
    db.commit()
    db.refresh(db_candidate)
    
    # Move to processed
    move_to_processed(file_path)
    return db_candidate

def load_local_resumes(job_id: int, db: Session):
    """
    Scans the local datasets/resumes directory.
    Just stores their paths/content in DB for now. NLP scoring comes in Phase 5/6/7.
    """
    files = get_files_in_dir(settings.RESUMES_PATH, extensions=[".pdf", ".txt", ".csv"])
    loaded_count = 0
    
    for file_path in files:
        if process_single_resume(file_path, job_id, db):
            loaded_count += 1
            
    return loaded_count
