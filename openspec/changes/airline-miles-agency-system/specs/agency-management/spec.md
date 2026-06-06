## ADDED Requirements

### Requirement: Multi-tenant agency isolation
The system SHALL ensure complete data isolation between agencies—each agency operates independently with no visibility into other agencies' data.

#### Scenario: Agency A cannot access Agency B data
- **WHEN** staff from Agency A logs in
- **THEN** system returns only Agency A's customers, bookings, and transactions

#### Scenario: Database-level isolation enforcement
- **WHEN** a query is executed
- **THEN** system automatically filters results by agency ID at database layer

#### Scenario: Audit access by agency
- **WHEN** agency data is queried
- **THEN** system logs access including user ID, timestamp, and data accessed

### Requirement: Create and manage agency accounts
The system SHALL allow platform administrators to create agency accounts and manage agency settings.

#### Scenario: Create new agency account
- **WHEN** platform admin provides agency name, contact info, and primary contact
- **THEN** system creates agency account with unique ID, admin user, and default settings

#### Scenario: Configure agency profile
- **WHEN** agency admin updates agency information
- **THEN** system saves logo, contact details, business registration, and tax ID

#### Scenario: Enable/disable agency
- **WHEN** platform admin disables an agency
- **THEN** system prevents all logins and bookings for that agency and logs reason

### Requirement: Manage agency staff and roles
The system SHALL support role-based access control for agency staff with granular permissions.

#### Scenario: Define agency roles
- **WHEN** agency admin sets up staff roles
- **THEN** system offers predefined roles: Admin, Booking Agent, Customer Service, Finance

#### Scenario: Assign staff to role
- **WHEN** agency admin adds a new employee
- **THEN** system creates user account, assigns role, and sends activation email

#### Scenario: Enforce role-based permissions
- **WHEN** booking agent attempts to access finance reports
- **THEN** system prevents access and logs unauthorized access attempt

#### Scenario: Allow custom role creation
- **WHEN** agency requires custom role with specific permissions
- **THEN** system allows admin to define custom role with selected capabilities

### Requirement: Agency commission and payment management
The system SHALL track agency commissions, fees, and enable payment processing.

#### Scenario: Track agency earnings
- **WHEN** bookings are completed through an agency
- **THEN** system calculates and accrues commissions based on configured commission structure

#### Scenario: Generate agency invoice
- **WHEN** agency requests monthly invoice
- **THEN** system generates detailed invoice with booking breakdown, commissions, and fees

#### Scenario: Process agency payment
- **WHEN** platform initiates payout to agency
- **THEN** system processes payment to configured bank account and generates receipt

#### Scenario: Configure commission tiers
- **WHEN** agency admin sets up commission structure
- **THEN** system allows percentage commission, per-booking fees, or tiered structure

### Requirement: Agency onboarding workflow
The system SHALL provide structured onboarding for new agencies including training and configuration.

#### Scenario: Onboarding checklist
- **WHEN** new agency is created
- **THEN** system generates onboarding checklist: complete profile, add staff, configure airlines, process first booking

#### Scenario: Training resource access
- **WHEN** agency completes onboarding steps
- **THEN** system provides access to documentation, video tutorials, and support contact

#### Scenario: Go-live approval
- **WHEN** agency completes all onboarding steps
- **THEN** platform admin reviews and approves agency for production use

### Requirement: Agency branding customization
The system SHALL allow agencies to customize branding in their customer-facing interfaces.

#### Scenario: Upload agency logo
- **WHEN** agency admin uploads logo
- **THEN** system displays logo on customer booking pages, confirmations, and communications

#### Scenario: Customize email templates
- **WHEN** agency admin customizes booking confirmation email template
- **THEN** system uses custom template for all customer emails from that agency

#### Scenario: Configure color scheme
- **WHEN** agency admin sets brand colors
- **THEN** system applies colors to web interface, matching agency brand identity

### Requirement: Agency reporting and analytics
The system SHALL provide agencies with booking reports, performance metrics, and customer analytics.

#### Scenario: Generate booking report
- **WHEN** agency staff requests booking report for a date range
- **THEN** system returns list of bookings with customer, route, cost, and miles used

#### Scenario: View revenue dashboard
- **WHEN** agency admin views dashboard
- **THEN** system displays total bookings, revenue, average booking value, and commission earned

#### Scenario: Export reports
- **WHEN** agency staff exports report
- **THEN** system generates CSV or PDF file with requested data

### Requirement: Manage agency airline partnerships
The system SHALL allow agencies to configure which airlines they partner with and manage credentials.

#### Scenario: Select integrated airlines
- **WHEN** agency admin configures preferred airlines
- **THEN** system shows only those airlines in flight search results for agency customers

#### Scenario: Manage airline credentials per agency
- **WHEN** agency provides API credentials for partner airline
- **THEN** system stores credentials separately per agency and uses for that agency's bookings

#### Scenario: Enable/disable airline for agency
- **WHEN** agency admin temporarily disables an airline
- **THEN** system excludes that airline from searches until re-enabled
