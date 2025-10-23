import socialDbUtils from '../../../../utils/socialDbUtils.js';

// GET - Get user connection statistics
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

    const stats = socialDbUtils.getUserConnectionStats(userId);

    return new Response(JSON.stringify({ 
      success: true, 
      stats: stats
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching connection stats:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to fetch connection statistics',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}