const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function run() {
  try {
    // Revert Inventory
    // ID for File mingnon: 1769271517809
    const invItem = {
      "nome": "File mingnon",
      "quantidade": 8,
      "unidade": "kg",
      "minimo": 1,
      "status": "ok",
      "id": "1769271517809",
      "baixo": 3
    };
    
    await request({
      hostname: 'localhost',
      port: 3001,
      path: `/inventory/1769271517809`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, invItem);
    console.log('Inventory reverted.');

    // Revert Order #001
    // Need to get it first to keep other fields
    const orders = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'GET'
    });
    const order = orders.find(o => o.id === '#001');
    if (order) {
        order.status = 'PENDENTE';
        const orderIdEncoded = encodeURIComponent(order.id);
        await request({
          hostname: 'localhost',
          port: 3001,
          path: `/orders/${orderIdEncoded}`,
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' }
        }, order);
        console.log('Order #001 reverted.');
    }
    
  } catch (e) {
    console.error(e);
  }
}

run();