import Database from 'better-sqlite3';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

// Use the main SQLite database and enable FKs
const dbPath = join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const serviceType = url.searchParams.get('service_type');
    const location = url.searchParams.get('location');
    const isAvailable = url.searchParams.get('is_available');

    // Ensure business_name column exists to support selection in queries
    try {
      db.prepare('ALTER TABLE service_providers ADD COLUMN business_name TEXT').run();
    } catch (e) {
      if (!String(e?.message || '').includes('duplicate column name')) {
        console.warn('ALTER TABLE service_providers add business_name failed:', e?.message || e);
      }
    }

    // Build dynamic query with filters
    let query = `
      SELECT 
        sp.*,
        u.email as email,
        up.username,
        up.full_name,
        sp.business_name as business_name,
        up.phone,
        up.profile_picture_url
      FROM service_providers sp
      LEFT JOIN users u ON sp.user_id = u.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE 1 = 1
    `;
    const params = [];

    // Availability filter (default: include available; if explicitly is_available=false, include all)
    if (isAvailable !== 'false') {
      query += ' AND COALESCE(sp.is_available, 1) != 0';
    }

    if (serviceType) {
      query += ' AND sp.service_type = ?';
      params.push(serviceType);
    }

    if (location) {
      query += ' AND sp.location = ?';
      params.push(location);
    }

    query += ' ORDER BY COALESCE(sp.rating, 0) DESC, COALESCE(sp.reviews_count, 0) DESC, sp.created_at DESC';

    const stmt = db.prepare(query);
    const providers = stmt.all(...params);

    return new Response(
      JSON.stringify({ success: true, providers }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error fetching providers:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to fetch providers', details: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      user_id,
      service_type,
      location,
      hourly_rate = 0,
      bio = null,
      skills = [], // allow array; store as JSON
      is_available = true,
      rating = 0,
      reviews_count = 0,
      business_name = null
    } = body;

    // Validate required fields
    const missing = [];
    if (!user_id) missing.push('user_id');
    if (!service_type) missing.push('service_type');
    if (!location) missing.push('location');

    if (missing.length) {
      return new Response(
        JSON.stringify({ success: false, error: `Missing required fields: ${missing.join(', ')}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Ensure users table exists (satisfy FK for profiles)
    db.prepare(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT,
        avatar_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();

    // Ensure user profile exists to satisfy FK to user_profiles(user_id)
    const existingProfile = db.prepare('SELECT id, full_name FROM user_profiles WHERE user_id = ? LIMIT 1').get(user_id);
    if (!existingProfile) {
      // Create minimal user (if absent) and a minimal profile row
      const existingUser = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id);
      if (!existingUser) {
        const inferredEmail = typeof user_id === 'string' && user_id.includes('@') ? user_id : null;
        db.prepare('INSERT OR IGNORE INTO users (id, name, email) VALUES (?, ?, ?)').run(user_id, null, inferredEmail);
      }

      // Generate a safe, unique username
      const base = typeof user_id === 'string' ? user_id.split('@')[0] : `user_${String(user_id)}`;
      const safeBase = base.replace(/[^a-zA-Z0-9_]/g, '_');
      const username = `${safeBase}_${Math.random().toString(36).slice(2,6)}`;

      db.prepare(`
        INSERT INTO user_profiles (id, user_id, username, full_name, address, pincode)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(uuidv4(), user_id, username, business_name || null, location || '', '000000');
    } else if (business_name && (!existingProfile.full_name || existingProfile.full_name.trim() === '')) {
      // Update full_name if missing and business_name provided
      db.prepare('UPDATE user_profiles SET full_name = ? WHERE user_id = ?').run(business_name, user_id);
    }

    // Prevent duplicate provider for same user and service type
    const existing = db.prepare('SELECT id FROM service_providers WHERE user_id = ? AND service_type = ? LIMIT 1').get(user_id, service_type);
    if (existing?.id) {
      return new Response(
        JSON.stringify({ success: false, error: 'Provider already exists for this user and service type' }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Ensure business_name column exists on service_providers
    try {
      db.prepare('ALTER TABLE service_providers ADD COLUMN business_name TEXT').run();
    } catch (e) {
      // Ignore error if column already exists
      if (!String(e?.message || '').includes('duplicate column name')) {
        console.warn('ALTER TABLE service_providers add business_name failed:', e?.message || e);
      }
    }

    const insertStmt = db.prepare(`
      INSERT INTO service_providers (
        user_id, service_type, location, hourly_rate, bio, skills, is_available, rating, reviews_count, business_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertStmt.run(
      user_id,
      service_type,
      location,
      hourly_rate ?? 0,
      bio ?? null,
      Array.isArray(skills) ? JSON.stringify(skills) : (skills ?? null),
      is_available ? 1 : 0,
      rating ?? 0,
      reviews_count ?? 0,
      business_name ?? null
    );

    const providerId = result.lastInsertRowid;

    const getStmt = db.prepare(`
      SELECT 
        sp.*,
        u.email as email,
        up.username,
        up.full_name,
        sp.business_name as business_name,
        up.phone,
        up.profile_picture_url
      FROM service_providers sp
      LEFT JOIN users u ON sp.user_id = u.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE sp.id = ?
    `);

    const provider = getStmt.get(providerId);

    return new Response(
      JSON.stringify({ success: true, provider, message: 'Service provider created successfully' }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error creating provider:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to create provider', details: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}