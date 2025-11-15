#!/usr/bin/env python3
"""
LogFlow Configuration Explorer - See all available configs and data flow
"""

import requests
import json
import random

BASE_URL = "http://localhost:8000"

def explore_configurations():
    print("=" * 70)
    print("LOGFLOW CONFIGURATION EXPLORER")
    print("=" * 70)
    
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
    
    # Get current pipeline
    response = requests.get(f"{BASE_URL}/api/v1/pipelines/", headers=headers)
    pipelines = response.json()
    
    if not pipelines:
        print("[ERROR] No pipelines found")
        return
    
    pipeline = pipelines[0]
    
    print(f"\n1. CURRENT PIPELINE CONFIGURATION:")
    print(f"   Name: {pipeline['name']}")
    print(f"   ID: {pipeline['id']}")
    print(f"   Status: {'Active' if pipeline['is_active'] else 'Inactive'}")
    
    print(f"\n2. INPUT CONFIGURATION:")
    input_config = pipeline['input_config']
    print(f"   Format: {input_config.get('format', 'N/A')}")
    print(f"   Source: {input_config.get('source', 'N/A')}")
    
    print(f"\n3. PROCESSING CONFIGURATION:")
    processing_config = pipeline['processing_config']
    
    print(f"\n   FILTERS ({len(processing_config['filters'])} rules):")
    for i, filter_rule in enumerate(processing_config['filters'], 1):
        print(f"     {i}. Field: {filter_rule['field']}")
        print(f"        Operator: {filter_rule['operator']}")
        print(f"        Value: {filter_rule['value']}")
        print(f"        Description: Keep records where {filter_rule['field']} {filter_rule['operator']} '{filter_rule['value']}'")
    
    print(f"\n   TRANSFORMATIONS ({len(processing_config['transformations'])} rules):")
    for i, transform in enumerate(processing_config['transformations'], 1):
        print(f"     {i}. Type: {transform['type']}")
        if transform['type'] == 'rename':
            print(f"        From: {transform['from']} -> To: {transform['to']}")
        elif transform['type'] == 'extract':
            print(f"        Field: {transform['field']}")
            print(f"        Pattern: {transform['pattern']}")
            print(f"        To: {transform['to']}")
        elif transform['type'] == 'format':
            print(f"        Field: {transform['field']}")
            print(f"        Format: {transform['format']}")
        else:
            print(f"        Details: {transform}")
    
    print(f"\n   ENRICHMENTS ({len(processing_config['enrichments'])} rules):")
    for i, enrich in enumerate(processing_config['enrichments'], 1):
        print(f"     {i}. Type: {enrich['type']}")
        if enrich['type'] == 'static':
            print(f"        Field: {enrich['field']}")
            print(f"        Value: {enrich['value']}")
        elif enrich['type'] == 'lookup':
            print(f"        Field: {enrich['field']}")
            print(f"        Lookup Table: {enrich['lookup_table']}")
        else:
            print(f"        Details: {enrich}")
    
    print(f"\n4. OUTPUT CONFIGURATION:")
    output_config = pipeline['output_config']
    print(f"   Destinations: {len(output_config['destinations'])}")
    
    for i, dest in enumerate(output_config['destinations'], 1):
        print(f"\n   Destination {i}:")
        print(f"     Type: {dest['type']}")
        if dest['type'] == 'webhook':
            print(f"     URL: {dest['url']}")
            print(f"     Method: {dest['method']}")
            print(f"     Headers: {dest.get('headers', {})}")
            print(f"     Batch Size: {dest.get('batch_size', 'N/A')}")
        elif dest['type'] == 'file':
            print(f"     File Path: {dest['file_path']}")
            print(f"     Format: {dest['format']}")
        elif dest['type'] == 'database':
            print(f"     Table: {dest.get('table', 'N/A')}")
            print(f"     Connection: {dest.get('connection', 'N/A')}")
        else:
            print(f"     Details: {dest}")
    
    print(f"\n5. AVAILABLE CONFIGURATION OPTIONS:")
    print(f"\n   INPUT FORMATS:")
    print(f"     - json: JSON objects or arrays")
    print(f"     - csv: Comma-separated values")
    print(f"     - log: Raw log lines")
    
    print(f"\n   FILTER OPERATORS:")
    print(f"     - equals: Exact match")
    print(f"     - contains: Substring match")
    print(f"     - regex: Regular expression match")
    print(f"     - gt: Greater than")
    print(f"     - lt: Less than")
    print(f"     - gte: Greater than or equal")
    print(f"     - lte: Less than or equal")
    
    print(f"\n   TRANSFORMATION TYPES:")
    print(f"     - rename: Rename field")
    print(f"     - extract: Extract data using regex")
    print(f"     - format: Format field (uppercase, lowercase, etc.)")
    print(f"     - split: Split field into multiple fields")
    print(f"     - concat: Concatenate fields")
    
    print(f"\n   ENRICHMENT TYPES:")
    print(f"     - static: Add static value")
    print(f"     - lookup: Lookup table mapping")
    print(f"     - timestamp: Add current timestamp")
    print(f"     - uuid: Add unique identifier")
    
    print(f"\n   OUTPUT DESTINATIONS:")
    print(f"     - webhook: HTTP POST to external API")
    print(f"     - file: Save to file (JSON, CSV)")
    print(f"     - database: Store in database table")
    print(f"     - kafka: Send to Kafka topic")
    print(f"     - s3: Upload to AWS S3")
    
    print(f"\n6. EXAMPLE DATA FLOW:")
    
    # Show example input
    example_input = {
        "timestamp": "2024-01-01T10:00:00Z",
        "ip": "192.168.1.100",
        "method": "GET",
        "path": "/products/laptops",
        "status": "200",
        "response_time": 150,
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    }
    
    print(f"\n   INPUT DATA:")
    print(json.dumps(example_input, indent=4))
    
    print(f"\n   PROCESSING STEPS:")
    print(f"     1. FILTER: status = '200' (KEPT)")
    print(f"     2. FILTER: method = 'GET' (KEPT)")
    print(f"     3. TRANSFORM: ip -> client_ip")
    print(f"     4. TRANSFORM: timestamp -> request_time")
    print(f"     5. TRANSFORM: method -> METHOD (uppercase)")
    print(f"     6. TRANSFORM: path -> category (extract 'products')")
    print(f"     7. ENRICH: environment = 'production'")
    print(f"     8. ENRICH: data_source = 'web_server'")
    print(f"     9. ENRICH: status = 'success' (lookup)")
    
    # Show expected output
    expected_output = {
        "request_time": "2024-01-01T10:00:00Z",
        "client_ip": "192.168.1.100",
        "METHOD": "GET",
        "path": "/products/laptops",
        "category": "products",
        "status": "success",
        "response_time": 150,
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        "environment": "production",
        "data_source": "web_server"
    }
    
    print(f"\n   OUTPUT DATA:")
    print(json.dumps(expected_output, indent=4))
    
    print(f"\n   ROUTING:")
    for dest in output_config['destinations']:
        if dest['type'] == 'webhook':
            print(f"     - Sent to: {dest['url']} via HTTP POST")
        elif dest['type'] == 'file':
            print(f"     - Saved to: {dest['file_path']}")
    
    print(f"\n" + "=" * 70)
    print("CONFIGURATION EXPLORER COMPLETE!")
    print("=" * 70)

if __name__ == "__main__":
    explore_configurations()
