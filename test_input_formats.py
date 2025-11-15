#!/usr/bin/env python3
"""
Test Different Input Formats
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_different_inputs():
    print("=" * 80)
    print("TESTING DIFFERENT INPUT FORMATS")
    print("=" * 80)
    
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
    
    print(f"\n[TEST 1] JSON INPUT - Single Object:")
    print("-" * 50)
    
    json_data = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/api/products",
        "status": "200",
        "response_time": 120
    }
    
    print("Input:")
    print(json.dumps(json_data, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": json.dumps(json_data), "format": "json"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] JSON data sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n[TEST 2] JSON INPUT - Array of Objects:")
    print("-" * 50)
    
    json_array = [
        {
            "timestamp": "2024-01-01T10:00:00Z",
            "ip": "192.168.1.100",
            "method": "GET",
            "path": "/api/users",
            "status": "200",
            "response_time": 150
        },
        {
            "timestamp": "2024-01-01T10:01:00Z",
            "ip": "192.168.1.101",
            "method": "POST",
            "path": "/api/orders",
            "status": "201",
            "response_time": 200
        }
    ]
    
    print("Input:")
    print(json.dumps(json_array, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": json.dumps(json_array), "format": "json"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] JSON array sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n[TEST 3] CSV INPUT:")
    print("-" * 50)
    
    csv_data = """timestamp,ip,method,path,status,response_time
2024-01-01T10:00:00Z,192.168.1.100,GET,/api/products,200,120
2024-01-01T10:01:00Z,192.168.1.101,POST,/api/orders,201,200
2024-01-01T10:02:00Z,192.168.1.102,DELETE,/api/users/123,204,80"""
    
    print("Input:")
    print(csv_data)
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": csv_data, "format": "csv"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] CSV data sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n[TEST 4] LOG INPUT:")
    print("-" * 50)
    
    log_data = """2024-01-01 10:00:00 INFO User login successful for user_id=12345
2024-01-01 10:00:15 ERROR Database connection timeout after 30s
2024-01-01 10:00:30 WARN High memory usage detected: 85%
2024-01-01 10:00:45 INFO API request completed in 150ms
2024-01-01 10:01:00 DEBUG Cache hit for key: user_profile_12345"""
    
    print("Input:")
    print(log_data)
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": log_data, "format": "log"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] Log data sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n[TEST 5] APPLICATION LOGS:")
    print("-" * 50)
    
    app_log = {
        "timestamp": "2024-01-01T10:00:00Z",
        "level": "INFO",
        "service": "user-service",
        "message": "User authentication successful",
        "user_id": "12345",
        "session_id": "abc123",
        "request_id": "req-456",
        "duration_ms": 45
    }
    
    print("Input:")
    print(json.dumps(app_log, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": json.dumps(app_log), "format": "json"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] Application log sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n[TEST 6] SYSTEM METRICS:")
    print("-" * 50)
    
    metrics_data = {
        "timestamp": "2024-01-01T10:00:00Z",
        "hostname": "web-server-01",
        "cpu_usage": 45.2,
        "memory_usage": 67.8,
        "disk_usage": 23.1,
        "network_in": 1024,
        "network_out": 2048
    }
    
    print("Input:")
    print(json.dumps(metrics_data, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/api/v1/ingestion/ingest/6",
        json={"data": json.dumps(metrics_data), "format": "json"},
        headers=headers
    )
    
    if response.status_code == 200:
        print(f"[OK] System metrics sent successfully!")
    else:
        print(f"[ERROR] Failed: {response.status_code}")
    
    print(f"\n" + "=" * 80)
    print(f"SUMMARY: All input formats tested!")
    print(f"Check Flower dashboard: http://localhost:5555")
    print(f"Check database: docker-compose exec db psql -U logflow -d logflow")
    print(f"SELECT * FROM processed_data ORDER BY processed_at DESC LIMIT 10;")
    print(f"=" * 80)

if __name__ == "__main__":
    test_different_inputs()




