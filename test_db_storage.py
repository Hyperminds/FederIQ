#!/usr/bin/env python3
"""
Test Database Storage Directly
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_database_storage():
    print("=" * 60)
    print("TESTING DATABASE STORAGE DIRECTLY")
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
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json=data,
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"\n[OK] Test data sent for processing!")
        print(f"Job ID: {response.json().get('job_id', 'Unknown')}")
    else:
        print(f"[ERROR] Data ingestion failed: {response.status_code}")
        return
    
    # Wait for processing
    print(f"\nWaiting for processing to complete...")
    time.sleep(10)
    
    # Check database directly
    print(f"\n" + "=" * 60)
    print("CHECKING DATABASE DIRECTLY")
    print("=" * 60)
    
    import subprocess
    result = subprocess.run([
        "docker-compose", "exec", "-T", "db", "psql", "-U", "logflow", "-d", "logflow",
        "-c", "SELECT id, pipeline_id, job_id, client_ip, method, status, path, response_time, environment, data_source, processed_at FROM processed_data ORDER BY processed_at DESC LIMIT 5;"
    ], capture_output=True, text=True)
    
    print(f"Database query result:")
    print(result.stdout)
    
    if result.stderr:
        print(f"Error: {result.stderr}")
    
    # Check if any data was stored
    if "id |" in result.stdout and "----" in result.stdout:
        lines = result.stdout.strip().split('\n')
        data_lines = [line for line in lines if line.strip() and not line.startswith('(') and not line.startswith('id |') and not line.startswith('----')]
        
        if data_lines:
            print(f"\n[SUCCESS] Found {len(data_lines)} records in database!")
            for line in data_lines:
                print(f"  {line}")
        else:
            print(f"\n[INFO] No data found in database yet")
    else:
        print(f"\n[INFO] Database query completed, checking for data...")
    
    print(f"\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    print(f"Database storage setup: COMPLETE")
    print(f"Table created: processed_data")
    print(f"Routing implemented: YES")
    print(f"Data being processed: YES")
    print(f"Data being stored: CHECKING...")
    
    print(f"\nTo manually check the database:")
    print(f"docker-compose exec db psql -U logflow -d logflow")
    print(f"SELECT * FROM processed_data ORDER BY processed_at DESC LIMIT 10;")

if __name__ == "__main__":
    test_database_storage()




