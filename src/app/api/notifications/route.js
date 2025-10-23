import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
import { sendNotificationEmail } from '../../../utils/emailer.js'

// GET - Fetch notifications for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const category = searchParams.get('category'); // 'professional', 'community', 'official', or 'all'
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = parseInt(searchParams.get('limit')) || 50;

    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);
    
    let query = `
      SELECT 
        id,
        user_id,
        type,
        title,
        message,
        data,
        is_read,
        priority,
        category,
        action_required,
        related_id,
        created_at,
        updated_at
      FROM notifications 
      WHERE user_id = ?
    `;
    
    const params = [userId];

    // Add category filter
    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    // Add unread filter
    if (unreadOnly) {
      query += ' AND is_read = FALSE';
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);

    const stmt = db.prepare(query);
    const notifications = stmt.all(...params);

    // Parse JSON data field for each notification
    const processedNotifications = notifications.map(notification => ({
      ...notification,
      data: notification.data ? JSON.parse(notification.data) : null,
      is_read: Boolean(notification.is_read),
      action_required: Boolean(notification.action_required)
    }));

    db.close();

    return new Response(JSON.stringify({ 
      notifications: processedNotifications,
      total: processedNotifications.length 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch notifications' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST - Create a new notification
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      userId, 
      type, 
      title, 
      message, 
      data = null, 
      priority = 'normal',
      category = 'general',
      actionRequired = false,
      relatedId = null,
      email: emailFromClient
    } = body;

    if (!userId || !type || !title || !message) {
      return new Response(JSON.stringify({ 
        error: 'userId, type, title, and message are required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);
    
    const stmt = db.prepare(`
      INSERT INTO notifications (
        user_id, type, title, message, data, priority, category, action_required, related_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      userId,
      type,
      title,
      message,
      data ? JSON.stringify(data) : null,
      priority,
      category,
      actionRequired ? 1 : 0,
      relatedId
    );

    // Fetch the created notification
    const getStmt = db.prepare('SELECT * FROM notifications WHERE id = ?');
    const notification = getStmt.get(result.lastInsertRowid);

    // Attempt to resolve recipient email
    let recipientEmail = emailFromClient || null;
    try {
      if (!recipientEmail) {
        const emailStmt = db.prepare('SELECT email FROM users WHERE id = ?');
        const row = emailStmt.get(userId);
        if (row && row.email) {
          recipientEmail = row.email;
        }
      }
    } catch (e) {
      console.warn('Failed to lookup email for user', userId, e);
    }

    // Send email in the background (best-effort)
    try {
      if (recipientEmail) {
        const subject = title;
        const text = `${message}`;
        const htmlData = data ? `<pre style="background:#f6f6f6;padding:12px;border-radius:8px">${
          typeof data === 'string' ? data : JSON.stringify(data, null, 2)
        }</pre>` : '';
        const html = `
          <div style="font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif;">
            <h2 style="margin:0 0 8px;">${subject}</h2>
            <p style="margin:0 0 12px;">${message}</p>
            ${htmlData}
            <p style="color:#6b7280;margin-top:16px;">Category: ${category} • Priority: ${priority}${actionRequired ? ' • Action required' : ''}</p>
          </div>
        `;
        await sendNotificationEmail({ to: recipientEmail, subject, text, html });
      } else {
        console.log('Notification created without resolvable email; skipped email send for user', userId);
      }
    } catch (emailErr) {
      console.error('Failed to send notification email:', emailErr);
      // Do not fail the API on email errors
    }

    db.close();

    return new Response(JSON.stringify({ 
      notification: {
        ...notification,
        data: notification.data ? JSON.parse(notification.data) : null,
        is_read: Boolean(notification.is_read),
        action_required: Boolean(notification.action_required)
      }
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating notification:', error);
    return new Response(JSON.stringify({ error: 'Failed to create notification' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PATCH - Update notification (mark as read, etc.)
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { notificationId, isRead, userId } = body;

    if (!notificationId || !userId) {
      return new Response(JSON.stringify({ 
        error: 'notificationId and userId are required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const db = new Database(dbPath);
    
    const stmt = db.prepare(`
      UPDATE notifications 
      SET is_read = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `);

    const result = stmt.run(isRead ? 1 : 0, notificationId, userId);

    if (result.changes === 0) {
      db.close();
      return new Response(JSON.stringify({ 
        error: 'Notification not found or unauthorized' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    db.close();

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Notification updated successfully' 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating notification:', error);
    return new Response(JSON.stringify({ error: 'Failed to update notification' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}