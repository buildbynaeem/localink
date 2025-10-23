import Database from 'better-sqlite3';
import path from 'path';

// Initialize database connection
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Professional operations
export function createProfessional(professionalData) {
  const stmt = db.prepare(`
    INSERT INTO professionals (
      id, user_id, business_name, service_category, description, 
      hourly_rate, contact_phone, contact_email, address, verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  return stmt.run(
    professionalData.id,
    professionalData.user_id,
    professionalData.business_name,
    professionalData.service_category,
    professionalData.description,
    professionalData.hourly_rate,
    professionalData.contact_phone,
    professionalData.contact_email,
    professionalData.address,
    professionalData.verified || false
  );
}

export function getAllProfessionals() {
  const stmt = db.prepare('SELECT * FROM professionals ORDER BY rating DESC');
  return stmt.all();
}

export function getProfessionalById(id) {
  const stmt = db.prepare('SELECT * FROM professionals WHERE id = ?');
  return stmt.get(id);
}

export function getProfessionalsByCategory(category) {
  const stmt = db.prepare('SELECT * FROM professionals WHERE service_category = ? ORDER BY rating DESC');
  return stmt.all(category);
}

// Service operations
export function createService(serviceData) {
  const stmt = db.prepare(`
    INSERT INTO services (
      id, professional_id, title, description, price, duration_minutes, service_type
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  return stmt.run(
    serviceData.id,
    serviceData.professional_id,
    serviceData.title,
    serviceData.description,
    serviceData.price,
    serviceData.duration_minutes,
    serviceData.service_type
  );
}

export function getServicesByProfessional(professionalId) {
  const stmt = db.prepare('SELECT * FROM services WHERE professional_id = ?');
  return stmt.all(professionalId);
}

// Booking operations
export function createBooking(bookingData) {
  const stmt = db.prepare(`
    INSERT INTO bookings (
      id, client_id, professional_id, service_id, scheduled_date, 
      status, total_amount, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  return stmt.run(
    bookingData.id,
    bookingData.client_id,
    bookingData.professional_id,
    bookingData.service_id,
    bookingData.scheduled_date,
    bookingData.status || 'pending',
    bookingData.total_amount,
    bookingData.notes
  );
}

export function getBookingsByProfessional(professionalId) {
  const stmt = db.prepare('SELECT * FROM bookings WHERE professional_id = ? ORDER BY scheduled_date DESC');
  return stmt.all(professionalId);
}

export function getBookingsByClient(clientId) {
  const stmt = db.prepare('SELECT * FROM bookings WHERE client_id = ? ORDER BY scheduled_date DESC');
  return stmt.all(clientId);
}

// Review operations
export function createReview(reviewData) {
  const stmt = db.prepare(`
    INSERT INTO reviews (
      id, booking_id, client_id, professional_id, rating, comment
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  return stmt.run(
    reviewData.id,
    reviewData.booking_id,
    reviewData.client_id,
    reviewData.professional_id,
    reviewData.rating,
    reviewData.comment
  );
}

export function getReviewsByProfessional(professionalId) {
  const stmt = db.prepare('SELECT * FROM reviews WHERE professional_id = ? ORDER BY created_at DESC');
  return stmt.all(professionalId);
}

// Service request operations
export function createServiceRequest(requestData) {
  const stmt = db.prepare(`
    INSERT INTO service_requests (
      id, client_id, category, title, description, budget_min, 
      budget_max, urgency, location, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  return stmt.run(
    requestData.id,
    requestData.client_id,
    requestData.category,
    requestData.title,
    requestData.description,
    requestData.budget_min,
    requestData.budget_max,
    requestData.urgency || 'normal',
    requestData.location,
    requestData.status || 'open'
  );
}

export function getServiceRequestsByCategory(category) {
  const stmt = db.prepare('SELECT * FROM service_requests WHERE category = ? AND status = "open" ORDER BY created_at DESC');
  return stmt.all(category);
}

// Utility functions
export function updateProfessionalRating(professionalId) {
  const stmt = db.prepare(`
    UPDATE professionals 
    SET rating = (
      SELECT AVG(rating) FROM reviews WHERE professional_id = ?
    ),
    review_count = (
      SELECT COUNT(*) FROM reviews WHERE professional_id = ?
    )
    WHERE id = ?
  `);
  
  return stmt.run(professionalId, professionalId, professionalId);
}

export default db;