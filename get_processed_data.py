import requests
import json
import os
from dotenv import load_dotenv
import psycopg2

# Load environment variables
load_dotenv()

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000/api/v1")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_NAME = os.getenv("POSTGRES_DB", "logflow")
DB_USER = os.getenv("POSTGRES_USER", "logflow")
DB_PASSWORD = os.getenv("POSTGRES_PASSWORD", "logflow")

def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD
    )

def get_processed_data():
    """Get processed data from database"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Query processed data
        cur.execute("""
            SELECT id, pipeline_id, job_id, data, timestamp, client_ip, method, 
                   status, path, response_time, environment, data_source, category, 
                   processed_at, created_at 
            FROM processed_data 
            ORDER BY processed_at DESC 
            LIMIT 50
        """)
        
        records = cur.fetchall()
        
        # Convert to list of dictionaries
        processed_records = []
        for record in records:
            processed_records.append({
                "id": record[0],
                "pipeline_id": record[1],
                "job_id": record[2],
                "data": record[3],  # JSON data
                "timestamp": record[4].isoformat() if record[4] else None,
                "client_ip": record[5],
                "method": record[6],
                "status": record[7],
                "path": record[8],
                "response_time": record[9],
                "environment": record[10],
                "data_source": record[11],
                "category": record[12],
                "processed_at": record[13].isoformat(),
                "created_at": record[14].isoformat()
            })
        
        cur.close()
        conn.close()
        
        return processed_records
        
    except Exception as e:
        print(f"Error fetching processed data: {e}")
        return []

if __name__ == "__main__":
    records = get_processed_data()
    print(f"Found {len(records)} processed records")
    if records:
        print("Sample record:")
        print(json.dumps(records[0], indent=2))




