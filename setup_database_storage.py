#!/usr/bin/env python3
"""
Update Pipeline to Include Database Storage
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def update_pipeline_with_database():
    print("=" * 60)
    print("UPDATING PIPELINE WITH DATABASE STORAGE")
    print("=" * 60)
    
    # Login
    login_data = {
        "username": "demo_user_9602",
        "password": "demo_password"
    }
    
    response = requests.post(
        f"{BASE_URL}/api/v1/auth/login",
        data=login_data,
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    
    if response.status_code != 200:
        print("[ERROR] Login failed")
        return
    
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get current pipeline
    response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
    pipelines = response.json()
    
    if not pipelines:
        print("[ERROR] No pipelines found")
        return
    
    pipeline = pipelines[0]
    pipeline_id = pipeline['id']
    
    print(f"\nCurrent Pipeline: {pipeline['name']} (ID: {pipeline_id})")
    
    # Update pipeline to include database destination
    updated_pipeline = pipeline.copy()
    
    # Add database destination
    database_destination = {
        "type": "database",
        "name": "processed_data_table",
        "table": "processed_data",
        "description": "Store processed data in database for analysis"
    }
    
    updated_pipeline['output_config']['destinations'].append(database_destination)
    
    print(f"\nUpdated destinations:")
    for i, dest in enumerate(updated_pipeline['output_config']['destinations'], 1):
        print(f"  {i}. {dest['type'].upper()}: {dest.get('url', dest.get('name', 'N/A'))}")
    
    # Update the pipeline
    response = requests.put(
        f"{BASE_URL}/api/v1/pipelines/{pipeline_id}",
        json=updated_pipeline,
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"\n[OK] Pipeline updated successfully!")
        print(f"Now includes database storage destination")
    else:
        print(f"[ERROR] Pipeline update failed: {response.status_code}")
        print(f"Response: {response.text}")
        return
    
    print(f"\n" + "=" * 60)
    print("TESTING DATABASE STORAGE")
    print("=" * 60)
    
    # Send test data
    test_data = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/products/laptops",
        "status": "200",
        "response_time": 150
    }
    
    print(f"\nSending test data:")
    print(json.dumps(test_data, indent=2))
    
    data = {
        "data": json.dumps(test_data),
        "format": "json"
    }
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/{pipeline_id}",
        json=data,
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"\n[OK] Test data sent for processing!")
        print(f"Data will be stored in database table: processed_data")
        print(f"Check Flower dashboard: http://localhost:5555")
    else:
        print(f"[ERROR] Data ingestion failed: {response.status_code}")
    
    print(f"\n" + "=" * 60)
    print("HOW TO QUERY YOUR DATA:")
    print("=" * 60)
    
    print(f"\n1. DIRECT DATABASE QUERY:")
    print(f"   docker-compose exec db psql -U logflow -d logflow")
    print(f"   SELECT * FROM processed_data ORDER BY processed_at DESC LIMIT 10;")
    
    print(f"\n2. API ENDPOINT (if implemented):")
    print(f"   GET /api/v1/processed-data/")
    print(f"   GET /api/v1/processed-data/?pipeline_id=6")
    print(f"   GET /api/v1/processed-data/?status=success")
    
    print(f"\n3. FLOWER DASHBOARD:")
    print(f"   http://localhost:5555")
    print(f"   Check 'Tasks' tab for processing status")
    
    print(f"\n" + "=" * 60)
    print("DATABASE STORAGE SETUP COMPLETE!")
    print("=" * 60)

if __name__ == "__main__":
    update_pipeline_with_database()




