## ADDED Requirements

### Requirement: Create flight booking using miles
The system SHALL allow booking a flight using customer miles with integrated airline reservation.

#### Scenario: Complete miles booking
- **WHEN** customer selects a flight and confirms booking using miles
- **THEN** system reserves seats with airline, deducts miles, and generates confirmation number

#### Scenario: Verify miles sufficiency
- **WHEN** customer attempts to book using miles
- **THEN** system checks if customer has sufficient miles balance and prevents booking if insufficient

#### Scenario: Booking confirmation delivery
- **WHEN** miles booking is completed
- **THEN** system generates confirmation email with ticket details, itinerary, and airline confirmation number

### Requirement: Modify existing bookings
The system SHALL allow modification of existing tickets (seat changes, date changes, passenger details).

#### Scenario: Change seat assignment
- **WHEN** customer requests seat change for an existing booking
- **THEN** system queries airline for available seats and applies change

#### Scenario: Change flight date
- **WHEN** customer requests date change with price difference
- **THEN** system calculates miles or cash difference and presents to customer for approval

#### Scenario: Prevent invalid modifications
- **WHEN** customer attempts to change booking for a flight that departs in <6 hours
- **THEN** system prevents change and displays airline's modification policy

### Requirement: Cancel bookings and process refunds
The system SHALL manage booking cancellations and refund/miles credit processing.

#### Scenario: Cancel booking and refund miles
- **WHEN** customer cancels a miles booking
- **THEN** system cancels airline reservation and credits miles back to customer account

#### Scenario: Apply cancellation fees
- **WHEN** cancellation occurs within restricted timeframe
- **THEN** system deducts airline cancellation fees from refunded amount and displays to customer

#### Scenario: Cancel cash booking
- **WHEN** customer cancels cash-paid booking
- **THEN** system cancels airline reservation and initiates refund to payment method

### Requirement: Manage multi-leg and connecting flight bookings
The system SHALL support complex itineraries with multiple legs and connection handling.

#### Scenario: Book round-trip itinerary
- **WHEN** customer books a round-trip (outbound + return) using miles
- **THEN** system reserves both legs atomically and provides single confirmation

#### Scenario: Handle flight cancellation in multi-leg booking
- **WHEN** one leg of multi-leg booking is cancelled by airline
- **THEN** system offers rebooking options for entire itinerary or cancellation

#### Scenario: Manage layover and connection details
- **WHEN** itinerary includes connections
- **THEN** system displays connection time, baggage handling, and risk warnings

### Requirement: Track booking status and history
The system SHALL maintain comprehensive booking records with full status tracking and change history.

#### Scenario: View booking status
- **WHEN** customer views their booking
- **THEN** system displays current status: confirmed, checked-in, completed, or cancelled

#### Scenario: View booking change history
- **WHEN** customer reviews booking details
- **THEN** system displays timeline of all changes with timestamps and modification type

#### Scenario: Search bookings by criteria
- **WHEN** agency staff searches for customer bookings
- **THEN** system returns bookings filtered by date range, status, or airline

### Requirement: Handle special service requests
The system SHALL support special requests like meal preferences, seat type, and accessibility needs.

#### Scenario: Request wheelchair assistance
- **WHEN** customer selects accessibility requirement during booking
- **THEN** system communicates requirement to airline and confirms in booking

#### Scenario: Request specific meal type
- **WHEN** customer selects meal preference (vegetarian, kosher, etc.)
- **THEN** system includes preference in airline reservation and displays confirmation

#### Scenario: Request unaccompanied minor service
- **WHEN** minor traveling alone requires airline assistance
- **THEN** system flags booking and passes required information to airline service desk

### Requirement: Enforce airline policies and restrictions
The system SHALL enforce airline-specific policies, rules, and restrictions on bookings.

#### Scenario: Apply baggage restrictions
- **WHEN** customer books on budget airline with restricted baggage
- **THEN** system displays baggage limit, prevents exceeding limits, and offers paid baggage products

#### Scenario: Enforce passenger ID requirements
- **WHEN** international booking requires passport
- **THEN** system prompts for passenger document information and validates format

#### Scenario: Block restricted routes
- **WHEN** customer attempts to book on a route the airline restricts
- **THEN** system prevents booking and displays reason with alternative options
