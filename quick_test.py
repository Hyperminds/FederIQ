#!/usr/bin/env python3
"""
Quick LogFlow Test Script
Simple interactive testing for LogFlow API
"""

import requests
import json

BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api/v1"

def test_endpoint(method, endpoint, data=None, headers=None):
    """Test a single endpoint"""
    url = f"{API_URL}{endpoint}" if endpoint.startswith('/') else f"{API_URL}/{endpoint}"
    
    try:
        if method.upper() == "GET":
            response = requests.get(url, headers=headers)
        elif method.upper() == "POST":
            response = requests.post(url, json=data, headers=headers)
        elif method.upper() == "PUT":
            response = requests.put(url, json=data, headers=headers)
        elif method.upper() == "DELETE":
            response = requests.delete(url, headers=headers)
        else:
            print(f"❌ Unsupported method: {method}")
            return None
            
        print(f"{method.upper()} {endpoint}")
        print(f"Status: {response.status_code}")
        
        if response.headers.get('content-type', '').startswith('application/json'):
            try:
                result = response.json()
                print(f"Response: {json.dumps(result, indent=2)}")
            except:
                print(f"Response: {response.text}")
        else:
            print(f"Response: {response.text}")
        
        print("-" * 50)
        return response
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return None

def main():
    print("🔧 LogFlow Quick Test Tool")
    print("=" * 50)
    
    while True:
        print("\nChoose a test:")
        print("1. Health Check")
        print("2. Register User")
        print("3. Login User")
        print("4. Create Data Source")
        print("5. Create Data Destination")
        print("6. Create Pipeline")
        print("7. Test Data Ingestion")
        print("8. List Pipelines")
        print("9. Custom API Call")
        print("0. Exit")
        
        choice = input("\nEnter your choice (0-9): ").strip()
        
        if choice == "0":
            print("👋 Goodbye!")
            break
        elif choice == "1":
            test_endpoint("GET", "/health")
        elif choice == "2":
            user_data = {
                "email": "test@example.com",
                "password": "testpass123",
                "full_name": "Test User"
            }
            test_endpoint("POST", "/auth/register", user_data)
        elif choice == "3":
            login_data = {
                "username": "test@example.com",
                "password": "testpass123"
            }
            test_endpoint("POST", "/auth/login", login_data)
        elif choice == "4":
            source_data = {
                "name": "Test Source",
                "type": "http",
                "config": {"endpoint": "/logs", "method": "POST"},
                "description": "Test HTTP source"
            }
            test_endpoint("POST", "/sources", source_data)
        elif choice == "5":
            dest_data = {
                "name": "Test Destination",
                "type": "webhook",
                "config": {"url": "https://httpbin.org/post"},
                "description": "Test webhook destination"
            }
            test_endpoint("POST", "/destinations", dest_data)
        elif choice == "6":
            pipeline_data = {
                "name": "Test Pipeline",
                "description": "Test processing pipeline",
                "source_id": 1,
                "destination_id": 1,
                "processing_rules": [],
                "enabled": True
            }
            test_endpoint("POST", "/pipelines", pipeline_data)
        elif choice == "7":
            ingestion_data = {
                "pipeline_id": 1,
                "data": [{"level": "ERROR", "message": "Test error"}],
                "format": "json"
            }
            test_endpoint("POST", "/ingestion/process", ingestion_data)
        elif choice == "8":
            test_endpoint("GET", "/pipelines")
        elif choice == "9":
            method = input("HTTP Method (GET/POST/PUT/DELETE): ").strip().upper()
            endpoint = input("Endpoint (e.g., /pipelines): ").strip()
            
            data = None
            if method in ["POST", "PUT"]:
                data_input = input("JSON Data (or press Enter for none): ").strip()
                if data_input:
                    try:
                        data = json.loads(data_input)
                    except:
                        print("❌ Invalid JSON data")
                        continue
            
            test_endpoint(method, endpoint, data)
        else:
            print("❌ Invalid choice. Please try again.")

if __name__ == "__main__":
    main()
