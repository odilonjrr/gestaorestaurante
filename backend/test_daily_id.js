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
    console.log('--- Testing Daily ID Generation ---');
    
    // Create Order 1
    const order1 = {
        mesa: "Test 1",
        cliente: "Tester 1",
        itens: [],
        total: 0,
        status: "PENDENTE",
        dataHora: new Date().toLocaleString()
    };

    const res1 = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, order1);

    console.log('Order 1 ID:', res1.order.displayId);

    // Create Order 2
    const order2 = {
        mesa: "Test 2",
        cliente: "Tester 2",
        itens: [],
        total: 0,
        status: "PENDENTE",
        dataHora: new Date().toLocaleString()
    };

    const res2 = await request({
        hostname: 'localhost',
        port: 3001,
        path: '/orders',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, order2);

    console.log('Order 2 ID:', res2.order.displayId);

    if (res2.order.numeroDiario === res1.order.numeroDiario + 1) {
        console.log('SUCCESS: ID incremented correctly.');
    } else {
        console.log('FAILURE: ID did not increment.');
    }

  } catch (e) {
    console.error(e);
  }
}

run();