-- Migration: Seed sample profile data
-- Created: 2024-01-22
-- Description: Inserts sample data for John Doe profile to match the profile page

-- Insert sample user profile data
INSERT OR REPLACE INTO user_profiles (
  id,
  user_id,
  username,
  full_name,
  phone,
  address,
  pincode,
  bio,
  profile_picture_url,
  date_of_birth,
  gender,
  occupation,
  interests,
  is_complete,
  created_at,
  updated_at
) VALUES (
  'profile_001',
  'user_001',
  'johndoe',
  'John Doe',
  '+91 98765 43210',
  'Bandra West, Mumbai',
  '400050',
  'Community enthusiast and local service advocate. Love connecting neighbors and supporting local businesses.',
  '/api/placeholder/120/120',
  '1990-05-15',
  'Male',
  'Software Engineer',
  'Technology, Community Service, Local Business',
  TRUE,
  '2023-01-15 10:00:00',
  CURRENT_TIMESTAMP
);

-- Insert sample user statistics
INSERT OR REPLACE INTO user_stats (
  id,
  user_id,
  services_booked,
  posts_shared,
  comments_count,
  total_reviews,
  average_rating,
  member_since,
  created_at,
  updated_at
) VALUES (
  'stats_001',
  'user_001',
  45,
  23,
  127,
  127,
  4.8,
  '2023-01-15',
  '2023-01-15 10:00:00',
  CURRENT_TIMESTAMP
);

-- Insert sample reviews for John Doe
INSERT OR REPLACE INTO user_reviews (
  id,
  reviewer_id,
  reviewed_user_id,
  rating,
  review_text,
  service_type,
  created_at,
  updated_at
) VALUES 
('review_001', 'user_002', 'user_001', 5, 'Excellent service provider! Very reliable and professional.', 'Home Cleaning', '2023-02-10 14:30:00', '2023-02-10 14:30:00'),
('review_002', 'user_003', 'user_001', 5, 'Great communication and quality work. Highly recommended!', 'Plumbing', '2023-03-15 09:15:00', '2023-03-15 09:15:00'),
('review_003', 'user_004', 'user_001', 4, 'Good service, completed on time. Would use again.', 'Electrical', '2023-04-20 16:45:00', '2023-04-20 16:45:00'),
('review_004', 'user_005', 'user_001', 5, 'Outstanding work quality and very friendly. Perfect!', 'Gardening', '2023-05-25 11:20:00', '2023-05-25 11:20:00'),
('review_005', 'user_006', 'user_001', 5, 'Professional and efficient. Solved the problem quickly.', 'Tech Support', '2023-06-30 13:10:00', '2023-06-30 13:10:00');

-- Insert sample activities for John Doe
INSERT OR REPLACE INTO user_activities (
  id,
  user_id,
  activity_type,
  activity_description,
  related_id,
  created_at
) VALUES 
('activity_001', 'user_001', 'service_booked', 'Booked home cleaning service', 'service_001', '2023-02-01 10:00:00'),
('activity_002', 'user_001', 'post_shared', 'Shared post about local community event', 'post_001', '2023-02-05 15:30:00'),
('activity_003', 'user_001', 'comment_made', 'Commented on neighborhood discussion', 'comment_001', '2023-02-08 12:15:00'),
('activity_004', 'user_001', 'service_booked', 'Booked plumbing repair service', 'service_002', '2023-03-10 09:45:00'),
('activity_005', 'user_001', 'post_shared', 'Shared recommendation for local restaurant', 'post_002', '2023-03-20 18:20:00'),
('activity_006', 'user_001', 'service_booked', 'Booked electrical installation', 'service_003', '2023-04-15 14:00:00'),
('activity_007', 'user_001', 'comment_made', 'Left review for service provider', 'comment_002', '2023-04-22 16:30:00'),
('activity_008', 'user_001', 'post_shared', 'Shared tips for home maintenance', 'post_003', '2023-05-10 11:45:00'),
('activity_009', 'user_001', 'service_booked', 'Booked gardening service', 'service_004', '2023-05-20 08:30:00'),
('activity_010', 'user_001', 'comment_made', 'Participated in community forum discussion', 'comment_003', '2023-06-01 19:15:00');