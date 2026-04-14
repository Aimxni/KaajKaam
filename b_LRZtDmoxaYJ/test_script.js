const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/extract-resume',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    console.log('Body:', data);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

// We need an array structure. Since we just want to see the error that it hits
// (User auth fail or something deeper). Wait, it will fail auth first! 
// Let's just create a custom script to run the route handler directly or mock it? It's Next.js...
req.write(JSON.stringify({ resumePath: 'dummy' }));
req.end();
