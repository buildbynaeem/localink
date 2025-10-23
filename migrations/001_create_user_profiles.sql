-- Migration: Create user_profiles table
-- Created: 2024-01-22
-- Description: Creates the user_profiles table to store extended user profile information

CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  address TEXT NOT NULL,
  pincode TEXT NOT NULL,
  bio TEXT,
  profile_picture_url TEXT,
  date_of_birth DATE,
  gender TEXT,
  occupation TEXT,
  interests TEXT,
  is_complete BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_complete ON user_profiles(is_complete);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_user_profiles_updated_at
  AFTER UPDATE ON user_profiles
  FOR EACH ROW
BEGIN
  UPDATE user_profiles SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;