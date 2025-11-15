"""
API router configuration
"""

from fastapi import APIRouter
from app.api.v1.endpoints import pipelines, jobs, data_sources, data_destinations, auth, ingestion, data

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(pipelines.router, prefix="/pipelines", tags=["pipelines"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
api_router.include_router(data_sources.router, prefix="/sources", tags=["data-sources"])
api_router.include_router(data_destinations.router, prefix="/destinations", tags=["data-destinations"])
api_router.include_router(ingestion.router, prefix="/ingestion", tags=["data-ingestion"])
api_router.include_router(data.router, prefix="/data", tags=["processed-data"])
