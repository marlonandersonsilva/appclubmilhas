-- Airline configurations table
CREATE TABLE airline_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_code VARCHAR(2) NOT NULL UNIQUE,
  airline_name VARCHAR(100) NOT NULL,
  iata_code VARCHAR(2),
  icao_code VARCHAR(3),
  country VARCHAR(100),
  api_type VARCHAR(50) NOT NULL,
  api_version VARCHAR(20),
  base_url VARCHAR(500),
  rate_limit_per_minute INTEGER DEFAULT 60,
  rate_limit_per_hour INTEGER DEFAULT 5000,
  timeout_seconds INTEGER DEFAULT 30,
  max_retries INTEGER DEFAULT 3,
  retry_delay_ms INTEGER DEFAULT 1000,
  supports_live_pricing BOOLEAN DEFAULT FALSE,
  supports_seat_map BOOLEAN DEFAULT FALSE,
  supports_special_services BOOLEAN DEFAULT FALSE,
  requires_oauth BOOLEAN DEFAULT FALSE,
  oauth_endpoint VARCHAR(500),
  webhook_enabled BOOLEAN DEFAULT FALSE,
  webhook_url VARCHAR(500),
  webhook_events TEXT,
  documentation_url VARCHAR(500),
  support_email VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Airline API credentials (encrypted)
CREATE TABLE airline_api_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  credential_type VARCHAR(50) NOT NULL,
  username VARCHAR(255),
  encrypted_password BYTEA,
  encrypted_api_key BYTEA,
  encrypted_api_secret BYTEA,
  encrypted_oauth_token BYTEA,
  oauth_token_expires_at TIMESTAMP,
  refresh_token VARCHAR(500),
  environment VARCHAR(50) DEFAULT 'production',
  is_verified BOOLEAN DEFAULT FALSE,
  last_verified_at TIMESTAMP,
  last_api_call TIMESTAMP,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(agency_id, airline_id)
);

-- Airline routes/schedule configuration
CREATE TABLE airline_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  origin_airport VARCHAR(3) NOT NULL,
  destination_airport VARCHAR(3) NOT NULL,
  equipment_type VARCHAR(50),
  frequency VARCHAR(50),
  is_seasonal BOOLEAN DEFAULT FALSE,
  season_start DATE,
  season_end DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Airline special services (meals, seats, etc.)
CREATE TABLE airline_special_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  code VARCHAR(10) NOT NULL,
  description VARCHAR(255),
  category VARCHAR(50),
  is_paid BOOLEAN DEFAULT FALSE,
  price DECIMAL(10, 2),
  currency VARCHAR(3),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(airline_id, code)
);

-- Airline API response cache
CREATE TABLE airline_api_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  cache_key VARCHAR(500) NOT NULL,
  request_type VARCHAR(50),
  response_data JSONB NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(airline_id, cache_key)
);

-- Airline API error log
CREATE TABLE airline_api_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  agency_id UUID REFERENCES agencies(id),
  endpoint VARCHAR(255),
  method VARCHAR(10),
  request_data JSONB,
  error_code VARCHAR(50),
  error_message TEXT,
  http_status INTEGER,
  response_data JSONB,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL
);

-- Airline API integration status
CREATE TABLE airline_integration_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL UNIQUE REFERENCES airline_configurations(id),
  health_status VARCHAR(50) DEFAULT 'unknown',
  last_health_check TIMESTAMP,
  uptime_percentage DECIMAL(5, 2),
  average_response_time_ms INTEGER,
  total_api_calls INTEGER DEFAULT 0,
  failed_api_calls INTEGER DEFAULT 0,
  last_error VARCHAR(500),
  next_scheduled_check TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API webhook events log
CREATE TABLE webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id UUID NOT NULL REFERENCES airline_configurations(id),
  event_type VARCHAR(50) NOT NULL,
  event_data JSONB NOT NULL,
  delivery_status VARCHAR(50) DEFAULT 'pending',
  delivery_attempts INTEGER DEFAULT 0,
  last_delivery_attempt TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL
);

-- Create indexes
CREATE INDEX idx_airline_configs_code ON airline_configurations(airline_code);
CREATE INDEX idx_airline_creds_agency_airline ON airline_api_credentials(agency_id, airline_id);
CREATE INDEX idx_airline_routes_airports ON airline_routes(origin_airport, destination_airport);
CREATE INDEX idx_airline_cache_key ON airline_api_cache(cache_key);
CREATE INDEX idx_airline_cache_expires ON airline_api_cache(expires_at);
CREATE INDEX idx_airline_errors_airline ON airline_api_errors(airline_id);
CREATE INDEX idx_airline_errors_created ON airline_api_errors(created_at);
CREATE INDEX idx_integration_status_airline ON airline_integration_status(airline_id);
CREATE INDEX idx_webhook_events_airline ON webhook_events(airline_id);
CREATE INDEX idx_webhook_events_status ON webhook_events(delivery_status);

-- Create trigger for timestamp updates
CREATE TRIGGER update_airline_configs_timestamp BEFORE UPDATE ON airline_configurations
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_airline_creds_timestamp BEFORE UPDATE ON airline_api_credentials
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_airline_routes_timestamp BEFORE UPDATE ON airline_routes
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_integration_status_timestamp BEFORE UPDATE ON airline_integration_status
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();
