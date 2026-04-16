const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const transactionRoutes = require('./routes/transactions');
const recordRoutes = require('./routes/records');
const statisticsRoutes = require('./routes/statistics');

const app = express();

const normalizeOrigin = (origin) => origin?.trim().replace(/\/$/, '');
const toHttpsOrigin = (origin) => {
  const normalized = normalizeOrigin(origin);
  if (!normalized) {
    return null;
  }

  return normalized.startsWith('http://') || normalized.startsWith('https://')
    ? normalized
    : `https://${normalized}`;
};

const getAllowedOrigins = () => {
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
  const vercelOrigin = toHttpsOrigin(process.env.VERCEL_URL);

  return new Set([
    ...configuredOrigins,
    vercelOrigin,
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ].filter(Boolean));
};

const allowedOrigins = getAllowedOrigins();

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
      callback(null, true);
      return;
    }

    callback(new Error('不允许的跨域来源'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/statistics', statisticsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
