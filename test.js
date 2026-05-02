const http = require('http');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DB_CONNECTION_STRING });

async function run() {
  const userRes = await pool.query('SELECT * FROM usuarios LIMIT 1');
  if (userRes.rows.length === 0) { console.log('No users'); process.exit(0); }
  const token = jwt.sign({ id: userRes.rows[0].id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  let body = '';
  body += '--' + boundary + '\r\n';
  body += 'Content-Disposition: form-data; name="titulo"\r\n\r\nTest\r\n';
  body += '--' + boundary + '\r\n';
  body += 'Content-Disposition: form-data; name="descripcion"\r\n\r\n2024\r\n';
  body += '--' + boundary + '\r\n';
  body += 'Content-Disposition: form-data; name="imagen_examen"; filename="test.pdf"\r\n';
  body += 'Content-Type: application/pdf\r\n\r\n';
  body += 'dummy content\r\n';
  body += '--' + boundary + '--\r\n';
  
  const req = http.request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/examenes/procesar-escaneo',
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'multipart/form-data; boundary=' + boundary,
      'Content-Length': Buffer.byteLength(body)
    }
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('STATUS:', res.statusCode);
      console.log('BODY:', data);
      process.exit(0);
    });
  });
  
  req.on('error', (e) => { console.error('Req error:', e); process.exit(1); });
  req.write(body);
  req.end();
}

run();
