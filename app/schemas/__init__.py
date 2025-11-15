"""
Pydantic schemas for API request/response models
"""

from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any
from datetime import datetime


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Pipeline Schemas
class PipelineBase(BaseModel):
    name: str
    description: Optional[str] = None
    input_config: Dict[str, Any]
    processing_config: Dict[str, Any]
    output_config: Dict[str, Any]


class PipelineCreate(PipelineBase):
    pass


class PipelineUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    input_config: Optional[Dict[str, Any]] = None
    processing_config: Optional[Dict[str, Any]] = None
    output_config: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None


class PipelineResponse(PipelineBase):
    id: int
    is_active: bool
    owner_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Job Schemas
class ProcessingJobResponse(BaseModel):
    id: int
    pipeline_id: int
    celery_task_id: str
    status: str
    input_data_size: Optional[int] = None
    processed_records: int
    failed_records: int
    error_message: Optional[str] = None
    retry_count: int
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


# Data Source Schemas
class DataSourceBase(BaseModel):
    name: str
    source_type: str
    configuration: Dict[str, Any]


class DataSourceCreate(DataSourceBase):
    pass


class DataSourceResponse(DataSourceBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Data Destination Schemas
class DataDestinationBase(BaseModel):
    name: str
    destination_type: str
    configuration: Dict[str, Any]


class DataDestinationCreate(DataDestinationBase):
    pass


class DataDestinationResponse(DataDestinationBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Processed Data Schemas
class ProcessedData(BaseModel):
    id: int
    pipeline_id: int
    job_id: int
    data: Dict[str, Any]
    timestamp: Optional[datetime] = None
    client_ip: Optional[str] = None
    method: Optional[str] = None
    status: Optional[str] = None
    path: Optional[str] = None
    response_time: Optional[int] = None
    environment: Optional[str] = None
    data_source: Optional[str] = None
    category: Optional[str] = None
    processed_at: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True


# Authentication Schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


# Data Processing Schemas
class LogData(BaseModel):
    data: str
    format: Optional[str] = "json"  # json, csv, log, etc.
    source: Optional[str] = None


class ProcessingResult(BaseModel):
    processed_records: int
    failed_records: int
    output_data: Optional[str] = None
    errors: Optional[list] = None

