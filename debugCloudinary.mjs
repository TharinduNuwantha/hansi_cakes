import dotenv from 'dotenv';
dotenv.config();
const url = process.env.CLOUDINARY_URL || '';
console.log('URL length:', url.length);
if (url) {
  try {
    const parsed = new URL(url.replace('cloudinary://', 'http://'));
    console.log('Username (API Key) length:', parsed.username.length);
    console.log('Password (API Secret) length:', parsed.password.length);
    console.log('Host (Cloud Name):', parsed.host);
  } catch(e) {
    console.log('Failed to parse URL:', e.message);
  }
}
