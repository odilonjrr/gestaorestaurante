
const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
            resolve(JSON.parse(body));
        } catch (e) {
            resolve(body);
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function run() {
  try {
    // 1. Get Inventory
    console.log('Fetching inventory...');
    const inventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    const item = inventory.find(i => i.id === '1769274948750'); // Filé de frango
    console.log(`Initial Inventory: ${item.quantidade}`);

    // 2. Create Order
    console.log('Creating new order...');
    const newOrder = {
        id: `test-${Date.now()}`,
        mesa: 99,
        garcom: "Tester",
        origem: "TestScript",
        status: "PENDENTE",
        itens: [
            {
                nome: "File de frango parmegiana", // Matches product with composition
                quantidade: 1,
                preco: 49.9,
                tipo: "Produto"
            }
        ],
        total: 49.9,
        dataHora: new Date().toLocaleString()
    };
    
    const createRes = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, newOrder);
    
    console.log('Create response:', createRes);
    const createdOrder = createRes.order;
    console.log('Created Order ID:', createdOrder.id);
    const orderId = createdOrder.id;

    // 3. Update Status
    console.log('Updating order status to PREPARANDO...');
    createdOrder.status = 'PREPARANDO';
    
    // URL encode the ID if it contains special chars (though Date.now() usually doesn't, but assuming it might be # something if generated differently)
    // The backend uses Date.now() for ID usually if not provided?
    // Wait, backend index.js: app.post('/orders', ...)
    // Let's check how ID is generated. 
    // It seems backend doesn't have POST /orders?
    // Wait, I read backend/index.js earlier.
    
    const updateRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: `/orders/${orderId}`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, createdOrder);
    console.log('Update response:', updateRes);

    // 4. Check Inventory
    console.log('Fetching inventory again...');
    const newInventory = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/inventory',
      method: 'GET'
    });
    const newItem = newInventory.find(i => i.id === '1769274948750');
    console.log(`New Inventory: ${newItem.quantidade}`);
    
    if (newItem.quantidade < item.quantidade) {
        console.log("SUCCESS: Inventory deducted.");
    } else {
        console.log("FAILURE: Inventory NOT deducted.");
    }

  } catch (e) {
    console.error(e);
  }
}

run();
