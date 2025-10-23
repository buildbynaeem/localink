import Database from 'better-sqlite3';
import { join } from 'path';

// Initialize database connection
const dbPath = join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const stmt = db.prepare(`
      SELECT 
        pcl.*,
        sp.service_type,
        sp.hourly_rate,
        up.username,
        up.full_name,
        up.phone
      FROM provider_call_logs pcl
      LEFT JOIN service_providers sp ON pcl.provider_id = sp.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE pcl.request_id = ?
      ORDER BY pcl.created_at DESC
    `);

    const callLogs = stmt.all(id);

    return new Response(JSON.stringify({
      success: true,
      callLogs: callLogs,
      count: callLogs.length
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching call logs:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch call logs',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const {
      provider_id,
      call_id = null,
      phone_number,
      call_status,
      call_duration = 0,
      provider_response = null,
      response_reason = null,
      ai_transcript = null,
      call_cost = 0.00
    } = body;

    // Validate required fields
    if (!provider_id || !phone_number || !call_status) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing required fields: provider_id, phone_number, call_status'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verify request exists
    const requestStmt = db.prepare('SELECT id FROM service_requests_enhanced WHERE request_id = ?');
    const requestExists = requestStmt.get(id);

    if (!requestExists) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Service request not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verify provider exists
    const providerStmt = db.prepare('SELECT id FROM service_providers WHERE id = ?');
    const providerExists = providerStmt.get(provider_id);

    if (!providerExists) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Service provider not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Insert call log
    const insertStmt = db.prepare(`
      INSERT INTO provider_call_logs (
        request_id, provider_id, call_id, phone_number, call_status,
        call_duration, provider_response, response_reason, ai_transcript, call_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertStmt.run(
      id,
      provider_id,
      call_id,
      phone_number,
      call_status,
      call_duration,
      provider_response,
      response_reason,
      ai_transcript,
      call_cost
    );

    // Fetch the created log with provider details
    const selectStmt = db.prepare(`
      SELECT 
        pcl.*,
        sp.service_type,
        sp.hourly_rate,
        up.username,
        up.full_name,
        up.phone
      FROM provider_call_logs pcl
      LEFT JOIN service_providers sp ON pcl.provider_id = sp.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE pcl.id = ?
    `);

    const newLog = selectStmt.get(result.lastInsertRowid);

    // If provider accepted, update the service request
    if (provider_response === 'accepted') {
      const updateRequestStmt = db.prepare(`
        UPDATE service_requests_enhanced 
        SET status = 'accepted', assigned_provider_id = ?
        WHERE request_id = ?
      `);
      updateRequestStmt.run(provider_id, id);
    }

    return new Response(JSON.stringify({
      success: true,
      callLog: newLog,
      message: 'Call log created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating call log:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to create call log',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { log_id, ...updateData } = body;

    if (!log_id) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Call log ID is required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Build dynamic update query
    const allowedFields = [
      'call_status', 'call_duration', 'provider_response', 
      'response_reason', 'ai_transcript', 'call_cost'
    ];
    
    const updateFields = [];
    const params_array = [];

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = ?`);
        params_array.push(updateData[key]);
      }
    });

    if (updateFields.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'No valid fields to update'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    params_array.push(log_id);
    params_array.push(id);

    const updateStmt = db.prepare(`
      UPDATE provider_call_logs 
      SET ${updateFields.join(', ')} 
      WHERE id = ? AND request_id = ?
    `);

    const result = updateStmt.run(...params_array);

    if (result.changes === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Call log not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // If provider response changed to accepted, update service request
    if (updateData.provider_response === 'accepted') {
      // Get provider_id from the log
      const logStmt = db.prepare('SELECT provider_id FROM provider_call_logs WHERE id = ?');
      const log = logStmt.get(log_id);
      
      if (log) {
        const updateRequestStmt = db.prepare(`
          UPDATE service_requests_enhanced 
          SET status = 'accepted', assigned_provider_id = ?
          WHERE request_id = ?
        `);
        updateRequestStmt.run(log.provider_id, id);
      }
    }

    // Fetch updated log
    const selectStmt = db.prepare(`
      SELECT 
        pcl.*,
        sp.service_type,
        sp.hourly_rate,
        up.username,
        up.full_name,
        up.phone
      FROM provider_call_logs pcl
      LEFT JOIN service_providers sp ON pcl.provider_id = sp.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE pcl.id = ?
    `);

    const updatedLog = selectStmt.get(log_id);

    return new Response(JSON.stringify({
      success: true,
      callLog: updatedLog,
      message: 'Call log updated successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating call log:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to update call log',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}