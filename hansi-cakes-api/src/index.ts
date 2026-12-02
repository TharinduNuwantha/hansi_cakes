import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createHash } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { sign, verify } from 'hono/jwt';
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

app.get('/api/test-jwt', async (c) => {
  try {
    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24;
    const token = await sign(
      { id: '123', email: 'test@example.com', role: 'admin', exp },
      c.env.JWT_SECRET || 'fallback_secret'
    );
    const decoded = await verify(token, c.env.JWT_SECRET || 'fallback_secret', "HS256");
    return c.json({ success: true, token, decoded });
  } catch (e: any) {
    return c.json({ success: false, error: e.message });
  }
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
    
    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 24h
    const token = await sign(
      { id: user.id, email: user.email, role: user.role, exp },
      c.env.JWT_SECRET || 'fallback_secret'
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
    
    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 24h
    const jwtToken = await sign(
      { id: user.id, email: user.email, role: user.role, exp },
      c.env.JWT_SECRET || 'fallback_secret'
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

app.get('/api/categories', async (c) => {
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM categories WHERE is_active = 1 ORDER BY name ASC").all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.post('/api/categories', async (c) => {
  try {
    const { name } = await c.req.json();
    if (!name) return c.json({ error: 'Name is required' }, 400);
    
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const id = `cat_${crypto.randomUUID()}`;
    
    await c.env.DB.prepare(`
      INSERT INTO categories (id, name, slug)
      VALUES (?, ?, ?)
    `).bind(id, name, slug).run();
    
    const newCategory = await c.env.DB.prepare("SELECT * FROM categories WHERE id = ?").bind(id).first();
    return c.json(newCategory);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

app.get('/api/products', async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM products WHERE is_active = 1 AND status = 'active'").all();
  return c.json(results);
});

app.get('/api/products/:slug', async (c) => {
  try {
    const slug = c.req.param('slug');
    const product = await c.env.DB.prepare("SELECT * FROM products WHERE slug = ? AND is_active = 1").bind(slug).first();
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    // Fetch variants
    const { results: variants } = await c.env.DB.prepare(
      "SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC"
    ).bind(product.id).all();
    
    // Fetch option groups
    const { results: optionGroups } = await c.env.DB.prepare(
      "SELECT * FROM product_option_groups WHERE product_id = ? ORDER BY sort_order ASC"
    ).bind(product.id).all();
    
    // Fetch option values for all groups
    const { results: optionValues } = await c.env.DB.prepare(`
      SELECT pov.* FROM product_option_values pov
      JOIN product_option_groups pog ON pov.group_id = pog.id
      WHERE pog.product_id = ? ORDER BY pov.sort_order ASC
    `).bind(product.id).all();
    
    // Map option values into their groups
    const formattedGroups = optionGroups.map((g: any) => ({
      id: g.id,
      name: g.name,
      inputType: g.input_type,
      isRequired: Boolean(g.is_required),
      maxChar: g.max_char,
      maxSelections: g.max_selections,
      allowedVariantIds: g.allowed_variant_ids ? JSON.parse(g.allowed_variant_ids) : null,
      options: optionValues
        .filter((v: any) => v.group_id === g.id)
        .map((v: any) => ({
          id: v.id,
          label: v.label,
          priceModifier: v.price_modifier,
          isAvailable: Boolean(v.is_available)
        }))
    }));
    
    // Format product
    const formattedProduct = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      shortDescription: product.short_description || product.description,
      description: product.description,
      price: product.base_price,
      categoryId: product.category_id,
      category: product.category_id, // We'll map this on frontend
      images: [product.image_url || ''],
      rating: product.rating ?? 5.0,
      reviewCount: product.review_count ?? 0,
      availability: product.availability || 'AVAILABLE',
      status: product.status || 'active',
      preparationTime: product.preparation_time || '',
      deliveryTime: product.delivery_time || '',
      leadTimeHours: product.lead_time_hours || 4,
      flavor: product.flavor || '',
      sizes: product.sizes ? (typeof product.sizes === 'string' && product.sizes.startsWith('[') ? JSON.parse(product.sizes) : String(product.sizes).split(',')) : [],
      weight: product.weight || '',
      servings: product.servings || '',
      ingredients: product.ingredients ? (typeof product.ingredients === 'string' && product.ingredients.startsWith('[') ? JSON.parse(product.ingredients) : String(product.ingredients).split(',')) : [],
      allergens: product.allergens ? (typeof product.allergens === 'string' && product.allergens.startsWith('[') ? JSON.parse(product.allergens) : String(product.allergens).split(',')) : [],
      tags: product.tags ? (typeof product.tags === 'string' && product.tags.startsWith('[') ? JSON.parse(product.tags) : String(product.tags).split(',')) : [],
      dietaryTags: product.dietary_tags ? JSON.parse(product.dietary_tags as string) : [],
      badges: product.badges ? JSON.parse(product.badges as string) : [],
      storageInstructions: product.storage_instructions || '',
      servingInstructions: product.serving_instructions || '',
      isCustomizable: Boolean(product.is_customizable),
      
      variants: variants.map((v: any) => ({
        id: v.id,
        label: v.label,
        price: v.price,
        weight: v.weight || '',
        servings: v.servings || '',
        prepTimeHours: v.prep_time_hours,
        availability: v.availability,
        sku: v.sku || '',
        imageUrl: v.image_url || '',
        isDefault: Boolean(v.is_default)
      })),
      
      optionGroups: formattedGroups
    };
    
    return c.json(formattedProduct);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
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
    const decoded: any = await verify(token, c.env.JWT_SECRET || 'fallback_secret', "HS256");
    c.set('user', decoded);
    await next();
  } catch (err) {
    console.error('authMiddleware error:', err);
    return c.json({ error: 'Invalid token' }, 401);
  }
};

app.put('/api/user/phone', authMiddleware, async (c) => {
  try {
    const user = (c.get as any)('user');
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
    const user = (c.get as any)('user');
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
    const decoded: any = await verify(token, c.env.JWT_SECRET || 'fallback_secret', "HS256");
    if (decoded.role !== 'admin') {
      return c.json({ error: 'Forbidden' }, 403);
    }
    c.set('user', decoded);
    await next();
  } catch (err) {
    console.error('adminMiddleware error:', err);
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

app.get('/api/admin/products/:id', adminMiddleware, async (c) => {
  try {
    const productId = c.req.param('id');
    const product = await c.env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(productId).first();
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    // Fetch variants
    const { results: variants } = await c.env.DB.prepare(
      "SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC"
    ).bind(product.id).all();
    
    // Fetch option groups
    const { results: optionGroups } = await c.env.DB.prepare(
      "SELECT * FROM product_option_groups WHERE product_id = ? ORDER BY sort_order ASC"
    ).bind(product.id).all();
    
    // Fetch option values
    const { results: optionValues } = await c.env.DB.prepare(`
      SELECT pov.* FROM product_option_values pov
      JOIN product_option_groups pog ON pov.group_id = pog.id
      WHERE pog.product_id = ? ORDER BY pov.sort_order ASC
    `).bind(product.id).all();
    
    const formattedGroups = optionGroups.map((g: any) => ({
      id: g.id,
      name: g.name,
      inputType: g.input_type,
      isRequired: Boolean(g.is_required),
      maxChar: g.max_char,
      maxSelections: g.max_selections,
      allowedVariantIds: g.allowed_variant_ids ? JSON.parse(g.allowed_variant_ids) : null,
      options: optionValues
        .filter((v: any) => v.group_id === g.id)
        .map((v: any) => ({
          id: v.id,
          label: v.label,
          priceModifier: v.price_modifier,
          isAvailable: Boolean(v.is_available)
        }))
    }));
    
    return c.json({
      ...product,
      variants,
      optionGroups: formattedGroups
    });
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
        sizes, flavor, weight, servings, ingredients, allergens, tags, preparation_time, delivery_time, is_customizable, category_id,
        status, lead_time_hours, storage_instructions, serving_instructions, dietary_tags, badges
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      formData.category_id || 'cat_1',
      formData.status || 'active',
      Number(formData.lead_time_hours || 4),
      formData.storage_instructions || '',
      formData.serving_instructions || '',
      formData.dietary_tags || '',
      formData.badges || ''
    ).run();

    // Handle Variants if present
    if (formData.variants) {
      const variants = JSON.parse(formData.variants as string);
      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        const vId = v.id || crypto.randomUUID();
        await c.env.DB.prepare(`
          INSERT INTO product_variants (id, product_id, label, price, weight, servings, prep_time_hours, availability, sku, image_url, is_default, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          vId, productId, v.label, Number(v.price), v.weight || '', v.servings || '',
          Number(v.prep_time_hours || 4), v.availability || 'AVAILABLE', v.sku || '', v.image_url || '',
          v.is_default ? 1 : 0, i
        ).run();
      }
    }

    // Handle Option Groups if present
    if (formData.optionGroups) {
      const optionGroups = JSON.parse(formData.optionGroups as string);
      for (let i = 0; i < optionGroups.length; i++) {
        const g = optionGroups[i];
        const gId = g.id || crypto.randomUUID();
        const allowedVariantIdsStr = g.allowedVariantIds && g.allowedVariantIds.length ? JSON.stringify(g.allowedVariantIds) : null;
        
        await c.env.DB.prepare(`
          INSERT INTO product_option_groups (id, product_id, name, input_type, is_required, max_char, max_selections, allowed_variant_ids, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          gId, productId, g.name, g.inputType, g.isRequired ? 1 : 0, g.maxChar || null, g.maxSelections || 1, allowedVariantIdsStr, i
        ).run();

        if (g.options && g.options.length > 0) {
          for (let j = 0; j < g.options.length; j++) {
            const o = g.options[j];
            const oId = o.id || crypto.randomUUID();
            await c.env.DB.prepare(`
              INSERT INTO product_option_values (id, group_id, label, price_modifier, is_available, sort_order)
              VALUES (?, ?, ?, ?, ?, ?)
            `).bind(
              oId, gId, o.label, Number(o.priceModifier || 0), o.isAvailable === false ? 0 : 1, j
            ).run();
          }
        }
      }
    }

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
          sizes = ?, flavor = ?, weight = ?, servings = ?, ingredients = ?, allergens = ?, tags = ?, preparation_time = ?, delivery_time = ?, is_customizable = ?, category_id = ?,
          status = ?, lead_time_hours = ?, storage_instructions = ?, serving_instructions = ?, dietary_tags = ?, badges = ?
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
      formData.status || 'active',
      Number(formData.lead_time_hours || 4),
      formData.storage_instructions || '',
      formData.serving_instructions || '',
      formData.dietary_tags || '',
      formData.badges || '',
      productId
    ).run();

    // Handle Variants if present
    if (formData.variants) {
      const variants = JSON.parse(formData.variants as string);
      
      const currentVariantIds = variants.map((v: any) => v.id).filter(Boolean);
      if (currentVariantIds.length > 0) {
        // Delete variants that were removed
        const placeholders = currentVariantIds.map(() => '?').join(',');
        await c.env.DB.prepare(`DELETE FROM product_variants WHERE product_id = ? AND id NOT IN (${placeholders})`)
          .bind(productId, ...currentVariantIds).run();
      } else {
        await c.env.DB.prepare(`DELETE FROM product_variants WHERE product_id = ?`).bind(productId).run();
      }

      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        const vId = v.id || crypto.randomUUID();
        await c.env.DB.prepare(`
          INSERT INTO product_variants (id, product_id, label, price, weight, servings, prep_time_hours, availability, sku, image_url, is_default, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            label=excluded.label, price=excluded.price, weight=excluded.weight, servings=excluded.servings,
            prep_time_hours=excluded.prep_time_hours, availability=excluded.availability, sku=excluded.sku, image_url=excluded.image_url,
            is_default=excluded.is_default, sort_order=excluded.sort_order
        `).bind(
          vId, productId, v.label, Number(v.price), v.weight || '', v.servings || '',
          Number(v.prep_time_hours || 4), v.availability || 'AVAILABLE', v.sku || '', v.image_url || '',
          v.is_default ? 1 : 0, i
        ).run();
      }
    }

    // Handle Option Groups if present
    if (formData.optionGroups) {
      const optionGroups = JSON.parse(formData.optionGroups as string);
      
      const currentGroupIds = optionGroups.map((g: any) => g.id).filter(Boolean);
      if (currentGroupIds.length > 0) {
        const placeholders = currentGroupIds.map(() => '?').join(',');
        await c.env.DB.prepare(`DELETE FROM product_option_groups WHERE product_id = ? AND id NOT IN (${placeholders})`)
          .bind(productId, ...currentGroupIds).run();
      } else {
        await c.env.DB.prepare(`DELETE FROM product_option_groups WHERE product_id = ?`).bind(productId).run();
      }

      for (let i = 0; i < optionGroups.length; i++) {
        const g = optionGroups[i];
        const gId = g.id || crypto.randomUUID();
        
        const allowedVariantIdsStr = g.allowedVariantIds && g.allowedVariantIds.length ? JSON.stringify(g.allowedVariantIds) : null;
        
        await c.env.DB.prepare(`
          INSERT INTO product_option_groups (id, product_id, name, input_type, is_required, max_char, max_selections, allowed_variant_ids, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            name=excluded.name, input_type=excluded.input_type, is_required=excluded.is_required, max_char=excluded.max_char,
            max_selections=excluded.max_selections, allowed_variant_ids=excluded.allowed_variant_ids, sort_order=excluded.sort_order
        `).bind(
          gId, productId, g.name, g.inputType, g.isRequired ? 1 : 0, g.maxChar || null, g.maxSelections || 1, allowedVariantIdsStr, i
        ).run();

        // Handle Option Values
        if (g.options && g.options.length > 0) {
          const currentOptIds = g.options.map((o: any) => o.id).filter(Boolean);
          if (currentOptIds.length > 0) {
            const placeholders = currentOptIds.map(() => '?').join(',');
            await c.env.DB.prepare(`DELETE FROM product_option_values WHERE group_id = ? AND id NOT IN (${placeholders})`)
              .bind(gId, ...currentOptIds).run();
          } else {
            await c.env.DB.prepare(`DELETE FROM product_option_values WHERE group_id = ?`).bind(gId).run();
          }
          
          for (let j = 0; j < g.options.length; j++) {
            const o = g.options[j];
            const oId = o.id || crypto.randomUUID();
            await c.env.DB.prepare(`
              INSERT INTO product_option_values (id, group_id, label, price_modifier, is_available, sort_order)
              VALUES (?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                label=excluded.label, price_modifier=excluded.price_modifier, is_available=excluded.is_available, sort_order=excluded.sort_order
            `).bind(
              oId, gId, o.label, Number(o.priceModifier || 0), o.isAvailable === false ? 0 : 1, j
            ).run();
          }
        }
      }
    }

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
