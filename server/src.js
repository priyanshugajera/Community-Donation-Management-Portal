import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, isDatabaseConnected } from './config/db.js';
import donationRoutes from './routes/donations.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));


const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(value => value.trim());

  app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));

app.get('/api/health', (_req, res) => {
  const connected = isDatabaseConnected();
  res.status(connected ? 200 : 503).json({
    success: connected,
    api: 'online',
    database: connected ? 'connected' : 'disconnected',
    message: connected
      ? 'Community Donation API and MongoDB are connected.'
      : 'The API is running, but MongoDB is not connected. Check server/.env and make sure your MongoDB server or Atlas cluster is reachable.'
  });
});

app.use('/api/donations', (req, res, next) => {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      success: false,
      message: 'MongoDB is not connected. Check MONGODB_URI in server/.env, start your local MongoDB service, or verify your MongoDB Atlas connection and network access.'
    });
  }
  next();
}, donationRoutes);

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error('[API ERROR]', err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: Object.values(err.errors).map(error => error.message).join(' ')
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid value supplied.' });
  }
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error.'
  });
});

// Start HTTP first so /api/health can explain database connection failures.
const server = app.listen(PORT, () => {
  console.log(`API listening at http://localhost:${PORT}`);
  console.log(`Database health: http://localhost:${PORT}/api/health`);
});

let reconnectTimer;
async function ensureDatabaseConnection() {
  try {
    if (!isDatabaseConnected()) await connectDB();
  } catch (error) {
    console.error('\n[DATABASE CONNECTION ERROR]', error.message);
    console.error('Check server/.env. For local MongoDB, confirm the MongoDB Server service is running.');
    console.error('For MongoDB Atlas, verify the URI, database user/password, and Network Access IP allowlist.');
    reconnectTimer = setTimeout(ensureDatabaseConnection, 10000);
    reconnectTimer.unref();
  }
}

mongoose.connection.on('disconnected', () => {
  console.error('[DATABASE] MongoDB connection was lost.');
  if (!reconnectTimer) {
    reconnectTimer = setTimeout(() => {
      reconnectTimer = undefined;
      ensureDatabaseConnection();
    }, 5000);
    reconnectTimer.unref();
  }
});

mongoose.connection.on('connected', () => {
  console.log('[DATABASE] MongoDB connection is ready.');
});

ensureDatabaseConnection();

process.on('SIGINT', async () => {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  await mongoose.disconnect().catch(() => {});
  server.close(() => process.exit(0));
});
