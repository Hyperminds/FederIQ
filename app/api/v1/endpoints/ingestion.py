"""
Data ingestion endpoint for receiving log data
"""

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from app.core.database import get_db
from app.models import Pipeline, User
from app.schemas import LogData, ProcessingResult
from app.core.auth import get_current_user
from app.tasks.log_processing import process_log_data
import structlog

logger = structlog.get_logger()

router = APIRouter()


@router.post("/ingest/{pipeline_id}", response_model=ProcessingResult)
async def ingest_data(
    pipeline_id: int,
    data: LogData,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Ingest data through a specific pipeline"""
    # Verify pipeline exists and user has access
    pipeline = db.query(Pipeline).filter(
        Pipeline.id == pipeline_id,
        Pipeline.owner_id == current_user.id,
        Pipeline.is_active == True
    ).first()
    
    if not pipeline:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pipeline not found or inactive"
        )
    
    # Start processing task
    task = process_log_data.delay(
        pipeline_id=pipeline_id,
        data=data.data,
        data_format=data.format
    )
    
    logger.info(
        "Data ingestion started",
        pipeline_id=pipeline_id,
        task_id=task.id,
        user_id=current_user.id
    )
    
    return ProcessingResult(
        processed_records=0,  # Will be updated when task completes
        failed_records=0,
        output_data=f"Task started with ID: {task.id}"
    )


@router.post("/upload/{pipeline_id}")
async def upload_file(
    pipeline_id: int,
    file: UploadFile = File(...),
    data_format: str = Form("json"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload and process a file through a pipeline"""
    # Verify pipeline exists and user has access
    pipeline = db.query(Pipeline).filter(
        Pipeline.id == pipeline_id,
        Pipeline.owner_id == current_user.id,
        Pipeline.is_active == True
    ).first()
    
    if not pipeline:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pipeline not found or inactive"
        )
    
    # Read file content
    content = await file.read()
    file_data = content.decode('utf-8')
    
    # Start processing task
    task = process_log_data.delay(
        pipeline_id=pipeline_id,
        data=file_data,
        data_format=data_format
    )
    
    logger.info(
        "File upload processing started",
        pipeline_id=pipeline_id,
        filename=file.filename,
        file_size=len(content),
        task_id=task.id,
        user_id=current_user.id
    )
    
    return {
        "message": "File uploaded and processing started",
        "task_id": task.id,
        "filename": file.filename,
        "file_size": len(content)
    }


@router.get("/status/{task_id}")
async def get_task_status(
    task_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get the status of a processing task"""
    from app.core.celery import celery
    
    task_result = celery.AsyncResult(task_id)
    
    if task_result.state == 'PENDING':
        response = {
            'state': task_result.state,
            'current': 0,
            'total': 1,
            'status': 'Task is waiting to be processed...'
        }
    elif task_result.state != 'FAILURE':
        response = {
            'state': task_result.state,
            'current': task_result.info.get('current', 0),
            'total': task_result.info.get('total', 1),
            'status': task_result.info.get('status', '')
        }
        if 'result' in task_result.info:
            response['result'] = task_result.info['result']
    else:
        # Task failed
        response = {
            'state': task_result.state,
            'current': 1,
            'total': 1,
            'status': str(task_result.info)
        }
    
    return response

