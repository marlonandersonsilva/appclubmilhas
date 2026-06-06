# Airline Miles Agency Platform

A microservices-based platform for managing airline miles redemptions and flight bookings for travel agencies.

## Project Structure

```
airline-miles-agency-platform/
├── services/
│   ├── miles-service/          # Miles management and tracking service
│   ├── booking-service/        # Flight booking workflow service
│   ├── airline-integration-service/  # Airline API integration adapters
│   ├── agency-service/         # Multi-tenant agency management
│   └── api-gateway/            # API Gateway for request routing
├── shared/
│   ├── libs/                   # Shared libraries and utilities
│   ├── infrastructure/         # Infrastructure code (Docker, K8s)
│   └── migrations/             # Database migrations
├── deployments/                # Deployment configurations
├── openspec/                   # OpenSpec change documentation
└── package.json                # Root workspace configuration
```

## Services

### Miles Service (Port 3001)
Manages and tracks customer airline miles across multiple loyalty programs.
- Balance tracking and transactions
- Miles expiration detection
- Audit trail logging
- Integration with airline reconciliation APIs

### Booking Service (Port 3002)
Handles flight booking workflow using saga pattern.
- Booking creation, modification, cancellation
- Multi-leg and connecting flight support
- Seat reservation and selection
- Confirmation number generation
- Dead letter queue for failed bookings

### Airline Integration Service (Port 3003)
Real-time integration with airline APIs.
- Adapter pattern for different airline API types (IATA NDC, SOAP/legacy)
- Flight search and pricing
- Seat availability and inventory
- Circuit breaker for reliability
- Rate limiting per airline
- Credential management and encryption

### Agency Service (Port 3004)
Multi-tenant support for travel agencies.
- Agency creation and configuration
- Role-based access control (RBAC)
- Staff user management
- Commission tracking and invoicing
- Reporting and analytics endpoints

### API Gateway (Port 3000)
Central entry point for all requests.
- Request routing to appropriate microservices
- Authentication and authorization
- Rate limiting
- Request/response logging

## Development Setup

### Prerequisites
- Node.js >= 18.0.0
- npm >= 8.0.0
- Docker and Docker Compose
- PostgreSQL
- Redis
- Kafka

### Installation

1. Clone the repository
2. Copy `.env.example` to `.env` and update configuration
3. Install dependencies:
   ```bash
   npm install
   ```

4. Build all services:
   ```bash
   npm run build
   ```

### Running Services

Start all services with Docker Compose:
```bash
npm run docker:up
```

Or run individual services in development mode:
```bash
npm run dev
```

### Testing

Run tests across all services:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

### Linting

Lint all services:
```bash
npm run lint
```

## Architecture

### Technology Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Caching**: Redis
- **Message Queue**: Kafka
- **API Pattern**: REST
- **Deployment**: Docker, Kubernetes

### Design Patterns
- Microservices architecture
- API Gateway pattern
- Saga pattern for distributed transactions
- Circuit breaker for reliability
- Adapter pattern for airline APIs
- Event-driven architecture

### Key Features
- Multi-tenant data isolation
- Real-time flight search and pricing
- Intelligent booking recommendations
- Comprehensive audit logging
- High availability and fault tolerance

## Documentation

See the `openspec/` directory for detailed specification documents including:
- System proposal
- Architecture design
- Service specifications
- Implementation tasks

## Contributing

See CONTRIBUTING.md for guidelines on code style, testing, and submission procedures.

## License

Proprietary - All rights reserved
