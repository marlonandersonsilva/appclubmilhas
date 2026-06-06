-- Enhanced audit log with more detailed tracking
CREATE TABLE audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  user_id UUID,
  agency_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL,
  description TEXT,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  status VARCHAR(50) DEFAULT 'success',
  error_message TEXT,
  correlation_id UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transaction ledger (financial transactions)
CREATE TABLE transaction_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_type VARCHAR(50) NOT NULL,
  agency_id UUID NOT NULL REFERENCES agencies(id),
  customer_id UUID REFERENCES customers(id),
  booking_id UUID REFERENCES bookings(id),
  miles_account_id UUID REFERENCES miles_accounts(id),
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  balance_before DECIMAL(15, 2),
  balance_after DECIMAL(15, 2),
  status VARCHAR(50) DEFAULT 'completed',
  payment_method VARCHAR(50),
  reference_number VARCHAR(100),
  external_reference VARCHAR(100),
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  settled_at TIMESTAMP NULL,
  reversed_at TIMESTAMP NULL
);

-- Commission tracking
CREATE TABLE commission_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  commission_percentage DECIMAL(5, 2) NOT NULL,
  booking_amount DECIMAL(15, 2) NOT NULL,
  commission_amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  paid_on DATE,
  invoice_id UUID,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Dispute/refund management
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  agency_id UUID NOT NULL REFERENCES agencies(id),
  dispute_type VARCHAR(50) NOT NULL,
  reason TEXT NOT NULL,
  claimed_amount DECIMAL(15, 2),
  status VARCHAR(50) DEFAULT 'open',
  created_by UUID,
  resolved_by UUID,
  resolution_notes TEXT,
  refund_amount DECIMAL(15, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL
);

-- Failed transaction/booking recovery
CREATE TABLE failed_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_type VARCHAR(50) NOT NULL,
  booking_id UUID,
  miles_account_id UUID,
  request_data JSONB NOT NULL,
  error_message TEXT,
  error_code VARCHAR(50),
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  last_retry_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'failed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL
);

-- Data access logs (for GDPR compliance)
CREATE TABLE data_access_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accessed_by_user_id UUID NOT NULL,
  accessed_by_agency_id UUID,
  data_type VARCHAR(100) NOT NULL,
  resource_id UUID NOT NULL,
  resource_type VARCHAR(100),
  purpose VARCHAR(100),
  access_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address INET,
  duration_seconds INTEGER
);

-- Right to be forgotten (GDPR) requests
CREATE TABLE privacy_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  agency_id UUID REFERENCES agencies(id),
  request_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  verified_at TIMESTAMP NULL,
  requested_by UUID,
  processed_by UUID
);

-- Create indexes for audit events
CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX idx_audit_agency ON audit_events(agency_id);
CREATE INDEX idx_audit_user ON audit_events(user_id);
CREATE INDEX idx_audit_created ON audit_events(created_at);
CREATE INDEX idx_audit_event_type ON audit_events(event_type);
CREATE INDEX idx_audit_correlation ON audit_events(correlation_id);

-- Create indexes for transactions
CREATE INDEX idx_transaction_agency ON transaction_ledger(agency_id);
CREATE INDEX idx_transaction_customer ON transaction_ledger(customer_id);
CREATE INDEX idx_transaction_booking ON transaction_ledger(booking_id);
CREATE INDEX idx_transaction_type ON transaction_ledger(transaction_type);
CREATE INDEX idx_transaction_created ON transaction_ledger(created_at);
CREATE INDEX idx_transaction_status ON transaction_ledger(status);

-- Create indexes for commissions
CREATE INDEX idx_commission_agency ON commission_ledger(agency_id);
CREATE INDEX idx_commission_booking ON commission_ledger(booking_id);
CREATE INDEX idx_commission_status ON commission_ledger(status);
CREATE INDEX idx_commission_created ON commission_ledger(created_at);

-- Create indexes for disputes
CREATE INDEX idx_dispute_booking ON disputes(booking_id);
CREATE INDEX idx_dispute_agency ON disputes(agency_id);
CREATE INDEX idx_dispute_status ON disputes(status);
CREATE INDEX idx_dispute_created ON disputes(created_at);

-- Create indexes for failed transactions
CREATE INDEX idx_failed_transaction_status ON failed_transactions(status);
CREATE INDEX idx_failed_transaction_booking ON failed_transactions(booking_id);
CREATE INDEX idx_failed_transaction_created ON failed_transactions(created_at);

-- Create indexes for data access
CREATE INDEX idx_data_access_user ON data_access_log(accessed_by_user_id);
CREATE INDEX idx_data_access_resource ON data_access_log(resource_type, resource_id);
CREATE INDEX idx_data_access_timestamp ON data_access_log(access_timestamp);

-- Create indexes for privacy requests
CREATE INDEX idx_privacy_request_customer ON privacy_requests(customer_id);
CREATE INDEX idx_privacy_request_status ON privacy_requests(status);
CREATE INDEX idx_privacy_request_created ON privacy_requests(created_at);

-- Create views for reporting and analytics
CREATE VIEW agency_financial_summary AS
SELECT
  a.id as agency_id,
  a.name,
  COUNT(DISTINCT b.id) as total_bookings,
  COUNT(DISTINCT c.id) as total_customers,
  SUM(b.total_price) as total_booking_value,
  SUM(b.commission_amount) as total_commission,
  AVG(b.total_price) as average_booking_value,
  COUNT(DISTINCT CASE WHEN b.booking_status = 'confirmed' THEN b.id END) as confirmed_bookings,
  COUNT(DISTINCT CASE WHEN b.booking_status = 'cancelled' THEN b.id END) as cancelled_bookings
FROM agencies a
LEFT JOIN bookings b ON a.id = b.agency_id
LEFT JOIN customers c ON a.id = c.agency_id
GROUP BY a.id, a.name;

CREATE VIEW customer_miles_summary AS
SELECT
  c.id as customer_id,
  c.email,
  a.id as agency_id,
  COUNT(DISTINCT ma.id) as total_miles_accounts,
  SUM(ma.balance) as total_miles_balance,
  MAX(ma.last_synced) as last_sync_time,
  COUNT(DISTINCT CASE WHEN ma.expiration_date IS NOT NULL
    AND ma.expiration_date < CURRENT_DATE THEN ma.id END) as expiring_accounts
FROM customers c
LEFT JOIN agencies a ON c.agency_id = a.id
LEFT JOIN miles_accounts ma ON c.id = ma.customer_id
GROUP BY c.id, c.email, a.id;
