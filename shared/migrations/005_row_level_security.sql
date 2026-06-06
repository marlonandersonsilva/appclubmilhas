-- Enable RLS on all tables
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE miles_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE miles_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE airline_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE airline_api_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

-- Create function to get current user's agency_id from JWT context
CREATE OR REPLACE FUNCTION get_current_agency_id()
RETURNS UUID AS $$
BEGIN
  RETURN (current_setting('jwt.claims', true)::jsonb->>'agency_id')::uuid;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- Create function to get current user's role from JWT context
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('jwt.claims', true)::jsonb->>'role';
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- RLS Policies for customers table
CREATE POLICY customers_agency_isolation ON customers
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for agency_users table
CREATE POLICY agency_users_agency_isolation ON agency_users
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for miles_accounts table
CREATE POLICY miles_accounts_select ON miles_accounts
  FOR SELECT
  USING (
    customer_id IN (
      SELECT id FROM customers
      WHERE agency_id = get_current_agency_id()
    )
  );

CREATE POLICY miles_accounts_modify ON miles_accounts
  FOR INSERT, UPDATE, DELETE
  WITH CHECK (
    customer_id IN (
      SELECT id FROM customers
      WHERE agency_id = get_current_agency_id()
    )
  );

-- RLS Policies for miles_ledger table
CREATE POLICY miles_ledger_select ON miles_ledger
  FOR SELECT
  USING (
    customer_id IN (
      SELECT id FROM customers
      WHERE agency_id = get_current_agency_id()
    )
  );

CREATE POLICY miles_ledger_insert ON miles_ledger
  FOR INSERT
  WITH CHECK (
    customer_id IN (
      SELECT id FROM customers
      WHERE agency_id = get_current_agency_id()
    )
  );

-- RLS Policies for bookings table
CREATE POLICY bookings_agency_isolation ON bookings
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for booking_passengers table
CREATE POLICY booking_passengers_select ON booking_passengers
  FOR SELECT
  USING (
    booking_id IN (
      SELECT id FROM bookings
      WHERE agency_id = get_current_agency_id()
    )
  );

CREATE POLICY booking_passengers_modify ON booking_passengers
  FOR INSERT, UPDATE, DELETE
  WITH CHECK (
    booking_id IN (
      SELECT id FROM bookings
      WHERE agency_id = get_current_agency_id()
    )
  );

-- RLS Policies for booking_flights table
CREATE POLICY booking_flights_select ON booking_flights
  FOR SELECT
  USING (
    booking_id IN (
      SELECT id FROM bookings
      WHERE agency_id = get_current_agency_id()
    )
  );

CREATE POLICY booking_flights_modify ON booking_flights
  FOR INSERT, UPDATE, DELETE
  WITH CHECK (
    booking_id IN (
      SELECT id FROM bookings
      WHERE agency_id = get_current_agency_id()
    )
  );

-- RLS Policies for airline_credentials table
CREATE POLICY airline_credentials_agency_isolation ON airline_credentials
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for airline_api_credentials table
CREATE POLICY airline_api_credentials_agency_isolation ON airline_api_credentials
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for transaction_ledger table
CREATE POLICY transaction_ledger_agency_isolation ON transaction_ledger
  FOR SELECT
  USING (agency_id = get_current_agency_id());

CREATE POLICY transaction_ledger_insert ON transaction_ledger
  FOR INSERT
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for commission_ledger table
CREATE POLICY commission_ledger_agency_isolation ON commission_ledger
  FOR ALL
  USING (agency_id = get_current_agency_id())
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for disputes table
CREATE POLICY disputes_select ON disputes
  FOR SELECT
  USING (
    agency_id = get_current_agency_id()
    OR
    customer_id IN (
      SELECT id FROM customers
      WHERE agency_id = get_current_agency_id()
    )
  );

CREATE POLICY disputes_modify ON disputes
  FOR INSERT, UPDATE, DELETE
  WITH CHECK (agency_id = get_current_agency_id());

-- RLS Policies for audit_events table
CREATE POLICY audit_events_agency_isolation ON audit_events
  FOR SELECT
  USING (agency_id = get_current_agency_id());

CREATE POLICY audit_events_insert ON audit_events
  FOR INSERT
  WITH CHECK (agency_id = get_current_agency_id());

-- Create database role for application
CREATE ROLE airline_app_user WITH LOGIN PASSWORD 'secure_password_here';

-- Grant permissions to application role
GRANT CONNECT ON DATABASE airline_miles_db TO airline_app_user;
GRANT USAGE ON SCHEMA public TO airline_app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO airline_app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO airline_app_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO airline_app_user;

-- Create admin role
CREATE ROLE airline_admin WITH LOGIN PASSWORD 'secure_admin_password_here';
GRANT CONNECT ON DATABASE airline_miles_db TO airline_admin;
GRANT USAGE ON SCHEMA public TO airline_admin;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO airline_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO airline_admin;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO airline_admin;

-- Grant role attributes for JWT
ALTER ROLE airline_app_user SET app.jwt_secret = 'your-jwt-secret-here';

-- Create views for administrators (bypass RLS)
CREATE VIEW admin_all_customers AS
SELECT * FROM customers;

CREATE VIEW admin_all_bookings AS
SELECT * FROM bookings;

CREATE VIEW admin_all_agencies AS
SELECT * FROM agencies;

CREATE VIEW admin_audit_log AS
SELECT * FROM audit_events
ORDER BY created_at DESC;

-- Grant view access
GRANT SELECT ON admin_all_customers TO airline_admin;
GRANT SELECT ON admin_all_bookings TO airline_admin;
GRANT SELECT ON admin_all_agencies TO airline_admin;
GRANT SELECT ON admin_audit_log TO airline_admin;
