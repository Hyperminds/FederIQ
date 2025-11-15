#!/usr/bin/env python3
"""
LogFlow Input Capabilities Overview
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def show_input_capabilities():
    print("=" * 80)
    print("LOGFLOW INPUT CAPABILITIES OVERVIEW")
    print("=" * 80)
    
    print(f"\n[INPUT] SUPPORTED INPUT FORMATS:")
    print(f"=" * 50)
    
    print(f"\n1. JSON FORMAT:")
    print(f"   - Single JSON object")
    print(f"   - JSON array of objects")
    print(f"   - Example:")
    print(f'     {{"timestamp": "2024-01-01T10:00:00Z", "ip": "192.168.1.100", "method": "GET"}}')
    print(f'     [{{"timestamp": "2024-01-01T10:00:00Z", "ip": "192.168.1.100"}}, {{"timestamp": "2024-01-01T10:01:00Z", "ip": "192.168.1.101"}}]')
    
    print(f"\n2. CSV FORMAT:")
    print(f"   - Comma-separated values")
    print(f"   - First row as headers")
    print(f"   - Example:")
    print(f'     timestamp,ip,method,status')
    print(f'     2024-01-01T10:00:00Z,192.168.1.100,GET,200')
    print(f'     2024-01-01T10:01:00Z,192.168.1.101,POST,201')
    
    print(f"\n3. LOG FORMAT:")
    print(f"   - Raw log lines")
    print(f"   - Automatic timestamp extraction")
    print(f"   - Automatic log level detection")
    print(f"   - Example:")
    print(f'     2024-01-01 10:00:00 INFO User login successful')
    print(f'     2024-01-01 10:01:00 ERROR Database connection failed')
    
    print(f"\n[METHODS] INPUT METHODS:")
    print(f"=" * 50)
    
    print(f"\n1. API ENDPOINT:")
    print(f"   POST /api/v1/ingestion/ingest/6")
    print(f"   Content-Type: application/json")
    print(f"   Body: {{'data': '...', 'format': 'json|csv|log'}}")
    
    print(f"\n2. FILE UPLOAD:")
    print(f"   POST /api/v1/ingestion/upload/6")
    print(f"   Content-Type: multipart/form-data")
    print(f"   Form fields: file, data_format")
    
    print(f"\n[PROCESSING] PROCESSING CAPABILITIES:")
    print(f"=" * 50)
    
    print(f"\n1. FILTERS:")
    print(f"   - equals: Exact match")
    print(f"   - contains: Substring match")
    print(f"   - regex: Regular expression match")
    print(f"   - Example: Filter records where status equals '200'")
    
    print(f"\n2. TRANSFORMATIONS:")
    print(f"   - rename: Change field names")
    print(f"   - extract: Extract data using regex")
    print(f"   - format: Change case (uppercase/lowercase)")
    print(f"   - Example: Rename 'ip' to 'client_ip'")
    
    print(f"\n3. ENRICHMENTS:")
    print(f"   - static: Add static values")
    print(f"   - lookup: Add values from lookup tables")
    print(f"   - Example: Add environment='production' to all records")
    
    print(f"\n[CONFIG] CURRENT PIPELINE CONFIGURATION:")
    print(f"=" * 50)
    
    # Login and get pipeline config
    login_data = {
        "username": "demo_user_9602",
        "password": "demo_password"
    }
    
    response = requests.post(
        f"{BASE_URL}/api/v1/auth/login",
        data=login_data,
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    
    if response.status_code == 200:
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Get pipeline
        response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
        if response.status_code == 200:
            pipelines = response.json()
            if pipelines:
                pipeline = pipelines[0]
                
                print(f"\nPipeline: {pipeline['name']}")
                print(f"Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
                
                # Show processing config
                processing_config = pipeline.get('processing_config', {})
                
                print(f"\nProcessing Rules:")
                
                # Filters
                filters = processing_config.get('filters', [])
                if filters:
                    print(f"  Filters ({len(filters)}):")
                    for i, filter_rule in enumerate(filters, 1):
                        print(f"    {i}. {filter_rule.get('field')} {filter_rule.get('operator')} {filter_rule.get('value')}")
                else:
                    print(f"  Filters: None")
                
                # Transformations
                transformations = processing_config.get('transformations', [])
                if transformations:
                    print(f"  Transformations ({len(transformations)}):")
                    for i, transform in enumerate(transformations, 1):
                        print(f"    {i}. {transform.get('type')}: {transform.get('from', '')} -> {transform.get('to', '')}")
                else:
                    print(f"  Transformations: None")
                
                # Enrichments
                enrichments = processing_config.get('enrichments', [])
                if enrichments:
                    print(f"  Enrichments ({len(enrichments)}):")
                    for i, enrichment in enumerate(enrichments, 1):
                        print(f"    {i}. {enrichment.get('type')}: {enrichment.get('field')} = {enrichment.get('value', '')}")
                else:
                    print(f"  Enrichments: None")
    
    print(f"\n[EXAMPLES] EXAMPLE INPUTS YOU CAN SEND:")
    print(f"=" * 50)
    
    print(f"\n1. WEB SERVER LOGS (JSON):")
    web_log = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/api/users",
        "status": "200",
        "response_time": 150,
        "user_agent": "Mozilla/5.0..."
    }
    print(json.dumps(web_log, indent=2))
    
    print(f"\n2. APPLICATION LOGS (JSON):")
    app_log = {
        "timestamp": "2024-01-01T10:00:00Z",
        "level": "INFO",
        "service": "user-service",
        "message": "User authentication successful",
        "user_id": "12345",
        "session_id": "abc123"
    }
    print(json.dumps(app_log, indent=2))
    
    print(f"\n3. SYSTEM METRICS (CSV):")
    csv_data = """timestamp,cpu_usage,memory_usage,disk_usage
2024-01-01T10:00:00Z,45.2,67.8,23.1
2024-01-01T10:01:00Z,52.1,69.2,23.3
2024-01-01T10:02:00Z,38.7,65.4,23.0"""
    print(csv_data)
    
    print(f"\n4. RAW LOG LINES:")
    log_lines = """2024-01-01 10:00:00 INFO User login successful for user_id=12345
2024-01-01 10:00:15 ERROR Database connection timeout
2024-01-01 10:00:30 WARN High memory usage detected: 85%
2024-01-01 10:00:45 INFO API request completed in 150ms"""
    print(log_lines)
    
    print(f"\n[HOW-TO] HOW TO SEND DATA:")
    print(f"=" * 50)
    
    print(f"\n1. USING CURL:")
    print(f'   curl -X POST "http://localhost:8000/api/v1/ingestion/ingest/6" \\')
    print(f'        -H "Authorization: Bearer YOUR_TOKEN" \\')
    print(f'        -H "Content-Type: application/json" \\')
    print(f'        -d \'{{"data": "{{\\"timestamp\\": \\"2024-01-01T10:00:00Z\\", \\"ip\\": \\"192.168.1.100\\"}}", "format": "json"}}\'')
    
    print(f"\n2. USING PYTHON:")
    print(f'   import requests')
    print(f'   response = requests.post(')
    print(f'       "http://localhost:8000/api/v1/ingestion/ingest/6",')
    print(f'       json={{"data": json.dumps(your_data), "format": "json"}},')
    print(f'       headers={{"Authorization": f"Bearer {token}"}}')
    print(f'   )')
    
    print(f"\n3. FILE UPLOAD:")
    print(f'   curl -X POST "http://localhost:8000/api/v1/ingestion/upload/6" \\')
    print(f'        -H "Authorization: Bearer YOUR_TOKEN" \\')
    print(f'        -F "file=@your_log_file.txt" \\')
    print(f'        -F "data_format=log"')
    
    print(f"\n[FLOW] PROCESSING FLOW:")
    print(f"=" * 50)
    print(f"Input Data -> Parse -> Filter -> Transform -> Enrich -> Route to Destinations")
    print(f"     |           |        |         |          |              |")
    print(f"  JSON/CSV/   Extract   Remove   Modify    Add Static    Database")
    print(f"   Log        Fields    Records  Fields    Values        Webhook")
    print(f"                                                          File")
    
    print(f"\n" + "=" * 80)
    print(f"SUMMARY: Your LogFlow platform supports JSON, CSV, and Log formats")
    print(f"with comprehensive filtering, transformation, and enrichment capabilities!")
    print(f"=" * 80)

if __name__ == "__main__":
    show_input_capabilities()
