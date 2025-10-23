import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Ensure base users table exists for FK references
function ensureUsersTable() {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT,
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

export function ensureUserExists(userId) {
  ensureUsersTable();
  const stmt = db.prepare('INSERT OR IGNORE INTO users (id) VALUES (?)');
  stmt.run(userId);
}

// Username helpers
export function getUserProfileByUsername(username) {
  const stmt = db.prepare('SELECT * FROM user_profiles WHERE username = ?');
  return stmt.get(username);
}

export function isUsernameAvailable(username, excludeUserId = null) {
  const stmt = excludeUserId
    ? db.prepare('SELECT COUNT(*) as count FROM user_profiles WHERE username = ? AND user_id != ?')
    : db.prepare('SELECT COUNT(*) as count FROM user_profiles WHERE username = ?');
  const result = excludeUserId ? stmt.get(username, excludeUserId) : stmt.get(username);
  return (result?.count || 0) === 0;
}

// Helper function to check if profile is complete
function checkProfileCompletion(profileData) {
  const requiredFields = ['address', 'pincode'];
  return requiredFields.every(field => 
    profileData[field] && profileData[field].toString().trim() !== ''
  );
}

// User Profile operations
export function createUserProfile(profileData) {
  const stmt = db.prepare(`
    INSERT INTO user_profiles (
      id, user_id, username, full_name, phone, address, pincode, 
      bio, profile_picture_url, date_of_birth, gender, occupation, 
      interests, is_complete
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const profileId = uuidv4();
  const isComplete = checkProfileCompletion(profileData);
  
  return stmt.run(
    profileId,
    profileData.user_id,
    profileData.username,
    profileData.full_name || null,
    profileData.phone || null,
    profileData.address || '',
    profileData.pincode || '000000',
    profileData.bio || null,
    profileData.profile_picture_url || null,
    profileData.date_of_birth || null,
    profileData.gender || null,
    profileData.occupation || null,
    profileData.interests || null,
    isComplete ? 1 : 0
  );
}

export function getUserProfileByUserId(userId) {
  const stmt = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?');
  return stmt.get(userId);
}

// Update only provided fields safely (preserve existing values for undefined)
export function updateUserProfile(userId, profileData) {
  const existing = getUserProfileByUserId(userId);
  if (!existing) {
    return { changes: 0 };
  }

  const allowedKeys = [
    'username', 'full_name', 'phone', 'address', 'pincode',
    'bio', 'profile_picture_url', 'date_of_birth', 'gender',
    'occupation', 'interests'
  ];

  const updates = [];
  const params = [];

  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(profileData, key) && profileData[key] !== undefined) {
      updates.push(`${key} = ?`);
      params.push(profileData[key] === '' ? null : profileData[key]);
    }
  }

  // Compute is_complete based on merged data
  const merged = { ...existing, ...Object.fromEntries(Object.entries(profileData).filter(([_, v]) => v !== undefined)) };
  const isComplete = checkProfileCompletion(merged);
  updates.push('is_complete = ?');
  params.push(isComplete ? 1 : 0);

  // Always update timestamp
  updates.push('updated_at = CURRENT_TIMESTAMP');

  if (updates.length === 0) {
    return { changes: 0 };
  }

  const sql = `UPDATE user_profiles SET ${updates.join(', ')} WHERE user_id = ?`;
  const stmt = db.prepare(sql);
  return stmt.run(...params, userId);
}

export function deleteUserProfile(userId) {
  const stmt = db.prepare('DELETE FROM user_profiles WHERE user_id = ?');
  return stmt.run(userId);
}

export function getAllUserProfiles() {
  const stmt = db.prepare('SELECT * FROM user_profiles ORDER BY created_at DESC');
  return stmt.all();
}

export function searchUserProfiles(searchTerm) {
  const stmt = db.prepare(`
    SELECT * FROM user_profiles 
    WHERE username LIKE ? OR full_name LIKE ? OR bio LIKE ?
    ORDER BY created_at DESC
  `);
  const searchPattern = `%${searchTerm}%`;
  return stmt.all(searchPattern, searchPattern, searchPattern);
}

// Get profile completion status
export function getProfileCompletionStatus(userId) {
  const profile = getUserProfileByUserId(userId);
  if (!profile) {
    return { exists: false, isComplete: false };
  }
  
  return {
    exists: true,
    isComplete: !!profile.is_complete,
    profile: profile
  };
}

export default {
  ensureUserExists,
  createUserProfile,
  getUserProfileByUserId,
  getUserProfileByUsername,
  isUsernameAvailable,
  updateUserProfile,
  deleteUserProfile,
  getAllUserProfiles,
  searchUserProfiles,
  getProfileCompletionStatus
};