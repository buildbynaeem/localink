import Database from 'better-sqlite3';
import path from 'path';

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// GET - Retrieve user profile statistics
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get user stats
    const statsStmt = db.prepare('SELECT * FROM user_stats WHERE user_id = ?');
    const stats = statsStmt.get(userId);

    // Get recent reviews
    const reviewsStmt = db.prepare(`
      SELECT * FROM user_reviews 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    const recentReviews = reviewsStmt.all(userId);

    // Get recent activities
    const activitiesStmt = db.prepare(`
      SELECT * FROM user_activities 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    const recentActivities = activitiesStmt.all(userId);

    // Calculate total reviews count
    const reviewCountStmt = db.prepare('SELECT COUNT(*) as count FROM user_reviews WHERE user_id = ?');
    const reviewCount = reviewCountStmt.get(userId);

    return new Response(JSON.stringify({
      stats: stats || {
        services_booked: 0,
        posts_shared: 0,
        comments_made: 0,
        rating: 0.0,
        total_spent: 0.0
      },
      recentReviews,
      recentActivities,
      totalReviews: reviewCount?.count || 0
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching profile stats:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST - Update user statistics
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, type, data } = body;

    if (!userId || !type) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields: userId, type' 
      }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let result;

    switch (type) {
      case 'service_booked':
        // Increment services booked
        const updateServiceStmt = db.prepare(`
          UPDATE user_stats 
          SET services_booked = services_booked + 1, 
              total_spent = total_spent + ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = ?
        `);
        result = updateServiceStmt.run(data.amount || 0, userId);
        break;

      case 'post_shared':
        // Increment posts shared
        const updatePostStmt = db.prepare(`
          UPDATE user_stats 
          SET posts_shared = posts_shared + 1,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = ?
        `);
        result = updatePostStmt.run(userId);
        break;

      case 'comment_made':
        // Increment comments made
        const updateCommentStmt = db.prepare(`
          UPDATE user_stats 
          SET comments_made = comments_made + 1,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = ?
        `);
        result = updateCommentStmt.run(userId);
        break;

      default:
        return new Response(JSON.stringify({ error: 'Invalid update type' }), { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
    }

    if (result.changes === 0) {
      return new Response(JSON.stringify({ error: 'User stats not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Stats updated successfully' 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating profile stats:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}