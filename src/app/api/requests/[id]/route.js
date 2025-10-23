import Database from 'better-sqlite3';
import { join } from 'path';
import { sendNotificationEmail } from '../../../../utils/emailer.js'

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
        sr.*,
        sp.user_id as provider_user_id,
        sp.service_type as provider_service_type,
        sp.hourly_rate,
        sp.rating as provider_rating,
        up.username as provider_username,
        up.full_name as provider_name,
        up.phone as provider_phone
      FROM service_requests_enhanced sr
      LEFT JOIN service_providers sp ON sr.assigned_provider_id = sp.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE sr.request_id = ?
    `);

    const request_data = stmt.get(id);

    if (!request_data) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Service request not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get call logs for this request
    const callLogsStmt = db.prepare(`
      SELECT 
        pcl.*,
        sp.service_type,
        up.username,
        up.full_name
      FROM provider_call_logs pcl
      LEFT JOIN service_providers sp ON pcl.provider_id = sp.id
      LEFT JOIN user_profiles up ON sp.user_id = up.user_id
      WHERE pcl.request_id = ?
      ORDER BY pcl.created_at DESC
    `);

    const callLogs = callLogsStmt.all(id);

    return new Response(JSON.stringify({
      success: true,
      request: request_data,
      callLogs: callLogs
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching service request:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch service request',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request, { params }) {
  try {
    const assignedProviderId = params.id ? parseInt(params.id, 10) : null;
    const body = await request.json();

    const {
      customer_name,
      customer_phone,
      customer_email,
      service_type,
      location,
      address,
      description = null,
      priority = 'normal',
      estimated_cost = null
    } = body;

    // Validate required fields
    if (!customer_name || !customer_phone || !service_type || !location || !address) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Ensure optional customer_email column exists for storing requester email
    try {
      const cols = db.prepare(`PRAGMA table_info(service_requests_enhanced)`).all();
      const hasCustomerEmail = cols.some((c) => c.name === 'customer_email');
      if (!hasCustomerEmail) {
        db.prepare(`ALTER TABLE service_requests_enhanced ADD COLUMN customer_email TEXT`).run();
      }
    } catch (e) {
      console.warn('Could not ensure customer_email column:', e?.message || e);
    }

    // Generate a unique request_id
    const requestId = `REQ-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;

    // Insert the service request
    const insertStmt = db.prepare(`
      INSERT INTO service_requests_enhanced (
        request_id, customer_name, customer_phone, customer_email, service_type,
        location, address, description, priority, estimated_cost, status, assigned_provider_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `);

    const result = insertStmt.run(
      requestId,
      customer_name,
      customer_phone,
      customer_email ?? null,
      service_type,
      location,
      address,
      description,
      priority,
      estimated_cost,
      assignedProviderId
    );

    // Fetch the created request
    const selectStmt = db.prepare('SELECT * FROM service_requests_enhanced WHERE id = ?');
    const newRequest = selectStmt.get(result.lastInsertRowid);

    // Create a notification for the assigned provider (if any) and email them
    try {
      if (assignedProviderId !== null) {
        // Get the provider's user_id to target the correct account
        const providerUserStmt = db.prepare('SELECT user_id FROM service_providers WHERE id = ?');
        const providerUserRow = providerUserStmt.get(assignedProviderId);
        const providerUserId = providerUserRow?.user_id;

        if (providerUserId) {
          // Use the same DB file that the notifications API reads from
          const notificationsDbPath = join(process.cwd(), 'localink.db');
          const ndb = new Database(notificationsDbPath);

          const notifStmt = ndb.prepare(`
            INSERT INTO notifications (
              user_id, type, title, message, data, priority, category, action_required, related_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);

          const notificationTitle = `New ${service_type} Request`;
          const notificationMessage = `New request from ${customer_name} at ${address}`;

          const data = JSON.stringify({ requestId, providerId: assignedProviderId, customer: { name: customer_name, phone: customer_phone, email: customer_email } });

          notifStmt.run(
            providerUserId,
            'service_request',
            notificationTitle,
            notificationMessage,
            data,
            'high',
            'professional',
            1,
            requestId
          );

          // Attempt to send an email to provider if resolvable
          try {
            const providerEmailRow = ndb.prepare('SELECT email, name FROM users WHERE id = ?').get(providerUserId);
            if (providerEmailRow?.email) {
              const subject = notificationTitle;
              const text = `${notificationMessage}. Request ID: ${requestId}`;
              const html = `<div style="font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif;"><h2 style="margin:0 0 8px;">${notificationTitle}</h2><p style="margin:0 0 12px;">${notificationMessage}</p><p style="margin:12px 0 0;color:#6b7280;">Request ID: ${requestId}</p></div>`;
              await sendNotificationEmail({ to: providerEmailRow.email, subject, text, html });
            }
          } catch (emailErr) {
            console.warn('Failed to email provider:', emailErr?.message || emailErr);
          }

          ndb.close();
        }
      }
    } catch (notificationError) {
      console.error('Error creating provider notification:', notificationError);
      // Do not fail the request on notification issues
    }

    return new Response(JSON.stringify({
      success: true,
      request: newRequest,
      message: assignedProviderId === null 
        ? 'Service request created successfully (no matching provider found; request left unassigned).'
        : 'Service request created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating service request:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to create service request',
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

    // Check if request exists
    const existingStmt = db.prepare('SELECT id FROM service_requests_enhanced WHERE request_id = ?');
    const existing = existingStmt.get(id);

    if (!existing) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Service request not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Build dynamic update query
    const allowedFields = [
      'status', 'assigned_provider_id', 'priority', 'estimated_cost', 
      'actual_cost', 'scheduled_date', 'completed_date', 'customer_rating', 
      'customer_feedback'
    ];
    
    const updateFields = [];
    const params_array = [];

    Object.keys(body).forEach(key => {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = ?`);
        params_array.push(body[key]);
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

    params_array.push(id);

    const updateStmt = db.prepare(`
      UPDATE service_requests_enhanced 
      SET ${updateFields.join(', ')} 
      WHERE request_id = ?
    `);

    const result = updateStmt.run(...params_array);

    return new Response(JSON.stringify({
      success: true,
      message: 'Service request updated successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating service request:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to update service request',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    // Check if request exists
    const existingStmt = db.prepare('SELECT id FROM service_requests_enhanced WHERE request_id = ?');
    const existing = existingStmt.get(id);

    if (!existing) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Service request not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const deleteStmt = db.prepare('DELETE FROM service_requests_enhanced WHERE request_id = ?');
    deleteStmt.run(id);

    return new Response(JSON.stringify({
      success: true,
      message: 'Service request deleted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error deleting service request:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to delete service request',
      details: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}