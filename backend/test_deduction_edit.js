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
    const item = inventory.find(i => i.nome === 'File mignon');
    console.log(`Initial Inventory (File mignon): ${item.quantidade}`);
    const initialQty = item.quantidade;

    // 2. Get Order #001 (Assuming it exists and is PREPARANDO from previous steps, if not we create/update)
    const orders = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'GET'
    });
    let order = orders.find(o => o.id === '#001');
    
    if (!order) {
        console.error('Order #001 not found, cannot test edit.');
        return;
    }

    // Ensure it is confirmed
    if (!['PREPARANDO', 'PRONTO', 'ENTREGUE'].includes(order.status)) {
        console.log('Order not confirmed, setting to PREPARANDO...');
        order.status = 'PREPARANDO';
        await request({
            hostname: 'localhost',
            port: 3001,
            path: `/orders/${encodeURIComponent(order.id)}`,
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' }
        }, order);
    }

    console.log(`Order Status: ${order.status}`);
    console.log(`Current Items: ${order.itens.length}`);

    // 3. Add one more File Mignon
    const newItem = {
        "id": `test-add-${Date.now()}`,
        "nome": "Filé Mignon",
        "quantidade": 1,
        "preco": 89.9,
        "tipo": "Produto"
    };
    order.itens.push(newItem);
    
    // 4. Update Order
    const updateRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: `/orders/${encodeURIComponent(order.id)}`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, order);
    
    console.log('Update response success:', updateRes.success);
    
    // 5. Check Inventory Again
    const newInventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    const newItemInv = newInventory.find(i => i.nome === 'File mignon');
    console.log(`New Inventory (File mignon): ${newItemInv.quantidade}`);
    
    const expected = parseFloat((initialQty - 0.2).toFixed(4));
    
    if (Math.abs(newItemInv.quantidade - expected) < 0.001) {
        console.log("SUCCESS: Inventory deducted correctly on edit.");
    } else {
        console.log(`FAILURE: Expected ${expected}, got ${newItemInv.quantidade}`);
    }
    
  } catch (e) {
    console.error(e);
  }
}

run();