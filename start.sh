#!/bin/bash

# LogFlow Startup Script
echo "🚀 Starting LogFlow - Intelligent Log Processing Platform"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs
mkdir -p uploads

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📋 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please update .env with your configuration before running again."
fi

# Build and start services
echo "🔨 Building and starting services..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service health
echo "🔍 Checking service health..."

# Check API
if curl -s http://localhost:8000/health > /dev/null; then
    echo "✅ API is running at http://localhost:8000"
else
    echo "❌ API is not responding"
fi

# Check Flower
if curl -s http://localhost:5555 > /dev/null; then
    echo "✅ Flower (Celery monitoring) is running at http://localhost:5555"
else
    echo "❌ Flower is not responding"
fi

# Check Database
if docker-compose exec -T db pg_isready -U logflow > /dev/null 2>&1; then
    echo "✅ Database is running"
else
    echo "❌ Database is not responding"
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis is running"
else
    echo "❌ Redis is not responding"
fi

echo ""
echo "🎉 LogFlow is ready!"
echo ""
echo "📚 Quick Start:"
echo "  1. Visit http://localhost:8000/docs for API documentation"
echo "  2. Visit http://localhost:5555 for Celery monitoring"
echo "  3. Register a user: POST /api/v1/auth/register"
echo "  4. Create a pipeline: POST /api/v1/pipelines/"
echo "  5. Ingest data: POST /api/v1/ingestion/ingest/{pipeline_id}"
echo ""
echo "📖 For more information, see README.md"
echo ""
echo "🛑 To stop: docker-compose down"

