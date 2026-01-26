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
    // 1. Get Initial Inventory
    const inventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    const item = inventory.find(i => i.nome === 'File mingnon'); // Note the typo in name from data.json
    console.log(`Initial Inventory (File mingnon): ${item.quantidade}`);
    
    // 2. Get Order #001
    const orders = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'GET'
    });
    const order = orders.find(o => o.id === '#001');
    
    if (!order) {
        console.error('Order #001 not found');
        return;
    }

    console.log(`Order Status: ${order.status}`);
    
    // 3. Update Status to PREPARANDO
    order.status = 'PREPARANDO';
    
    // Encode ID properly for URL
    const orderIdEncoded = encodeURIComponent(order.id);
    
    const updateRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: `/orders/${orderIdEncoded}`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, order);
    
    console.log('Update response success:', updateRes.success);
    
    // 4. Check Inventory Again
    const newInventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    const newItem = newInventory.find(i => i.nome === 'File mingnon');
    console.log(`New Inventory (File mingnon): ${newItem.quantidade}`);
    
    const expected = item.quantidade - (0.2 * 2); // 2 items of 0.2
    
    if (Math.abs(newItem.quantidade - expected) < 0.001) {
        console.log("SUCCESS: Inventory deducted correctly.");
    } else {
        console.log(`FAILURE: Expected ${expected}, got ${newItem.quantidade}`);
    }
    
  } catch (e) {
    console.error(e);
  }
}

run();