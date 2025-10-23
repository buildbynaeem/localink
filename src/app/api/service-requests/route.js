import Database from 'better-sqlite3';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { sendNotificationEmail } from '../../../utils/emailer.js'

// Initialize database connection
const dbPath = join(process.cwd(), 'database.sqlite');

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = [
      'serviceCategory', 'description',
      'urgency', 'address', 'contactName', 'contactPhone'
    ];
    
    const missingFields = requiredFields.filter(field => !body[field]);
    if (missingFields.length > 0) {
      return new Response(
        JSON.stringify({ error: `Missing required fields: ${missingFields.join(', ')}` }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Initialize database connection
    const db = new Database(dbPath);
    db.pragma('foreign_keys = ON');

    // Generate unique request ID
    const requestId = `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Prepare service request data for service_requests_enhanced table
    const serviceRequestData = {
      request_id: requestId,
      customer_name: body.contactName,
      customer_phone: body.contactPhone,
      service_type: body.serviceCategory,
      location: body.address.split(',').pop().trim() || body.address, // Extract location from address
      address: body.address,
      description: body.description,
      status: 'pending',
      priority: body.urgency || 'normal'
    };

    // Create service request in database using service_requests_enhanced table
    const stmt = db.prepare(`
      INSERT INTO service_requests_enhanced (
        request_id, customer_name, customer_phone, service_type, 
        location, address, description, status, priority
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      serviceRequestData.request_id,
      serviceRequestData.customer_name,
      serviceRequestData.customer_phone,
      serviceRequestData.service_type,
      serviceRequestData.location,
      serviceRequestData.address,
      serviceRequestData.description,
      serviceRequestData.status,
      serviceRequestData.priority
    );

    // Get the created service request by stable request_id (avoids bigint/id pitfalls)
    const getStmt = db.prepare('SELECT * FROM service_requests_enhanced WHERE request_id = ?');
    const serviceRequest = getStmt.get(serviceRequestData.request_id);

    db.close();
    
    if (!serviceRequest && (result?.changes ?? 0) < 1) {
      return new Response(
        JSON.stringify({ error: 'Failed to create service request' }),
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Email the requester directly (preferred over in-app notification)
    try {
      const requesterEmail = body.contactEmail;
      if (requesterEmail) {
        const subject = `Your ${body.serviceCategory} request has been submitted`;
        const text = `Hi ${body.contactName},\n\nYour ${body.serviceCategory} service request has been submitted for ${body.address}. We will notify local professionals.\n\nRequest ID: ${requestId}\nPriority: ${body.urgency}\nDescription: ${body.description}`;
        const html = `
          <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;">
            <h2>Request Submitted</h2>
            <p>Hi <strong>${body.contactName}</strong>,</p>
            <p>Your <strong>${body.serviceCategory}</strong> service request has been submitted for <strong>${body.address}</strong>.</p>
            <ul>
              <li><strong>Request ID:</strong> ${requestId}</li>
              <li><strong>Priority:</strong> ${body.urgency}</li>
              <li><strong>Description:</strong> ${body.description}</li>
            </ul>
            <p>We will alert relevant providers and share responses soon.</p>
          </div>
        `;
        await sendNotificationEmail({ to: requesterEmail, subject, text, html });
      }
    } catch (emailErr) {
      console.warn('Failed to send requester email:', emailErr?.message || emailErr);
    }

    // Create a notification for the new service request (kept for legacy UI but non-blocking)
    try {
      const db2 = new Database(dbPath);
      const notificationStmt = db2.prepare(`
        INSERT INTO notifications (
          user_id, type, title, message, is_read, created_at
        ) VALUES (?, ?, ?, ?, ?, ?)
      `);

      const notificationTitle = `New ${body.serviceCategory} Request`;
      const notificationMessage = `Service request "${body.title || body.serviceCategory}" has been submitted for ${body.address}`;
      
      notificationStmt.run(
        1, // Default user ID for now
        'service_request',
        notificationTitle,
        notificationMessage,
        0,
        new Date().toISOString()
      );
      
      db2.close();
      console.log('Created notification for new service request');
    } catch (notificationError) {
      console.error('Error creating notification:', notificationError);
      // Don't fail the request if notifications fail, just log the error
    }

    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Service request created successfully',
        serviceRequest: serviceRequest
      }),
      { 
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error creating service request:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 50;
    const status = searchParams.get('status') || 'all';

    const db = new Database(dbPath);

    let query = `
      SELECT 
        id, request_id, customer_name, customer_phone, service_type,
        location, address, description, priority, status, created_at, updated_at
      FROM service_requests_enhanced
    `;

    const params = [];

    if (status && status !== 'all') {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);

    const stmt = db.prepare(query);
    const requests = stmt.all(...params);

    db.close();

    return new Response(JSON.stringify({ 
      requests, total: requests.length 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching service requests:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch service requests' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { request_id, ...updateData } = body;

    if (!request_id) {
      return new Response(
        JSON.stringify({ error: 'request_id is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const db = new Database(dbPath);

    // Validate request exists
    const validateStmt = db.prepare('SELECT id FROM service_requests_enhanced WHERE request_id = ?');
    const existing = validateStmt.get(request_id);
    if (!existing) {
      db.close();
      return new Response(
        JSON.stringify({ error: 'Service request not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Allowed update fields
    const allowedFields = [
      'status', 'assigned_provider_id', 'priority', 'estimated_cost',
      'actual_cost', 'scheduled_date', 'completed_date', 'customer_rating',
      'customer_feedback'
    ];

    const updateFields = [];
    const params = [];

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = ?`);
        params.push(updateData[key]);
      }
    });

    if (updateFields.length === 0) {
      db.close();
      return new Response(
        JSON.stringify({ error: 'No valid fields to update' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    params.push(request_id);

    const updateStmt = db.prepare(`
      UPDATE service_requests_enhanced 
      SET ${updateFields.join(', ')} 
      WHERE request_id = ?
    `);

    const result = updateStmt.run(...params);
    db.close();

    if ((result?.changes ?? 0) < 1) {
      return new Response(
        JSON.stringify({ error: 'No changes made' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Service request updated successfully' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error updating service request:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update service request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}