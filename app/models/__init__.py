"""
Database models for LogFlow application
"""

from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    """User model for authentication and authorization"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    pipelines = relationship("Pipeline", back_populates="owner")


class Pipeline(Base):
    """Data processing pipeline configuration"""
    __tablename__ = "pipelines"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    is_active = Column(Boolean, default=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Pipeline configuration
    input_config = Column(JSON)  # Source configuration
    processing_config = Column(JSON)  # Processing rules
    output_config = Column(JSON)  # Destination configuration
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    owner = relationship("User", back_populates="pipelines")
    jobs = relationship("ProcessingJob", back_populates="pipeline")


class ProcessingJob(Base):
    """Individual data processing job"""
    __tablename__ = "processing_jobs"
    
    id = Column(Integer, primary_key=True, index=True)
    pipeline_id = Column(Integer, ForeignKey("pipelines.id"), nullable=False)
    celery_task_id = Column(String(255), unique=True, index=True)
    
    # Job status and metadata
    status = Column(String(50), default="pending")  # pending, processing, completed, failed
    input_data_size = Column(Integer)  # Size in bytes
    processed_records = Column(Integer, default=0)
    failed_records = Column(Integer, default=0)
    
    # Error handling
    error_message = Column(Text)
    retry_count = Column(Integer, default=0)
    
    # Timing
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    pipeline = relationship("Pipeline", back_populates="jobs")


class DataSource(Base):
    """Data source configuration"""
    __tablename__ = "data_sources"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    source_type = Column(String(100), nullable=False)  # http, file, database, etc.
    configuration = Column(JSON)  # Source-specific configuration
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class DataDestination(Base):
    """Data destination configuration"""
    __tablename__ = "data_destinations"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    destination_type = Column(String(100), nullable=False)  # database, file, webhook, etc.
    configuration = Column(JSON)  # Destination-specific configuration
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ProcessedData(Base):
    """Stores processed log data for analysis and querying"""
    __tablename__ = "processed_data"
    
    id = Column(Integer, primary_key=True, index=True)
    pipeline_id = Column(Integer, ForeignKey("pipelines.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("processing_jobs.id"), nullable=False)
    
    # Processed data fields (flexible JSON structure)
    data = Column(JSON, nullable=False)  # The actual processed data
    
    # Common fields for easy querying
    timestamp = Column(DateTime(timezone=True), index=True)
    client_ip = Column(String(45), index=True)  # IPv4/IPv6
    method = Column(String(10), index=True)  # HTTP method
    status = Column(String(10), index=True)  # HTTP status
    path = Column(String(500), index=True)  # Request path
    response_time = Column(Integer)  # Response time in ms
    
    # Metadata
    environment = Column(String(100), index=True)
    data_source = Column(String(100), index=True)
    category = Column(String(100), index=True)
    
    # Processing metadata
    processed_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    pipeline = relationship("Pipeline")
    job = relationship("ProcessingJob")
