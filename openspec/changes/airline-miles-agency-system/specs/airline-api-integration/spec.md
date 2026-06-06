## ADDED Requirements

### Requirement: Real-time flight search across airlines
The system SHALL provide flight search capability that queries integrated airline APIs for availability, pricing, and route information.

#### Scenario: Search flights by route and date
- **WHEN** user searches for flights from São Paulo (GRU) to Rio de Janeiro (SDU) on a specific date
- **THEN** system queries integrated airline APIs and returns available flights within 2 seconds

#### Scenario: Include both cash and miles pricing
- **WHEN** flight search is performed
- **THEN** results include cash price in BRL and equivalent miles cost for the customer

#### Scenario: Handle API timeouts gracefully
- **WHEN** an airline API times out during search
- **THEN** system returns results from available airlines without blocking on the timed-out provider

### Requirement: Fetch real-time pricing and availability
The system SHALL retrieve current pricing, seat availability, and dynamic pricing information from airline APIs.

#### Scenario: Get seat availability for a flight
- **WHEN** user selects a flight to view details
- **THEN** system queries airline API for available seats by cabin class (economy, business, first)

#### Scenario: Detect fare changes
- **WHEN** pricing data is queried twice within 5 minutes for the same route
- **THEN** system compares prices and alerts agency if fare has decreased significantly (>5%)

#### Scenario: Cache pricing data appropriately
- **WHEN** same route is searched multiple times within 2 minutes
- **THEN** system returns cached pricing instead of querying API again

### Requirement: Support multiple airline API standards
The system SHALL maintain adapters for different airline API protocols (IATA NDC, EDIFACT, REST endpoints).

#### Scenario: Integrate IATA NDC airline (modern API)
- **WHEN** airline provides IATA NDC endpoint
- **THEN** system uses NDC adapter to normalize responses to internal data model

#### Scenario: Integrate legacy SOAP airline
- **WHEN** airline provides only SOAP-based booking API
- **THEN** system uses SOAP adapter to translate requests/responses

#### Scenario: Seamless airline switching
- **WHEN** airline upgrades from SOAP to NDC API
- **THEN** system can switch adapters without frontend or booking logic changes

### Requirement: Handle airline API errors and rate limiting
The system SHALL gracefully handle rate limits, timeouts, and errors from airline APIs.

#### Scenario: Respect rate limits
- **WHEN** airline API returns 429 Too Many Requests
- **THEN** system backs off requests for that airline and uses cached data until rate limit resets

#### Scenario: Retry failed API calls
- **WHEN** airline API returns a 500 error
- **THEN** system retries up to 3 times with exponential backoff (1s, 2s, 4s)

#### Scenario: Circuit breaker prevents cascade failure
- **WHEN** airline API has >50% failure rate over 5 minutes
- **THEN** system opens circuit breaker, returns cached data, and stops querying that airline until health improves

### Requirement: Webhook-based availability updates
The system SHALL subscribe to airline webhooks for real-time seat and price updates when available.

#### Scenario: Receive seat availability webhook
- **WHEN** airline sends webhook notification of seat availability change
- **THEN** system updates cache and invalidates stale search results in real-time

#### Scenario: Process flight status change notification
- **WHEN** airline sends webhook for flight delay or cancellation
- **WHEN** system notifies affected bookings and offers rebooking options
- **THEN** notifications are sent to customers immediately

### Requirement: Validate airline credentials and access
The system SHALL securely store and validate credentials for airline API access.

#### Scenario: Store airline API keys securely
- **WHEN** agency administrator configures airline API credentials
- **THEN** system encrypts credentials using AES-256 and stores in secure vault

#### Scenario: Validate API access on configuration
- **WHEN** credentials are provided for a new airline API
- **THEN** system makes a test call to verify credentials are valid before saving
