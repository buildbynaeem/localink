import Database from 'better-sqlite3';
import path from 'path';
import { sendNotificationEmail } from '../../../../../utils/emailer.js';

const dbPath = path.join(process.cwd(), 'database.sqlite');

export async function PUT(request, { params }) {
  try {
    const { requestId } = params;
    const body = await request.json();
    const { action, message, professionalId } = body;

    if (!requestId || !action || !professionalId) {
      return new Response(JSON.stringify({ error: 'Request ID, action, and professional ID are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);

    // Resolve all providerIds for this user (a user can have multiple provider profiles)
    const providerRows = db.prepare('SELECT id, service_type FROM service_providers WHERE user_id = ?').all(professionalId);
    const providerIds = providerRows.map(r => r.id);

    // Fetch existing request (include service_type for matching the right provider)
    const existingRequest = db.prepare(
      'SELECT request_id, status, assigned_provider_id, service_type FROM service_requests_enhanced WHERE request_id = ?'
    ).get(requestId);

    if (!existingRequest) {
      db.close();
      return new Response(JSON.stringify({ error: 'Service request not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Determine new status based on action
    let newStatus;
    switch (action) {
      case 'accept':
        newStatus = 'accepted';
        break;
      case 'reject':
      case 'decline':
        newStatus = 'cancelled';
        break;
      case 'start':
        newStatus = 'in_progress';
        break;
      case 'complete':
        newStatus = 'completed';
        break;
      default:
        db.close();
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
    }

    // Validate status transition
    const validTransitions = {
      pending: ['accepted', 'cancelled'],
      accepted: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
      completed: [],
      cancelled: []
    };

    if (!validTransitions[existingRequest.status]?.includes(newStatus)) {
      db.close();
      return new Response(
        JSON.stringify({ error: `Cannot transition from ${existingRequest.status} to ${newStatus}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Authorization and assignment rules
    const ownsRequest = providerIds.includes(existingRequest.assigned_provider_id);

    // Accept: allow claiming an unassigned pending request; assign a matching provider for this user
    if (action === 'accept') {
      if (!providerIds.length) {
        db.close();
        return new Response(JSON.stringify({ error: 'Provider not found for this professional' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Pick a providerId that matches the request's service_type, else fallback to first provider of user
      const matchingProvider = providerRows.find(r => r.service_type === existingRequest.service_type);
      const targetProviderId = existingRequest.assigned_provider_id || matchingProvider?.id || providerIds[0];

      const updateStmt = db.prepare(
        `UPDATE service_requests_enhanced 
         SET status = ?, assigned_provider_id = COALESCE(assigned_provider_id, ?), updated_at = datetime('now')
         WHERE request_id = ?`
      );
      const result = updateStmt.run(newStatus, targetProviderId, requestId);

      if (result.changes === 0) {
        // If no changes, check if already in desired state
        const after = db.prepare(
          'SELECT status, assigned_provider_id FROM service_requests_enhanced WHERE request_id = ?'
        ).get(requestId);
        if (after && after.status === newStatus) {
          // Treat as success to avoid confusing failures when state is already correct
          const updatedRequest = db.prepare(
            `SELECT 
              sr.*, 
              sr.customer_name as customer_name, 
              sr.customer_phone as customer_phone,
              sr.customer_email as customer_email
            FROM service_requests_enhanced sr 
            WHERE sr.request_id = ?`
          ).get(requestId);

          // Send acceptance email
          try { await sendAcceptanceEmail(db, { requestId, professionalId, providerId: targetProviderId }); } catch (e) { console.warn('Acceptance email failed:', e?.message || e); }

          db.close();
          return new Response(
            JSON.stringify({ success: true, message: `Request ${action}ed successfully`, request: updatedRequest }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        db.close();
        return new Response(JSON.stringify({ error: 'Failed to update service request' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // After a successful accept, send email notification to the requester
      try { await sendAcceptanceEmail(db, { requestId, professionalId, providerId: targetProviderId }); } catch (e) { console.warn('Acceptance email failed:', e?.message || e); }

    } else {
      // Other actions require ownership (any of the user's provider IDs)
      if (!ownsRequest) {
        db.close();
        return new Response(JSON.stringify({ error: 'Unauthorized: request not assigned to this provider' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Restrict update to rows owned by any provider of this user
      const placeholders = providerIds.map(() => '?').join(',');
      const updateStmt = db.prepare(
        `UPDATE service_requests_enhanced 
         SET status = ?, updated_at = datetime('now')
         WHERE request_id = ? AND assigned_provider_id IN (${placeholders})`
      );
      const result = updateStmt.run(newStatus, requestId, ...providerIds);

      if (result.changes === 0) {
        // If no changes, allow success if already in desired state
        const after = db.prepare(
          `SELECT status FROM service_requests_enhanced WHERE request_id = ? AND assigned_provider_id IN (${placeholders})`
        ).get(requestId, ...providerIds);
        if (after && after.status === newStatus) {
          const updatedRequest = db.prepare(
            `SELECT 
              sr.*, 
              sr.customer_name as customer_name, 
              sr.customer_phone as customer_phone,
              sr.customer_email as customer_email
            FROM service_requests_enhanced sr 
            WHERE sr.request_id = ?`
          ).get(requestId);
          db.close();
          return new Response(
            JSON.stringify({ success: true, message: `Request ${action}ed successfully`, request: updatedRequest }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        db.close();
        return new Response(JSON.stringify({ error: 'Failed to update service request' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Log the status change (optional - for audit trail)
    try {
      const logStmt = db.prepare(
        `INSERT INTO request_status_log (request_id, old_status, new_status, changed_by, message, created_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))`
      );
      logStmt.run(requestId, existingRequest.status, newStatus, professionalId, message || '');
    } catch (logError) {
      console.warn('Failed to log status change:', logError);
    }

    // Fetch updated request details
    const updatedRequest = db.prepare(
      `SELECT 
        sr.*, 
        sr.customer_name as customer_name, 
        sr.customer_phone as customer_phone,
        sr.customer_email as customer_email
      FROM service_requests_enhanced sr 
      WHERE sr.request_id = ?`
    ).get(requestId);

    db.close();

    return new Response(
      JSON.stringify({ success: true, message: `Request ${action}ed successfully`, request: updatedRequest }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error updating service request:', error);
    return new Response(JSON.stringify({ error: 'Failed to update service request' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Helper to send acceptance email to requester
async function sendAcceptanceEmail(db, { requestId, professionalId, providerId }) {
  // Get provider user details (email, name)
  const providerUser = db.prepare('SELECT name, email FROM users WHERE id = ?').get(professionalId);

  // Get request details including customer email (if stored)
  const reqRow = db.prepare(
    'SELECT customer_email, customer_name, customer_phone, service_type, address, location FROM service_requests_enhanced WHERE request_id = ?'
  ).get(requestId);

  if (!reqRow) return;

  let toEmail = reqRow.customer_email || null;

  // Fallback: resolve requester email from phone via user_profiles -> users
  if (!toEmail && reqRow.customer_phone) {
    const fallback = db.prepare(
      `SELECT u.email AS email
       FROM user_profiles up
       JOIN users u ON u.id = up.user_id
       WHERE up.phone = ?
       LIMIT 1`
    ).get(reqRow.customer_phone);
    if (fallback?.email) toEmail = fallback.email;
  }

  if (!toEmail) return; // No email available; skip silently

  const providerName = providerUser?.name || 'Provider';
  const providerEmail = providerUser?.email || undefined;

  const subject = `Your ${reqRow.service_type || 'service'} request has been accepted`;
  const text = `Hello ${reqRow.customer_name || ''},\n\nYour service request has been accepted by ${providerName}.\n\nService: ${reqRow.service_type || ''}\nLocation: ${reqRow.location || ''}\nAddress: ${reqRow.address || ''}\nRequest ID: ${requestId}\n\nYou can reply to this email to contact the provider.`;
  const html = `
    <div style=\"font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.5;color:#111827;\">
      <h2 style=\"margin:0 0 12px;\">Service Accepted</h2>
      <p style=\"margin:0 0 12px;\">Hello <strong>${reqRow.customer_name || ''}</strong>,</p>
      <p style=\"margin:0 0 12px;\">Your service request has been accepted by <strong>${providerName}</strong>.</p>
      <ul style=\"margin:0 0 12px;padding:0 0 0 18px;\">
        <li><strong>Service:</strong> ${reqRow.service_type || ''}</li>
        <li><strong>Location:</strong> ${reqRow.location || ''}</li>
        <li><strong>Address:</strong> ${reqRow.address || ''}</li>
        <li><strong>Request ID:</strong> ${requestId}</li>
      </ul>
      <p style=\"margin:16px 0 0;color:#6b7280;\">You can reply to this email to contact the provider.</p>
    </div>
  `;

  await sendNotificationEmail({ to: toEmail, subject, text, html, from: providerEmail, replyTo: providerEmail });
}

export async function GET(request, { params }) {
  try {
    const { requestId } = params;
    const { searchParams } = new URL(request.url);
    const professionalId = searchParams.get('professionalId');

    if (!requestId) {
      return new Response(JSON.stringify({ error: 'Request ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);

    let query = `
      SELECT 
        sr.*,
        sr.customer_name,
        sr.customer_phone,
        sr.customer_email
      FROM service_requests_enhanced sr
      WHERE sr.request_id = ?
    `;
    
    const params_array = [requestId];
    
    // If professionalId is provided, verify ownership
    if (professionalId) {
      query += ' AND sr.assigned_provider_id = ?';
      params_array.push(professionalId);
    }

    const stmt = db.prepare(query);
    const requestData = stmt.get(...params_array);
    db.close();

    if (!requestData) {
      return new Response(JSON.stringify({ error: 'Service request not found or not authorized' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ request: requestData }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching service request details:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch request details' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}