-- Customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  country_code VARCHAR(2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL
);

-- Agencies table
CREATE TABLE agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  website VARCHAR(255),
  address VARCHAR(500),
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  logo_url VARCHAR(500),
  primary_color VARCHAR(7),
  secondary_color VARCHAR(7),
  commission_percentage DECIMAL(5, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL
);

-- Agency staff/users table
CREATE TABLE agency_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'staff',
  status VARCHAR(50) DEFAULT 'active',
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  UNIQUE(agency_id, email)
);

-- Miles accounts (customer's miles with different airlines)
CREATE TABLE miles_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id),
  airline_code VARCHAR(2) NOT NULL,
  program_name VARCHAR(100),
  account_number VARCHAR(50) NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'MILES',
  status VARCHAR(50) DEFAULT 'active',
  last_synced TIMESTAMP NULL,
  next_sync TIMESTAMP NULL,
  expiration_date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  UNIQUE(customer_id, airline_code, account_number)
);

-- Miles ledger (transaction history)
CREATE TABLE miles_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  miles_account_id UUID NOT NULL REFERENCES miles_accounts(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  booking_id UUID NULL,
  transaction_type VARCHAR(50) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  balance_before DECIMAL(15, 2),
  balance_after DECIMAL(15, 2),
  description TEXT,
  reference_number VARCHAR(100),
  airline_confirmation VARCHAR(100),
  status VARCHAR(50) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Airline credentials storage (encrypted)
CREATE TABLE airline_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  airline_code VARCHAR(2) NOT NULL,
  credential_type VARCHAR(50),
  username VARCHAR(255),
  encrypted_password BYTEA,
  encrypted_api_key BYTEA,
  encrypted_api_secret BYTEA,
  endpoint_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(agency_id, airline_code)
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  confirmation_number VARCHAR(20) UNIQUE,
  booking_status VARCHAR(50) DEFAULT 'pending',
  payment_method VARCHAR(50),
  currency VARCHAR(3) DEFAULT 'USD',
  total_price DECIMAL(15, 2),
  miles_redeemed DECIMAL(15, 2),
  cash_paid DECIMAL(15, 2),
  commission_amount DECIMAL(15, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL
);

-- Booking passengers
CREATE TABLE booking_passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  gender VARCHAR(1),
  passport_number VARCHAR(50),
  passenger_type VARCHAR(50) DEFAULT 'adult',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Booking flights (legs)
CREATE TABLE booking_flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  airline_code VARCHAR(2) NOT NULL,
  flight_number VARCHAR(10) NOT NULL,
  departure_airport VARCHAR(3) NOT NULL,
  arrival_airport VARCHAR(3) NOT NULL,
  departure_time TIMESTAMP NOT NULL,
  arrival_time TIMESTAMP NOT NULL,
  aircraft_type VARCHAR(50),
  cabin_class VARCHAR(50),
  seat_assignment VARCHAR(10),
  sequence_number INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit log for all changes
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL,
  old_values JSONB,
  new_values JSONB,
  user_id UUID,
  agency_id UUID,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_customers_agency_id ON customers(agency_id);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_agency_users_agency_id ON agency_users(agency_id);
CREATE INDEX idx_agency_users_email ON agency_users(email);
CREATE INDEX idx_miles_accounts_customer_id ON miles_accounts(customer_id);
CREATE INDEX idx_miles_accounts_airline ON miles_accounts(airline_code);
CREATE INDEX idx_miles_ledger_customer_id ON miles_ledger(customer_id);
CREATE INDEX idx_miles_ledger_miles_account_id ON miles_ledger(miles_account_id);
CREATE INDEX idx_miles_ledger_booking_id ON miles_ledger(booking_id);
CREATE INDEX idx_miles_ledger_created_at ON miles_ledger(created_at);
CREATE INDEX idx_airline_credentials_agency_id ON airline_credentials(agency_id);
CREATE INDEX idx_bookings_agency_id ON bookings(agency_id);
CREATE INDEX idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX idx_bookings_status ON bookings(booking_status);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);
CREATE INDEX idx_booking_passengers_booking_id ON booking_passengers(booking_id);
CREATE INDEX idx_booking_flights_booking_id ON booking_flights(booking_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_agency_id ON audit_log(agency_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for timestamp updates
CREATE TRIGGER update_customers_timestamp BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_agencies_timestamp BEFORE UPDATE ON agencies
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_agency_users_timestamp BEFORE UPDATE ON agency_users
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_miles_accounts_timestamp BEFORE UPDATE ON miles_accounts
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_airline_credentials_timestamp BEFORE UPDATE ON airline_credentials
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_bookings_timestamp BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();
