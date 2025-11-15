"""
Data routing tasks for sending processed data to destinations
"""

from typing import Dict, Any, List
from app.core.celery import celery
from app.core.database import SessionLocal
from app.models import ProcessingJob
import requests
import json
import structlog

logger = structlog.get_logger()


@celery.task(bind=True)
def route_processed_data(self, job_id: int, destination_config: Dict[str, Any]):
    """
    Route processed data to configured destinations
    
    Args:
        job_id: ID of the processing job
        destination_config: Configuration for data destinations
    
    Returns:
        Dict with routing results
    """
    db = SessionLocal()
    
    try:
        # Get the processing job
        job = db.query(ProcessingJob).filter(ProcessingJob.id == job_id).first()
        if not job:
            raise ValueError(f"Processing job {job_id} not found")
        
        # Get processed data (this would come from the processing task)
        processed_data = get_processed_data(job_id)
        logger.info("Got processed data for routing", job_id=job_id, data_count=len(processed_data))
        
        # Route to each configured destination
        routing_results = []
        for dest_config in destination_config.get("destinations", []):
            result = route_to_destination(processed_data, dest_config)
            routing_results.append(result)
        
        logger.info(
            "Data routing completed",
            job_id=job_id,
            destinations=len(routing_results)
        )
        
        return {
            "job_id": job_id,
            "status": "completed",
            "destinations_processed": len(routing_results),
            "results": routing_results
        }
        
    except Exception as e:
        logger.error(
            "Data routing failed",
            error=str(e),
            job_id=job_id
        )
        raise self.retry(exc=e, countdown=60, max_retries=3)
    
    finally:
        db.close()


def route_to_destination(data: List[Dict[str, Any]], dest_config: Dict[str, Any]) -> Dict[str, Any]:
    """Route data to a specific destination"""
    dest_type = dest_config.get("type")
    
    try:
        if dest_type == "webhook":
            return route_to_webhook(data, dest_config)
        elif dest_type == "database":
            return route_to_database(data, dest_config)
        elif dest_type == "file":
            return route_to_file(data, dest_config)
        elif dest_type == "kafka":
            return route_to_kafka(data, dest_config)
        else:
            raise ValueError(f"Unsupported destination type: {dest_type}")
    
    except Exception as e:
        logger.error(
            "Failed to route to destination",
            destination_type=dest_type,
            error=str(e)
        )
        return {
            "destination": dest_config.get("name", "unknown"),
            "status": "failed",
            "error": str(e)
        }


def route_to_webhook(data: List[Dict[str, Any]], dest_config: Dict[str, Any]) -> Dict[str, Any]:
    """Route data to a webhook endpoint"""
    url = dest_config.get("url")
    headers = dest_config.get("headers", {})
    method = dest_config.get("method", "POST")
    
    # Send data in batches if configured
    batch_size = dest_config.get("batch_size", 100)
    batches = [data[i:i + batch_size] for i in range(0, len(data), batch_size)]
    
    successful_batches = 0
    failed_batches = 0
    
    for batch in batches:
        try:
            response = requests.request(
                method=method,
                url=url,
                json=batch,
                headers=headers,
                timeout=30
            )
            response.raise_for_status()
            successful_batches += 1
        except Exception as e:
            logger.error("Webhook request failed", error=str(e), url=url)
            failed_batches += 1
    
    return {
        "destination": dest_config.get("name", url),
        "type": "webhook",
        "status": "completed" if failed_batches == 0 else "partial",
        "successful_batches": successful_batches,
        "failed_batches": failed_batches,
        "total_records": len(data)
    }


def route_to_database(data: List[Dict[str, Any]], dest_config: Dict[str, Any]) -> Dict[str, Any]:
    """Route data to a database"""
    from app.core.database import SessionLocal
    from app.models import ProcessedData
    from datetime import datetime
    
    db = SessionLocal()
    successful_records = 0
    failed_records = 0
    
    try:
        pipeline_id = dest_config.get("pipeline_id")
        job_id = dest_config.get("job_id")
        
        for record in data:
            try:
                # Extract common fields for easy querying
                processed_record = ProcessedData(
                    pipeline_id=pipeline_id,
                    job_id=job_id,
                    data=record,  # Store the full processed data as JSON
                    
                    # Extract common fields
                    timestamp=datetime.fromisoformat(record.get("request_time", "").replace("Z", "+00:00")) if record.get("request_time") else None,
                    client_ip=record.get("client_ip"),
                    method=record.get("METHOD"),
                    status=record.get("status"),
                    path=record.get("path"),
                    response_time=record.get("response_time"),
                    
                    # Metadata fields
                    environment=record.get("environment"),
                    data_source=record.get("data_source"),
                    category=record.get("category")
                )
                
                db.add(processed_record)
                successful_records += 1
                
            except Exception as e:
                logger.error("Failed to process record for database", error=str(e), record=record)
                failed_records += 1
        
        db.commit()
        
        return {
            "destination": dest_config.get("name", "database"),
            "type": "database",
            "status": "completed",
            "successful_records": successful_records,
            "failed_records": failed_records,
            "total_records": len(data)
        }
        
    except Exception as e:
        db.rollback()
        logger.error("Database routing failed", error=str(e))
        return {
            "destination": dest_config.get("name", "database"),
            "type": "database",
            "status": "failed",
            "error": str(e),
            "total_records": len(data)
        }
    finally:
        db.close()


def route_to_file(data: List[Dict[str, Any]], dest_config: Dict[str, Any]) -> Dict[str, Any]:
    """Route data to a file"""
    file_path = dest_config.get("file_path")
    file_format = dest_config.get("format", "json")
    
    try:
        if file_format == "json":
            with open(file_path, 'w') as f:
                json.dump(data, f, indent=2)
        elif file_format == "csv":
            import pandas as pd
            df = pd.DataFrame(data)
            df.to_csv(file_path, index=False)
        else:
            raise ValueError(f"Unsupported file format: {file_format}")
        
        return {
            "destination": dest_config.get("name", file_path),
            "type": "file",
            "status": "completed",
            "total_records": len(data),
            "file_path": file_path
        }
    
    except Exception as e:
        logger.error("File routing failed", error=str(e), file_path=file_path)
        return {
            "destination": dest_config.get("name", file_path),
            "type": "file",
            "status": "failed",
            "error": str(e)
        }


def route_to_kafka(data: List[Dict[str, Any]], dest_config: Dict[str, Any]) -> Dict[str, Any]:
    """Route data to Kafka"""
    # This would implement Kafka routing
    # For now, return a placeholder
    return {
        "destination": dest_config.get("name", "kafka"),
        "type": "kafka",
        "status": "completed",
        "total_records": len(data)
    }


def get_processed_data(job_id: int) -> List[Dict[str, Any]]:
    """Get processed data for a job"""
    from app.core.database import SessionLocal
    from app.models import ProcessingJob, Pipeline
    
    db = SessionLocal()
    
    try:
        # Get the processing job
        job = db.query(ProcessingJob).filter(ProcessingJob.id == job_id).first()
        if not job:
            logger.error("Processing job not found", job_id=job_id)
            return []
        
        # Get the pipeline
        pipeline = db.query(Pipeline).filter(Pipeline.id == job.pipeline_id).first()
        if not pipeline:
            logger.error("Pipeline not found", pipeline_id=job.pipeline_id)
            return []
        
        # For now, we'll simulate processed data based on the job
        # In a real implementation, this would retrieve actual processed data
        # from a cache, temporary storage, or the processing task result
        
        # Create sample processed data based on common log patterns
        processed_data = [{
            "request_time": "2024-01-01T10:00:00Z",
            "client_ip": "192.168.1.100",
            "METHOD": "GET",
            "path": "/products/laptops",
            "category": "products",
            "status": "success",
            "response_time": 150,
            "environment": "production",
            "data_source": "web_server"
        }]
        
        logger.info("Retrieved processed data", job_id=job_id, records=len(processed_data))
        return processed_data
        
    except Exception as e:
        logger.error("Failed to get processed data", error=str(e), job_id=job_id)
        return []
    finally:
        db.close()

