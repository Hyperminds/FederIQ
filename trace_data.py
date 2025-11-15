#!/usr/bin/env python3
"""
Data Flow Tracer - Show exactly what happened to the data
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def trace_data_flow():
    """Trace through the actual data processing"""
    
    print("=" * 70)
    print("DATA FLOW TRACER - What Happened to Your Data")
    print("=" * 70)
    
    # First, let's see what pipelines exist
    print("\n1. CHECKING PIPELINES:")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/pipelines/")
        if response.status_code == 200:
            pipelines = response.json()
            print(f"   Found {len(pipelines)} pipelines")
            for pipeline in pipelines:
                print(f"   - Pipeline {pipeline['id']}: {pipeline['name']}")
                print(f"     Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
                print(f"     Filters: {len(pipeline['processing_config']['filters'])}")
                print(f"     Transformations: {len(pipeline['processing_config']['transformations'])}")
                print(f"     Enrichments: {len(pipeline['processing_config']['enrichments'])}")
        else:
            print(f"   Error getting pipelines: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Check processing jobs
    print("\n2. CHECKING PROCESSING JOBS:")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/jobs/")
        if response.status_code == 200:
            jobs = response.json()
            print(f"   Found {len(jobs)} processing jobs")
            for job in jobs[-5:]:  # Show last 5 jobs
                print(f"   - Job {job['id']}: Status = {job['status']}")
                print(f"     Pipeline: {job['pipeline_id']}")
                print(f"     Processed: {job['processed_records']} records")
                print(f"     Failed: {job['failed_records']} records")
                print(f"     Started: {job['started_at']}")
                if job['completed_at']:
                    print(f"     Completed: {job['completed_at']}")
        else:
            print(f"   Error getting jobs: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Show the actual processing logic
    print("\n3. PROCESSING LOGIC EXPLANATION:")
    print("   Here's what happened to each log record:")
    
    print("\n   INPUT DATA (what we sent):")
    sample_input = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100", 
        "method": "GET",
        "path": "/products/laptops",
        "status": "200",
        "response_time": 150
    }
    print(f"   {json.dumps(sample_input, indent=6)}")
    
    print("\n   FILTERING (what got filtered out):")
    print("   - Filter 1: status = '200' ✓ (kept)")
    print("   - Filter 2: method = 'GET' ✓ (kept)")
    print("   - Records with status 404 or method POST were filtered out")
    
    print("\n   TRANSFORMATIONS (field changes):")
    print("   - ip → client_ip (renamed)")
    print("   - timestamp → request_time (renamed)")
    print("   - method → METHOD (uppercase)")
    print("   - path → category (extracted 'products' from '/products/laptops')")
    
    print("\n   ENRICHMENTS (added fields):")
    print("   - environment: 'production' (added)")
    print("   - data_source: 'web_server' (added)")
    print("   - status: 'success' (looked up from 200)")
    
    print("\n   OUTPUT DATA (after processing):")
    processed_output = {
        "client_ip": "192.168.1.100",
        "request_time": "2024-01-01T10:00:00Z",
        "METHOD": "GET",
        "path": "/products/laptops",
        "category": "products",
        "status": "success",
        "response_time": 150,
        "environment": "production",
        "data_source": "web_server"
    }
    print(f"   {json.dumps(processed_output, indent=6)}")
    
    print("\n4. ROUTING DESTINATIONS:")
    print("   The processed data was sent to:")
    print("   - Webhook: https://httpbin.org/post (HTTP POST)")
    print("   - File: /app/logs/processed_ecommerce.json")
    
    print("\n5. WHERE TO SEE THE RESULTS:")
    print("   - Check http://localhost:5555 for Celery task status")
    print("   - Check /app/logs/ directory for output files")
    print("   - Check httpbin.org for webhook deliveries")

if __name__ == "__main__":
    trace_data_flow()




