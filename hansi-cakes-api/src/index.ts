import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors({ origin: '*' }));

app.get('/', (c) => {
  return c.text('Hansi Cakes API is running!');
});

// GET all products
app.get('/api/products', async (c) => {
  try {
    const { results } = await c.env.DB.prepare('SELECT * FROM products').all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// POST an order
app.post('/api/orders', async (c) => {
  try {
    const body = await c.req.json();
    
    // Simple ID generation
    const orderId = crypto.randomUUID();
    const orderNumber = `ORD-${Date.now()}`;
    
    // Save order
    await c.env.DB.prepare(`
      INSERT INTO orders (id, order_number, user_id, delivery_address_id, subtotal, delivery_fee, total_amount, payment_method, delivery_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      orderId, 
      orderNumber, 
      body.user_id || null, 
      body.delivery_address_id || null,
      body.subtotal,
      body.delivery_fee,
      body.total_amount,
      body.payment_method,
      body.delivery_date
    ).run();

    // Save order items
    if (body.items && body.items.length > 0) {
      const stmt = c.env.DB.prepare(`
        INSERT INTO order_items (id, order_id, product_id, quantity, unit_price)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      const batch = body.items.map((item: any) => 
        stmt.bind(crypto.randomUUID(), orderId, item.product_id, item.quantity, item.unit_price)
      );
      
      await c.env.DB.batch(batch);
    }
    
    return c.json({ success: true, orderId, orderNumber });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

export default app;
