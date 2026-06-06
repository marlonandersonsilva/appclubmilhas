## ADDED Requirements

### Requirement: Send booking confirmation notifications
The system SHALL send confirmation notifications to customers and agencies upon successful booking.

#### Scenario: Email confirmation immediately after booking
- **WHEN** booking is confirmed
- **THEN** system sends email to customer with confirmation number, itinerary, and airline contact details within 30 seconds

#### Scenario: Agency receives booking notification
- **WHEN** customer completes booking through agency
- **THEN** system notifies agency staff of booking with customer details and booking reference

#### Scenario: Include ticket document if available
- **WHEN** e-ticket is generated
- **THEN** system attaches e-ticket PDF to confirmation email

#### Scenario: Resend confirmation on request
- **WHEN** customer requests to resend confirmation
- **THEN** system sends email again with current booking status

### Requirement: Notify customer of flight changes
The system SHALL alert customers to any changes in their booked flights (delays, cancellations, gate changes).

#### Scenario: Notify of flight delay
- **WHEN** airline provides flight delay notification via API/webhook
- **THEN** system sends email and SMS alert to customer with new departure time and duration

#### Scenario: Notify of flight cancellation
- **WHEN** airline cancels a flight
- **THEN** system immediately notifies customer with rebooking options or refund instructions

#### Scenario: Notify of gate change
- **WHEN** airline updates gate information
- **THEN** system sends alert to customer 24 hours before departure and again 2 hours before

#### Scenario: Notify of schedule change
- **WHEN** airline changes flight departure time significantly (>2 hours)
- **THEN** system sends notification with option to accept change or request rebooking

### Requirement: Notify about miles expiration
The system SHALL alert customers when miles are about to expire and provide redemption reminders.

#### Scenario: Alert 30 days before expiration
- **WHEN** miles will expire within 30 days
- **THEN** system sends notification to customer with miles amount, expiration date, and redemption suggestions

#### Scenario: Alert 7 days before expiration
- **WHEN** miles will expire within 7 days
- **THEN** system sends urgent notification suggesting immediate redemption options

#### Scenario: Allow opting out of expiration alerts
- **WHEN** customer disables expiration notifications
- **THEN** system respects preference and stops sending alerts for that program

### Requirement: Send check-in reminders
The system SHALL send reminders to customers for upcoming flight check-in.

#### Scenario: Check-in reminder 24 hours before
- **WHEN** flight departure is 24 hours away
- **THEN** system sends email reminder with online check-in link and baggage information

#### Scenario: Mobile app check-in notification
- **WHEN** system has push notification permissions
- **THEN** system sends push notification for check-in availability and departure status

#### Scenario: Pre-flight information
- **WHEN** customer receives check-in reminder
- **THEN** notification includes: baggage allowance, special services needed, airport info, and airline contact

### Requirement: Support multiple notification channels
The system SHALL deliver notifications via email, SMS, push notifications, and in-app messages.

#### Scenario: Multi-channel delivery
- **WHEN** critical notification is sent
- **THEN** system sends via multiple channels (email + SMS + push) based on customer preference

#### Scenario: SMS for critical alerts
- **WHEN** flight is cancelled
- **THEN** system prioritizes SMS to ensure immediate notification

#### Scenario: Push notification for bookings
- **WHEN** booking is confirmed
- **THEN** system sends push notification if customer has app installed with booking summary

#### Scenario: In-app message for booking status
- **WHEN** customer logs in
- **THEN** system displays in-app message about booking status or critical updates

### Requirement: Notification preference management
The system SHALL allow customers to control notification frequency, channels, and preferences.

#### Scenario: Configure notification frequency
- **WHEN** customer sets notification preferences
- **THEN** system offers: instant, daily digest, weekly summary, or disable for each notification type

#### Scenario: Select notification channels
- **WHEN** customer manages preferences
- **THEN** system allows selection of: email, SMS, push notification, and in-app for each event type

#### Scenario: Unsubscribe from non-critical notifications
- **WHEN** customer disables certain notification types
- **THEN** system respects preference and stops sending those notifications

#### Scenario: Always deliver critical notifications
- **WHEN** flight is cancelled or delayed
- **THEN** system sends notifications regardless of preferences if critical event occurs

### Requirement: Agency and customer support notifications
The system SHALL notify agencies and support teams of issues requiring attention.

#### Scenario: Notify agency of failed payment
- **WHEN** booking payment fails
- **THEN** system notifies agency staff of payment issue with customer details and retry options

#### Scenario: Alert support of discrepancies
- **WHEN** miles reconciliation finds discrepancy
- **THEN** system alerts support team with details for investigation and customer contact

#### Scenario: Notify of booking errors
- **WHEN** booking fails due to system error
- **THEN** system notifies both customer and agency support with error details and recovery options

#### Scenario: Send agency sales notifications
- **WHEN** agency staff configured for sales alerts
- **THEN** system sends notifications of high-value bookings or milestones (100th booking, monthly revenue target)

### Requirement: Audit and logging of all notifications
The system SHALL maintain complete audit trail of all notifications sent.

#### Scenario: Log all notification events
- **WHEN** notification is sent
- **THEN** system records: recipient, channel, event type, timestamp, and delivery status

#### Scenario: Retrace notification delivery
- **WHEN** customer disputes notification receipt
- **THEN** system can retrieve delivery log confirming sent time and delivery status

#### Scenario: Monitor notification delivery rates
- **WHEN** support reviews notification metrics
- **THEN** system displays: delivered, bounced, blocked emails with details by notification type
