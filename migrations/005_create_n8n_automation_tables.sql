-- Migration: Create n8n automation tables
-- Created: 2024-01-22
-- Description: Creates tables for service providers, enhanced service requests, and provider call logs for n8n automation

-- Service Providers Table
CREATE TABLE IF NOT EXISTS service_providers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  service_type TEXT NOT NULL,
  location TEXT NOT NULL,
  hourly_rate DECIMAL(10,2) DEFAULT 0.00,
  bio TEXT,
  skills TEXT, -- JSON array of skills
  is_available BOOLEAN DEFAULT TRUE,
  rating DECIMAL(3,2) DEFAULT 0.00,
  reviews_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user_profiles (user_id)
);

-- Enhanced Service Requests Table (extends existing functionality)
CREATE TABLE IF NOT EXISTS service_requests_enhanced (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL UNIQUE, -- External request ID for n8n
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_type TEXT NOT NULL,
  location TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending, in_progress, accepted, rejected, completed, no_providers
  assigned_provider_id INTEGER,
  priority TEXT DEFAULT 'normal', -- low, normal, high, urgent
  estimated_cost DECIMAL(10,2),
  actual_cost DECIMAL(10,2),
  scheduled_date DATETIME,
  completed_date DATETIME,
  customer_rating INTEGER, -- 1-5 stars
  customer_feedback TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_provider_id) REFERENCES service_providers (id)
);

-- Provider Call Logs Table
CREATE TABLE IF NOT EXISTS provider_call_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL,
  provider_id INTEGER NOT NULL,
  call_id TEXT, -- Bolna call ID
  phone_number TEXT NOT NULL,
  call_status TEXT NOT NULL, -- initiated, answered, no_answer, busy, failed
  call_duration INTEGER DEFAULT 0, -- in seconds
  provider_response TEXT, -- accepted, rejected, unavailable
  response_reason TEXT, -- reason for rejection/unavailability
  ai_transcript TEXT, -- conversation transcript
  call_cost DECIMAL(10,4) DEFAULT 0.00,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES service_requests_enhanced (request_id),
  FOREIGN KEY (provider_id) REFERENCES service_providers (id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_service_providers_user_id ON service_providers(user_id);
CREATE INDEX IF NOT EXISTS idx_service_providers_service_type ON service_providers(service_type);
CREATE INDEX IF NOT EXISTS idx_service_providers_location ON service_providers(location);
CREATE INDEX IF NOT EXISTS idx_service_providers_available ON service_providers(is_available);
CREATE INDEX IF NOT EXISTS idx_service_providers_rating ON service_providers(rating);

CREATE INDEX IF NOT EXISTS idx_service_requests_enhanced_request_id ON service_requests_enhanced(request_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_enhanced_status ON service_requests_enhanced(status);
CREATE INDEX IF NOT EXISTS idx_service_requests_enhanced_service_type ON service_requests_enhanced(service_type);
CREATE INDEX IF NOT EXISTS idx_service_requests_enhanced_location ON service_requests_enhanced(location);
CREATE INDEX IF NOT EXISTS idx_service_requests_enhanced_provider ON service_requests_enhanced(assigned_provider_id);

CREATE INDEX IF NOT EXISTS idx_provider_call_logs_request_id ON provider_call_logs(request_id);
CREATE INDEX IF NOT EXISTS idx_provider_call_logs_provider_id ON provider_call_logs(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_call_logs_call_status ON provider_call_logs(call_status);
CREATE INDEX IF NOT EXISTS idx_provider_call_logs_response ON provider_call_logs(provider_response);

-- Create triggers to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_service_providers_timestamp 
  AFTER UPDATE ON service_providers
  FOR EACH ROW
  BEGIN
    UPDATE service_providers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
  END;

CREATE TRIGGER IF NOT EXISTS update_service_requests_enhanced_timestamp 
  AFTER UPDATE ON service_requests_enhanced
  FOR EACH ROW
  BEGIN
    UPDATE service_requests_enhanced SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
  END;

-- Insert sample service providers (you can modify these)
INSERT OR IGNORE INTO service_providers (user_id, service_type, location, hourly_rate, bio, skills, is_available, rating, reviews_count) VALUES
('sample-user-1', 'Plumbing', 'Downtown', 50.00, 'Expert plumber with 10+ years experience', '["Pipe Repair", "Leak Detection", "Drain Cleaning", "Water Heater"]', 1, 4.8, 50),
('sample-user-2', 'Electrical', 'Midtown', 60.00, 'Licensed electrician specializing in residential work', '["Wiring", "Panel Upgrades", "Outlet Installation", "Lighting"]', 1, 4.9, 100),
('sample-user-3', 'Cleaning', 'Uptown', 25.00, 'Professional house cleaning service', '["Deep Cleaning", "Regular Maintenance", "Move-in/out", "Office Cleaning"]', 1, 4.7, 75),
('sample-user-4', 'Handyman', 'Downtown', 40.00, 'General handyman for all your repair needs', '["Furniture Assembly", "Wall Mounting", "Minor Repairs", "Painting"]', 1, 4.6, 30);