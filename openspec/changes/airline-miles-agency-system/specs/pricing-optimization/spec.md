## ADDED Requirements

### Requirement: Compare cash vs. miles value for flights
The system SHALL analyze pricing and recommend whether paying with cash or miles offers better value for the customer.

#### Scenario: Calculate miles value per real
- **WHEN** flight search completes
- **THEN** system calculates effective value: price in BRL ÷ miles cost, expressed as R$/mile

#### Scenario: Recommend miles vs. cash booking
- **WHEN** customer is deciding between miles and cash for a flight
- **THEN** system displays both options and highlights which offers better value based on customer's miles valuation

#### Scenario: Display savings calculation
- **WHEN** customer compares miles vs. cash
- **THEN** system shows potential savings in reais and percentage difference

### Requirement: Suggest optimal redemption strategies
The system SHALL provide booking recommendations based on analysis of available options, miles value, and customer preferences.

#### Scenario: Suggest best cabin class value
- **WHEN** customer searches for business class but valuation suggests economy is better value
- **THEN** system recommends economy for better miles value and displays savings

#### Scenario: Identify premium booking opportunities
- **WHEN** premium cabin (business/first) is available at miles rates with exceptional value
- **THEN** system highlights as "premium value" opportunity and prioritizes in recommendations

#### Scenario: Recommend airline switching
- **WHEN** same route offered by multiple airlines with different miles costs
- **THEN** system recommends airline with best miles-to-value ratio

### Requirement: Dynamically calculate miles value based on usage patterns
The system SHALL learn from booking patterns to personalize miles valuation for each customer.

#### Scenario: Adjust valuation for frequent customers
- **WHEN** customer has booked 20+ times using miles
- **THEN** system calibrates miles value based on their historical redemption choices

#### Scenario: Account for customer profile preferences
- **WHEN** customer has explicitly chosen premium cabin in past
- **THEN** system values miles higher for business/first class options

#### Scenario: Reset valuation periodically
- **WHEN** customer behavior changes significantly over 90 days
- **THEN** system updates valuation model to reflect new preferences

### Requirement: Display price breakdown and fees
The system SHALL provide transparent pricing showing base fare, taxes, fees, and miles redemption details.

#### Scenario: Show complete price breakdown
- **WHEN** customer reviews a flight option
- **THEN** system displays: base fare, fuel surcharge, taxes, airport fees, and loyalty program fees separately

#### Scenario: Highlight miles redemption fees
- **WHEN** booking uses miles with fuel surcharge
- **THEN** system clearly displays miles amount and any additional cash fees required

#### Scenario: Compare all-in pricing
- **WHEN** customer is deciding between options
- **THEN** system displays total miles or BRL required (including all fees) for easy comparison

### Requirement: Identify price drop alerts
The system SHALL monitor price changes and alert customers when fares decrease significantly.

#### Scenario: Monitor searched flight prices
- **WHEN** customer searches for a flight but doesn't book immediately
- **THEN** system tracks that flight's price and monitors for significant decreases (>5%)

#### Scenario: Alert on price reduction
- **WHEN** monitored flight drops more than 5% in price
- **THEN** system sends notification to customer with new price and option to rebook

#### Scenario: Manage alert preferences
- **WHEN** customer sets up price alerts
- **THEN** system respects notification frequency preference (daily digest, instant, weekly summary)

### Requirement: Suggest multi-city and connecting flight options
The system SHALL recommend complex itineraries that offer better overall value.

#### Scenario: Suggest cheaper connecting flights
- **WHEN** direct flight is expensive
- **THEN** system identifies connecting options with significantly lower miles/cash cost

#### Scenario: Display itinerary comparison
- **WHEN** multiple itineraries are available
- **THEN** system compares by total cost, flight time, connection quality, and offers recommendation

#### Scenario: Calculate total multi-city trip cost
- **WHEN** customer is planning visit to multiple cities
- **THEN** system optimizes routing and suggests cheapest overall itinerary
