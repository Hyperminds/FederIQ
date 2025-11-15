#!/usr/bin/env python3
"""
Simple LogFlow Test - No Unicode Issues
"""

import requests
import json

def test_api():
    base_url = "http://localhost:8000"
    
    print("LogFlow API Test")
    print("=" * 40)
    
    # Test 1: Health Check
    print("\n1. Testing Health Check...")
    try:
        response = requests.get(f"{base_url}/health")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Response: {data}")
            print("   [OK] Health check passed!")
        else:
            print(f"   [FAIL] Health check failed: {response.text}")
    except Exception as e:
        print(f"   [ERROR] Error: {str(e)}")
    
    # Test 2: API Documentation
    print("\n2. Testing API Documentation...")
    try:
        response = requests.get(f"{base_url}/docs")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            print("   [OK] API docs accessible!")
            print(f"   [DOCS] Open in browser: {base_url}/docs")
        else:
            print(f"   [FAIL] API docs failed: {response.text}")
    except Exception as e:
        print(f"   [ERROR] Error: {str(e)}")
    
    # Test 3: OpenAPI Schema
    print("\n3. Testing OpenAPI Schema...")
    try:
        response = requests.get(f"{base_url}/openapi.json")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            schema = response.json()
            print(f"   [OK] OpenAPI schema loaded!")
            print(f"   [INFO] Found {len(schema.get('paths', {}))} API endpoints")
        else:
            print(f"   [FAIL] OpenAPI schema failed: {response.text}")
    except Exception as e:
        print(f"   [ERROR] Error: {str(e)}")
    
    # Test 4: Try to list pipelines (should require auth)
    print("\n4. Testing Protected Endpoint...")
    try:
        response = requests.get(f"{base_url}/api/v1/pipelines")
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   [OK] Authentication required (as expected)")
        else:
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   [ERROR] Error: {str(e)}")
    
    print("\n" + "=" * 40)
    print("Basic API tests completed!")
    print(f"[WEB] API Documentation: {base_url}/docs")
    print(f"[HEALTH] Health Check: {base_url}/health")
    print(f"[SCHEMA] OpenAPI Schema: {base_url}/openapi.json")

if __name__ == "__main__":
    test_api()
