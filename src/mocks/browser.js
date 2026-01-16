import { setupWorker, } from 'msw/browser';
import { generateProducts } from './dataGenerator';
import { http, HttpResponse  } from 'msw';

let products = generateProducts(100);
let cart = [];


let userIdCounter = 1;
const users = {};


const sendWsUpdate = (event, data) => {
  
  console.log(`WebSocket update: ${event}`, data);
};

export const worker = setupWorker(
  
  http.post('/api/auth/login', async ({ request }) => {
    const { nickname = 'User', avatar = `/avatars/u${userIdCounter}.png` } = await request.json() || {};
    
    const user = {
      id: `u_${userIdCounter}`,
      nickname,
      avatar
    };
    
    users[user.id] = user;
    userIdCounter++;
    
    return HttpResponse.json({
      token: `fake-jwt-token-${Date.now()}`,
      user
    });
  }),
  
  http.post('/api/auth/logout', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  
  http.get('/api/products', ({ request }) => {
    const url = new URL(request.url);
    
    
    const q = url.searchParams.get('q') || '';
    const minPrice = parseFloat(url.searchParams.get('min')) || 0;
    const maxPrice = parseFloat(url.searchParams.get('max')) || Infinity;
    const inStockParam = url.searchParams.get('inStock');
    const rarity = url.searchParams.get('rarity');
    const sort = url.searchParams.get('sort') || 'price_asc';
    const page = parseInt(url.searchParams.get('page')) || 1;
    const limit = parseInt(url.searchParams.get('limit')) || 20;
    
    
    let filteredProducts = [...products];
    
    if (q) {
      filteredProducts = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(q.toLowerCase())
      );
    }
    
    filteredProducts = filteredProducts.filter(product => 
      product.price >= minPrice && product.price <= maxPrice
    );
    
    if (inStockParam !== null) {
      const inStock = inStockParam === 'true';
      filteredProducts = filteredProducts.filter(product => product.inStock === inStock);
    }
    
    if (rarity) {
      filteredProducts = filteredProducts.filter(product => product.rarity === rarity);
    }
    
    
    if (sort === 'price_desc') {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else {
      filteredProducts.sort((a, b) => a.price - b.price);
    }
    
    
    const total = filteredProducts.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    return HttpResponse.json({
      items: paginatedProducts,
      total,
      page,
      limit
    });
  }),
  
  http.get('/api/products/:id', ({ params }) => {
    const { id } = params;
    const product = products.find(p => p.id === id);
    
    if (!product) {
      return new HttpResponse(
        JSON.stringify({ error: 'PRODUCT_NOT_FOUND' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 404
        }
      );
    }
    
    return HttpResponse.json(product);
  }),

  
  http.get('/api/cart', () => {
    
    const cartWithDetails = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return {
          ...item,
          name: product.name,
          price: product.price,
          image: product.image,
          inStock: product.inStock
        };
      }
      return item;
    });
    
    return HttpResponse.json(cartWithDetails);
  }),
  
  http.post('/api/cart/add', async ({ request }) => {
    const { productId, quantity = 1 } = await request.json() || {};
    
    if (quantity <= 0) {
      return new HttpResponse(
        JSON.stringify({ error: 'BAD_QTY' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    const productToAdd = products.find(p => p.id === productId);
    
    if (!productToAdd) {
      return new HttpResponse(
        JSON.stringify({ error: 'PRODUCT_NOT_FOUND' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 404
        }
      );
    }
    
    if (!productToAdd.inStock) {
      return new HttpResponse(
        JSON.stringify({ error: 'OUT_OF_STOCK' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId,
        quantity,
        price: productToAdd.price,
        name: productToAdd.name,
        image: productToAdd.image,
        inStock: productToAdd.inStock,
        addedAt: new Date().toISOString()
      });
    }
    
    
    const cartWithDetails = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return {
          ...item,
          name: product.name,
          price: product.price,
          image: product.image,
          inStock: product.inStock
        };
      }
      return item;
    });
    
    return HttpResponse.json(cartWithDetails);
  }),
  
  http.post('/api/cart/update', async ({ request }) => {
    const { productId, quantity } = await request.json() || {};
    
    if (quantity <= 0) {
      return new HttpResponse(
        JSON.stringify({ error: 'BAD_QTY' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      return new HttpResponse(
        JSON.stringify({ error: 'PRODUCT_NOT_FOUND' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 404
        }
      );
    }
    
    if (!product.inStock && quantity > 0) {
      return new HttpResponse(
        JSON.stringify({ error: 'OUT_OF_STOCK' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (!existingItem) {
      return new HttpResponse(
        JSON.stringify({ error: 'ITEM_NOT_IN_CART' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 404
        }
      );
    }
    
    existingItem.quantity = quantity;
    
    
    const cartWithDetails = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return {
          ...item,
          name: product.name,
          price: product.price,
          image: product.image,
          inStock: product.inStock
        };
      }
      return item;
    });
    
    return HttpResponse.json(cartWithDetails);
  }),
  
  http.post('/api/cart/remove', async ({ request }) => {
    const { productId } = await request.json() || {};
    
    const initialLength = cart.length;
    cart = cart.filter(item => item.productId !== productId);
    
    if (cart.length === initialLength) {
      return new HttpResponse(
        JSON.stringify({ error: 'ITEM_NOT_IN_CART' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 404
        }
      );
    }
    
    
    const cartWithDetails = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return {
          ...item,
          name: product.name,
          price: product.price,
          image: product.image,
          inStock: product.inStock
        };
      }
      return item;
    });
    
    return HttpResponse.json(cartWithDetails);
  }),

  
  http.post('/api/checkout', async ({ request }) => {
    const { customer } = await request.json() || {};
    
    if (!customer || !customer.name) {
      return new HttpResponse(
        JSON.stringify({ error: 'INVALID_CUSTOMER' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    
    const unavailableItems = cart.filter(item => {
      const product = products.find(p => p.id === item.productId);
      return !product || !product.inStock;
    });
    
    if (unavailableItems.length > 0) {
      return new HttpResponse(
        JSON.stringify({ error: 'CART_OUTDATED' }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }
    
    
    const orderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    
    
    cart = [];
    
    return HttpResponse.json({
      orderId,
      message: `Заказ №${orderId} оформлен`
    });
  })
);


export const simulateUpdates = () => {
  
  const updateTypes = ['product.updated', 'cart.synced'];
  const randomType = updateTypes[Math.floor(Math.random() * updateTypes.length)];
  
  if (randomType === 'product.updated') {
    
    const productIds = products.map(p => p.id);
    const randomProductId = productIds[Math.floor(Math.random() * productIds.length)];
    const product = products.find(p => p.id === randomProductId);
    
    if (product) {
      const updatedProduct = {
        id: randomProductId,
        changes: {
          price: parseFloat((product.price * (0.9 + Math.random() * 0.2)).toFixed(2)), 
          inStock: Math.random() > 0.2, 
          updatedAt: new Date().toISOString()
        }
      };
      
      
      const updateData = {
        type: 'product.updated',
        data: updatedProduct
      };
      
      
      
      window.dispatchEvent(new CustomEvent('product.updated', { detail: updatedProduct }));
    }
  } else if (randomType === 'cart.synced') {
    
    const cartUpdate = {
      type: 'cart.synced',
      data: {
        cart: {
          items: [
            { 
              productId: 'knife_001', 
              name: 'Crimson Edge', 
              price: 129.99, 
              quantity: Math.floor(Math.random() * 5) + 1, 
              image: '/images/knife_001.png', 
              inStock: Math.random() > 0.2 
            }
          ],
          subtotal: 0, 
          currency: 'USD',
          updatedAt: new Date().toISOString()
        }
      }
    };
    
    
    
    window.dispatchEvent(new CustomEvent('cart.synced', { detail: cartUpdate.data.cart }));
  }
};


setInterval(simulateUpdates, 10000 + Math.random() * 20000);


export const updateProduct = (updatedProduct) => {
  const index = products.findIndex(p => p.id === updatedProduct.id);
  if (index !== -1) {
    products[index] = { ...products[index], ...updatedProduct, updatedAt: new Date().toISOString() };
    
    
    const updateData = {
      type: 'product.updated',
      data: {
        id: updatedProduct.id,
        changes: updatedProduct
      }
    };
    
    
    window.dispatchEvent(new CustomEvent('product.updated', { detail: updateData.data }));
  }
};


export const syncCart = (newCart) => {
  cart = newCart;
  
  
  const updateData = {
    type: 'cart.synced',
    data: {
      cart: {
        items: newCart,
        subtotal: newCart.reduce((sum, item) => sum + (item.price * item.quantity || 0), 0),
        currency: 'USD',
        updatedAt: new Date().toISOString()
      }
    }
  };
  
  
  window.dispatchEvent(new CustomEvent('cart.synced', { detail: updateData.data.cart }));
};
