"""
Simple test script to verify LogFlow setup
"""

import requests
import json
import time
import random

BASE_URL = "http://localhost:8000"

def test_api_health():
    """Test API health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("[OK] API health check passed")
            return True
        else:
            print(f"[FAIL] API health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"[ERROR] API health check failed: {e}")
        return False

def test_user_registration():
    """Test user registration"""
    try:
        user_data = {
            "email": f"test{random.randint(1000, 9999)}@example.com",
            "username": f"testuser{random.randint(1000, 9999)}",
            "password": "testpassword"
        }
        response = requests.post(f"{BASE_URL}/api/v1/auth/register", json=user_data)
        if response.status_code == 200:
            print("[OK] User registration test passed")
            return user_data["username"]  # Return username for login test
        else:
            print(f"[FAIL] User registration test failed: {response.status_code}")
            return None
    except Exception as e:
        print(f"[ERROR] User registration test failed: {e}")
        return None

def test_user_login(username):
    """Test user login"""
    try:
        login_data = {
            "username": username,
            "password": "testpassword"
        }
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/login",
            data=login_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        if response.status_code == 200:
            token_data = response.json()
            print("[OK] User login test passed")
            return token_data.get("access_token")
        else:
            print(f"[FAIL] User login test failed: {response.status_code}")
            return None
    except Exception as e:
        print(f"[ERROR] User login test failed: {e}")
        return None

def test_pipeline_creation(token):
    """Test pipeline creation"""
    try:
        pipeline_data = {
            "name": "Test Pipeline",
            "description": "A test pipeline for verification",
            "input_config": {"format": "json"},
            "processing_config": {
                "filters": [],
                "transformations": []
            },
            "output_config": {
                "destinations": []
            }
        }
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(f"{BASE_URL}/api/v1/pipelines/", json=pipeline_data, headers=headers)
        if response.status_code == 200:
            pipeline = response.json()
            print("[OK] Pipeline creation test passed")
            return pipeline.get("id")
        else:
            print(f"[FAIL] Pipeline creation test failed: {response.status_code}")
            return None
    except Exception as e:
        print(f"[ERROR] Pipeline creation test failed: {e}")
        return None

def test_data_ingestion(token, pipeline_id):
    """Test data ingestion"""
    try:
        data = {
            "data": json.dumps({
                "timestamp": "2024-01-01T10:00:00Z",
                "level": "INFO",
                "message": "Test log message"
            }),
            "format": "json"
        }
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(
            f"{BASE_URL}/api/v1/ingestion/ingest/{pipeline_id}",
            json=data,
            headers=headers
        )
        if response.status_code == 200:
            print("[OK] Data ingestion test passed")
            return True
        else:
            print(f"[FAIL] Data ingestion test failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"[ERROR] Data ingestion test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("[TEST] Running LogFlow API Tests")
    print("=" * 50)
    
    # Test API health
    if not test_api_health():
        print("[ERROR] API is not running. Please start the services first.")
        return
    
    # Test user registration
    username = test_user_registration()
    if not username:
        print("[ERROR] User registration failed. Check the API logs.")
        return
    
    # Test user login
    token = test_user_login(username)
    if not token:
        print("[ERROR] User login failed. Check the API logs.")
        return
    
    # Test pipeline creation
    pipeline_id = test_pipeline_creation(token)
    if not pipeline_id:
        print("[ERROR] Pipeline creation failed. Check the API logs.")
        return
    
    # Test data ingestion
    if not test_data_ingestion(token, pipeline_id):
        print("[ERROR] Data ingestion failed. Check the API logs.")
        return
    
    print("=" * 50)
    print("[SUCCESS] All tests passed! LogFlow is working correctly.")
    print(f"[DOCS] Visit {BASE_URL}/docs for API documentation")

if __name__ == "__main__":
    main()

