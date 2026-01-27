const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { initBot, getLastQr, getStatus, handleEvolutionWebhook } = require('./bot');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Inicializa o bot injetando o io e a função para salvar pedidos
initBot(io, (newOrder) => {
  db.add('orders', newOrder);
});

// --- ROUTES ---

// Health Check
app.get('/', (req, res) => {
  res.send('Backend is running!');
});

// Evolution API Webhook
app.post('/webhook/evolution', (req, res) => {
    handleEvolutionWebhook(req, io, (newOrder) => {
        db.add('orders', newOrder);
    });
    res.sendStatus(200);
});

// Orders
app.get('/orders', (req, res) => {
  res.json(db.get('orders'));
});

app.post('/orders', (req, res) => {
  const newOrder = req.body;
  
  // Logic to generate sequential daily ID (NNN-DDMYY)
  // 1. Get current date parts
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1; // 0-indexed
  const year = now.getFullYear().toString().slice(-2); // Last 2 digits
  
  // Format: DDMYY (e.g. 24126)
  const datePart = `${day}${month}${year}`;
  
  // 2. Count existing orders for today to determine NNN
  const orders = db.get('orders');
  const todayOrders = orders.filter(o => {
    // Check if order has a displayId and if it matches today's datePart
    if (o.displayId && o.displayId.includes(`-${datePart}`)) {
      return true;
    }
    // Fallback: Check dataHora string if displayId not present (for migration or robustness)
    // Assuming dataHora format "DD/MM/YYYY, HH:mm:ss"
    if (o.dataHora && o.dataHora.startsWith(`${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${now.getFullYear()}`)) {
        return true;
    }
    return false;
  });
  
  const dailyCount = todayOrders.length + 1;
  const sequencePart = dailyCount.toString().padStart(3, '0');
  
  newOrder.displayId = `${sequencePart}-${datePart}`;
  newOrder.numeroDiario = dailyCount;

  // Fallback ID if not provided (though usually provided by frontend or we can overwrite)
  if (!newOrder.id) {
      newOrder.id = `#${newOrder.displayId}`;
  }

  db.add('orders', newOrder);
  io.emit('new-order', newOrder);
  res.json({ success: true, order: newOrder });
});

app.put('/orders/:id', (req, res) => {
  const { id } = req.params;
  const updatedOrder = req.body;
  
  // Get existing order to check status transition
  const existingOrder = db.get('orders').find(o => o.id === id);
  
  // Check if status changed from PENDENTE to a confirmed state (PREPARANDO, PRONTO, ENTREGUE, CONCLUIDO)
  // And ensure we haven't already deducted stock (though status check usually suffices)
  const confirmedStatuses = ['PREPARANDO', 'PRONTO', 'ENTREGUE', 'CONCLUIDO'];
  const wasPending = existingOrder && (existingOrder.status === 'PENDENTE' || !existingOrder.status);
  const isNowConfirmed = confirmedStatuses.includes(updatedOrder.status);

  if (wasPending && isNowConfirmed) {
    console.log(`[Order ${id}] Confirmed. Deducting stock...`);
    const products = db.get('products');
    const inventory = db.get('inventory');
    let inventoryUpdated = false;

    updatedOrder.itens.forEach(orderItem => {
      // Find corresponding product by name
      const product = products.find(p => p.nome === orderItem.nome);
      
      if (product && product.composition && product.composition.length > 0) {
        product.composition.forEach(compItem => {
          const invItem = inventory.find(i => i.id === compItem.inventoryId);
          if (invItem) {
            const qtyToDeduct = compItem.quantity * orderItem.quantidade;
            invItem.quantidade = parseFloat((invItem.quantidade - qtyToDeduct).toFixed(4)); // Precision fix
            // Update inventory in DB
            db.update('inventory', invItem.id, invItem);
            inventoryUpdated = true;
            console.log(`  - Deducted ${qtyToDeduct} ${invItem.unidade} of ${invItem.nome} for product "${product.nome}"`);
          } else {
             console.warn(`  [Warning] Inventory item ${compItem.inventoryId} not found for product "${product.nome}"`);
          }
        });
      } else if (!product) {
         console.warn(`  [Warning] Product not found for order item: "${orderItem.nome}"`);
      }
    });

    if (inventoryUpdated) {
      console.log('Inventory updated successfully.');
    }
  } else if (existingOrder && confirmedStatuses.includes(existingOrder.status) && isNowConfirmed) {
    // Logic for updating stock when editing an already confirmed order
    console.log(`[Order ${id}] Updated while confirmed. Syncing stock...`);
    const products = db.get('products');
    const inventory = db.get('inventory');
    let inventoryUpdated = false;

    // Helper to calculate total quantity of a product in an order (handling duplicate entries if any)
    const getProductQty = (order, productName) => {
        return order.itens
            .filter(i => i.nome === productName)
            .reduce((sum, i) => sum + i.quantidade, 0);
    };

    // Get list of all unique product names involved (old and new)
    const allProductNames = new Set([
        ...existingOrder.itens.map(i => i.nome),
        ...updatedOrder.itens.map(i => i.nome)
    ]);

    allProductNames.forEach(productName => {
        const oldQty = getProductQty(existingOrder, productName);
        const newQty = getProductQty(updatedOrder, productName);
        const diff = newQty - oldQty;

        if (diff !== 0) {
            const product = products.find(p => p.nome === productName);
            if (product && product.composition && product.composition.length > 0) {
                console.log(`  [Sync] Product "${productName}" changed by ${diff} (Old: ${oldQty}, New: ${newQty})`);
                
                product.composition.forEach(compItem => {
                    const invItem = inventory.find(i => i.id === compItem.inventoryId);
                    if (invItem) {
                        const qtyToAdjust = compItem.quantity * diff;
                        // Subtract diff (if diff is positive, we subtract from inventory. If negative, we add back)
                        invItem.quantidade = parseFloat((invItem.quantidade - qtyToAdjust).toFixed(4));
                        
                        db.update('inventory', invItem.id, invItem);
                        inventoryUpdated = true;
                        console.log(`    - Adjusted ${invItem.nome}: ${qtyToAdjust > 0 ? 'Deducted' : 'Returned'} ${Math.abs(qtyToAdjust)} ${invItem.unidade}`);
                    }
                });
            }
        }
    });

    if (inventoryUpdated) {
      console.log('Inventory synced successfully.');
    }
  }
  
  // Update in DB
  db.update('orders', id, updatedOrder);
  
  // Send WhatsApp Notification if enabled and status changed
  const settings = db.getSettings();
  if (settings.notifications && settings.notifications.whatsappClients && existingOrder.status !== updatedOrder.status && updatedOrder.telefone) {
      // Send notification asynchronously
      sendOrderStatusNotification(updatedOrder.telefone, updatedOrder.status, updatedOrder)
          .catch(err => console.error('Erro ao enviar notificação WhatsApp:', err));
  }

  // Emit update event
  io.emit('order-updated', updatedOrder);
  
  res.json({ success: true, order: updatedOrder });
});

app.delete('/orders/:id', (req, res) => {
  const { id } = req.params;
  
  // Delete from DB
  db.delete('orders', id);
  
  // Emit delete event
  io.emit('order-deleted', id);
  
  res.json({ success: true });
});

// Tables
app.get('/tables', (req, res) => {
  res.json(db.get('tables'));
});

app.post('/tables', (req, res) => {
  const newTable = { ...req.body, id: Date.now() };
  db.add('tables', newTable);
  res.json(newTable);
});

app.put('/tables/:id', (req, res) => {
  const { id } = req.params;
  const updatedTable = req.body;
  db.update('tables', id, updatedTable);
  res.json({ success: true });
});

// Products (Cardapio)
app.get('/products', (req, res) => {
  res.json(db.get('products'));
});

app.post('/products', (req, res) => {
  const newProduct = { ...req.body, id: Date.now().toString() };
  db.add('products', newProduct);
  res.json(newProduct);
});

app.put('/products/:id', (req, res) => {
  const { id } = req.params;
  db.update('products', id, req.body);
  res.json({ success: true });
});

app.delete('/products/:id', (req, res) => {
  const { id } = req.params;
  db.delete('products', id);
  res.json({ success: true });
});

// Categories
app.get('/categories', (req, res) => {
  res.json(db.get('categories'));
});

app.post('/categories', (req, res) => {
  const newCategory = { ...req.body, id: Date.now().toString() };
  db.add('categories', newCategory);
  res.json(newCategory);
});

app.put('/categories/:id', (req, res) => {
  const { id } = req.params;
  db.update('categories', id, req.body);
  res.json({ success: true });
});

app.delete('/categories/:id', (req, res) => {
  const { id } = req.params;
  db.delete('categories', id);
  res.json({ success: true });
});

// Inventory
app.get('/inventory', (req, res) => {
  res.json(db.get('inventory'));
});

app.post('/inventory', (req, res) => {
  const newItem = { ...req.body, id: Date.now().toString() };
  db.add('inventory', newItem);
  res.json(newItem);
});

app.put('/inventory/:id', (req, res) => {
  const { id } = req.params;
  console.log(`[Inventory] Updating item ${id}:`, req.body);
  const success = db.update('inventory', id, req.body);
  
  if (success) {
    console.log(`[Inventory] Item ${id} updated successfully.`);
    res.json({ success: true });
  } else {
    console.log(`[Inventory] Failed to update item ${id}. Not found.`);
    res.status(404).json({ success: false, message: 'Item not found' });
  }
});

// Employees
app.get('/employees', (req, res) => {
  res.json(db.get('employees'));
});

app.post('/employees', (req, res) => {
  const newEmployee = { ...req.body, id: Date.now().toString() };
  db.add('employees', newEmployee);
  res.json(newEmployee);
});

app.put('/employees/:id', (req, res) => {
  const { id } = req.params;
  const updatedEmployee = req.body;
  
  const success = db.update('employees', id, updatedEmployee);
  
  if (success) {
    const employees = db.get('employees');
    const employee = employees.find(e => e.id == id);
    res.json(employee);
  } else {
    res.status(404).json({ error: 'Employee not found' });
  }
});

// Endpoint de TESTE para simular um pedido vindo do WhatsApp
app.post('/test-order', (req, res) => {
  const newOrder = {
    id: `test-${Date.now()}`,
    cliente: 'Cliente Teste',
    telefone: '123456789',
    origem: 'Teste HTTP',
    status: 'PENDENTE',
    total: 30.00,
    horario: new Date().toLocaleString(),
    itens: [
      { nome: 'X-Teste', quantidade: 1, preco: 30.00, tipo: 'Produto' }
    ]
  };

  db.add('orders', newOrder);
  io.emit('new-order', newOrder);
  res.json({ success: true, message: 'Pedido de teste criado!', order: newOrder });
});

// Endpoint para SIMULAR mensagem do usuário (Testar fluxo do bot via API)
app.post('/simulate-message', async (req, res) => {
  const { phone, message } = req.body;
  
  if (!phone || !message) {
    return res.status(400).json({ error: 'Phone and message required' });
  }

  try {
    const response = await processMessage(phone, message);
    
    // Se gerou pedido, salva e emite
    if (response.order) {
      const fullOrder = {
        ...response.order,
        cliente: `Simulado (${phone})`,
        telefone: phone,
        origem: 'Simulação',
      };
      db.add('orders', fullOrder);
      io.emit('new-order', fullOrder);
    }

    res.json({ botResponse: response.text, orderCreated: response.order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal error' });
  }
});

app.post('/config', (req, res) => {
  const newSettings = req.body;
  
  if (!newSettings || Object.keys(newSettings).length === 0) {
    return res.status(400).json({ success: false, message: 'Nada para atualizar' });
  }

  const updatedSettings = db.updateSettings(newSettings);
  res.json({ success: true, settings: updatedSettings });
});

app.get('/config', (req, res) => {
  try {
    const settings = db.getSettings();
    res.json(settings);
  } catch (error) {
    console.error('Erro ao obter configurações:', error);
    res.status(500).json({ success: false, message: 'Erro ao obter configurações' });
  }
});

io.on('connection', (socket) => {
  console.log('Frontend conectado:', socket.id);

  const qr = getLastQr();
  if (qr) {
    socket.emit('qr', qr);
  }

  const status = getStatus();
  socket.emit('status', status);

  socket.on('disconnect', () => {
    console.log('Frontend desconectado:', socket.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
