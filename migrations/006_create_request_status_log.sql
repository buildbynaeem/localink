-- Migration: Create request status log table
-- Created: 2024-01-22
-- Description: Creates table for logging status changes in service requests for audit trail

-- Request Status Log Table
CREATE TABLE IF NOT EXISTS request_status_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL,
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  changed_by TEXT NOT NULL, -- professional ID who made the change
  message TEXT, -- optional message/reason for status change
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES service_requests_enhanced (request_id),
  FOREIGN KEY (changed_by) REFERENCES users (id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_request_status_log_request_id ON request_status_log(request_id);
CREATE INDEX IF NOT EXISTS idx_request_status_log_changed_by ON request_status_log(changed_by);
CREATE INDEX IF NOT EXISTS idx_request_status_log_created_at ON request_status_log(created_at);

-- Insert sample status log entries for existing requests (if any)
INSERT OR IGNORE INTO request_status_log (request_id, old_status, new_status, changed_by, message, created_at)
SELECT 
  request_id,
  'pending' as old_status,
  status as new_status,
  COALESCE(assigned_provider_id, 'system') as changed_by,
  'Initial status from migration' as message,
  created_at
FROM service_requests_enhanced 
WHERE status != 'pending';