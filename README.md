# LogFlow - Intelligent Log Processing Platform

A scalable Python-based log processing platform similar to Cribl, built with FastAPI, Celery, and PostgreSQL.

## 🚀 Features

- **Universal Data Ingestion**: HTTP API, file uploads, and multiple data formats
- **Smart Processing**: Auto-detection, filtering, transformation, and enrichment
- **Multi-Destination Routing**: Database, webhooks, files, and Kafka
- **Real-time Processing**: Asynchronous task processing with Celery
- **User Management**: Authentication and authorization
- **Monitoring**: Built-in metrics and job tracking

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   FastAPI API   │    │   Celery Worker  │    │   PostgreSQL    │
│   (Port 8000)   │───▶│   (Background)  │───▶│   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React UI      │    │     Redis        │    │   Data Storage  │
│   (Frontend)    │    │  (Message Queue) │    │   (Files/DB)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

- **Backend**: FastAPI, Python 3.11+
- **Database**: PostgreSQL
- **Message Queue**: Redis
- **Task Processing**: Celery
- **Authentication**: JWT tokens
- **Containerization**: Docker & Docker Compose
- **Monitoring**: Flower (Celery monitoring)

## 📦 Installation

### Prerequisites

- Docker and Docker Compose
- Python 3.11+ (for local development)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LogParser
   ```

2. **Start the services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - API Documentation: http://localhost:8000/docs
   - Flower (Celery monitoring): http://localhost:5555
   - Database: localhost:5432

### Local Development

1. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Run database migrations**
   ```bash
   alembic upgrade head
   ```

4. **Start the development server**
   ```bash
   uvicorn app.main:app --reload
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Application
APP_NAME=LogFlow
DEBUG=True
SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=postgresql://logflow:logflow@localhost:5432/logflow

# Redis
REDIS_URL=redis://localhost:6379/0

# Celery
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0

# Security
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## 📚 API Usage

### Authentication

1. **Register a user**
   ```bash
   curl -X POST "http://localhost:8000/api/v1/auth/register" \
        -H "Content-Type: application/json" \
        -d '{"email": "user@example.com", "username": "user", "password": "password"}'
   ```

2. **Login**
   ```bash
   curl -X POST "http://localhost:8000/api/v1/auth/login" \
        -H "Content-Type: application/x-www-form-urlencoded" \
        -d "username=user&password=password"
   ```

### Create a Pipeline

```bash
curl -X POST "http://localhost:8000/api/v1/pipelines/" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Web Logs Pipeline",
       "description": "Process web server logs",
       "input_config": {"format": "json"},
       "processing_config": {
         "filters": [{"field": "status", "operator": "equals", "value": "200"}],
         "transformations": [{"type": "rename", "from": "ip", "to": "client_ip"}]
       },
       "output_config": {
         "destinations": [{"type": "webhook", "url": "https://api.example.com/logs"}]
       }
     }'
```

### Ingest Data

```bash
curl -X POST "http://localhost:8000/api/v1/ingestion/ingest/1" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "data": "{\"timestamp\": \"2024-01-01T10:00:00Z\", \"ip\": \"192.168.1.1\", \"status\": \"200\"}",
       "format": "json"
     }'
```

## 🔄 Data Processing Flow

1. **Ingestion**: Data arrives via API or file upload
2. **Queue**: Data is queued in Redis for processing
3. **Processing**: Celery workers process data according to pipeline rules
4. **Transformation**: Apply filters, transformations, and enrichments
5. **Routing**: Send processed data to configured destinations
6. **Monitoring**: Track job status and metrics

## 📊 Monitoring

- **Job Status**: Track processing jobs in real-time
- **Metrics**: Built-in Prometheus metrics
- **Logs**: Structured logging with JSON format
- **Flower**: Celery task monitoring dashboard

## 🚀 Deployment

### Production Deployment

1. **Update configuration**
   ```bash
   # Set production environment variables
   export DEBUG=False
   export SECRET_KEY=your-production-secret-key
   ```

2. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Set up reverse proxy** (Nginx recommended)
4. **Configure SSL certificates**
5. **Set up monitoring and alerting**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

- Documentation: [API Docs](http://localhost:8000/docs)
- Issues: GitHub Issues
- Discussions: GitHub Discussions

## 🔮 Roadmap

- [ ] Advanced data transformations
- [ ] Real-time streaming processing
- [ ] Machine learning integration
- [ ] Multi-tenant support
- [ ] Advanced monitoring and alerting
- [ ] Data lake integrations
- [ ] Custom plugin system

