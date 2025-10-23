-- Migration: Create notifications table
-- Created: 2024-01-22
-- Description: Creates table for storing user notifications

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL, -- 'service_request', 'booking_confirmation', 'community_post', 'emergency_alert', 'official'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data TEXT, -- JSON data for additional notification details
  is_read BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'medium', 'high', 'urgent'
  category TEXT DEFAULT 'general', -- 'professional', 'community', 'official'
  action_required BOOLEAN DEFAULT FALSE,
  related_id TEXT, -- ID of related entity (request_id, post_id, etc.)
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user_profiles (user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_priority ON notifications(priority);
CREATE INDEX IF NOT EXISTS idx_notifications_category ON notifications(category);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_notifications_timestamp 
  AFTER UPDATE ON notifications
  FOR EACH ROW
  BEGIN
    UPDATE notifications SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
  END;