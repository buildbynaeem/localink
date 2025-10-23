import socialDbUtils from '../../../../utils/socialDbUtils.js';

// GET - Get followers or following list
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') || 'followers'; // 'followers', 'following'
    
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let result;
    
    switch (type) {
      case 'followers':
        result = socialDbUtils.getFollowers(userId);
        break;
      case 'following':
        result = socialDbUtils.getFollowing(userId);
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
    console.error('Error fetching followers/following:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to fetch data',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST - Follow a user
export async function POST(request) {
  try {
    const { followerId, followingId } = await request.json();
    
    if (!followerId || !followingId) {
      return new Response(JSON.stringify({ error: 'Follower ID and Following ID are required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (followerId === followingId) {
      return new Response(JSON.stringify({ error: 'Cannot follow yourself' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if already following
    if (socialDbUtils.isFollowing(followerId, followingId)) {
      return new Response(JSON.stringify({ error: 'Already following this user' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const result = socialDbUtils.followUser(followerId, followingId);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Successfully followed user',
      followId: result.lastInsertRowid
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error following user:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to follow user',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// DELETE - Unfollow a user
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const followerId = searchParams.get('followerId');
    const followingId = searchParams.get('followingId');
    
    if (!followerId || !followingId) {
      return new Response(JSON.stringify({ error: 'Follower ID and Following ID are required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if currently following
    if (!socialDbUtils.isFollowing(followerId, followingId)) {
      return new Response(JSON.stringify({ error: 'Not currently following this user' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    socialDbUtils.unfollowUser(followerId, followingId);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Successfully unfollowed user'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error unfollowing user:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to unfollow user',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}