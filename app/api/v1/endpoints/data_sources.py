"""
Data source management endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models import DataSource, User
from app.schemas import DataSourceCreate, DataSourceResponse
from app.core.auth import get_current_user

router = APIRouter()


@router.post("/", response_model=DataSourceResponse)
async def create_data_source(
    source: DataSourceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new data source"""
    db_source = DataSource(
        name=source.name,
        source_type=source.source_type,
        configuration=source.configuration
    )
    db.add(db_source)
    db.commit()
    db.refresh(db_source)
    return db_source


@router.get("/", response_model=List[DataSourceResponse])
async def list_data_sources(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all data sources"""
    sources = db.query(DataSource).offset(skip).limit(limit).all()
    return sources


@router.get("/{source_id}", response_model=DataSourceResponse)
async def get_data_source(
    source_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific data source by ID"""
    source = db.query(DataSource).filter(DataSource.id == source_id).first()
    
    if not source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found"
        )
    
    return source


@router.put("/{source_id}", response_model=DataSourceResponse)
async def update_data_source(
    source_id: int,
    source_update: DataSourceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an existing data source"""
    source = db.query(DataSource).filter(DataSource.id == source_id).first()
    
    if not source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found"
        )
    
    # Update fields
    source.name = source_update.name
    source.source_type = source_update.source_type
    source.configuration = source_update.configuration
    
    db.commit()
    db.refresh(source)
    return source


@router.delete("/{source_id}")
async def delete_data_source(
    source_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a data source"""
    source = db.query(DataSource).filter(DataSource.id == source_id).first()
    
    if not source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found"
        )
    
    db.delete(source)
    db.commit()
    
    return {"message": "Data source deleted successfully"}

