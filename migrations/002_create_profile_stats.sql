-- Migration: Create profile statistics and activity tables
-- Created: 2024-01-22
-- Description: Creates tables to store user profile statistics, reviews, and activity data

-- Create user_stats table for profile statistics
CREATE TABLE IF NOT EXISTS user_stats (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  services_booked INTEGER DEFAULT 0,
  posts_shared INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2) DEFAULT 0.0,
  member_since DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Create user_reviews table for storing reviews
CREATE TABLE IF NOT EXISTS user_reviews (
  id TEXT PRIMARY KEY,
  reviewer_id TEXT NOT NULL,
  reviewed_user_id TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  service_type TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reviewer_id) REFERENCES users (id),
  FOREIGN KEY (reviewed_user_id) REFERENCES users (id)
);

-- Create user_activities table for tracking user activities
CREATE TABLE IF NOT EXISTS user_activities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  activity_type TEXT NOT NULL, -- 'service_booked', 'post_shared', 'comment_made'
  activity_description TEXT,
  related_id TEXT, -- ID of related service, post, or comment
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_stats_user_id ON user_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_user_reviews_reviewed_user_id ON user_reviews(reviewed_user_id);
CREATE INDEX IF NOT EXISTS idx_user_reviews_reviewer_id ON user_reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_type ON user_activities(activity_type);

-- Create triggers to update updated_at timestamps
CREATE TRIGGER IF NOT EXISTS update_user_stats_updated_at
  AFTER UPDATE ON user_stats
  FOR EACH ROW
BEGIN
  UPDATE user_stats SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_user_reviews_updated_at
  AFTER UPDATE ON user_reviews
  FOR EACH ROW
BEGIN
  UPDATE user_reviews SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Create trigger to automatically update user stats when reviews are added
CREATE TRIGGER IF NOT EXISTS update_user_rating_on_review_insert
  AFTER INSERT ON user_reviews
  FOR EACH ROW
BEGIN
  UPDATE user_stats 
  SET 
    total_reviews = (SELECT COUNT(*) FROM user_reviews WHERE reviewed_user_id = NEW.reviewed_user_id),
    average_rating = (SELECT AVG(rating) FROM user_reviews WHERE reviewed_user_id = NEW.reviewed_user_id)
  WHERE user_id = NEW.reviewed_user_id;
END;

-- Create trigger to update user stats when activities are logged
CREATE TRIGGER IF NOT EXISTS update_user_stats_on_activity
  AFTER INSERT ON user_activities
  FOR EACH ROW
BEGIN
  UPDATE user_stats 
  SET 
    services_booked = CASE 
      WHEN NEW.activity_type = 'service_booked' 
      THEN services_booked + 1 
      ELSE services_booked 
    END,
    posts_shared = CASE 
      WHEN NEW.activity_type = 'post_shared' 
      THEN posts_shared + 1 
      ELSE posts_shared 
    END,
    comments_count = CASE 
      WHEN NEW.activity_type = 'comment_made' 
      THEN comments_count + 1 
      ELSE comments_count 
    END
  WHERE user_id = NEW.user_id;
END;