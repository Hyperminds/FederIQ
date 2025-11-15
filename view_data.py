#!/usr/bin/env python3
"""
LogFlow Data Viewer - See your processed data
"""

import requests
import json
import random

BASE_URL = "http://localhost:8000"

def view_processed_data():
    print("=" * 60)
    print("LOGFLOW DATA VIEWER - See Your Processed Data")
    print("=" * 60)
    
    # Step 1: Login (use existing user or create new one)
    print("\n1. AUTHENTICATING...")
    
    # Try to use existing user first
    login_data = {
        "username": "demo_user_9602",  # From our previous demo
        "password": "demo_password"
    }
    
    response = requests.post(
        f"{BASE_URL}/api/v1/auth/login",
        data=login_data,
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    
    if response.status_code == 200:
        token = response.json()["access_token"]
        print("   [OK] Logged in with existing user")
    else:
        # Create new user
        user_id = random.randint(1000, 9999)
        user_data = {
            "email": f"viewer{user_id}@example.com",
            "username": f"viewer{user_id}",
            "password": "viewer123"
        }
        
        response = requests.post(f"{BASE_URL}/api/v1/auth/register", json=user_data)
        if response.status_code == 200:
            print("   [OK] New user created")
            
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
                print("   [OK] Logged in with new user")
            else:
                print("   [ERROR] Login failed")
                return
        else:
            print("   [ERROR] Registration failed")
            return
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Step 2: View Pipelines
    print("\n2. VIEWING PIPELINES:")
    response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
    
    if response.status_code == 200:
        pipelines = response.json()
        print(f"   Found {len(pipelines)} pipelines:")
        
        for pipeline in pipelines:
            print(f"\n   Pipeline {pipeline['id']}: {pipeline['name']}")
            print(f"   Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
            print(f"   Filters: {len(pipeline['processing_config']['filters'])}")
            print(f"   Transformations: {len(pipeline['processing_config']['transformations'])}")
            print(f"   Enrichments: {len(pipeline['processing_config']['enrichments'])}")
            print(f"   Destinations: {len(pipeline['output_config']['destinations'])}")
            
            # Show processing rules
            print(f"\n   Processing Rules:")
            for filter_rule in pipeline['processing_config']['filters']:
                print(f"     Filter: {filter_rule['field']} {filter_rule['operator']} {filter_rule['value']}")
            
            for transform in pipeline['processing_config']['transformations']:
                if transform['type'] == 'rename':
                    print(f"     Transform: {transform['from']} -> {transform['to']}")
                else:
                    print(f"     Transform: {transform['type']}")
            
            for enrich in pipeline['processing_config']['enrichments']:
                if enrich['type'] == 'static':
                    print(f"     Enrichment: {enrich['field']} = {enrich['value']}")
                else:
                    print(f"     Enrichment: {enrich['type']}")
            
            # Show destinations
            print(f"\n   Destinations:")
            for dest in pipeline['output_config']['destinations']:
                print(f"     {dest['type']}: {dest.get('url', dest.get('file_path', 'N/A'))}")
    else:
        print(f"   [ERROR] Failed to get pipelines: {response.status_code}")
        return
    
    # Step 3: View Processing Jobs
    print("\n3. VIEWING PROCESSING JOBS:")
    response = requests.get(f"{BASE_URL}/api/v1/jobs/", headers=headers)
    
    if response.status_code == 200:
        jobs = response.json()
        print(f"   Found {len(jobs)} processing jobs:")
        
        for job in jobs[-5:]:  # Show last 5 jobs
            print(f"\n   Job {job['id']}:")
            print(f"     Pipeline: {job['pipeline_id']}")
            print(f"     Status: {job['status']}")
            print(f"     Processed Records: {job['processed_records']}")
            print(f"     Failed Records: {job['failed_records']}")
            print(f"     Started: {job['started_at']}")
            if job['completed_at']:
                print(f"     Completed: {job['completed_at']}")
            if job['error_message']:
                print(f"     Error: {job['error_message']}")
    else:
        print(f"   [ERROR] Failed to get jobs: {response.status_code}")
    
    # Step 4: Test Data Processing
    print("\n4. TESTING DATA PROCESSING:")
    if pipelines:
        pipeline_id = pipelines[0]['id']
        print(f"   Using Pipeline {pipeline_id}")
        
        # Send test data
        test_data = {
            "timestamp": "2024-01-01T10:00:00Z",
            "ip": "192.168.1.100",
            "method": "GET",
            "path": "/test",
            "status": "200",
            "response_time": 100
        }
        
        print(f"   Sending test data:")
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
            print(f"   [OK] Data sent for processing")
            print(f"   Task ID: {result.get('task_id', 'Unknown')}")
            
            # Show expected output
            print(f"\n   Expected Processed Output:")
            expected_output = {
                "timestamp": "2024-01-01T10:00:00Z",
                "client_ip": "192.168.1.100",  # ip -> client_ip
                "method": "GET",
                "path": "/test",
                "status": "200",
                "response_time": 100,
                "processed": "true"  # enrichment
            }
            print(json.dumps(expected_output, indent=4))
            
            print(f"\n   This data was sent to:")
            for dest in pipelines[0]['output_config']['destinations']:
                print(f"     - {dest['type']}: {dest.get('url', dest.get('file_path', 'N/A'))}")
        else:
            print(f"   [ERROR] Data ingestion failed: {response.status_code}")
    
    # Step 5: Show where to find results
    print("\n5. WHERE TO FIND YOUR DATA:")
    print("   [WEBHOOK] Check httpbin.org for webhook deliveries")
    print("   [FILES] Check /app/logs/ directory in Docker container")
    print("   [MONITORING] Visit http://localhost:5555 for Celery dashboard")
    print("   [API] Use the API endpoints to query processed data")
    
    print("\n" + "=" * 60)
    print("DATA VIEWER COMPLETE!")
    print("=" * 60)

if __name__ == "__main__":
    view_processed_data()




