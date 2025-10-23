import Database from 'better-sqlite3';
import path from 'path';

// Use the same DB as service request creation
const dbPath = path.join(process.cwd(), 'database.sqlite');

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

    const db = new Database(dbPath);
    db.pragma('foreign_keys = ON');

    // Map userId -> all providerIds for this user
    const providerRows = db.prepare('SELECT id FROM service_providers WHERE user_id = ?').all(userId);
    const providerIds = providerRows.map(r => r.id);

    if (!providerIds.length) {
      db.close();
      return new Response(JSON.stringify({
        success: true,
        stats: {
          totalRequests: 0,
          pendingRequests: 0,
          activeRequests: 0,
          completedRequests: 0,
          estimatedMonthlyEarnings: 0,
          recentActivity: [],
          serviceTypeBreakdown: [],
          averageResponseTime: 0
        }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const inPlaceholders = providerIds.map(() => '?').join(',');

    // Get total requests count
    const totalRequestsStmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders})
    `);
    const totalRequests = totalRequestsStmt.get(...providerIds)?.count || 0;

    // Get pending requests count
    const pendingRequestsStmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders}) AND status = 'pending'
    `);
    const pendingRequests = pendingRequestsStmt.get(...providerIds)?.count || 0;

    // Get active requests count (accepted + in_progress)
    const activeRequestsStmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders}) AND status IN ('accepted', 'in_progress')
    `);
    const activeRequests = activeRequestsStmt.get(...providerIds)?.count || 0;

    // Get completed requests count
    const completedRequestsStmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders}) AND status = 'completed'
    `);
    const completedRequests = completedRequestsStmt.get(...providerIds)?.count || 0;

    // Calculate monthly earnings (placeholder based on completed in last 30 days)
    const monthlyEarningsStmt = db.prepare(`
      SELECT COUNT(*) as count 
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders}) 
        AND status = 'completed' 
        AND created_at >= date('now', '-30 days')
    `);
    const monthlyCompletedRequests = monthlyEarningsStmt.get(...providerIds)?.count || 0;
    const estimatedEarningsPerJob = 150; // average per completed job
    const monthlyEarnings = monthlyCompletedRequests * estimatedEarningsPerJob;

    // Recent activity (last 7 days) grouped by date and status
    const recentActivityStmt = db.prepare(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as requests_count,
        status
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders})
        AND created_at >= date('now', '-7 days')
      GROUP BY DATE(created_at), status
      ORDER BY date DESC
    `);
    const recentActivity = recentActivityStmt.all(...providerIds);

    // Service breakdown
    const serviceBreakdownStmt = db.prepare(`
      SELECT 
        service_type,
        COUNT(*) as count,
        AVG(CASE WHEN status = 'completed' THEN 1.0 ELSE 0.0 END) as completion_rate
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders})
      GROUP BY service_type
      ORDER BY count DESC
    `);
    const serviceBreakdown = serviceBreakdownStmt.all(...providerIds);

    // Average response time (minutes)
    const avgResponseTimeStmt = db.prepare(`
      SELECT 
        AVG(
          CASE 
            WHEN status != 'pending' THEN 
              (julianday(updated_at) - julianday(created_at)) * 24 * 60
            ELSE NULL 
          END
        ) as avg_response_minutes
      FROM service_requests_enhanced 
      WHERE assigned_provider_id IN (${inPlaceholders}) AND status != 'pending'
    `);
    const avgResponseTime = avgResponseTimeStmt.get(...providerIds)?.avg_response_minutes || 0;

    db.close();

    return new Response(JSON.stringify({
      success: true,
      stats: {
        totalRequests,
        pendingRequests,
        activeRequests,
        completedRequests,
        estimatedMonthlyEarnings: monthlyEarnings,
        recentActivity,
        serviceTypeBreakdown: serviceBreakdown,
        averageResponseTime: Math.round(avgResponseTime)
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching professional stats:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch professional statistics' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}