require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
const port = process.env.PORT || 4001;

/* ================= MIDDLEWARE ================= */

// ✅ FIXED CORS (THIS WAS THE ISSUE)
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);

app.use(express.json());

/* ================= DATABASE CHECK ================= */

(async () => {
  try {
    await prisma.$connect();
    console.log('✓ Connected to database via Prisma');
  } catch (err) {
    console.error('✗ Prisma connection error:', err.message || err);
  }
})();

/* ================= HEALTH CHECK ================= */

app.get('/', (req, res) => {
  res.json({
    message: 'Analytics API Server',
    status: 'running',
    environment: process.env.NODE_ENV || 'development',
  });
});

/* ================= ROUTES ================= */

app.use('/api/analytics', require('./src/routes/analytics.routes'));

/* ================= ERROR HANDLER ================= */

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message,
  });
});

/* ================= GRACEFUL SHUTDOWN ================= */

process.on('SIGINT', async () => {
  console.log('\nShutting down Analytics server...');
  await prisma.$disconnect();
  process.exit(0);
});

/* ================= START SERVER ================= */

app.listen(port, () => {
  console.log(`✓ Analytics server running on http://localhost:${port}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
  if (!process.env.DATABASE_URL) {
    console.log('⚠ Warning: DATABASE_URL not set.');
  } else {
    console.log('✓ Using DATABASE_URL from environment');
  }
});
