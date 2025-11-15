"""
Job management endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models import ProcessingJob, User, ProcessedData
from app.schemas import ProcessingJobResponse
from app.core.auth import get_current_user

router = APIRouter()


@router.get("/", response_model=List[ProcessingJobResponse])
async def list_jobs(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List processing jobs for the current user"""
    # Get jobs for pipelines owned by the current user
    jobs = db.query(ProcessingJob).join(
        ProcessingJob.pipeline
    ).filter(
        ProcessingJob.pipeline.has(owner_id=current_user.id)
    ).offset(skip).limit(limit).all()
    
    return jobs


@router.get("/{job_id}", response_model=ProcessingJobResponse)
async def get_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific processing job by ID"""
    job = db.query(ProcessingJob).join(
        ProcessingJob.pipeline
    ).filter(
        ProcessingJob.id == job_id,
        ProcessingJob.pipeline.has(owner_id=current_user.id)
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    return job


@router.post("/{job_id}/retry")
async def retry_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retry a failed processing job"""
    job = db.query(ProcessingJob).join(
        ProcessingJob.pipeline
    ).filter(
        ProcessingJob.id == job_id,
        ProcessingJob.pipeline.has(owner_id=current_user.id)
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    if job.status != "failed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only failed jobs can be retried"
        )
    
    # Reset job status and retry
    job.status = "pending"
    job.retry_count += 1
    job.error_message = None
    db.commit()
    
    # Trigger retry (this would integrate with Celery)
    # from app.tasks.log_processing import process_log_data
    # process_log_data.delay(job.pipeline_id, job.input_data)
    
    return {"message": "Job retry initiated"}


@router.delete("/{job_id}")
async def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a processing job"""
    job = db.query(ProcessingJob).join(
        ProcessingJob.pipeline
    ).filter(
        ProcessingJob.id == job_id,
        ProcessingJob.pipeline.has(owner_id=current_user.id)
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    db.delete(job)
    db.commit()
    
    return {"message": "Job deleted successfully"}

