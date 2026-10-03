import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

if (!process.env.CLOUDINARY_URL) {
  console.error('ERROR: CLOUDINARY_URL is missing in .env file.');
  process.exit(1);
}

// Clean the URL (remove quotes, spaces, etc.)
let cleanUrl = process.env.CLOUDINARY_URL.trim();
if (cleanUrl.startsWith('"') && cleanUrl.endsWith('"')) {
  cleanUrl = cleanUrl.slice(1, -1);
}
if (cleanUrl.startsWith("'") && cleanUrl.endsWith("'")) {
  cleanUrl = cleanUrl.slice(1, -1);
}
if (!cleanUrl.startsWith('cloudinary://')) {
  cleanUrl = 'cloudinary://' + cleanUrl;
}

try {
  const parsed = new URL(cleanUrl.replace('cloudinary://', 'http://'));
  cloudinary.config({
    cloud_name: parsed.host,
    api_key: parsed.username,
    api_secret: parsed.password,
    secure: true
  });
} catch (e) {
  console.error('Failed to parse CLOUDINARY_URL:', e.message);
  process.exit(1);
}

const imagesDir = path.join(process.cwd(), 'public', 'images');
const seedSqlPath = path.join(process.cwd(), 'hansi-cakes-api', 'seed.sql');

async function uploadImagesAndUpdateSeed() {
  console.log('Reading images from public/images...');
  const files = fs.readdirSync(imagesDir).filter(f => f.endsWith('.jpg') || f.endsWith('.png'));
  
  if (files.length === 0) {
    console.log('No images found in public/images.');
    return;
  }

  const urlMap = {};

  console.log(`Found ${files.length} images. Uploading to Cloudinary...`);
  
  for (const file of files) {
    const filePath = path.join(imagesDir, file);
    console.log(`Uploading ${file}...`);
    try {
      const result = await cloudinary.uploader.upload(filePath, {
        folder: 'hansi_cakes',
        use_filename: true,
        unique_filename: false,
      });
      console.log(`✅ Uploaded: ${result.secure_url}`);
      urlMap[`/images/${file}`] = result.secure_url;
    } catch (err) {
      console.error(`❌ Failed to upload ${file}:`, err.message);
    }
  }

  console.log('\nUpdating seed.sql with Cloudinary URLs...');
  let seedSql = fs.readFileSync(seedSqlPath, 'utf-8');
  let updatedCount = 0;

  for (const [localUrl, cloudUrl] of Object.entries(urlMap)) {
    if (seedSql.includes(localUrl)) {
      seedSql = seedSql.replaceAll(localUrl, cloudUrl);
      updatedCount++;
    }
  }

  if (updatedCount > 0) {
    fs.writeFileSync(seedSqlPath, seedSql);
    console.log(`✅ Successfully updated ${updatedCount} image paths in seed.sql!`);
  } else {
    console.log('No image paths were found to update in seed.sql.');
  }
}

uploadImagesAndUpdateSeed().catch(console.error);
