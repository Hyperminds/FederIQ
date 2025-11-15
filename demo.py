#!/usr/bin/env python3
"""
LogFlow Live Demo Script - No Unicode Issues
"""

import requests
import json
import time
import random

BASE_URL = "http://localhost:8000"

def print_step(step_num, title):
    print(f"\n{'='*60}")
    print(f"STEP {step_num}: {title}")
    print(f"{'='*60}")

def demo_health_check():
    """Step 1: Show system health"""
    print_step(1, "SYSTEM HEALTH CHECK")
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        health = response.json()
        
        print("[OK] All Systems Operational:")
        print(f"   Status: {health['status']}")
        print(f"   Database: {health['database']}")
        print(f"   Redis: {health['redis']}")
        print(f"   Celery: {health['celery']}")
        
        print(f"\n[WEB] API Documentation: {BASE_URL}/docs")
        print(f"[MONITOR] Celery Monitoring: http://localhost:5555")
        
        return True
    except Exception as e:
        print(f"[ERROR] System not ready: {e}")
        return False

def demo_user_auth():
    """Step 2: User authentication"""
    print_step(2, "USER AUTHENTICATION")
    
    # Generate unique user
    user_id = random.randint(1000, 9999)
    user_data = {
        "email": f"demo{user_id}@company.com",
        "username": f"demo_user_{user_id}",
        "password": "demo_password"
    }
    
    try:
        # Register user
        response = requests.post(f"{BASE_URL}/api/v1/auth/register", json=user_data)
        if response.status_code == 200:
            print("[OK] User registered successfully")
            print(f"   Email: {user_data['email']}")
            print(f"   Username: {user_data['username']}")
        else:
            print(f"[ERROR] Registration failed: {response.status_code}")
            return None
        
        # Login user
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
            print("[OK] User authenticated successfully")
            print(f"   JWT Token: {token[:20]}...")
            return token
        else:
            print(f"[ERROR] Login failed: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"[ERROR] Authentication error: {e}")
        return None

def demo_pipeline_creation(token):
    """Step 3: Create processing pipeline"""
    print_step(3, "CREATE PROCESSING PIPELINE")
    
    pipeline_data = {
        "name": "E-commerce Web Logs Pipeline",
        "description": "Process web server logs for e-commerce analytics",
        "input_config": {
            "format": "json",
            "source": "web_server"
        },
        "processing_config": {
            "filters": [
                {"field": "status", "operator": "equals", "value": "200"},
                {"field": "method", "operator": "equals", "value": "GET"}
            ],
            "transformations": [
                {"type": "rename", "from": "ip", "to": "client_ip"},
                {"type": "rename", "from": "timestamp", "to": "request_time"},
                {"type": "extract", "field": "path", "pattern": "/([^/]+)/", "to": "category"},
                {"type": "format", "field": "method", "format": "uppercase"}
            ],
            "enrichments": [
                {"type": "static", "field": "environment", "value": "production"},
                {"type": "static", "field": "data_source", "value": "web_server"},
                {"type": "lookup", "field": "status", "lookup_table": {
                    "200": "success", 
                    "404": "not_found", 
                    "500": "server_error"
                }}
            ]
        },
        "output_config": {
            "destinations": [
                {
                    "type": "webhook",
                    "url": "https://httpbin.org/post",
                    "method": "POST",
                    "headers": {"Content-Type": "application/json"},
                    "batch_size": 5
                },
                {
                    "type": "file",
                    "file_path": "/app/logs/processed_ecommerce.json",
                    "format": "json"
                }
            ]
        }
    }
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(f"{BASE_URL}/api/v1/pipelines/", json=pipeline_data, headers=headers)
        
        if response.status_code == 200:
            pipeline = response.json()
            print("[OK] Pipeline created successfully!")
            print(f"   Name: {pipeline['name']}")
            print(f"   ID: {pipeline['id']}")
            print(f"   Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
            
            print("\n[CONFIG] Processing Rules:")
            print(f"   Filters: {len(pipeline['processing_config']['filters'])} rules")
            print(f"   Transformations: {len(pipeline['processing_config']['transformations'])} rules")
            print(f"   Enrichments: {len(pipeline['processing_config']['enrichments'])} rules")
            
            print(f"\n[OUTPUT] Destinations: {len(pipeline['output_config']['destinations'])} configured")
            
            return pipeline['id']
        else:
            print(f"[ERROR] Pipeline creation failed: {response.status_code}")
            print(f"   Error: {response.text}")
            return None
            
    except Exception as e:
        print(f"[ERROR] Pipeline creation error: {e}")
        return None

def demo_data_ingestion(token, pipeline_id):
    """Step 4: Ingest and process data"""
    print_step(4, "INGEST & PROCESS REAL DATA")
    
    # Sample e-commerce web logs
    sample_logs = [
        {
            "timestamp": "2024-01-01T10:00:00Z",
            "ip": "192.168.1.100",
            "method": "GET",
            "path": "/products/laptops",
            "status": "200",
            "response_time": 150,
            "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        {
            "timestamp": "2024-01-01T10:00:01Z",
            "ip": "192.168.1.101",
            "method": "GET",
            "path": "/products/phones",
            "status": "200",
            "response_time": 120,
            "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)"
        },
        {
            "timestamp": "2024-01-01T10:00:02Z",
            "ip": "192.168.1.102",
            "method": "GET",
            "path": "/products/tablets",
            "status": "404",
            "response_time": 50,
            "user_agent": "Mozilla/5.0 (Android 10; Mobile; rv:68.0)"
        },
        {
            "timestamp": "2024-01-01T10:00:03Z",
            "ip": "192.168.1.103",
            "method": "POST",
            "path": "/api/cart/add",
            "status": "200",
            "response_time": 200,
            "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        {
            "timestamp": "2024-01-01T10:00:04Z",
            "ip": "192.168.1.104",
            "method": "GET",
            "path": "/products/accessories",
            "status": "200",
            "response_time": 80,
            "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
        }
    ]
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        
        print("[INPUT] Ingesting sample e-commerce web logs...")
        print(f"   Records to process: {len(sample_logs)}")
        
        task_ids = []
        for i, log in enumerate(sample_logs):
            data = {
                "data": json.dumps(log),
                "format": "json"
            }
            
            response = requests.post(
                f"{BASE_URL}/api/v1/ingestion/ingest/{pipeline_id}",
                json=data,
                headers=headers
            )
            
            if response.status_code == 200:
                result = response.json()
                task_ids.append(result.get('output_data', 'Unknown'))
                print(f"   [OK] Record {i+1}: {log['method']} {log['path']} - Status {log['status']}")
            else:
                print(f"   [ERROR] Record {i+1}: Failed to process")
        
        print(f"\n[PROCESSING] Status:")
        print(f"   Tasks submitted: {len(task_ids)}")
        print(f"   Background processing: Active")
        
        return task_ids
        
    except Exception as e:
        print(f"[ERROR] Data ingestion error: {e}")
        return []

def demo_monitoring():
    """Step 5: Show monitoring capabilities"""
    print_step(5, "MONITORING & OBSERVABILITY")
    
    print("[MONITOR] Real-time Monitoring Available:")
    print(f"   [WEB] API Documentation: {BASE_URL}/docs")
    print(f"   [DASHBOARD] Celery Dashboard: http://localhost:5555")
    print(f"   [HEALTH] Health Check: {BASE_URL}/health")
    print(f"   [JOBS] Job Status: {BASE_URL}/api/v1/jobs/")
    
    print("\n[CAPABILITIES] What You Can Monitor:")
    print("   • Processing job status")
    print("   • Worker performance")
    print("   • Queue lengths")
    print("   • Error rates")
    print("   • Processing throughput")

def demo_summary():
    """Step 6: Demo summary"""
    print_step(6, "DEMO SUMMARY")
    
    print("[SUCCESS] LogFlow - Complete Log Processing Platform")
    print("\n[DEMO] What We Demonstrated:")
    print("   • System health monitoring")
    print("   • User authentication & security")
    print("   • Pipeline creation & management")
    print("   • Real-time data processing")
    print("   • Multi-destination routing")
    print("   • Background job processing")
    print("   • Comprehensive monitoring")
    
    print("\n[FEATURES] Key Capabilities:")
    print("   • Process millions of log entries per day")
    print("   • Real-time filtering, transformation, enrichment")
    print("   • Route to multiple destinations simultaneously")
    print("   • Scale horizontally with multiple workers")
    print("   • Complete API-first architecture")
    print("   • Production-ready with Docker")
    
    print("\n[VALUE] Business Value:")
    print("   • No licensing fees (open source)")
    print("   • Complete control (self-hosted)")
    print("   • Easy integration (REST API)")
    print("   • Customizable (modify code)")
    print("   • Future-proof (active development)")

def main():
    """Run the complete demo"""
    print("[DEMO] LogFlow Live Demo - Enterprise Log Processing Platform")
    print("=" * 70)
    
    # Step 1: Health Check
    if not demo_health_check():
        print("\n[ERROR] System not ready. Please start LogFlow services first.")
        return
    
    # Step 2: Authentication
    token = demo_user_auth()
    if not token:
        print("\n[ERROR] Authentication failed. Demo cannot continue.")
        return
    
    # Step 3: Create Pipeline
    pipeline_id = demo_pipeline_creation(token)
    if not pipeline_id:
        print("\n[ERROR] Pipeline creation failed. Demo cannot continue.")
        return
    
    # Step 4: Process Data
    task_ids = demo_data_ingestion(token, pipeline_id)
    
    # Step 5: Monitoring
    demo_monitoring()
    
    # Step 6: Summary
    demo_summary()
    
    print(f"\n[NEXT] Next Steps:")
    print(f"   • Visit {BASE_URL}/docs for API documentation")
    print(f"   • Check http://localhost:5555 for Celery monitoring")
    print(f"   • Process your own log data")
    print(f"   • Scale with additional workers")

if __name__ == "__main__":
    main()




