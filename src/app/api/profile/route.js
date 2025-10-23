import { createUserProfile, getUserProfileByUserId, getUserProfileByUsername, isUsernameAvailable, updateUserProfile, ensureUserExists } from '../../../utils/profileDbUtils.js';

// GET - Retrieve user profile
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

    const profile = getUserProfileByUserId(userId);
    
    if (!profile) {
      // Return status 200 with existence flags instead of 404
      return new Response(JSON.stringify({ exists: false, isComplete: false }), { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ profile, exists: true, isComplete: !!profile.is_complete }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// POST - Create new user profile
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, username, address, pincode, fullName, phone } = body;

    if (!userId || !username || !address || !pincode) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields: userId, username, address, pincode' 
      }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if username is available
    if (!isUsernameAvailable(username)) {
      return new Response(JSON.stringify({ 
        error: 'Username is already taken' 
      }), { 
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const profileData = {
      user_id: userId,
      username,
      address: address || '',
      pincode: pincode || '000000',
      full_name: fullName || null,
      phone: phone || null
    };

    const result = createUserProfile(profileData);
    
    return new Response(JSON.stringify({ 
      success: true, 
      profileId: result.lastInsertRowid,
      message: 'Profile created successfully' 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error creating profile:', error);
    if (typeof profileData !== 'undefined') {
      console.error('Profile data:', profileData);
    }
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// PUT - Update existing user profile
export async function PUT(request) {
  try {
    const body = await request.json();
    const { userId, username, address, pincode, fullName, phone, bio } = body;

    console.log('PUT /api/profile - Received data:', { userId, username, address, pincode, fullName, phone, bio });

    if (!userId) {
      console.log('PUT /api/profile - Error: User ID is required');
      return new Response(JSON.stringify({ error: 'User ID is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // If username is provided, check if it's available (excluding current user)
    if (username && !isUsernameAvailable(username, userId)) {
      console.log('PUT /api/profile - Error: Username already taken:', username);
      return new Response(JSON.stringify({ 
        error: 'Username is already taken' 
      }), { 
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check existing profile first
    const existing = getUserProfileByUserId(userId);

    // Build update payload: only include provided fields
    const profileData = {
      username: (typeof username !== 'undefined') ? username : undefined,
      address: (typeof address !== 'undefined') ? address : undefined,
      pincode: (typeof pincode !== 'undefined') ? pincode : undefined,
      full_name: (typeof fullName !== 'undefined') ? fullName : undefined,
      phone: (typeof phone !== 'undefined') ? phone : undefined,
      bio: (typeof bio !== 'undefined') ? bio : undefined
    };

    if (existing) {
      console.log('PUT /api/profile - Existing profile found, attempting update');
      const result = updateUserProfile(userId, profileData);
      console.log('PUT /api/profile - updateUserProfile result:', result);

      if (result.changes === 0) {
        console.log('PUT /api/profile - No changes to apply; returning success');
        return new Response(JSON.stringify({ 
          success: true, 
          message: 'No changes to apply' 
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      }

      console.log('PUT /api/profile - Profile updated successfully, changes:', result.changes);
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Profile updated successfully' 
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      console.log('PUT /api/profile - No existing profile; creating new one');
      const finalUsername = username || `user_${userId.slice(0, 8)}`;

      // Ensure username is available for creation
      if (!isUsernameAvailable(finalUsername)) {
        console.log('PUT /api/profile - Creation failed: Username already taken:', finalUsername);
        return new Response(JSON.stringify({ 
          error: 'Username is already taken' 
        }), { 
          status: 409,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Ensure a user row exists to satisfy foreign key constraints
      ensureUserExists(userId);

      const newProfileData = {
        user_id: userId,
        username: finalUsername,
        full_name: fullName || null,
        phone: phone || null,
        address: address || '',
        pincode: pincode || '000000',
        bio: bio || null
      };

      try {
        console.log('PUT /api/profile - Creating profile with data:', newProfileData);
        const createResult = createUserProfile(newProfileData);
        console.log('PUT /api/profile - createUserProfile result:', createResult);
        return new Response(JSON.stringify({ 
          success: true, 
          message: 'Profile created successfully' 
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (createError) {
        console.error('PUT /api/profile - Error creating profile:', createError);
        console.error('PUT /api/profile - Attempted profile data:', newProfileData);
        return new Response(JSON.stringify({ 
          error: 'Failed to create profile',
          code: createError?.code || 'UNKNOWN_ERROR',
          details: createError?.message || 'Unknown error',
          attempted: { user_id: newProfileData.user_id, username: newProfileData.username }
        }), { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

  } catch (error) {
    console.error('Error updating profile:', error);
    return new Response(JSON.stringify({ error: 'Internal server error', details: error?.message }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}