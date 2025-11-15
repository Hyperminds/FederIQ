"""
Celery tasks for log processing
"""

import json
import pandas as pd
import re
from typing import Dict, Any, List
from celery import current_task
from app.core.celery import celery
from app.core.database import SessionLocal
from app.models import ProcessingJob, Pipeline
import structlog

logger = structlog.get_logger()


@celery.task(bind=True)
def process_log_data(self, pipeline_id: int, data: str, data_format: str = "json"):
    """
    Process incoming log data through a pipeline
    
    Args:
        pipeline_id: ID of the pipeline to use
        data: Raw data to process
        data_format: Format of the input data (json, csv, log)
    
    Returns:
        Dict with processing results
    """
    db = SessionLocal()
    job = None
    
    try:
        # Create processing job record
        job = ProcessingJob(
            pipeline_id=pipeline_id,
            celery_task_id=self.request.id,
            status="processing",
            input_data_size=len(data.encode('utf-8'))
        )
        db.add(job)
        db.commit()
        
        # Get pipeline configuration
        pipeline = db.query(Pipeline).filter(Pipeline.id == pipeline_id).first()
        if not pipeline:
            raise ValueError(f"Pipeline {pipeline_id} not found")
        
        # Parse input data
        parsed_data = parse_input_data(data, data_format)
        
        # Apply processing rules
        processed_data = apply_processing_rules(
            parsed_data, 
            pipeline.processing_config
        )
        
        # Update job status
        job.processed_records = len(processed_data)
        job.status = "completed"
        job.completed_at = db.query(ProcessingJob).filter(
            ProcessingJob.id == job.id
        ).first().created_at  # This would be updated with actual completion time
        
        db.commit()
        
        logger.info(
            "Log processing completed",
            job_id=job.id,
            pipeline_id=pipeline_id,
            processed_records=len(processed_data)
        )
        
        # Route processed data to destinations
        try:
            from app.tasks.data_routing import route_processed_data
            logger.info("Calling routing task", job_id=job.id)
            
            # Add pipeline and job IDs to output config for database routing
            routing_config = pipeline.output_config.copy()
            for dest in routing_config.get("destinations", []):
                dest["pipeline_id"] = pipeline_id
                dest["job_id"] = job.id
            
            route_processed_data.delay(job.id, routing_config)
            logger.info("Routing task called successfully", job_id=job.id)
        except Exception as e:
            logger.error("Failed to call routing task", error=str(e), job_id=job.id)
        
        return {
            "job_id": job.id,
            "status": "completed",
            "processed_records": len(processed_data),
            "failed_records": 0
        }
        
    except Exception as e:
        logger.error(
            "Log processing failed",
            error=str(e),
            pipeline_id=pipeline_id,
            task_id=self.request.id
        )
        
        if job:
            job.status = "failed"
            job.error_message = str(e)
            db.commit()
        
        # Re-raise the exception to mark task as failed
        raise self.retry(exc=e, countdown=60, max_retries=3)
    
    finally:
        db.close()


def parse_input_data(data: str, data_format: str) -> List[Dict[str, Any]]:
    """Parse input data based on format"""
    try:
        if data_format.lower() == "json":
            # Handle both single JSON object and JSON array
            parsed = json.loads(data)
            if isinstance(parsed, list):
                return parsed
            else:
                return [parsed]
        
        elif data_format.lower() == "csv":
            # Parse CSV data
            from io import StringIO
            df = pd.read_csv(StringIO(data))
            return df.to_dict('records')
        
        elif data_format.lower() == "log":
            # Parse log lines (basic implementation)
            lines = data.strip().split('\n')
            parsed_logs = []
            for line in lines:
                # Basic log parsing - can be enhanced based on log format
                parsed_logs.append({
                    "raw_log": line,
                    "timestamp": extract_timestamp(line),
                    "level": extract_log_level(line),
                    "message": line
                })
            return parsed_logs
        
        else:
            raise ValueError(f"Unsupported data format: {data_format}")
    
    except Exception as e:
        logger.error("Failed to parse input data", error=str(e), format=data_format)
        raise


def apply_processing_rules(data: List[Dict[str, Any]], rules: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Apply processing rules to the data"""
    processed_data = data.copy()
    
    # Apply filters
    if "filters" in rules:
        processed_data = apply_filters(processed_data, rules["filters"])
    
    # Apply transformations
    if "transformations" in rules:
        processed_data = apply_transformations(processed_data, rules["transformations"])
    
    # Apply enrichments
    if "enrichments" in rules:
        processed_data = apply_enrichments(processed_data, rules["enrichments"])
    
    return processed_data


def apply_filters(data: List[Dict[str, Any]], filters: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Apply filter rules to data"""
    filtered_data = []
    
    for record in data:
        include_record = True
        
        for filter_rule in filters:
            field = filter_rule.get("field")
            operator = filter_rule.get("operator")
            value = filter_rule.get("value")
            
            if field not in record:
                continue
            
            record_value = record[field]
            
            if operator == "equals" and record_value != value:
                include_record = False
                break
            elif operator == "contains" and value not in str(record_value):
                include_record = False
                break
            elif operator == "regex" and not re.match(value, str(record_value)):
                include_record = False
                break
        
        if include_record:
            filtered_data.append(record)
    
    return filtered_data


def apply_transformations(data: List[Dict[str, Any]], transformations: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Apply transformation rules to data"""
    transformed_data = []
    
    for record in data:
        transformed_record = record.copy()
        
        for transform in transformations:
            transform_type = transform.get("type")
            
            if transform_type == "rename":
                old_field = transform.get("from")
                new_field = transform.get("to")
                if old_field in transformed_record:
                    transformed_record[new_field] = transformed_record.pop(old_field)
            
            elif transform_type == "extract":
                field = transform.get("field")
                pattern = transform.get("pattern")
                if field in transformed_record:
                    # Extract using regex pattern
                    import re
                    match = re.search(pattern, str(transformed_record[field]))
                    if match:
                        transformed_record[f"{field}_extracted"] = match.group(1)
            
            elif transform_type == "format":
                field = transform.get("field")
                format_type = transform.get("format")
                if field in transformed_record:
                    if format_type == "uppercase":
                        transformed_record[field] = str(transformed_record[field]).upper()
                    elif format_type == "lowercase":
                        transformed_record[field] = str(transformed_record[field]).lower()
        
        transformed_data.append(transformed_record)
    
    return transformed_data


def apply_enrichments(data: List[Dict[str, Any]], enrichments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Apply enrichment rules to data"""
    enriched_data = []
    
    for record in data:
        enriched_record = record.copy()
        
        for enrichment in enrichments:
            enrichment_type = enrichment.get("type")
            
            if enrichment_type == "static":
                field = enrichment.get("field")
                value = enrichment.get("value")
                enriched_record[field] = value
            
            elif enrichment_type == "lookup":
                # Basic lookup enrichment - can be enhanced with database lookups
                field = enrichment.get("field")
                lookup_table = enrichment.get("lookup_table", {})
                if field in enriched_record:
                    lookup_value = enriched_record[field]
                    if lookup_value in lookup_table:
                        enriched_record[f"{field}_enriched"] = lookup_table[lookup_value]
        
        enriched_data.append(enriched_record)
    
    return enriched_data


def extract_timestamp(log_line: str) -> str:
    """Extract timestamp from log line (basic implementation)"""
    import re
    # Common timestamp patterns
    patterns = [
        r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}',
        r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}',
        r'\d{2}/\d{2}/\d{4} \d{2}:\d{2}:\d{2}'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, log_line)
        if match:
            return match.group(0)
    
    return ""


def extract_log_level(log_line: str) -> str:
    """Extract log level from log line"""
    import re
    levels = ["DEBUG", "INFO", "WARN", "WARNING", "ERROR", "FATAL", "CRITICAL"]
    
    for level in levels:
        if re.search(rf'\b{level}\b', log_line.upper()):
            return level
    
    return "UNKNOWN"

