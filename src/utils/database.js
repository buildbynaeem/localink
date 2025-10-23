// Simple in-memory database implementation with localStorage persistence
let users = [];
let posts = [];
let engagements = [];
let professionals = [];
let serviceRequests = [];
let nextUserId = 1;
let nextPostId = 1;
let nextEngagementId = 1;
let nextProfessionalId = 1;
let nextServiceRequestId = 1;

// Initialize global variables for server-side compatibility
if (typeof global === 'undefined') {
  global = {};
}
global.serviceProviders = global.serviceProviders || [];
global.enhancedServiceRequests = global.enhancedServiceRequests || [];
global.callLogs = global.callLogs || [];
global.nextServiceProviderId = global.nextServiceProviderId || 1;
global.nextEnhancedServiceRequestId = global.nextEnhancedServiceRequestId || 1;
global.nextCallLogId = global.nextCallLogId || 1;

// localStorage utility functions
const saveToLocalStorage = () => {
  // Only save to localStorage in browser environment
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const data = {
        users,
        posts,
        engagements,
        professionals,
        serviceRequests,
        serviceProviders: global.serviceProviders || [],
        enhancedServiceRequests: global.enhancedServiceRequests || [],
        callLogs: global.callLogs || [],
        nextUserId,
        nextPostId,
        nextEngagementId,
        nextProfessionalId,
        nextServiceRequestId,
        nextServiceProviderId: global.nextServiceProviderId || 1,
        nextEnhancedServiceRequestId: global.nextEnhancedServiceRequestId || 1,
        nextCallLogId: global.nextCallLogId || 1
      };
      localStorage.setItem('localink_data', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }
};

const loadFromLocalStorage = () => {
  // Only load from localStorage in browser environment
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const data = localStorage.getItem('localink_data');
      if (data) {
        const parsed = JSON.parse(data);
        users = parsed.users || [];
        posts = parsed.posts || [];
        engagements = parsed.engagements || [];
        professionals = parsed.professionals || [];
        serviceRequests = parsed.serviceRequests || [];
        
        // Initialize global object if it doesn't exist
        if (typeof global === 'undefined') {
          global = {};
        }
        global.serviceProviders = parsed.serviceProviders || [];
        global.enhancedServiceRequests = parsed.enhancedServiceRequests || [];
        global.callLogs = parsed.callLogs || [];
        nextUserId = parsed.nextUserId || 1;
        nextPostId = parsed.nextPostId || 1;
        nextEngagementId = parsed.nextEngagementId || 1;
        nextProfessionalId = parsed.nextProfessionalId || 1;
        nextServiceRequestId = parsed.nextServiceRequestId || 1;
        global.nextServiceProviderId = parsed.nextServiceProviderId || 1;
        global.nextEnhancedServiceRequestId = parsed.nextEnhancedServiceRequestId || 1;
        global.nextCallLogId = parsed.nextCallLogId || 1;
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }
};

// Load data on module initialization
loadFromLocalStorage();

// Database utility functions
export const dbUtils = {
  // User operations
  createUser: async (userData) => {
    const user = {
      id: nextUserId++,
      name: userData.name,
      email: userData.email,
      avatar_url: userData.avatar_url,
      created_at: new Date().toISOString()
    };
    users.push(user);
    saveToLocalStorage(); // Save to localStorage after creating user
    return user;
  },

  // Create user with custom ID (for profile integration)
  createUserWithId: async (userId, userData) => {
    // Check if user already exists
    const existingUserIndex = users.findIndex(user => user.id === userId);
    if (existingUserIndex !== -1) {
      // Update existing user with new data (especially avatar)
      users[existingUserIndex] = {
        ...users[existingUserIndex],
        name: userData.name || users[existingUserIndex].name,
        email: userData.email || users[existingUserIndex].email,
        avatar_url: userData.avatar_url || users[existingUserIndex].avatar_url,
      };
      saveToLocalStorage(); // Save to localStorage after updating user
      return users[existingUserIndex];
    }

    const user = {
      id: userId,
      name: userData.name,
      email: userData.email,
      avatar_url: userData.avatar_url,
      created_at: new Date().toISOString()
    };
    users.push(user);
    saveToLocalStorage(); // Save to localStorage after creating user
    return user;
  },
  
  getUserById: async (id) => {
    return users.find(user => user.id === id) || null;
  },
  
  getUserByEmail: async (email) => {
    return users.find(user => user.email === email) || null;
  },
  
  // Post operations
  createPost: async (postData) => {
    const post = {
      id: nextPostId++,
      user_id: postData.user_id,
      title: postData.title || '',
      content: postData.content,
      post_type: postData.post_type || 'general',
      address: postData.address || '',
      pincode: postData.pincode || '',
      engagement_count: 0,
      hashtags: postData.hashtags || [],
      image_urls: postData.image_urls || [],
      is_active: 1,
      created_at: new Date().toISOString()
    };
    posts.push(post);
    saveToLocalStorage(); // Save to localStorage after creating post
    return post;
  },
  
  getAllPosts: async () => {
    return posts
      .filter(post => post.is_active === 1)
      .map(post => {
        const user = users.find(u => u.id === post.user_id);
        return {
          ...post,
          user: {
            name: user?.name || 'Anonymous User',
            avatar_url: user?.avatar_url || null
          }
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getPostsByPincode: async (pincode) => {
    return posts
      .filter(post => post.is_active === 1 && post.pincode === pincode)
      .map(post => {
        const user = users.find(u => u.id === post.user_id);
        return {
          ...post,
          user: {
            name: user?.name || 'Anonymous User',
            avatar_url: user?.avatar_url || null
          }
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // Enhanced function to get posts with pincode context
  getPostsWithPincodeContext: async (userPincode, includeOtherAreas = false) => {
    let filteredPosts = posts.filter(post => post.is_active === 1);
    
    if (!includeOtherAreas && userPincode) {
      // Only show posts from user's pincode
      filteredPosts = filteredPosts.filter(post => post.pincode === userPincode);
    }
    
    return filteredPosts
      .map(post => {
        const user = users.find(u => u.id === post.user_id);
        return {
          ...post,
          user: {
            name: user?.name || 'Anonymous User',
            avatar_url: user?.avatar_url || null
          },
          isLocalPost: post.pincode === userPincode
        };
      })
      .sort((a, b) => {
        // Prioritize local posts, then by date
        if (a.isLocalPost && !b.isLocalPost) return -1;
        if (!a.isLocalPost && b.isLocalPost) return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
  },

  // Get nearby pincodes (simplified - in real app would use geographic data)
  getNearbyPincodes: async (pincode) => {
    // For Bangalore area, group nearby pincodes
    const pincodeGroups = {
      // Central Bangalore
      '560001': ['560002', '560003', '560004', '560005', '560006', '560007', '560008', '560009', '560010'],
      '560002': ['560001', '560003', '560004', '560005', '560006', '560007', '560008', '560009', '560010'],
      '560003': ['560001', '560002', '560004', '560005', '560013', '560050', '560053'],
      
      // South Bangalore
      '560017': ['560018', '560019', '560020', '560021', '560022', '560024', '560025', '560027'],
      '560034': ['560035', '560036', '560037', '560038', '560040', '560041', '560043', '560047'],
      '560041': ['560034', '560035', '560036', '560037', '560038', '560040', '560043', '560047'],
      
      // East Bangalore
      '560080': ['560084', '560092', '560093', '560095', '560096', '560097'],
      '560103': ['560066', '560100'], // Whitefield area
      
      // North Bangalore
      '560062': ['560064', '560066', '560072', '560075', '560076', '560077', '560078', '560079']
    };
    
    return pincodeGroups[pincode] || [];
  },

  // Get posts from user's area and nearby areas
  getPostsFromNearbyAreas: async (userPincode) => {
    const nearbyPincodes = await dbUtils.getNearbyPincodes(userPincode);
    const allRelevantPincodes = [userPincode, ...nearbyPincodes];
    
    return posts
      .filter(post => post.is_active === 1 && allRelevantPincodes.includes(post.pincode))
      .map(post => {
        const user = users.find(u => u.id === post.user_id);
        return {
          ...post,
          user: {
            name: user?.name || 'Anonymous User',
            avatar_url: user?.avatar_url || null
          },
          isLocalPost: post.pincode === userPincode,
          isNearbyPost: nearbyPincodes.includes(post.pincode)
        };
      })
      .sort((a, b) => {
        // Prioritize local posts, then nearby, then by date
        if (a.isLocalPost && !b.isLocalPost) return -1;
        if (!a.isLocalPost && b.isLocalPost) return 1;
        if (a.isNearbyPost && !b.isNearbyPost) return -1;
        if (!a.isNearbyPost && b.isNearbyPost) return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
  },

  // Get unique pincodes that have posts
  getActivePincodes: async () => {
    const activePincodes = [...new Set(posts
      .filter(post => post.is_active === 1 && post.pincode)
      .map(post => post.pincode)
    )];
    
    return activePincodes.sort();
  },
  
  getPostById: async (id) => {
    return posts.find(post => post.id === id) || null;
  },
  
  // Engagement operations
  createEngagement: async (engagementData) => {
    const engagement = {
      id: nextEngagementId++,
      post_id: engagementData.post_id,
      user_id: engagementData.user_id,
      engagement_type: engagementData.engagement_type,
      created_at: new Date().toISOString()
    };
    engagements.push(engagement);
    
    // Update engagement count
    const post = posts.find(p => p.id === engagementData.post_id);
    if (post) {
      post.engagement_count += 1;
    }
    
    saveToLocalStorage(); // Save to localStorage after creating engagement
    return engagement;
  },
  
  getEngagementsByPost: async (postId) => {
    return engagements.filter(engagement => engagement.post_id === postId);
  },

  // Professional Services Functions
  createProfessional: async (professionalData) => {
    const professional = {
      id: nextProfessionalId++,
      user_id: professionalData.user_id,
      business_name: professionalData.business_name,
      service_category: professionalData.service_category,
      services: professionalData.services || [],
      description: professionalData.description,
      experience_years: professionalData.experience_years,
      hourly_rate: professionalData.hourly_rate,
      availability: professionalData.availability || 'weekdays',
      contact_phone: professionalData.contact_phone,
      contact_email: professionalData.contact_email,
      address: professionalData.address,
      portfolio_images: professionalData.portfolio_images || [],
      certifications: professionalData.certifications || [],
      rating: 0,
      review_count: 0,
      verified: true, // Auto-verify all new service providers
      created_at: new Date().toISOString()
    };
    
    professionals.push(professional);
    saveToLocalStorage();
    return professional;
  },

  getAllProfessionals: async () => {
    return professionals.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getProfessionalById: async (id) => {
    return professionals.find(professional => professional.id === parseInt(id));
  },

  getProfessionalsByCategory: async (category) => {
    return professionals.filter(professional => professional.service_category === category);
  },

  createServiceRequest: async (requestData) => {
    const serviceRequest = {
      id: nextServiceRequestId++,
      user_id: requestData.user_id,
      service_category: requestData.service_category,
      title: requestData.title,
      description: requestData.description,
      budget_min: requestData.budget_min,
      budget_max: requestData.budget_max,
      timeline: requestData.timeline,
      address: requestData.address,
      contact_phone: requestData.contact_phone,
      contact_email: requestData.contact_email,
      urgency: requestData.urgency || 'normal',
      status: 'open',
      created_at: new Date().toISOString()
    };
    
    serviceRequests.push(serviceRequest);
    saveToLocalStorage();
    return serviceRequest;
  },

  getAllServiceRequests: async () => {
    return serviceRequests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getServiceRequestById: async (id) => {
    return serviceRequests.find(request => request.id === parseInt(id));
  },

  getServiceRequestsByCategory: async (category) => {
    return serviceRequests.filter(request => request.service_category === category);
  },

  updateServiceRequestStatus: async (id, status, responseMessage = '') => {
    const requestIndex = serviceRequests.findIndex(request => request.id === parseInt(id));
    if (requestIndex === -1) {
      return null;
    }
    
    serviceRequests[requestIndex] = {
      ...serviceRequests[requestIndex],
      status: status,
      response_message: responseMessage,
      updated_at: new Date().toISOString()
    };
    
    saveToLocalStorage();
    return serviceRequests[requestIndex];
  },

  // Service Provider operations for n8n automation
  createServiceProvider: async (providerData) => {
    const provider = {
      id: nextProfessionalId++,
      user_id: providerData.user_id,
      service_type: providerData.service_type,
      location: providerData.location,
      hourly_rate: providerData.hourly_rate || 0,
      bio: providerData.bio || '',
      skills: Array.isArray(providerData.skills) ? providerData.skills : JSON.parse(providerData.skills || '[]'),
      is_available: providerData.is_available !== undefined ? providerData.is_available : true,
      rating: providerData.rating || 0,
      reviews_count: providerData.reviews_count || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    professionals.push(provider);
    saveToLocalStorage();
    return provider;
  },

  getServiceProvidersByType: async (serviceType, location = null) => {
    let filteredProviders = professionals.filter(provider => 
      provider.service_type === serviceType && provider.is_available
    );
    
    if (location) {
      filteredProviders = filteredProviders.filter(provider => 
        provider.location === location
      );
    }
    
    return filteredProviders.sort((a, b) => b.rating - a.rating);
  },

  getServiceProviderById: async (id) => {
    return professionals.find(provider => provider.id === id);
  },

  updateServiceProvider: async (id, updateData) => {
    const providerIndex = professionals.findIndex(provider => provider.id === id);
    if (providerIndex !== -1) {
      professionals[providerIndex] = {
        ...professionals[providerIndex],
        ...updateData,
        updated_at: new Date().toISOString()
      };
      saveToLocalStorage();
      return professionals[providerIndex];
    }
    return null;
  },

  // Enhanced Service Request operations for n8n
  createEnhancedServiceRequest: async (requestData) => {
    const request = {
      id: nextServiceRequestId++,
      request_id: requestData.request_id || `REQ-${Date.now()}`,
      service_type: requestData.service_type,
      location: requestData.location,
      address: requestData.address,
      customer_name: requestData.customer_name,
      customer_phone: requestData.customer_phone,
      customer_email: requestData.customer_email || null,
      description: requestData.description,
      urgency: requestData.urgency || 'medium',
      status: requestData.status || 'pending',
      assigned_provider_id: requestData.assigned_provider_id || null,
      estimated_cost: requestData.estimated_cost || null,
      actual_cost: requestData.actual_cost || null,
      scheduled_date: requestData.scheduled_date || null,
      completed_date: requestData.completed_date || null,
      customer_rating: requestData.customer_rating || null,
      customer_feedback: requestData.customer_feedback || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    serviceRequests.push(request);
    saveToLocalStorage();
    return request;
  },

  getEnhancedServiceRequestById: async (requestId) => {
    return serviceRequests.find(req => req.request_id === requestId);
  },

  updateEnhancedServiceRequest: async (requestId, updateData) => {
    const requestIndex = serviceRequests.findIndex(req => req.request_id === requestId);
    if (requestIndex !== -1) {
      serviceRequests[requestIndex] = {
        ...serviceRequests[requestIndex],
        ...updateData,
        updated_at: new Date().toISOString()
      };
      saveToLocalStorage();
      return serviceRequests[requestIndex];
    }
    return null;
  },

  // Provider Call Logs operations
  createCallLog: async (logData) => {
    // Initialize call logs array if it doesn't exist
    if (!global.callLogs) {
      global.callLogs = [];
      global.nextCallLogId = 1;
    }

    const callLog = {
      id: global.nextCallLogId++,
      request_id: logData.request_id,
      provider_id: logData.provider_id,
      call_id: logData.call_id || null,
      phone_number: logData.phone_number,
      call_status: logData.call_status,
      call_duration: logData.call_duration || 0,
      provider_response: logData.provider_response || null,
      response_reason: logData.response_reason || null,
      ai_transcript: logData.ai_transcript || null,
      call_cost: logData.call_cost || 0.00,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    global.callLogs.push(callLog);
    saveToLocalStorage();
    return callLog;
  },

  getCallLogsByRequest: async (requestId) => {
    if (!global.callLogs) return [];
    return global.callLogs.filter(log => log.request_id === requestId);
  },

  getCallLogById: async (id) => {
    if (!global.callLogs) return null;
    return global.callLogs.find(log => log.id === id);
  },

  updateCallLog: async (id, updateData) => {
    if (!global.callLogs) return null;
    
    const logIndex = global.callLogs.findIndex(log => log.id === id);
    if (logIndex !== -1) {
      global.callLogs[logIndex] = {
        ...global.callLogs[logIndex],
        ...updateData,
        updated_at: new Date().toISOString()
      };
      saveToLocalStorage();
      return global.callLogs[logIndex];
    }
    return null;
  },

  // Notification utility functions
  createNotification: async (notificationData) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...notificationData,
          // Auto-include email from localStorage if not provided
          email: (() => { try { const u = JSON.parse(localStorage.getItem('user') || '{}'); return notificationData.email ?? u.email; } catch { return notificationData.email; } })()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create notification');
      }

      const result = await response.json();
      return result.notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      return null;
    }
  },

  // Helper function to create service request notification
  createServiceRequestNotification: async (professionalUserId, requestData) => {
    const notificationData = {
      userId: professionalUserId,
      type: 'service_request',
      title: 'New Service Request',
      message: `You have received a new ${requestData.category} service request from ${requestData.requesterName || 'a user'}.`,
      data: {
        requestId: requestData.id,
        category: requestData.category,
        urgency: requestData.urgency || 'normal',
        location: requestData.location,
        requesterName: requestData.requesterName,
        description: requestData.description
      },
      priority: requestData.urgency === 'urgent' ? 'high' : 'normal',
      category: 'professional',
      actionRequired: true,
      relatedId: requestData.id
    };

    return await dbUtils.createNotification(notificationData);
  }
};

// Add some sample data for testing (only if no data exists in localStorage)
const initSampleData = async () => {
  // Only initialize sample data if no posts exist (fresh start)
  if (posts.length === 0) {
    // Create sample users
    const sampleUsers = [
      { name: 'Alice Johnson', email: 'alice@example.com', avatar_url: 'https://i.pravatar.cc/150?u=alice' },
      { name: 'Bob Smith', email: 'bob@example.com', avatar_url: 'https://i.pravatar.cc/150?u=bob' },
      { name: 'Carol Davis', email: 'carol@example.com', avatar_url: 'https://i.pravatar.cc/150?u=carol' },
      { name: 'David Wilson', email: 'david@example.com', avatar_url: 'https://i.pravatar.cc/150?u=david' },
      { name: 'Eva Brown', email: 'eva@example.com', avatar_url: 'https://i.pravatar.cc/150?u=eva' }
    ];

    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await dbUtils.createUser(userData);
      createdUsers.push(user);
    }

    // Create sample posts
    const samplePosts = [
      {
        user_id: createdUsers[0].id,
        content: "Just moved to the neighborhood! Looking forward to meeting everyone at the community center this weekend. 🏠",
        image_urls: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=500&h=300&fit=crop"],
        pincode: "400050",
        address: "Bandra West, Mumbai"
      },
      {
        user_id: createdUsers[1].id,
        content: "Great turnout at today's neighborhood cleanup! Thanks to everyone who participated. Our community looks amazing! 🌟",
        image_urls: ["https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500&h=300&fit=crop"],
        pincode: "400026",
        address: "Bandra West, Mumbai"
      },
      {
        user_id: createdUsers[2].id,
        content: "Hosting a block party next Saturday! Bring your favorite dish to share. Let's strengthen our community bonds! 🎉",
        image_urls: [],
        pincode: "400050",
        address: "Bandra West, Mumbai"
      },
      {
        user_id: createdUsers[3].id,
        content: "Lost cat in the area - orange tabby named Whiskers. Please contact me if you've seen him. Thank you! 🐱",
        image_urls: ["https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&h=300&fit=crop"],
        pincode: "400055",
        address: "Andheri West, Mumbai"
      },
      {
        user_id: createdUsers[4].id,
        content: "Beautiful sunset from the community garden today. Nature never fails to amaze! 🌅",
        image_urls: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop"],
        pincode: "400026",
        address: "Bandra West, Mumbai"
      }
    ];

    for (const postData of samplePosts) {
      await dbUtils.createPost(postData);
    }

    // Create sample professionals
    const sampleProfessionals = [
      {
        user_id: createdUsers[0].id,
        business_name: "Alice's Home Repairs",
        service_category: "home",
        services: ["Plumbing", "Electrical", "Repairs"],
        description: "Professional home repair services with 10+ years of experience. Licensed and insured.",
        experience_years: 10,
        hourly_rate: 75,
        availability: "weekdays",
        contact_phone: "+1 (555) 123-4567",
        contact_email: "alice@example.com",
        address: "123 Main St, Downtown",
        portfolio_images: [],
        certifications: []
      },
      {
        user_id: createdUsers[1].id,
        business_name: "Bob's Auto Care",
        service_category: "automotive",
        services: ["Car Repair", "Maintenance", "Inspection"],
        description: "Reliable automotive services for all makes and models. ASE certified technician.",
        experience_years: 15,
        hourly_rate: 85,
        availability: "flexible",
        contact_phone: "+1 (555) 234-5678",
        contact_email: "bob@example.com",
        address: "456 Oak Ave, Midtown",
        portfolio_images: [],
        certifications: []
      },
      {
        user_id: createdUsers[2].id,
        business_name: "Carol's Beauty Studio",
        service_category: "beauty",
        services: ["Hair Styling", "Makeup", "Nails"],
        description: "Full-service beauty studio offering personalized treatments in a relaxing environment.",
        experience_years: 8,
        hourly_rate: 60,
        availability: "weekends",
        contact_phone: "+1 (555) 345-6789",
        contact_email: "carol@example.com",
        address: "789 Pine St, Uptown",
        portfolio_images: [],
        certifications: []
      }
    ];

    for (const professionalData of sampleProfessionals) {
      await dbUtils.createProfessional(professionalData);
    }

    // Create sample service requests
    const sampleServiceRequests = [
      {
        user_id: createdUsers[3].id,
        service_category: "home",
        title: "Kitchen Sink Repair",
        description: "My kitchen sink is leaking and needs immediate repair. Available this weekend.",
        budget_min: 100,
        budget_max: 200,
        timeline: "This weekend",
        address: "321 Elm St, Downtown",
        contact_phone: "+1 (555) 456-7890",
        contact_email: "david@example.com",
        urgency: "urgent"
      },
      {
        user_id: createdUsers[4].id,
        service_category: "automotive",
        title: "Brake Inspection",
        description: "Need brake inspection and possible replacement. Car making squeaking noises.",
        budget_min: 200,
        budget_max: 400,
        timeline: "Next week",
        address: "654 Maple Dr, Suburbs",
        contact_phone: "+1 (555) 567-8901",
        contact_email: "eva@example.com",
        urgency: "normal"
      }
    ];

    for (const requestData of sampleServiceRequests) {
      await dbUtils.createServiceRequest(requestData);
    }
  }
};

// Initialize sample data
initSampleData().catch(console.error);