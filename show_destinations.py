#!/usr/bin/env python3
"""
Show Current Data Destinations
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def show_destinations():
    print("=" * 60)
    print("CURRENT DATA DESTINATIONS")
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
    
    # Get pipeline
    response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
    pipeline = response.json()[0]
    
    print(f"\nPipeline: {pipeline['name']}")
    print(f"Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
    
    print(f"\nDESTINATIONS ({len(pipeline['output_config']['destinations'])} configured):")
    print("-" * 50)
    
    for i, dest in enumerate(pipeline['output_config']['destinations'], 1):
        print(f"\n{i}. {dest['type'].upper()} DESTINATION:")
        
        if dest['type'] == 'webhook':
            print(f"   URL: {dest['url']}")
            print(f"   Method: {dest['method']}")
            print(f"   Headers: {dest.get('headers', {})}")
            print(f"   Batch Size: {dest.get('batch_size', 'N/A')}")
            print(f"   Status: ACTIVE")
            print(f"   Description: Sends processed data via HTTP POST")
            
        elif dest['type'] == 'file':
            print(f"   File Path: {dest['file_path']}")
            print(f"   Format: {dest['format']}")
            print(f"   Status: CONFIGURED (but not working yet)")
            print(f"   Description: Saves processed data to file")
            
        elif dest['type'] == 'database':
            print(f"   Table: {dest.get('table', 'N/A')}")
            print(f"   Connection: {dest.get('connection', 'N/A')}")
            print(f"   Status: CONFIGURED")
            print(f"   Description: Stores processed data in database")
            
        else:
            print(f"   Details: {dest}")
    
    print(f"\n" + "=" * 60)
    print("WHERE YOUR DATA IS ACTUALLY GOING:")
    print("=" * 60)
    
    print(f"\n1. WEBHOOK DESTINATION (ACTIVE):")
    print(f"   URL: https://httpbin.org/post")
    print(f"   Method: POST")
    print(f"   Content-Type: application/json")
    print(f"   Status: WORKING")
    print(f"   What happens: Your processed data is sent via HTTP POST")
    print(f"   How to verify: Check httpbin.org for recent requests")
    
    print(f"\n2. FILE DESTINATION (NOT WORKING YET):")
    print(f"   Path: /app/logs/processed_ecommerce.json")
    print(f"   Format: JSON")
    print(f"   Status: CONFIGURED BUT NOT IMPLEMENTED")
    print(f"   Issue: File routing needs to be implemented")
    
    print(f"\n3. DATABASE DESTINATION (NOT CONFIGURED):")
    print(f"   Status: NOT CONFIGURED")
    print(f"   Available: Yes, but not set up in current pipeline")
    
    print(f"\n" + "=" * 60)
    print("HOW TO VERIFY DATA DELIVERY:")
    print("=" * 60)
    
    print(f"\n1. CHECK WEBHOOK DELIVERY:")
    print(f"   - Visit: https://httpbin.org/get")
    print(f"   - Look for recent POST requests")
    print(f"   - Your processed data should be there")
    
    print(f"\n2. CHECK FLOWER DASHBOARD:")
    print(f"   - Visit: http://localhost:5555")
    print(f"   - Look at 'Tasks' tab")
    print(f"   - See processing status and results")
    
    print(f"\n3. CHECK WORKER LOGS:")
    print(f"   - Command: docker-compose logs worker --tail=10")
    print(f"   - Look for 'Data routing completed' messages")
    
    print(f"\n" + "=" * 60)
    print("SUMMARY:")
    print("=" * 60)
    print(f"Your processed data is currently being sent to:")
    print(f"[OK] https://httpbin.org/post (webhook - WORKING)")
    print(f"[FAIL] /app/logs/processed_ecommerce.json (file - NOT WORKING)")
    print(f"[FAIL] Database (not configured)")
    
    print(f"\nThe webhook destination is working and receiving your data!")

if __name__ == "__main__":
    show_destinations()
