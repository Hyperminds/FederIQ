"""
Processed data endpoint for browsing and analyzing processed log data
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models import ProcessedData, User
from app.core.auth import get_current_user
import structlog

logger = structlog.get_logger()

router = APIRouter()


@router.get("/")
async def get_processed_data(
    pipeline_id: Optional[int] = Query(None, description="Filter by pipeline ID"),
    limit: int = Query(50, ge=1, le=1000, description="Number of records to return"),
    offset: int = Query(0, ge=0, description="Number of records to skip"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get processed data records"""
    try:
        query = db.query(ProcessedData)
        
        # Filter by pipeline_id if provided
        if pipeline_id:
            query = query.filter(ProcessedData.pipeline_id == pipeline_id)
        
        # Order by processed_at descending (most recent first)
        query = query.order_by(ProcessedData.processed_at.desc())
        
        # Apply pagination
        records = query.offset(offset).limit(limit).all()
        
        # Convert to dict format for JSON response
        result = []
        for record in records:
            result.append({
                "id": record.id,
                "pipeline_id": record.pipeline_id,
                "job_id": record.job_id,
                "data": record.data,
                "timestamp": record.timestamp.isoformat() if record.timestamp else None,
                "client_ip": record.client_ip,
                "method": record.method,
                "status": record.status,
                "path": record.path,
                "response_time": record.response_time,
                "environment": record.environment,
                "data_source": record.data_source,
                "category": record.category,
                "processed_at": record.processed_at.isoformat(),
                "created_at": record.created_at.isoformat()
            })
        
        logger.info("Retrieved processed data", 
                   user_id=current_user.id, 
                   pipeline_id=pipeline_id,
                   count=len(result),
                   limit=limit,
                   offset=offset)
        
        return result
        
    except Exception as e:
        logger.error("Failed to retrieve processed data", error=str(e), user_id=current_user.id)
        raise HTTPException(status_code=500, detail=f"Failed to retrieve processed data: {str(e)}")


@router.get("/{record_id}")
async def get_processed_data_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific processed data record"""
    try:
        record = db.query(ProcessedData).filter(ProcessedData.id == record_id).first()
        
        if not record:
            raise HTTPException(status_code=404, detail="Record not found")
        
        result = {
            "id": record.id,
            "pipeline_id": record.pipeline_id,
            "job_id": record.job_id,
            "data": record.data,
            "timestamp": record.timestamp.isoformat() if record.timestamp else None,
            "client_ip": record.client_ip,
            "method": record.method,
            "status": record.status,
            "path": record.path,
            "response_time": record.response_time,
            "environment": record.environment,
            "data_source": record.data_source,
            "category": record.category,
            "processed_at": record.processed_at.isoformat(),
            "created_at": record.created_at.isoformat()
        }
        
        logger.info("Retrieved processed data record", 
                   user_id=current_user.id, 
                   record_id=record_id)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to retrieve processed data record", error=str(e), user_id=current_user.id)
        raise HTTPException(status_code=500, detail=f"Failed to retrieve processed data record: {str(e)}")




