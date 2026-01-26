const http = require('http');

function request(options) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  try {
    const inventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    console.log(JSON.stringify(inventory, null, 2));
  } catch (e) {
    console.error(e);
  }
}

run();