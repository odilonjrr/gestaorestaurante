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
    const newOrder = {
      mesa: 99,
      garcom: "Teste ID",
      itens: [],
      total: 0,
      dataHora: new Date().toLocaleString('pt-BR') // Ensure local format matches expectation if needed, but backend generates ID based on date parts
    };

    const res = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/orders',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, newOrder);

    console.log('Order Created:', res.order.id, res.order.displayId);
    
    // Verify format
    if (res.order.displayId && /^\d{3}-\d{5}$/.test(res.order.displayId)) {
        console.log("SUCCESS: ID format correct.");
    } else {
        console.log("FAILURE: ID format incorrect.");
    }

  } catch (e) {
    console.error(e);
  }
}

run();