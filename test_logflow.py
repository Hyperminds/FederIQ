#!/usr/bin/env python3
"""
LogFlow API Testing Script
Comprehensive test suite for the LogFlow MVP
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api/v1"

class LogFlowTester:
    def __init__(self):
        self.session = requests.Session()
        self.token = None
        self.user_id = None
        
    def print_header(self, title):
        print(f"\n{'='*60}")
        print(f"  {title}")
        print(f"{'='*60}")
        
    def print_result(self, test_name, success, details=""):
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"    {details}")
    
    def test_health_check(self):
        """Test API health endpoint"""
        self.print_header("HEALTH CHECK")
        try:
            response = self.session.get(f"{BASE_URL}/health")
            if response.status_code == 200:
                data = response.json()
                self.print_result("Health Check", True, f"Status: {data}")
                return True
            else:
                self.print_result("Health Check", False, f"Status Code: {response.status_code}")
                return False
        except Exception as e:
            self.print_result("Health Check", False, f"Error: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test user registration"""
        self.print_header("USER REGISTRATION")
        try:
            user_data = {
                "email": "test@logflow.com",
                "password": "testpassword123",
                "full_name": "Test User"
            }
            response = self.session.post(f"{API_URL}/auth/register", json=user_data)
            if response.status_code == 201:
                data = response.json()
                self.print_result("User Registration", True, f"User ID: {data.get('id')}")
                return True
            else:
                self.print_result("User Registration", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.print_result("User Registration", False, f"Error: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test user login"""
        self.print_header("USER LOGIN")
        try:
            login_data = {
                "username": "test@logflow.com",
                "password": "testpassword123"
            }
            response = self.session.post(f"{API_URL}/auth/login", data=login_data)
            if response.status_code == 200:
                data = response.json()
                self.token = data.get("access_token")
                self.session.headers.update({"Authorization": f"Bearer {self.token}"})
                self.print_result("User Login", True, f"Token received")
                return True
            else:
                self.print_result("User Login", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.print_result("User Login", False, f"Error: {str(e)}")
            return False
    
    def test_create_data_source(self):
        """Test creating a data source"""
        self.print_header("DATA SOURCE CREATION")
        try:
            source_data = {
                "name": "Test Log Source",
                "type": "http",
                "config": {
                    "endpoint": "/api/logs",
                    "method": "POST",
                    "format": "json"
                },
                "description": "Test HTTP log source"
            }
            response = self.session.post(f"{API_URL}/sources", json=source_data)
            if response.status_code == 201:
                data = response.json()
                self.print_result("Data Source Creation", True, f"Source ID: {data.get('id')}")
                return data.get('id')
            else:
                self.print_result("Data Source Creation", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("Data Source Creation", False, f"Error: {str(e)}")
            return None
    
    def test_create_data_destination(self):
        """Test creating a data destination"""
        self.print_header("DATA DESTINATION CREATION")
        try:
            dest_data = {
                "name": "Test Webhook Destination",
                "type": "webhook",
                "config": {
                    "url": "https://httpbin.org/post",
                    "method": "POST",
                    "headers": {"Content-Type": "application/json"}
                },
                "description": "Test webhook destination"
            }
            response = self.session.post(f"{API_URL}/destinations", json=dest_data)
            if response.status_code == 201:
                data = response.json()
                self.print_result("Data Destination Creation", True, f"Destination ID: {data.get('id')}")
                return data.get('id')
            else:
                self.print_result("Data Destination Creation", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("Data Destination Creation", False, f"Error: {str(e)}")
            return None
    
    def test_create_pipeline(self, source_id, dest_id):
        """Test creating a processing pipeline"""
        self.print_header("PIPELINE CREATION")
        try:
            pipeline_data = {
                "name": "Test Processing Pipeline",
                "description": "Test pipeline for log processing",
                "source_id": source_id,
                "destination_id": dest_id,
                "processing_rules": [
                    {
                        "type": "filter",
                        "condition": "level == 'ERROR'",
                        "description": "Filter error logs"
                    },
                    {
                        "type": "transform",
                        "operation": "add_field",
                        "field": "processed_at",
                        "value": "{{timestamp}}",
                        "description": "Add processing timestamp"
                    }
                ],
                "enabled": True
            }
            response = self.session.post(f"{API_URL}/pipelines", json=pipeline_data)
            if response.status_code == 201:
                data = response.json()
                self.print_result("Pipeline Creation", True, f"Pipeline ID: {data.get('id')}")
                return data.get('id')
            else:
                self.print_result("Pipeline Creation", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("Pipeline Creation", False, f"Error: {str(e)}")
            return None
    
    def test_data_ingestion(self, pipeline_id):
        """Test data ingestion"""
        self.print_header("DATA INGESTION")
        try:
            # Sample log data
            log_data = [
                {
                    "timestamp": datetime.now().isoformat(),
                    "level": "ERROR",
                    "message": "Test error message",
                    "service": "test-service",
                    "user_id": "12345"
                },
                {
                    "timestamp": datetime.now().isoformat(),
                    "level": "INFO",
                    "message": "Test info message",
                    "service": "test-service",
                    "user_id": "67890"
                }
            ]
            
            response = self.session.post(
                f"{API_URL}/ingestion/process",
                json={
                    "pipeline_id": pipeline_id,
                    "data": log_data,
                    "format": "json"
                }
            )
            if response.status_code == 202:
                data = response.json()
                self.print_result("Data Ingestion", True, f"Job ID: {data.get('job_id')}")
                return data.get('job_id')
            else:
                self.print_result("Data Ingestion", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("Data Ingestion", False, f"Error: {str(e)}")
            return None
    
    def test_job_status(self, job_id):
        """Test job status checking"""
        self.print_header("JOB STATUS CHECK")
        try:
            response = self.session.get(f"{API_URL}/jobs/{job_id}")
            if response.status_code == 200:
                data = response.json()
                self.print_result("Job Status Check", True, f"Status: {data.get('status')}")
                return data
            else:
                self.print_result("Job Status Check", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("Job Status Check", False, f"Error: {str(e)}")
            return None
    
    def test_list_pipelines(self):
        """Test listing pipelines"""
        self.print_header("LIST PIPELINES")
        try:
            response = self.session.get(f"{API_URL}/pipelines")
            if response.status_code == 200:
                data = response.json()
                self.print_result("List Pipelines", True, f"Found {len(data)} pipelines")
                return data
            else:
                self.print_result("List Pipelines", False, f"Status: {response.status_code}, Response: {response.text}")
                return None
        except Exception as e:
            self.print_result("List Pipelines", False, f"Error: {str(e)}")
            return None
    
    def run_full_test_suite(self):
        """Run the complete test suite"""
        print("🚀 Starting LogFlow API Test Suite")
        print(f"Testing API at: {BASE_URL}")
        
        # Test sequence
        tests_passed = 0
        total_tests = 8
        
        # 1. Health Check
        if self.test_health_check():
            tests_passed += 1
        
        # 2. User Registration
        if self.test_user_registration():
            tests_passed += 1
        
        # 3. User Login
        if self.test_user_login():
            tests_passed += 1
        
        # 4. Create Data Source
        source_id = self.test_create_data_source()
        if source_id:
            tests_passed += 1
        
        # 5. Create Data Destination
        dest_id = self.test_create_data_destination()
        if dest_id:
            tests_passed += 1
        
        # 6. Create Pipeline
        pipeline_id = self.test_create_pipeline(source_id, dest_id)
        if pipeline_id:
            tests_passed += 1
        
        # 7. Data Ingestion
        job_id = self.test_data_ingestion(pipeline_id)
        if job_id:
            tests_passed += 1
        
        # 8. Check Job Status
        if job_id:
            time.sleep(2)  # Wait a bit for processing
            job_data = self.test_job_status(job_id)
            if job_data:
                tests_passed += 1
        
        # Summary
        self.print_header("TEST SUMMARY")
        print(f"Tests Passed: {tests_passed}/{total_tests}")
        print(f"Success Rate: {(tests_passed/total_tests)*100:.1f}%")
        
        if tests_passed == total_tests:
            print("🎉 All tests passed! LogFlow is working perfectly!")
        elif tests_passed >= total_tests * 0.7:
            print("✅ Most tests passed! LogFlow is mostly functional.")
        else:
            print("⚠️  Some tests failed. Check the logs above for details.")
        
        return tests_passed == total_tests

def main():
    """Main test runner"""
    tester = LogFlowTester()
    
    print("LogFlow API Test Suite")
    print("=" * 50)
    print("This script will test all major LogFlow functionality:")
    print("• Health checks")
    print("• User authentication")
    print("• Data source/destination management")
    print("• Pipeline creation")
    print("• Data ingestion and processing")
    print("• Job monitoring")
    print()
    
    try:
        success = tester.run_full_test_suite()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\nTest suite interrupted by user.")
        return 1
    except Exception as e:
        print(f"\n\nUnexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    exit(main())
