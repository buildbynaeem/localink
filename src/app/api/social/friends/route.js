import socialDbUtils from '../../../../utils/socialDbUtils.js';

// GET - Get friend requests or friends list
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') || 'friends'; // 'friends', 'requests_received', 'requests_sent'
    
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let result;
    
    switch (type) {
      case 'friends':
        result = socialDbUtils.getFriends(userId);
        break;
      case 'requests_received':
        result = socialDbUtils.getFriendRequests(userId, 'received');
        break;
      case 'requests_sent':
        result = socialDbUtils.getFriendRequests(userId, 'sent');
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
      type: type
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching friends/requests:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to fetch data',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST - Send friend request
export async function POST(request) {
  try {
    const { requesterId, requestedId, message } = await request.json();
    
    if (!requesterId || !requestedId) {
      return new Response(JSON.stringify({ error: 'Requester ID and Requested ID are required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if users are already friends
    if (socialDbUtils.areFriends(requesterId, requestedId)) {
      return new Response(JSON.stringify({ error: 'Users are already friends' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if there's already a pending request
    if (socialDbUtils.hasPendingFriendRequest(requesterId, requestedId)) {
      return new Response(JSON.stringify({ error: 'Friend request already exists' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = socialDbUtils.sendFriendRequest(requesterId, requestedId, message);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Friend request sent successfully',
      requestId: result.lastInsertRowid
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error sending friend request:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to send friend request',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PUT - Respond to friend request (accept/decline)
export async function PUT(request) {
  try {
    const { requestId, response } = await request.json();
    
    if (!requestId || !response) {
      return new Response(JSON.stringify({ error: 'Request ID and response are required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!['accepted', 'declined'].includes(response)) {
      return new Response(JSON.stringify({ error: 'Response must be "accepted" or "declined"' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    socialDbUtils.respondToFriendRequest(requestId, response);

    return new Response(JSON.stringify({ 
      success: true, 
      message: `Friend request ${response} successfully`
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error responding to friend request:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to respond to friend request',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}