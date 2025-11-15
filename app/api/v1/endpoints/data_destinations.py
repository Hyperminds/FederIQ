"""
Data destination management endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models import DataDestination, User
from app.schemas import DataDestinationCreate, DataDestinationResponse
from app.core.auth import get_current_user

router = APIRouter()


@router.post("/", response_model=DataDestinationResponse)
async def create_data_destination(
    destination: DataDestinationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new data destination"""
    db_destination = DataDestination(
        name=destination.name,
        destination_type=destination.destination_type,
        configuration=destination.configuration
    )
    db.add(db_destination)
    db.commit()
    db.refresh(db_destination)
    return db_destination


@router.get("/", response_model=List[DataDestinationResponse])
async def list_data_destinations(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all data destinations"""
    destinations = db.query(DataDestination).offset(skip).limit(limit).all()
    return destinations


@router.get("/{destination_id}", response_model=DataDestinationResponse)
async def get_data_destination(
    destination_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific data destination by ID"""
    destination = db.query(DataDestination).filter(DataDestination.id == destination_id).first()
    
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data destination not found"
        )
    
    return destination


@router.put("/{destination_id}", response_model=DataDestinationResponse)
async def update_data_destination(
    destination_id: int,
    destination_update: DataDestinationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an existing data destination"""
    destination = db.query(DataDestination).filter(DataDestination.id == destination_id).first()
    
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data destination not found"
        )
    
    # Update fields
    destination.name = destination_update.name
    destination.destination_type = destination_update.destination_type
    destination.configuration = destination_update.configuration
    
    db.commit()
    db.refresh(destination)
    return destination


@router.delete("/{destination_id}")
async def delete_data_destination(
    destination_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a data destination"""
    destination = db.query(DataDestination).filter(DataDestination.id == destination_id).first()
    
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data destination not found"
        )
    
    db.delete(destination)
    db.commit()
    
    return {"message": "Data destination deleted successfully"}

