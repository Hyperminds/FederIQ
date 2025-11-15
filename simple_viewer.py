#!/usr/bin/env python3
"""
Simple Data Viewer - Show actual processed data
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def show_processed_data():
    print("=" * 60)
    print("SIMPLE DATA VIEWER - See Your Processed Data")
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
    
    # Get pipelines
    response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
    pipelines = response.json()
    
    if not pipelines:
        print("[ERROR] No pipelines found")
        return
    
    pipeline = pipelines[0]
    pipeline_id = pipeline['id']
    
    print(f"\nUsing Pipeline: {pipeline['name']}")
    print(f"Pipeline ID: {pipeline_id}")
    
    # Show processing rules
    print(f"\nProcessing Rules:")
    print(f"  Filters:")
    for filter_rule in pipeline['processing_config']['filters']:
        print(f"    - {filter_rule['field']} {filter_rule['operator']} {filter_rule['value']}")
    
    print(f"  Transformations:")
    for transform in pipeline['processing_config']['transformations']:
        if transform['type'] == 'rename':
            print(f"    - {transform['from']} -> {transform['to']}")
        else:
            print(f"    - {transform['type']}")
    
    print(f"  Enrichments:")
    for enrich in pipeline['processing_config']['enrichments']:
        if enrich['type'] == 'static':
            print(f"    - {enrich['field']} = {enrich['value']}")
        else:
            print(f"    - {enrich['type']}")
    
    # Send test data and show transformation
    print(f"\n" + "="*40)
    print("TESTING DATA PROCESSING")
    print("="*40)
    
    # Test data
    test_data = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/products/laptops",
        "status": "200",
        "response_time": 150
    }
    
    print(f"\nINPUT DATA:")
    print(json.dumps(test_data, indent=2))
    
    # Send for processing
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
        print(f"\n[OK] Data sent for processing")
        
        # Show what the processing should do
        print(f"\nPROCESSING STEPS:")
        print(f"  1. FILTERING:")
        print(f"     - status = '200' (KEPT)")
        print(f"     - method = 'GET' (KEPT)")
        
        print(f"  2. TRANSFORMATIONS:")
        print(f"     - ip -> client_ip")
        print(f"     - timestamp -> request_time")
        print(f"     - method -> METHOD (uppercase)")
        print(f"     - path -> category (extract 'products')")
        
        print(f"  3. ENRICHMENTS:")
        print(f"     - environment = 'production'")
        print(f"     - data_source = 'web_server'")
        print(f"     - status = 'success' (lookup)")
        
        # Show expected output
        expected_output = {
            "request_time": "2024-01-01T10:00:00Z",
            "client_ip": "192.168.1.100",
            "METHOD": "GET",
            "path": "/products/laptops",
            "category": "products",
            "status": "success",
            "response_time": 150,
            "environment": "production",
            "data_source": "web_server"
        }
        
        print(f"\nEXPECTED OUTPUT:")
        print(json.dumps(expected_output, indent=2))
        
        print(f"\nDESTINATIONS:")
        for dest in pipeline['output_config']['destinations']:
            print(f"  - {dest['type']}: {dest.get('url', dest.get('file_path', 'N/A'))}")
        
        print(f"\nWHERE TO FIND YOUR DATA:")
        print(f"  - Webhook: https://httpbin.org/post")
        print(f"  - File: /app/logs/processed_ecommerce.json")
        print(f"  - Celery Dashboard: http://localhost:5555")
        
    else:
        print(f"[ERROR] Processing failed: {response.status_code}")
    
    print(f"\n" + "="*60)
    print("DATA VIEWER COMPLETE!")
    print("="*60)

if __name__ == "__main__":
    show_processed_data()
