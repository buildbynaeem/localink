-- Migration: Create social networking tables
-- Created: 2024-01-22
-- Description: Creates tables for friend requests, followers, and user connections

-- Create friend_requests table for managing friend requests
CREATE TABLE IF NOT EXISTS friend_requests (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL,
  requested_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requester_id) REFERENCES user_profiles (user_id),
  FOREIGN KEY (requested_id) REFERENCES user_profiles (user_id),
  UNIQUE(requester_id, requested_id)
);

-- Create friendships table for accepted friend connections
CREATE TABLE IF NOT EXISTS friendships (
  id TEXT PRIMARY KEY,
  user1_id TEXT NOT NULL,
  user2_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user1_id) REFERENCES user_profiles (user_id),
  FOREIGN KEY (user2_id) REFERENCES user_profiles (user_id),
  UNIQUE(user1_id, user2_id)
);

-- Create followers table for follow relationships
CREATE TABLE IF NOT EXISTS followers (
  id TEXT PRIMARY KEY,
  follower_id TEXT NOT NULL,
  following_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (follower_id) REFERENCES user_profiles (user_id),
  FOREIGN KEY (following_id) REFERENCES user_profiles (user_id),
  UNIQUE(follower_id, following_id)
);

-- Create user_connections table for quick access to connection counts
CREATE TABLE IF NOT EXISTS user_connections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  friends_count INTEGER DEFAULT 0,
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  pending_requests_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user_profiles (user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_friend_requests_requester ON friend_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_requested ON friend_requests(requested_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON friend_requests(status);
CREATE INDEX IF NOT EXISTS idx_friendships_user1 ON friendships(user1_id);
CREATE INDEX IF NOT EXISTS idx_friendships_user2 ON friendships(user2_id);
CREATE INDEX IF NOT EXISTS idx_followers_follower ON followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following ON followers(following_id);
CREATE INDEX IF NOT EXISTS idx_user_connections_user_id ON user_connections(user_id);

-- Create triggers to update updated_at timestamps
CREATE TRIGGER IF NOT EXISTS update_friend_requests_updated_at
  AFTER UPDATE ON friend_requests
  FOR EACH ROW
BEGIN
  UPDATE friend_requests SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_user_connections_updated_at
  AFTER UPDATE ON user_connections
  FOR EACH ROW
BEGIN
  UPDATE user_connections SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Create triggers to automatically update connection counts
CREATE TRIGGER IF NOT EXISTS update_friends_count_on_friendship_insert
  AFTER INSERT ON friendships
  FOR EACH ROW
BEGIN
  -- Update friends count for both users
  INSERT OR REPLACE INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
  VALUES (
    COALESCE((SELECT id FROM user_connections WHERE user_id = NEW.user1_id), 'conn_' || NEW.user1_id),
    NEW.user1_id,
    (SELECT COUNT(*) FROM friendships WHERE user1_id = NEW.user1_id OR user2_id = NEW.user1_id),
    COALESCE((SELECT followers_count FROM user_connections WHERE user_id = NEW.user1_id), 0),
    COALESCE((SELECT following_count FROM user_connections WHERE user_id = NEW.user1_id), 0),
    COALESCE((SELECT pending_requests_count FROM user_connections WHERE user_id = NEW.user1_id), 0)
  );
  
  INSERT OR REPLACE INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
  VALUES (
    COALESCE((SELECT id FROM user_connections WHERE user_id = NEW.user2_id), 'conn_' || NEW.user2_id),
    NEW.user2_id,
    (SELECT COUNT(*) FROM friendships WHERE user1_id = NEW.user2_id OR user2_id = NEW.user2_id),
    COALESCE((SELECT followers_count FROM user_connections WHERE user_id = NEW.user2_id), 0),
    COALESCE((SELECT following_count FROM user_connections WHERE user_id = NEW.user2_id), 0),
    COALESCE((SELECT pending_requests_count FROM user_connections WHERE user_id = NEW.user2_id), 0)
  );
END;

CREATE TRIGGER IF NOT EXISTS update_followers_count_on_follow_insert
  AFTER INSERT ON followers
  FOR EACH ROW
BEGIN
  -- Update follower count for the user being followed
  INSERT OR REPLACE INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
  VALUES (
    COALESCE((SELECT id FROM user_connections WHERE user_id = NEW.following_id), 'conn_' || NEW.following_id),
    NEW.following_id,
    COALESCE((SELECT friends_count FROM user_connections WHERE user_id = NEW.following_id), 0),
    (SELECT COUNT(*) FROM followers WHERE following_id = NEW.following_id),
    COALESCE((SELECT following_count FROM user_connections WHERE user_id = NEW.following_id), 0),
    COALESCE((SELECT pending_requests_count FROM user_connections WHERE user_id = NEW.following_id), 0)
  );
  
  -- Update following count for the follower
  INSERT OR REPLACE INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
  VALUES (
    COALESCE((SELECT id FROM user_connections WHERE user_id = NEW.follower_id), 'conn_' || NEW.follower_id),
    NEW.follower_id,
    COALESCE((SELECT friends_count FROM user_connections WHERE user_id = NEW.follower_id), 0),
    COALESCE((SELECT followers_count FROM user_connections WHERE user_id = NEW.follower_id), 0),
    (SELECT COUNT(*) FROM followers WHERE follower_id = NEW.follower_id),
    COALESCE((SELECT pending_requests_count FROM user_connections WHERE user_id = NEW.follower_id), 0)
  );
END;

CREATE TRIGGER IF NOT EXISTS update_pending_requests_count
  AFTER INSERT ON friend_requests
  FOR EACH ROW
  WHEN NEW.status = 'pending'
BEGIN
  -- Update pending requests count for the requested user
  INSERT OR REPLACE INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
  VALUES (
    COALESCE((SELECT id FROM user_connections WHERE user_id = NEW.requested_id), 'conn_' || NEW.requested_id),
    NEW.requested_id,
    COALESCE((SELECT friends_count FROM user_connections WHERE user_id = NEW.requested_id), 0),
    COALESCE((SELECT followers_count FROM user_connections WHERE user_id = NEW.requested_id), 0),
    COALESCE((SELECT following_count FROM user_connections WHERE user_id = NEW.requested_id), 0),
    (SELECT COUNT(*) FROM friend_requests WHERE requested_id = NEW.requested_id AND status = 'pending')
  );
END;