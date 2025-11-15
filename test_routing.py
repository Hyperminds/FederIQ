#!/usr/bin/env python3
"""
Test routing task directly
"""

from app.tasks.log_processing import process_log_data
from app.tasks.data_routing import route_processed_data

print("Testing routing task directly...")

# Test the routing task directly
try:
    result = route_processed_data.delay(12, {"destinations": [{"type": "webhook", "url": "https://httpbin.org/post"}]})
    print(f"Routing task submitted: {result}")
except Exception as e:
    print(f"Error: {e}")

print("Test complete")

