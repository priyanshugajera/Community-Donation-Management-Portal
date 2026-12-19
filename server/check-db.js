import 'dotenv/config';
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('[FAIL] MONGODB_URI is missing in server/.env');
  process.exit(1);
}

try {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000
  });
  console.log('[OK] MongoDB connection successful.');
  console.log(`[OK] Database: ${mongoose.connection.name}`);
  console.log('[OK] You can now add donation records.');
  await mongoose.disconnect();
  process.exit(0);
} catch (error) {
  console.error('[FAIL] MongoDB connection could not be established.');
  console.error(error.message);
  console.error('\nCheck the following:');
  console.error('1. Local MongoDB: confirm the MongoDB Server service is running.');
  console.error('2. Local URI: mongodb://127.0.0.1:27017/community_donation_portal');
  console.error('3. Atlas: check username/password, cluster URL, and Network Access IP allowlist.');
  console.error('4. Confirm server/.env contains MONGODB_URI=... and no extra quote marks.');
  process.exit(1);
}
