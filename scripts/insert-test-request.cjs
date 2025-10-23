const Database = require('better-sqlite3');
const path = require('path');

(function main(){
  const db = new Database(path.join(process.cwd(), 'database.sqlite'));
  const requestId = 'REQ-' + Date.now() + '-test';
  const stmt = db.prepare(`INSERT INTO service_requests_enhanced (
    request_id, customer_name, customer_phone, service_type,
    location, address, description, priority, status, assigned_provider_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`);

  const res = stmt.run(
    requestId,
    'Form Tester',
    '555-0000',
    'Health',
    'Unknown Area',
    '789 Test Blvd',
    'Automated test insert',
    'normal',
    8
  );

  const row = db.prepare('SELECT id, request_id, status, customer_name, assigned_provider_id, created_at FROM service_requests_enhanced WHERE id = ?').get(res.lastInsertRowid);
  console.log('Inserted row:', row);
  db.close();
})();