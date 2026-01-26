const http = require('http');

function send(message) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      phone: '12345',
      message: message
    });

    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: '/simulate-message',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch(e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function runTest() {
  console.log('--- Teste 1: Oi ---');
  console.log((await send('oi')).botResponse);
  
  console.log('\n--- Teste 2: Adicionar item 1 ---');
  console.log((await send('1')).botResponse);
  
  console.log('\n--- Teste 3: Finalizar ---');
  console.log((await send('finalizar')).botResponse);
  
  console.log('\n--- Teste 4: Confirmar ---');
  const res = await send('sim');
  if (res.orderCreated) {
    console.log('PEDIDO CRIADO COM SUCESSO:', res.orderCreated);
  } else {
    console.log('Falha ao criar pedido:', res);
  }
}

runTest();