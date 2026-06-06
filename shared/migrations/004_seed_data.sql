-- Insert test agencies
INSERT INTO agencies (name, email, phone, website, address, city, state, country, postal_code, commission_percentage, status)
VALUES
  ('Global Travel Agency', 'hello@globaltravelagency.com', '+1-555-0101', 'https://globaltravelagency.com', '123 Main St', 'New York', 'NY', 'USA', '10001', 5.00, 'active'),
  ('Premium Airways Bookings', 'support@premiumairways.com', '+1-555-0102', 'https://premiumairways.com', '456 Park Ave', 'Los Angeles', 'CA', 'USA', '90001', 7.50, 'active'),
  ('International Travel Co', 'info@intltravelco.com', '+44-20-7946-0958', 'https://intltravelco.com', '789 Oxford St', 'London', 'London', 'United Kingdom', 'W1A 1AA', 6.00, 'active'),
  ('Asia Pacific Travels', 'contact@asiatravels.com', '+65-6234-5678', 'https://asiatravels.com', '321 Orchard Rd', 'Singapore', 'Singapore', 'Singapore', '238801', 4.50, 'active');

-- Get agency IDs for foreign key references
-- Note: In a real scenario, you'd use RETURNING clause or select afterward

-- Insert test customers
INSERT INTO customers (agency_id, email, first_name, last_name, phone, country_code)
SELECT
  (SELECT id FROM agencies WHERE email = 'hello@globaltravelagency.com'),
  'john.doe@example.com',
  'John',
  'Doe',
  '+1-555-1001',
  'US'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'hello@globaltravelagency.com'),
  'jane.smith@example.com',
  'Jane',
  'Smith',
  '+1-555-1002',
  'US'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'hello@globaltravelagency.com'),
  'robert.johnson@example.com',
  'Robert',
  'Johnson',
  '+1-555-1003',
  'US'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'premium.airways.com'),
  'maria.garcia@example.com',
  'Maria',
  'Garcia',
  '+1-555-2001',
  'US'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'premium.airways.com'),
  'james.wilson@example.com',
  'James',
  'Wilson',
  '+1-555-2002',
  'US'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'info@intltravelco.com'),
  'anna.mueller@example.com',
  'Anna',
  'Mueller',
  '+49-30-123456',
  'DE'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'info@intltravelco.com'),
  'pierre.lefevre@example.com',
  'Pierre',
  'Lefevre',
  '+33-1-23-45-67-89',
  'FR'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'contact@asiatravels.com'),
  'yuki.tanaka@example.com',
  'Yuki',
  'Tanaka',
  '+81-3-1234-5678',
  'JP'
UNION ALL
SELECT
  (SELECT id FROM agencies WHERE email = 'contact@asiatravels.com'),
  'lee.wei@example.com',
  'Wei',
  'Lee',
  '+86-10-1234-5678',
  'CN';

-- Insert airline configurations
INSERT INTO airline_configurations (airline_code, airline_name, iata_code, api_type, is_active)
VALUES
  ('AA', 'American Airlines', 'AA', 'SOAP', true),
  ('UA', 'United Airlines', 'UA', 'REST', true),
  ('DL', 'Delta Air Lines', 'DL', 'SOAP', true),
  ('SW', 'Southwest Airlines', 'SW', 'REST', true),
  ('LH', 'Lufthansa', 'LH', 'NDC', true),
  ('BA', 'British Airways', 'BA', 'SOAP', true),
  ('AF', 'Air France', 'AF', 'REST', true),
  ('JL', 'Japan Airlines', 'JL', 'REST', true);

-- Insert miles accounts for customers
INSERT INTO miles_accounts (customer_id, airline_code, program_name, account_number, balance, status)
SELECT
  c.id,
  'AA',
  'AAdvantage',
  'AA' || SUBSTRING(MD5(c.email), 1, 8),
  FLOOR(RANDOM() * 500000)::DECIMAL,
  'active'
FROM customers c
UNION ALL
SELECT
  c.id,
  'UA',
  'United MileagePlus',
  'UA' || SUBSTRING(MD5(c.email), 1, 8),
  FLOOR(RANDOM() * 400000)::DECIMAL,
  'active'
FROM customers c
UNION ALL
SELECT
  c.id,
  'DL',
  'SkyMiles',
  'DL' || SUBSTRING(MD5(c.email), 1, 8),
  FLOOR(RANDOM() * 350000)::DECIMAL,
  'active'
FROM customers c
WHERE RANDOM() > 0.3
UNION ALL
SELECT
  c.id,
  'BA',
  'Executive Club',
  'BA' || SUBSTRING(MD5(c.email), 1, 8),
  FLOOR(RANDOM() * 300000)::DECIMAL,
  'active'
FROM customers c
WHERE RANDOM() > 0.5;

-- Insert agency users/staff
INSERT INTO agency_users (agency_id, email, password_hash, first_name, last_name, role, status)
SELECT
  a.id,
  'admin@' || REPLACE(a.email, '@', '_'),
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS86E36P4/DFm',
  'Admin',
  a.name,
  'admin',
  'active'
FROM agencies a
UNION ALL
SELECT
  a.id,
  'staff@' || REPLACE(a.email, '@', '_'),
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS86E36P4/DFm',
  'Staff',
  a.name,
  'staff',
  'active'
FROM agencies a;

-- Insert airline special services
INSERT INTO airline_special_services (airline_id, code, description, category, is_paid)
SELECT
  ac.id,
  'MEAL',
  'Meal/Beverage Service',
  'catering',
  true
FROM airline_configurations ac
UNION ALL
SELECT
  ac.id,
  'SEAT',
  'Seat Selection',
  'seating',
  true
FROM airline_configurations ac
UNION ALL
SELECT
  ac.id,
  'LUGGAGE',
  'Extra Baggage',
  'baggage',
  true
FROM airline_configurations ac
UNION ALL
SELECT
  ac.id,
  'LOUNGE',
  'Airport Lounge Access',
  'service',
  true
FROM airline_configurations ac;

-- Insert airline routes
INSERT INTO airline_routes (airline_id, origin_airport, destination_airport, equipment_type, frequency)
SELECT
  ac.id,
  'JFK',
  'LAX',
  'B777',
  'Daily'
FROM airline_configurations ac WHERE ac.airline_code = 'AA'
UNION ALL
SELECT
  ac.id,
  'LAX',
  'JFK',
  'B777',
  'Daily'
FROM airline_configurations ac WHERE ac.airline_code = 'AA'
UNION ALL
SELECT
  ac.id,
  'LHR',
  'CDG',
  'A320',
  'Hourly'
FROM airline_configurations ac WHERE ac.airline_code = 'BA'
UNION ALL
SELECT
  ac.id,
  'CDG',
  'LHR',
  'A320',
  'Hourly'
FROM airline_configurations ac WHERE ac.airline_code = 'AF'
UNION ALL
SELECT
  ac.id,
  'NRT',
  'ICN',
  'B787',
  '2x Daily'
FROM airline_configurations ac WHERE ac.airline_code = 'JL';

-- Insert initial miles ledger entries (for audit trail)
INSERT INTO miles_ledger (miles_account_id, customer_id, transaction_type, amount, balance_before, balance_after, description, status)
SELECT
  ma.id,
  c.id,
  'bonus_credit',
  10000,
  0,
  10000,
  'Welcome bonus',
  'completed'
FROM miles_accounts ma
JOIN customers c ON ma.customer_id = c.id
WHERE ma.balance >= 10000
LIMIT 5;

-- Insert airline configurations for each agency
INSERT INTO airline_api_credentials (agency_id, airline_id, credential_type, username, environment, is_verified, status)
SELECT
  a.id,
  ac.id,
  'api_key',
  'test_user_' || REPLACE(a.name, ' ', '_'),
  'development',
  true,
  'active'
FROM agencies a
CROSS JOIN airline_configurations ac
WHERE ac.is_active = true
LIMIT 20;

-- Insert integration status for airlines
INSERT INTO airline_integration_status (airline_id, health_status, uptime_percentage)
SELECT
  id,
  'healthy',
  99.5
FROM airline_configurations;

-- Insert commission ledger entries
INSERT INTO commission_ledger (agency_id, booking_id, commission_percentage, booking_amount, commission_amount, status)
SELECT
  b.agency_id,
  b.id,
  a.commission_percentage,
  b.total_price,
  (b.total_price * a.commission_percentage / 100),
  'pending'
FROM bookings b
JOIN agencies a ON b.agency_id = a.id
WHERE b.total_price IS NOT NULL AND b.booking_status = 'confirmed';
