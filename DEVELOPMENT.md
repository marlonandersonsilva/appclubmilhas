# Development Environment Setup

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **Docker**: v20.10 or higher
- **Docker Compose**: v1.29 or higher
- **Git**: v2.30 or higher
- **Recommended IDE**: Visual Studio Code with TypeScript support

## Local Environment Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd airline-miles-agency-platform
```

### 2. Install Dependencies
```bash
npm install
```

This installs dependencies for all workspace packages (services and shared libraries).

### 3. Environment Configuration

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your local configuration:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=airline_miles_db
DB_USER=admin
DB_PASSWORD=password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Kafka
KAFKA_BROKERS=localhost:9092

# Service URLs
MILES_SERVICE_URL=http://localhost:3001
BOOKING_SERVICE_URL=http://localhost:3002
AIRLINE_SERVICE_URL=http://localhost:3003
AGENCY_SERVICE_URL=http://localhost:3004

# Logging
LOG_LEVEL=debug
NODE_ENV=development
```

### 4. Start Infrastructure Services

Using Docker Compose to start all infrastructure services:

```bash
npm run docker:up
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Kafka (port 9092)
- Zookeeper (port 2181)
- Prometheus (port 9090)
- Grafana (port 3000)
- Jaeger (port 16686)

**Note**: The first startup may take 2-3 minutes for all services to be ready.

### 5. Initialize Database

```bash
# Run migrations
npm run migrate

# Seed test data
npm run seed:dev
```

### 6. Run Services

Option A: Run all services in development mode:
```bash
npm run dev
```

Option B: Run individual services:
```bash
# Terminal 1 - API Gateway
cd services/api-gateway && npm run dev

# Terminal 2 - Miles Service
cd services/miles-service && npm run dev

# Terminal 3 - Booking Service
cd services/booking-service && npm run dev

# Terminal 4 - Airline Integration Service
cd services/airline-integration-service && npm run dev

# Terminal 5 - Agency Service
cd services/agency-service && npm run dev
```

## Development Workflow

### Code Style

The project uses TypeScript with strict type checking. Configuration:
- ESLint for code style
- Prettier for formatting
- Pre-commit hooks for validation

### Building

Build all services and libraries:
```bash
npm run build
```

Build specific service:
```bash
cd services/miles-service && npm run build
```

### Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm test -- --coverage
```

Test specific service:
```bash
cd services/miles-service && npm test
```

### Linting

Lint all files:
```bash
npm run lint
```

Fix linting issues automatically:
```bash
npm run lint -- --fix
```

### Type Checking

Check types without building:
```bash
npm run type-check --workspaces
```

## Debugging

### VS Code Debug Configuration

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Miles Service",
      "program": "${workspaceFolder}/services/miles-service/dist/index.js",
      "preLaunchTask": "npm: build",
      "outFiles": ["${workspaceFolder}/services/miles-service/dist/**/*.js"],
      "cwd": "${workspaceFolder}/services/miles-service"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Booking Service",
      "program": "${workspaceFolder}/services/booking-service/dist/index.js",
      "preLaunchTask": "npm: build",
      "outFiles": ["${workspaceFolder}/services/booking-service/dist/**/*.js"],
      "cwd": "${workspaceFolder}/services/booking-service"
    }
  ]
}
```

### Using Logs and Traces

- **Logs**: Check stdout/stderr from running services
- **Metrics**: Visit http://localhost:9090 (Prometheus)
- **Grafana Dashboards**: http://localhost:3000 (user: admin, password: admin)
- **Distributed Traces**: http://localhost:16686 (Jaeger)

## Service Ports

| Service | Port | Health Check |
|---------|------|--------------|
| API Gateway | 3000 | GET /health |
| Miles Service | 3001 | GET /health |
| Booking Service | 3002 | GET /health |
| Airline Integration Service | 3003 | GET /health |
| Agency Service | 3004 | GET /health |
| Prometheus | 9090 | / |
| Grafana | 3000 | / |
| Jaeger UI | 16686 | / |

## Database

### PostgreSQL Commands

```bash
# Connect to database
psql -h localhost -U admin -d airline_miles_db

# Run migrations
npm run migrate:up

# Rollback migration
npm run migrate:down

# Create migration
npm run migrate:create -- create_table_name
```

### Redis Commands

```bash
# Connect to Redis CLI
redis-cli -h localhost -p 6379

# Check connection
ping

# Flush database (dev only)
FLUSHDB
```

## Kafka

### Kafka Commands

```bash
# Create topic
kafka-topics --bootstrap-server localhost:9092 --create --topic <topic-name>

# List topics
kafka-topics --bootstrap-server localhost:9092 --list

# Describe topic
kafka-topics --bootstrap-server localhost:9092 --describe --topic <topic-name>

# Produce message
kafka-console-producer --broker-list localhost:9092 --topic <topic-name>

# Consume messages
kafka-console-consumer --bootstrap-server localhost:9092 --topic <topic-name> --from-beginning
```

## API Testing

### Using cURL

```bash
# Health check
curl http://localhost:3000/health

# Create agency
curl -X POST http://localhost:3000/api/agencies \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Agency"}'
```

### Using Postman

Import the Postman collection from `docs/postman-collection.json`.

### Using API Documentation

Generated API documentation available at:
- Swagger UI: http://localhost:3000/api/docs
- OpenAPI spec: http://localhost:3000/api/openapi.json

## Common Issues

### Services won't start
- Check if ports are already in use: `lsof -i :<port>`
- Ensure Docker services are running: `docker ps`

### Database connection errors
- Verify PostgreSQL is running and accessible
- Check DB credentials in `.env`
- Ensure database exists: `createdb airline_miles_db`

### Redis connection errors
- Verify Redis is running: `redis-cli ping`
- Check Redis port 6379 is accessible

### Kafka connection errors
- Verify Kafka and Zookeeper are running
- Check logs: `docker-compose logs kafka`

## Cleanup

Stop and remove containers:
```bash
npm run docker:down
```

Full cleanup (including volumes):
```bash
docker-compose down -v
```

## Additional Resources

- [API Documentation](./docs/API.md)
- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE.md)
- [OpenSpec Change Documentation](./openspec/changes/airline-miles-agency-system/)

## Getting Help

For development questions:
1. Check existing documentation
2. Search GitHub issues
3. Ask in team Slack channel
4. Create a new issue with detailed information
