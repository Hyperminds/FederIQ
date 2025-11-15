#!/usr/bin/env python3
"""
Simple Data Flow Test - Show exactly what happens to data
"""

import requests
import json
import random

BASE_URL = "http://localhost:8000"

def test_data_flow():
    print("=" * 60)
    print("TESTING DATA FLOW - What Happens to Your Data")
    print("=" * 60)
    
    # Step 1: Register and login
    user_id = random.randint(1000, 9999)
    user_data = {
        "email": f"test{user_id}@example.com",
        "username": f"testuser{user_id}",
        "password": "testpassword"
    }
    
    print("\n1. AUTHENTICATION:")
    response = requests.post(f"{BASE_URL}/api/v1/auth/register", json=user_data)
    if response.status_code == 200:
        print("   [OK] User registered")
        
        login_data = {
            "username": user_data["username"],
            "password": user_data["password"]
        }
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/login",
            data=login_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        
        if response.status_code == 200:
            token = response.json()["access_token"]
            print("   [OK] User logged in")
        else:
            print("   [ERROR] Login failed")
            return
    else:
        print("   [ERROR] Registration failed")
        return
    
    # Step 2: Create a simple pipeline
    print("\n2. CREATING PIPELINE:")
    pipeline_data = {
        "name": "Simple Test Pipeline",
        "description": "Test data flow",
        "input_config": {"format": "json"},
        "processing_config": {
            "filters": [
                {"field": "status", "operator": "equals", "value": "200"}
            ],
            "transformations": [
                {"type": "rename", "from": "ip", "to": "client_ip"}
            ],
            "enrichments": [
                {"type": "static", "field": "processed", "value": "true"}
            ]
        },
        "output_config": {
            "destinations": [
                {
                    "type": "webhook",
                    "url": "https://httpbin.org/post",
                    "method": "POST",
                    "headers": {"Content-Type": "application/json"}
                }
            ]
        }
    }
    
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.post(f"{BASE_URL}/api/v1/pipelines/", json=pipeline_data, headers=headers)
    
    if response.status_code == 200:
        pipeline = response.json()
        pipeline_id = pipeline['id']
        print(f"   [OK] Pipeline created with ID: {pipeline_id}")
    else:
        print(f"   [ERROR] Pipeline creation failed: {response.status_code}")
        return
    
    # Step 3: Send test data
    print("\n3. SENDING TEST DATA:")
    test_data = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/test",
        "status": "200",
        "response_time": 100
    }
    
    print("   INPUT DATA:")
    print(json.dumps(test_data, indent=4))
    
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
        result = response.json()
        print("   [OK] Data sent for processing")
        print(f"   Task ID: {result.get('task_id', 'Unknown')}")
    else:
        print(f"   [ERROR] Data ingestion failed: {response.status_code}")
        return
    
    # Step 4: Show what should happen
    print("\n4. EXPECTED PROCESSING:")
    print("   FILTERING:")
    print("   - status = '200' (KEPT)")
    print("   - Records with status 404 would be FILTERED OUT")
    
    print("\n   TRANSFORMATIONS:")
    print("   - ip -> client_ip (renamed)")
    
    print("\n   ENRICHMENTS:")
    print("   - processed: 'true' (added)")
    
    print("\n   EXPECTED OUTPUT:")
    expected_output = {
        "timestamp": "2024-01-01T10:00:00Z",
        "client_ip": "192.168.1.100",
        "method": "GET",
        "path": "/test",
        "status": "200",
        "response_time": 100,
        "processed": "true"
    }
    print(json.dumps(expected_output, indent=4))
    
    print("\n   ROUTING:")
    print("   - Data sent to webhook: https://httpbin.org/post")
    
    print("\n5. CHECKING RESULTS:")
    print("   - Check Celery Dashboard: http://localhost:5555")
    print("   - Check httpbin.org for webhook delivery")
    print("   - Check worker logs: docker-compose logs worker")
    
    print("\n" + "=" * 60)
    print("DATA FLOW TEST COMPLETE!")
    print("=" * 60)

if __name__ == "__main__":
    test_data_flow()
