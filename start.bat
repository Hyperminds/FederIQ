@echo off
REM LogFlow Startup Script for Windows

echo 🚀 Starting LogFlow - Intelligent Log Processing Platform

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Create necessary directories
echo 📁 Creating directories...
if not exist logs mkdir logs
if not exist uploads mkdir uploads

REM Copy environment file if it doesn't exist
if not exist .env (
    echo 📋 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please update .env with your configuration before running again.
)

REM Build and start services
echo 🔨 Building and starting services...
docker-compose up --build -d

REM Wait for services to be ready
echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check service health
echo 🔍 Checking service health...

REM Check API
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ API is running at http://localhost:8000
) else (
    echo ❌ API is not responding
)

REM Check Flower
curl -s http://localhost:5555 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Flower (Celery monitoring) is running at http://localhost:5555
) else (
    echo ❌ Flower is not responding
)

echo.
echo 🎉 LogFlow is ready!
echo.
echo 📚 Quick Start:
echo   1. Visit http://localhost:8000/docs for API documentation
echo   2. Visit http://localhost:5555 for Celery monitoring
echo   3. Register a user: POST /api/v1/auth/register
echo   4. Create a pipeline: POST /api/v1/pipelines/
echo   5. Ingest data: POST /api/v1/ingestion/ingest/{pipeline_id}
echo.
echo 📖 For more information, see README.md
echo.
echo 🛑 To stop: docker-compose down
pause

