## Context

Currently, travel agencies rely on separate airline booking systems and manual processes to manage miles redemptions. This creates friction: agencies must check multiple airline portals for miles availability, manually compare pricing, and integrate disparate systems. The need for real-time data from airline APIs, miles tracking across programs, and intelligent booking optimization has grown critical as customers increasingly expect better value from their loyalty balances.

This design outlines a microservices-based platform that abstracts airline complexities and provides a unified booking experience with integrated miles management.

## Goals / Non-Goals

**Goals:**
- Unified platform for managing miles across multiple airlines and customer accounts
- Real-time flight search, pricing, and seat availability via airline APIs
- Intelligent booking recommendations comparing miles vs. cash value
- Multi-tenant support for independent travel agencies with isolated data
- Reliable ticket creation, modification, and cancellation workflows
- Event-driven architecture for scalable real-time notifications and async processing
- Minimal latency for flight searches and booking operations (<2 seconds)

**Non-Goals:**
- Payment processing (delegated to payment gateway partner)
- Custom airline loyalty program creation (integrates with existing programs)
- Mobile app development in Phase 1 (web-based only)
- Machine learning-based price prediction (rule-based optimization only)
- Historical data analytics and reporting dashboards

## Decisions

### 1. Microservices Architecture with Service Mesh
**Decision**: Build as loosely-coupled microservices (Miles Service, Booking Service, Airline Integration Service, Agency Service) with synchronous REST/gRPC APIs and async event-driven communication.

**Rationale**: Airline API integrations are inherently unreliable and latency-sensitive. Separating concerns allows independent scaling (airline integration can timeout without blocking booking). Event-driven patterns decouple real-time notifications from booking workflows.

**Alternatives Considered**:
- Monolithic architecture: Simpler to start but tight coupling between airline integration and booking logic creates cascading failures
- Serverless functions: Poor fit for long-lived connections to airline APIs and complex state management

### 2. Caching Layer for Airline Data
**Decision**: Cache flight search results for 5 minutes, pricing for 2 minutes, seat availability for 30 seconds. Use Redis for in-memory cache with cache invalidation via airline webhook subscriptions where available.

**Rationale**: Airline APIs have strict rate limits and latency requirements. Caching reduces API calls by ~70% while keeping data fresh. Cache invalidation via webhooks ensures real-time updates for critical data (seat availability).

**Alternatives Considered**:
- Cache everything for 15+ minutes: Unacceptable stale data for seat availability
- No caching: Would exceed airline API rate limits and create 5-10s booking latency

### 3. Event-Driven Notifications
**Decision**: Use message queue (Kafka/RabbitMQ) to publish booking events. Notification Service subscribes to events and delivers via email, SMS, and in-app notifications asynchronously.

**Rationale**: Decouples notification delivery from booking workflow. Allows retry logic and multiple notification channels without impacting booking performance. Supports future expansion (push notifications, webhooks for external integrations).

**Alternatives Considered**:
- Synchronous email during booking: Would slow bookings if email service is slow. Single point of failure.

### 4. Multi-Tenant Data Isolation
**Decision**: Database-per-tenant isolation at the data layer (separate schemas or databases per agency with shared connection pool). Implement row-level security (RLS) for shared tables (customers, transactions).

**Rationale**: Travel agencies have strict data separation requirements for compliance and security. Schema separation is simplest to audit and enforce. Cheaper than full database isolation for many agencies.

**Alternatives Considered**:
- Row-level security only: Works but harder to audit and migrate agencies
- Separate database per agency: Expensive at scale (100+ agencies), operational overhead

### 5. Airline API Adapter Pattern
**Decision**: Implement airline-specific adapters (interfaces) that normalize responses to internal data models. Support IATA standards (EDIFACT, NDC) through adapters with fallback to legacy APIs.

**Rationale**: Airline APIs vary widely (SOAP vs REST, different data formats). Adapters isolate system from airline-specific quirks. Allows gradual migration to standards-based APIs.

**Alternatives Considered**:
- Direct airline API integration in booking service: Creates tight coupling, hard to add new airlines
- Single generic adapter: Impossible given wide variation in airline systems

### 6. Two-Phase Commit for Booking Transactions
**Decision**: Use choreography-based saga pattern for booking workflow: Booking Service → Airline Integration Service (reserve) → Miles Service (deduct) → Notification Service (notify). Compensating transactions for rollback.

**Rationale**: Booking transactions span multiple services (airline reservation, miles deduction, confirmation). Saga pattern handles failures gracefully. Choreography chosen over orchestration for loose coupling.

**Alternatives Considered**:
- Orchestration with central Booking Coordinator: Adds complexity and potential bottleneck
- Distributed transactions (2PC): Poor performance and not truly ACID across services

## Risks / Trade-offs

### [Risk] Airline API Reliability and Rate Limiting
**Mitigation**: Implement circuit breakers with fallback to cached data. Rate limit requests per airline. Cache aggressively with shorter TTLs for critical data. Provider SLA monitoring and escalation to airline partner.

### [Risk] Miles Balance Discrepancies
**Mitigation**: Audit trail logs all miles transactions with airline airline program confirmation. Nightly reconciliation with airline APIs. Customer dispute resolution workflow with airline escalation.

### [Risk] Saga Compensation Failures
**Mitigation**: Dead letter queue for failed compensations with manual intervention workflow. Monitor compensation latency. Rollback testing as part of deployment.

### [Risk] Latency from Multiple Async Service Calls
**Mitigation**: Aggressive caching, parallel API calls where possible, and circuit breaker fast-fail for slow services. Monitor end-to-end booking latency (<2s target).

### [Risk] Data Privacy and Compliance (PII)
**Mitigation**: Encrypt sensitive data at rest and in transit. Implement GDPR/LGPD right-to-be-forgotten. Audit logging for all data access. Regular security reviews.

## Migration Plan

### Phase 1 (Weeks 1-4): Core Infrastructure
- Set up microservices scaffold, message queue, and Redis caching
- Implement multi-tenant data isolation layer
- Deploy monitoring and logging

### Phase 2 (Weeks 5-8): Airline Integration & Miles Management
- Build airline API adapters for 3 major carriers (implementation prioritized by partner agreement)
- Implement miles tracking and ledger
- Test flight search and pricing

### Phase 3 (Weeks 9-12): Booking Workflow & Dashboard
- Implement booking saga and transaction handling
- Build UI for flight search, pricing comparison, and booking
- Implement notification system

### Phase 4 (Weeks 13+): Agency Management & Optimization
- Multi-agency onboarding, roles, and management
- Intelligent booking recommendations (pricing optimization)
- Performance tuning and load testing

### Rollback Strategy
Maintain feature flags for all new capabilities. If critical issues arise, disable new features and route bookings to manual process with fallback to direct airline booking links.

## Open Questions

- Which airline APIs will be integrated first? (Partnership agreements needed)
- What is the acceptable booking confirmation latency? (Currently targeting <2s)
- Should miles inventory be real-time (live API calls) or eventually consistent (batch reconciliation)?
- What payment gateway partners are approved by agencies?
- Are there regulatory/compliance requirements specific to travel agency operations?
- What is the target launch region? (Affects regulatory scope)
