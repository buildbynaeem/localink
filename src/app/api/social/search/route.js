import socialDbUtils from '../../../../utils/socialDbUtils.js';

// GET - Search users and get suggestions
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const query = searchParams.get('query');
    const type = searchParams.get('type') || 'search'; // 'search', 'suggestions'
    const limit = parseInt(searchParams.get('limit')) || 20;
    
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let result;
    
    switch (type) {
      case 'search':
        if (!query || query.trim().length < 2) {
          return new Response(JSON.stringify({ error: 'Search query must be at least 2 characters' }), { 
            status: 400,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        result = socialDbUtils.searchUsers(query.trim(), userId, limit);
        break;
        
      case 'suggestions':
        result = socialDbUtils.getSuggestedUsers(userId, limit);
        break;
        
      default:
        return new Response(JSON.stringify({ error: 'Invalid type parameter' }), { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      data: result,
      type: type,
      query: query || null
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error searching users:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to search users',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}