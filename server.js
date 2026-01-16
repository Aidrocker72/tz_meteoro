import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const clients = new Set();

io.on('connection', (socket) => {
  console.log('Клиент подключился:', socket.id);
  clients.add(socket);


  socket.emit('connected', { message: 'Соединение установлено' });

  socket.on('disconnect', () => {
    console.log('Клиент отключился:', socket.id);
    clients.delete(socket);
  });

  
  socket.on('message', (data) => {
    console.log('Получено сообщение от клиента:', data);
  });
});

const sendUpdates = () => {
  if (clients.size > 0) {
  
    const updateTypes = ['product.updated', 'cart.synced'];
    const randomType = updateTypes[Math.floor(Math.random() * updateTypes.length)];
    
    let payload;
    
    if (randomType === 'product.updated') {
    
      const productIds = ['knife_001', 'knife_002', 'knife_003', 'knife_004', 'knife_005'];
      const randomProductId = productIds[Math.floor(Math.random() * productIds.length)];
      
      payload = {
        type: 'product.updated',
        data: {
          id: randomProductId,
          changes: { 
            price: parseFloat((Math.random() * 500 + 10).toFixed(2)), 
            inStock: Math.random() > 0.3, 
            updatedAt: new Date().toISOString() 
          }
        }
      };
    } else if (randomType === 'cart.synced') {
    
      const randomItems = [
        { 
          productId: 'knife_001', 
          name: 'Crimson Edge', 
          price: parseFloat((Math.random() * 100 + 50).toFixed(2)), 
          quantity: Math.floor(Math.random() * 5) + 1, 
          image: '/images/knife_001.png', 
          inStock: Math.random() > 0.2
        },
        { 
          productId: 'knife_003', 
          name: 'Shadow Blade', 
          price: parseFloat((Math.random() * 80 + 30).toFixed(2)), 
          quantity: Math.floor(Math.random() * 3) + 1, 
          image: '/images/knife_003.png', 
          inStock: Math.random() > 0.2
        }
      ];
      
      payload = {
        type: 'cart.synced',
        data: {
          cart: {
            items: randomItems,
            subtotal: randomItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            currency: 'USD',
            updatedAt: new Date().toISOString()
          }
        }
      };
    }

  
  
    if (randomType === 'product.updated') {
      io.emit('product.updated', payload.data);
    } else if (randomType === 'cart.synced') {
      io.emit('cart.synced', payload.data);
    }
    
    console.log(`Отправлено обновление: ${randomType}`, payload.data);
  }
};

setInterval(() => {
  sendUpdates();
}, 10000 + Math.random() * 20000);

app.get('/', (req, res) => {
  res.json({ 
    message: 'WebSocket-сервер для магазина ножей запущен', 
    clients: clients.size,
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`WebSocket-сервер запущен на порту ${PORT}`);
  console.log(`Адрес: ws://localhost:${PORT}`);
});