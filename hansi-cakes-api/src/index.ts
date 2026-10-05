import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createHash } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

type Bindings = {
  DB: D1Database;
  CLOUDINARY_URL: string;
  JWT_SECRET: string;
  BREVO_API_KEY: string;
  GOOGLE_CLIENT_ID: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors({ origin: '*' }));

app.get('/', (c) => {
  return c.text('Hansi Cakes API is running!');
});

// Helper to upload to Cloudinary
async function uploadToCloudinary(file: File, cloudinaryUrl: string) {
  const match = cloudinaryUrl.match(/cloudinary:\/\/([^:]+):([^@]+)@(.+)/);
  if (!match) throw new Error('Invalid CLOUDINARY_URL format');
  
  const [_, apiKey, apiSecret, cloudName] = match;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  
  const strToSign = `timestamp=${timestamp}${apiSecret}`;
  const signature = createHash('sha1').update(strToSign).digest('hex');
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });
  
  const data: any = await res.json();
  if (data.error) {
    throw new Error(data.error.message);
  }
  return data.secure_url;
}

// Helper to send email via Brevo (Sendinblue) API v3
async function sendBrevoEmail(apiKey: string, toEmail: string, subject: string, htmlContent: string) {
  if (!apiKey) {
    console.warn('BREVO_API_KEY is not set. Email not sent.');
    return;
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: { name: "Hansi Cakes", email: "no-reply@hansicakes.com" }, // Change this to your verified sender email in Brevo
      to: [{ email: toEmail }],
      subject: subject,
      htmlContent: htmlContent
    })
  });
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error('Brevo Email sending failed:', errorText);
  }
}

// -----------------------------------------
// AUTHENTICATION ROUTES
// -----------------------------------------

// Init Admin - sets up the first admin user
app.post('/api/auth/init-admin', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    // Check if any admin exists
    const adminCheck = await c.env.DB.prepare("SELECT * FROM users WHERE role = 'admin'").first();
    if (adminCheck) {
      return c.json({ error: "Admin already exists" }, 403);
    }
    
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    
    await c.env.DB.prepare(`
      INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, is_verified)
      VALUES (?, 'Super', 'Admin', ?, '', ?, 'admin', 1)
    `).bind(userId, email, passwordHash).run();
    
    return c.json({ success: true, message: "Admin user created successfully." });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Login
app.post('/api/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const user: any = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    if (!user) {
      return c.json({ error: "Invalid email or password" }, 401);
    }
    
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return c.json({ error: "Invalid email or password" }, 401);
    }
    
    if (user.is_verified === 0) {
      return c.json({ error: "Please verify your email first" }, 403);
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      c.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' }
    );
    
    return c.json({
      success: true,
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Google Login
app.post('/api/auth/google', async (c) => {
  try {
    const { token } = await c.req.json();
    
    // Use Google's tokeninfo endpoint to verify token without google-auth-library
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
    
    if (!verifyRes.ok) {
      return c.json({ error: "Invalid Google token" }, 401);
    }
    
    const payload: any = await verifyRes.json();
    
    if (payload.aud !== c.env.GOOGLE_CLIENT_ID) {
      return c.json({ error: "Invalid Google token audience" }, 401);
    }
    if (!payload || !payload.email) {
      return c.json({ error: "Invalid Google token data" }, 401);
    }

    const email = payload.email;
    const firstName = payload.given_name || '';
    const lastName = payload.family_name || '';

    let user: any = await c.env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    let isNewUser = false;
    
    if (!user) {
      isNewUser = true;
      const userId = crypto.randomUUID();
      const randomPassword = crypto.randomUUID();
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      
      const role = email === 'tharindunuwantha77@gmail.com' ? 'admin' : 'customer';

      await c.env.DB.prepare(`
        INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, is_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `).bind(userId, firstName, lastName, email, '', passwordHash, role).run();
      
      user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
    } else {
      if (user.is_verified === 0) {
        await c.env.DB.prepare("UPDATE users SET is_verified = 1 WHERE id = ?").bind(user.id).run();
      }
      if (user.email === 'tharindunuwantha77@gmail.com' && user.role !== 'admin') {
        await c.env.DB.prepare("UPDATE users SET role = 'admin' WHERE id = ?").bind(user.id).run();
        user.role = 'admin';
      }
    }
    
    const jwtToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      c.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' }
    );
    
    return c.json({
      success: true,
      token: jwtToken,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
        role: user.role
      },
      needsPhone: !user.phone || user.phone === ''
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// User Registration
app.post('/api/auth/register', async (c) => {
  try {
    const { first_name, last_name, email, phone, password } = await c.req.json();
    
    // Check existing email
    const existing: any = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (existing) {
      return c.json({ error: "Email is already registered" }, 400);
    }
    
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    const verificationToken = crypto.randomUUID();
    
    await c.env.DB.prepare(`
      INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, is_verified, verification_token)
      VALUES (?, ?, ?, ?, ?, ?, 'customer', 0, ?)
    `).bind(userId, first_name, last_name, email, phone, passwordHash, verificationToken).run();
    
    // Send verification email via Brevo
    const verifyUrl = `http://localhost:5173/verify?token=${verificationToken}`;
    const emailHtml = `
      <h2>Welcome to Hansi Cakes!</h2>
      <p>Hi ${first_name},</p>
      <p>Thank you for registering. Please click the link below to verify your email address and activate your account:</p>
      <p><a href="${verifyUrl}" style="padding: 10px 15px; background-color: #e11d48; color: white; text-decoration: none; border-radius: 5px;">Verify My Account</a></p>
      <p>If you didn't create an account, you can safely ignore this email.</p>
    `;
    
    // Send email asynchronously
    await sendBrevoEmail(c.env.BREVO_API_KEY, email, "Verify Your Hansi Cakes Account", emailHtml);
    
    console.log(`[Verification Token for \${email}]: \${verificationToken}`);
    
    return c.json({ 
      success: true, 
      message: "Registration successful. Please check your email to verify your account." 
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Verify Email
app.post('/api/auth/verify', async (c) => {
  try {
    const { token } = await c.req.json();
    
    const user: any = await c.env.DB.prepare("SELECT id FROM users WHERE verification_token = ?").bind(token).first();
    if (!user) {
      return c.json({ error: "Invalid or expired verification token" }, 400);
    }
    
    await c.env.DB.prepare(`
      UPDATE users SET is_verified = 1, verification_token = NULL WHERE id = ?
    `).bind(user.id).run();
    
    return c.json({ success: true, message: "Email verified successfully. You can now log in." });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Forgot Password
app.post('/api/auth/forgot-password', async (c) => {
  try {
    const { email } = await c.req.json();
    
    const user: any = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (!user) {
      return c.json({ success: true, message: "If your email exists, a reset link has been sent." });
    }
    
    const resetToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    
    await c.env.DB.prepare(`
      UPDATE users SET reset_token = ?, reset_token_expires_at = ? WHERE id = ?
    `).bind(resetToken, expiresAt, user.id).run();
    
    // Send password reset email via Brevo
    const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
    const emailHtml = `
      <h2>Password Reset Request</h2>
      <p>We received a request to reset your password.</p>
      <p>Click the link below to choose a new password:</p>
      <p><a href="${resetUrl}" style="padding: 10px 15px; background-color: #e11d48; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `;
    
    await sendBrevoEmail(c.env.BREVO_API_KEY, email, "Reset Your Hansi Cakes Password", emailHtml);
    
    console.log(`[Reset Token for \${email}]: \${resetToken}`);
    
    return c.json({ success: true, message: "If your email exists, a reset link has been sent." });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Reset Password
app.post('/api/auth/reset-password', async (c) => {
  try {
    const { token, newPassword } = await c.req.json();
    
    const user: any = await c.env.DB.prepare(`
      SELECT id FROM users WHERE reset_token = ? AND reset_token_expires_at > CURRENT_TIMESTAMP
    `).bind(token).first();
    
    if (!user) {
      return c.json({ error: "Invalid or expired reset token" }, 400);
    }
    
    const passwordHash = await bcrypt.hash(newPassword, 10);
    
    await c.env.DB.prepare(`
      UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires_at = NULL WHERE id = ?
    `).bind(passwordHash, user.id).run();
    
    return c.json({ success: true, message: "Password has been reset successfully." });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// -----------------------------------------
// DOMAIN ROUTES
// -----------------------------------------

app.get('/api/products', async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM products WHERE is_active = 1").all();
  return c.json(results);
});

app.post('/api/orders', async (c) => {
  try {
    const orderData = await c.req.json();
    const orderId = `HC-${Date.now()}`;
    const orderUuid = crypto.randomUUID();
    
    await c.env.DB.prepare(`
      INSERT INTO orders (id, user_id, order_number, subtotal, delivery_fee, total_amount, payment_method, delivery_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      orderUuid, 
      orderData.user_id, 
      orderId, 
      orderData.subtotal, 
      orderData.delivery_fee, 
      orderData.total_amount, 
      orderData.payment_method, 
      orderData.delivery_date
    ).run();

    if (orderData.items && Array.isArray(orderData.items)) {
      const stmt = c.env.DB.prepare(`INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)`);
      const stmts = orderData.items.map((item: any) => 
        stmt.bind(crypto.randomUUID(), orderUuid, item.product_id, item.quantity, item.unit_price)
      );
      if (stmts.length > 0) {
        await c.env.DB.batch(stmts);
      }
    }

    return c.json({ success: true, orderNumber: orderId });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// POST a Custom Cake Request with image upload
app.post('/api/custom-cakes', async (c) => {
  try {
    const formData = await c.req.parseBody();
    
    let imageUrl = '';
    
    // Check if an image file was provided
    if (formData.image instanceof File) {
      if (!c.env.CLOUDINARY_URL) {
        throw new Error("CLOUDINARY_URL is missing in environment variables.");
      }
      imageUrl = await uploadToCloudinary(formData.image, c.env.CLOUDINARY_URL);
    } else if (typeof formData.image === 'string') {
      imageUrl = formData.image;
    }

    const requestId = crypto.randomUUID();
    
    await c.env.DB.prepare(`
      INSERT INTO custom_cake_requests (id, customer_name, customer_email, customer_phone, event_date, theme_description, reference_image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      requestId,
      formData.customer_name as string,
      formData.customer_email as string,
      formData.customer_phone as string,
      formData.event_date as string,
      formData.theme_description as string,
      imageUrl
    ).run();

    return c.json({ success: true, requestId, imageUrl });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Location Search Proxy
app.get('/api/location/search', async (c) => {
  try {
    const q = c.req.query('q');
    if (!q) return c.json([]);
    
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&countrycodes=lk&limit=5&addressdetails=1`;
    
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'HansiCakesApp/1.0 (contact@hansicakes.com)',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    
    if (!res.ok) {
      console.error('Nominatim API error:', await res.text());
      return c.json([]);
    }
    
    const data = await res.json();
    return c.json(data);
  } catch (error: any) {
    console.error('Location search error:', error);
    return c.json([]);
  }
});

// Reverse Geocoding Proxy (lat/lng → address)
app.get('/api/location/reverse', async (c) => {
  try {
    const lat = c.req.query('lat');
    const lng = c.req.query('lng');
    if (!lat || !lng) return c.json({ error: 'lat and lng required' }, 400);

    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'HansiCakesApp/1.0 (contact@hansicakes.com)',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!res.ok) return c.json({ error: 'Geocoding failed' }, 500);
    const data = await res.json();
    return c.json(data);
  } catch (error: any) {
    console.error('Reverse geocoding error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// -----------------------------------------
// ADMIN ROUTES
// -----------------------------------------

const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, c.env.JWT_SECRET || 'fallback_secret');
    c.set('user', decoded);
    await next();
  } catch (err) {
    return c.json({ error: 'Invalid token' }, 401);
  }
};

app.put('/api/user/phone', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { phone } = await c.req.json();
    
    if (!phone) {
      return c.json({ error: "Phone number is required" }, 400);
    }
    
    await c.env.DB.prepare("UPDATE users SET phone = ? WHERE id = ?").bind(phone, user.id).run();
    
    return c.json({ success: true, message: "Phone number updated" });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.get('/api/user/orders', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const { results } = await c.env.DB.prepare(`
      SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC
    `).bind(user.id).all();
    
    // Fetch items for each order
    const ordersWithItems = await Promise.all(results.map(async (order: any) => {
      const { results: items } = await c.env.DB.prepare(`
        SELECT oi.*, p.name as product_name, p.image_url 
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `).bind(order.id).all();
      return { ...order, items };
    }));
    
    return c.json(ordersWithItems);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

const adminMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, c.env.JWT_SECRET || 'fallback_secret');
    if (decoded.role !== 'admin') {
      return c.json({ error: 'Forbidden' }, 403);
    }
    c.set('user', decoded);
    await next();
  } catch (err) {
    return c.json({ error: 'Invalid token' }, 401);
  }
};

// Dashboard Stats
app.get('/api/admin/dashboard', adminMiddleware, async (c) => {
  try {
    const revenueResult: any = await c.env.DB.prepare("SELECT SUM(total_amount) as total FROM orders WHERE payment_status = 'completed'").first();
    const ordersCount: any = await c.env.DB.prepare("SELECT COUNT(*) as count FROM orders").first();
    const usersCount: any = await c.env.DB.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").first();
    
    // Recent orders
    const { results: recentOrders } = await c.env.DB.prepare(`
      SELECT o.*, u.first_name, u.last_name 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC 
      LIMIT 5
    `).all();

    return c.json({
      totalRevenue: revenueResult?.total || 0,
      totalOrders: ordersCount?.count || 0,
      totalUsers: usersCount?.count || 0,
      recentOrders
    });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Admin Orders
app.get('/api/admin/orders', adminMiddleware, async (c) => {
  try {
    const { results } = await c.env.DB.prepare(`
      SELECT o.*, u.first_name, u.last_name, u.email 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `).all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.get('/api/admin/orders/:id', adminMiddleware, async (c) => {
  try {
    const orderId = c.req.param('id');
    const order: any = await c.env.DB.prepare(`
      SELECT o.*, u.first_name, u.last_name, u.email, u.phone 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      WHERE o.id = ? OR o.order_number = ?
    `).bind(orderId, orderId).first();
    
    if (!order) return c.json({ error: 'Order not found' }, 404);
    
    const { results: items } = await c.env.DB.prepare(`
      SELECT oi.*, p.name as product_name, p.image_url 
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).bind(order.id).all();
    
    return c.json({ ...order, items });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.put('/api/admin/orders/:id/status', adminMiddleware, async (c) => {
  try {
    const orderId = c.req.param('id');
    const { status, paymentStatus } = await c.req.json();
    
    const updates = [];
    const params = [];
    if (status) {
      updates.push('order_status = ?');
      params.push(status);
    }
    if (paymentStatus) {
      updates.push('payment_status = ?');
      params.push(paymentStatus);
    }
    
    if (updates.length > 0) {
      params.push(orderId);
      await c.env.DB.prepare(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();
    }
    
    return c.json({ success: true });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Admin Products
app.get('/api/admin/products', adminMiddleware, async (c) => {
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.post('/api/admin/products', adminMiddleware, async (c) => {
  try {
    const formData = await c.req.parseBody();
    let imageUrl = '';
    
    if (formData.image instanceof File) {
      imageUrl = await uploadToCloudinary(formData.image, c.env.CLOUDINARY_URL);
    }
    
    const productId = crypto.randomUUID();
    const slug = (formData.name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    await c.env.DB.prepare(`
      INSERT INTO products (
        id, name, slug, short_description, description, base_price, image_url, availability, is_active,
        sizes, flavor, weight, servings, ingredients, allergens, tags, preparation_time, delivery_time, is_customizable, category_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      productId,
      formData.name,
      slug,
      formData.short_description || '',
      formData.description || '',
      Number(formData.base_price),
      imageUrl,
      formData.availability || 'AVAILABLE',
      formData.is_active === 'true' ? 1 : 0,
      formData.sizes || '',
      formData.flavor || '',
      formData.weight || '',
      formData.servings || '',
      formData.ingredients || '',
      formData.allergens || '',
      formData.tags || '',
      formData.preparation_time || '',
      formData.delivery_time || '',
      formData.is_customizable === 'true' ? 1 : 0,
      formData.category_id || 'cat_1'
    ).run();

    return c.json({ success: true, productId });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.put('/api/admin/products/:id', adminMiddleware, async (c) => {
  try {
    const productId = c.req.param('id');
    const formData = await c.req.parseBody();
    
    let imageUrl = formData.existing_image_url as string;
    
    if (formData.image instanceof File) {
      imageUrl = await uploadToCloudinary(formData.image, c.env.CLOUDINARY_URL);
    }
    
    await c.env.DB.prepare(`
      UPDATE products 
      SET name = ?, short_description = ?, description = ?, base_price = ?, image_url = ?, availability = ?, is_active = ?,
          sizes = ?, flavor = ?, weight = ?, servings = ?, ingredients = ?, allergens = ?, tags = ?, preparation_time = ?, delivery_time = ?, is_customizable = ?, category_id = ?
      WHERE id = ?
    `).bind(
      formData.name,
      formData.short_description || '',
      formData.description || '',
      Number(formData.base_price),
      imageUrl,
      formData.availability || 'AVAILABLE',
      formData.is_active === 'true' ? 1 : 0,
      formData.sizes || '',
      formData.flavor || '',
      formData.weight || '',
      formData.servings || '',
      formData.ingredients || '',
      formData.allergens || '',
      formData.tags || '',
      formData.preparation_time || '',
      formData.delivery_time || '',
      formData.is_customizable === 'true' ? 1 : 0,
      formData.category_id || 'cat_1',
      productId
    ).run();

    return c.json({ success: true });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.delete('/api/admin/products/:id', adminMiddleware, async (c) => {
  try {
    const productId = c.req.param('id');
    await c.env.DB.prepare("DELETE FROM products WHERE id = ?").bind(productId).run();
    return c.json({ success: true });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Admin Users
app.get('/api/admin/users', adminMiddleware, async (c) => {
  try {
    const { results } = await c.env.DB.prepare("SELECT id, first_name, last_name, email, phone, role, is_verified, created_at FROM users ORDER BY created_at DESC").all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

export default app;

