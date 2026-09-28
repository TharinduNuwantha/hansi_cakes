import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createHash } from 'node:crypto';

type Bindings = {
  DB: D1Database;
  CLOUDINARY_URL: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors({ origin: '*' }));

app.get('/', (c) => {
  return c.text('Hansi Cakes API is running!');
});

// Helper to upload to Cloudinary
async function uploadToCloudinary(file: File, cloudinaryUrl: string) {
  // Parse cloudinary://API_KEY:API_SECRET@CLOUD_NAME
  const match = cloudinaryUrl.match(/cloudinary:\/\/([^:]+):([^@]+)@(.+)/);
  if (!match) throw new Error('Invalid CLOUDINARY_URL format');
  
  const [_, apiKey, apiSecret, cloudName] = match;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  
  // Create signature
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

export default app;
