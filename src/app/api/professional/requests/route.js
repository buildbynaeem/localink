import Database from 'better-sqlite3';
import path from 'path';

// Use the same DB as request creation
const dbPath = path.join(process.cwd(), 'database.sqlite');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const limit = searchParams.get('limit') || 50;

    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);
    db.pragma('foreign_keys = ON');

    // Map userId -> all providerIds for this user
    const providerRows = db.prepare('SELECT id FROM service_providers WHERE user_id = ?').all(userId);
    const providerIds = providerRows.map(r => r.id);

    if (!providerIds.length) {
      db.close();
      return new Response(JSON.stringify({ success: true, requests: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Build query based on filters (use IN (...) for multiple providerIds)
    const inPlaceholders = providerIds.map(() => '?').join(',');
    let query = `
      SELECT 
        sr.*,
        sr.customer_name,
        sr.customer_phone,
        '' as customer_email
      FROM service_requests_enhanced sr
      WHERE sr.assigned_provider_id IN (${inPlaceholders})
    `;
    
    const params = [...providerIds];
    
    if (status) {
      query += ' AND sr.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY sr.created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const stmt = db.prepare(query);
    const requests = stmt.all(...params);

    db.close();

    return new Response(JSON.stringify({
      success: true,
      requests: requests
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching service requests:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch service requests' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}