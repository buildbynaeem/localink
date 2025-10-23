import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Friend Request operations
export function sendFriendRequest(requesterId, requestedId, message = null) {
  const stmt = db.prepare(`
    INSERT INTO friend_requests (id, requester_id, requested_id, message, status)
    VALUES (?, ?, ?, ?, 'pending')
  `);
  
  const requestId = uuidv4();
  return stmt.run(requestId, requesterId, requestedId, message);
}

export function getFriendRequests(userId, type = 'received') {
  let stmt;
  if (type === 'received') {
    stmt = db.prepare(`
      SELECT fr.*, up.username, up.full_name, up.profile_picture_url
      FROM friend_requests fr
      JOIN user_profiles up ON fr.requester_id = up.user_id
      WHERE fr.requested_id = ? AND fr.status = 'pending'
      ORDER BY fr.created_at DESC
    `);
  } else {
    stmt = db.prepare(`
      SELECT fr.*, up.username, up.full_name, up.profile_picture_url
      FROM friend_requests fr
      JOIN user_profiles up ON fr.requested_id = up.user_id
      WHERE fr.requester_id = ? AND fr.status = 'pending'
      ORDER BY fr.created_at DESC
    `);
  }
  
  return stmt.all(userId);
}

export function respondToFriendRequest(requestId, response) {
  const transaction = db.transaction(() => {
    // Update the friend request status
    const updateStmt = db.prepare(`
      UPDATE friend_requests 
      SET status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    updateStmt.run(response, requestId);
    
    // If accepted, create friendship
    if (response === 'accepted') {
      const getRequestStmt = db.prepare('SELECT requester_id, requested_id FROM friend_requests WHERE id = ?');
      const request = getRequestStmt.get(requestId);
      
      if (request) {
        const friendshipStmt = db.prepare(`
          INSERT INTO friendships (id, user1_id, user2_id)
          VALUES (?, ?, ?)
        `);
        const friendshipId = uuidv4();
        friendshipStmt.run(friendshipId, request.requester_id, request.requested_id);
      }
    }
  });
  
  return transaction();
}

// Following operations
export function followUser(followerId, followingId) {
  const stmt = db.prepare(`
    INSERT INTO followers (id, follower_id, following_id)
    VALUES (?, ?, ?)
  `);
  
  const followId = uuidv4();
  return stmt.run(followId, followerId, followingId);
}

export function unfollowUser(followerId, followingId) {
  const stmt = db.prepare(`
    DELETE FROM followers 
    WHERE follower_id = ? AND following_id = ?
  `);
  
  return stmt.run(followerId, followingId);
}

export function isFollowing(followerId, followingId) {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM followers 
    WHERE follower_id = ? AND following_id = ?
  `);
  
  const result = stmt.get(followerId, followingId);
  return result.count > 0;
}

// Friendship operations
export function areFriends(user1Id, user2Id) {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM friendships 
    WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)
  `);
  
  const result = stmt.get(user1Id, user2Id, user2Id, user1Id);
  return result.count > 0;
}

export function getFriends(userId) {
  const stmt = db.prepare(`
    SELECT 
      CASE 
        WHEN f.user1_id = ? THEN f.user2_id 
        ELSE f.user1_id 
      END as friend_id,
      up.username, up.full_name, up.profile_picture_url, up.pincode,
      f.created_at as friendship_date
    FROM friendships f
    JOIN user_profiles up ON (
      CASE 
        WHEN f.user1_id = ? THEN f.user2_id 
        ELSE f.user1_id 
      END = up.user_id
    )
    WHERE f.user1_id = ? OR f.user2_id = ?
    ORDER BY f.created_at DESC
  `);
  
  return stmt.all(userId, userId, userId, userId);
}

export function getFollowers(userId) {
  const stmt = db.prepare(`
    SELECT f.follower_id, up.username, up.full_name, up.profile_picture_url, up.pincode,
           f.created_at as follow_date
    FROM followers f
    JOIN user_profiles up ON f.follower_id = up.user_id
    WHERE f.following_id = ?
    ORDER BY f.created_at DESC
  `);
  
  return stmt.all(userId);
}

export function getFollowing(userId) {
  const stmt = db.prepare(`
    SELECT f.following_id, up.username, up.full_name, up.profile_picture_url, up.pincode,
           f.created_at as follow_date
    FROM followers f
    JOIN user_profiles up ON f.following_id = up.user_id
    WHERE f.follower_id = ?
    ORDER BY f.created_at DESC
  `);
  
  return stmt.all(userId);
}

// User search and discovery
export function searchUsers(query, currentUserId, limit = 20) {
  const stmt = db.prepare(`
    SELECT up.user_id, up.username, up.full_name, up.profile_picture_url, 
           up.pincode, up.bio,
           CASE WHEN f.follower_id IS NOT NULL THEN 1 ELSE 0 END as is_following,
           CASE WHEN fr.id IS NOT NULL THEN 1 ELSE 0 END as has_pending_request,
           CASE WHEN friends.user1_id IS NOT NULL THEN 1 ELSE 0 END as is_friend
    FROM user_profiles up
    LEFT JOIN followers f ON f.following_id = up.user_id AND f.follower_id = ?
    LEFT JOIN friend_requests fr ON ((fr.requester_id = ? AND fr.requested_id = up.user_id) OR 
                                     (fr.requester_id = up.user_id AND fr.requested_id = ?)) 
                                     AND fr.status = 'pending'
    LEFT JOIN friendships friends ON ((friends.user1_id = ? AND friends.user2_id = up.user_id) OR 
                                      (friends.user1_id = up.user_id AND friends.user2_id = ?))
    WHERE up.user_id != ? 
    AND (up.username LIKE ? OR up.full_name LIKE ? OR up.bio LIKE ?)
    ORDER BY 
      CASE WHEN up.username LIKE ? THEN 1 ELSE 2 END,
      up.username
    LIMIT ?
  `);
  
  const searchPattern = `%${query}%`;
  const exactPattern = `${query}%`;
  
  return stmt.all(
    currentUserId, currentUserId, currentUserId, currentUserId, currentUserId, currentUserId,
    searchPattern, searchPattern, searchPattern, exactPattern, limit
  );
}

export function getSuggestedUsers(userId, limit = 10) {
  const stmt = db.prepare(`
    SELECT up.user_id, up.username, up.full_name, up.profile_picture_url, 
           up.pincode, up.bio,
           COUNT(mutual.friend_id) as mutual_friends_count
    FROM user_profiles up
    LEFT JOIN (
      SELECT 
        CASE WHEN f1.user1_id = ? THEN f1.user2_id ELSE f1.user1_id END as friend_id,
        CASE WHEN f2.user1_id != ? THEN f2.user1_id ELSE f2.user2_id END as mutual_friend_id
      FROM friendships f1
      JOIN friendships f2 ON (
        (f1.user1_id = f2.user1_id OR f1.user1_id = f2.user2_id OR 
         f1.user2_id = f2.user1_id OR f1.user2_id = f2.user2_id)
        AND f1.id != f2.id
      )
      WHERE (f1.user1_id = ? OR f1.user2_id = ?)
      AND (f2.user1_id != ? AND f2.user2_id != ?)
    ) mutual ON up.user_id = mutual.mutual_friend_id
    WHERE up.user_id != ?
    AND up.user_id NOT IN (
      SELECT CASE WHEN user1_id = ? THEN user2_id ELSE user1_id END 
      FROM friendships 
      WHERE user1_id = ? OR user2_id = ?
    )
    AND up.user_id NOT IN (
      SELECT following_id FROM followers WHERE follower_id = ?
    )
    GROUP BY up.user_id
    ORDER BY mutual_friends_count DESC, RANDOM()
    LIMIT ?
  `);
  
  return stmt.all(userId, userId, userId, userId, userId, userId, userId, userId, userId, userId, userId, limit);
}

// Connection statistics
export function getUserConnectionStats(userId) {
  // First check if the user exists in user_profiles
  const userExistsStmt = db.prepare(`
    SELECT COUNT(*) as count FROM user_profiles WHERE user_id = ?
  `);
  const userExists = userExistsStmt.get(userId);
  
  if (!userExists || userExists.count === 0) {
    // Return default stats if user doesn't exist
    return {
      id: null,
      user_id: userId,
      friends_count: 0,
      followers_count: 0,
      following_count: 0,
      pending_requests_count: 0
    };
  }

  const stmt = db.prepare(`
    SELECT * FROM user_connections WHERE user_id = ?
  `);
  
  let stats = stmt.get(userId);
  
  if (!stats) {
    // Create initial stats if they don't exist
    try {
      const createStmt = db.prepare(`
        INSERT INTO user_connections (id, user_id, friends_count, followers_count, following_count, pending_requests_count)
        VALUES (?, ?, 0, 0, 0, 0)
      `);
      const statsId = uuidv4();
      createStmt.run(statsId, userId);
      
      stats = {
        id: statsId,
        user_id: userId,
        friends_count: 0,
        followers_count: 0,
        following_count: 0,
        pending_requests_count: 0
      };
    } catch (error) {
      console.error('Error creating user connection stats:', error);
      // Return default stats if creation fails
      return {
        id: null,
        user_id: userId,
        friends_count: 0,
        followers_count: 0,
        following_count: 0,
        pending_requests_count: 0
      };
    }
  }
  
  return stats;
}

// Check if friend request already exists
export function hasPendingFriendRequest(requesterId, requestedId) {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM friend_requests 
    WHERE ((requester_id = ? AND requested_id = ?) OR (requester_id = ? AND requested_id = ?))
    AND status = 'pending'
  `);
  
  const result = stmt.get(requesterId, requestedId, requestedId, requesterId);
  return result.count > 0;
}

export default {
  sendFriendRequest,
  getFriendRequests,
  respondToFriendRequest,
  followUser,
  unfollowUser,
  isFollowing,
  areFriends,
  getFriends,
  getFollowers,
  getFollowing,
  searchUsers,
  getSuggestedUsers,
  getUserConnectionStats,
  hasPendingFriendRequest
};