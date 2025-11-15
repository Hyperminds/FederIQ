"""
Processed data endpoint for browsing and analyzing processed log data
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models import ProcessedData, User
from app.core.auth import get_current_user
from app.schemas import ProcessedData as ProcessedDataSchema
import structlog

logger = structlog.get_logger()

router = APIRouter()


@router.get("/processed-data/", response_model=List[ProcessedDataSchema])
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
        
        logger.info("Retrieved processed data", 
                   user_id=current_user.id, 
                   pipeline_id=pipeline_id,
                   count=len(records),
                   limit=limit,
                   offset=offset)
        
        return records
        
    except Exception as e:
        logger.error("Failed to retrieve processed data", error=str(e), user_id=current_user.id)
        raise HTTPException(status_code=500, detail="Failed to retrieve processed data")


@router.get("/processed-data/{record_id}", response_model=ProcessedDataSchema)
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
        
        logger.info("Retrieved processed data record", 
                   user_id=current_user.id, 
                   record_id=record_id)
        
        return record
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Failed to retrieve processed data record", error=str(e), user_id=current_user.id)
        raise HTTPException(status_code=500, detail="Failed to retrieve processed data record")




