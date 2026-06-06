## ADDED Requirements

### Requirement: Track customer miles balance
The system SHALL maintain an accurate miles balance for each customer across each airline loyalty program they are enrolled in.

#### Scenario: View current miles balance
- **WHEN** agency staff requests a customer's miles balance for a specific airline program
- **THEN** system returns the current balance, program name, and last sync timestamp

#### Scenario: Balance reflects recent transactions
- **WHEN** miles are redeemed or credited to a customer account
- **THEN** the balance is updated immediately and reflects the transaction

### Requirement: Record miles transactions with audit trail
The system SHALL log every miles transaction (redemption, credit, expiration, adjustment) with timestamp, reason, and airline confirmation reference.

#### Scenario: Log miles redemption
- **WHEN** customer books a ticket using miles
- **THEN** system records transaction: customer ID, airline, miles amount, ticket confirmation, and agency ID

#### Scenario: Log miles expiration
- **WHEN** miles expire in a loyalty program
- **THEN** system records expiration event with effective date and reason

#### Scenario: Audit trail is immutable
- **WHEN** staff attempts to modify a transaction record
- **THEN** system prevents modification and logs access attempt

### Requirement: Support multiple airline loyalty programs per customer
The system SHALL allow a customer to have enrolled accounts in multiple airline loyalty programs simultaneously.

#### Scenario: Link customer to multiple airline programs
- **WHEN** agency staff adds a customer to TAM, United, and Azul programs
- **THEN** system creates separate loyalty accounts and tracks each program independently

#### Scenario: Balance visibility across programs
- **WHEN** staff requests customer dashboard
- **THEN** system displays miles balance for each loyalty program in a single view

### Requirement: Miles expiration tracking and alerts
The system SHALL track miles expiration dates and alert agencies and customers before expiration occurs.

#### Scenario: Alert for expiring miles
- **WHEN** miles will expire within 30 days
- **THEN** system flags the account with alert and includes expiration date

#### Scenario: Customer receives expiration notification
- **WHEN** miles reach 30-day-to-expiration threshold
- **THEN** notification is sent to customer email and in-app inbox

### Requirement: Miles balance reconciliation
The system SHALL perform periodic reconciliation with airline loyalty program APIs to detect and flag discrepancies.

#### Scenario: Nightly reconciliation sync
- **WHEN** scheduled reconciliation runs (daily at 2 AM UTC)
- **THEN** system queries airline APIs and compares returned balance to internal ledger

#### Scenario: Discrepancy detection
- **WHEN** internal balance differs from airline API balance by more than 1%
- **THEN** system logs discrepancy, freezes miles for that program, and alerts agency admin

#### Scenario: Manual reconciliation trigger
- **WHEN** agency staff initiates manual miles sync for a customer
- **THEN** system immediately fetches current balance from airline API and updates records
