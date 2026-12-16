// app.js — the Express application (no network listening here, so tests can import it).
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const morgan = require('morgan');
const mongoose = require('mongoose');

const env = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.disable('x-powered-by');
if (env.isProd) app.set('trust proxy', 1);

// ---- security headers ----
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  }),
);

// ---- CORS: only our own frontend; credentials: true lets the browser send the login cookie ----
app.use(cors({ origin: env.clientUrls, credentials: true }));

// ---- Timeout: allow slow uploads on weak connections (10 minutes) ----
app.use((req, res, next) => {
  req.setTimeout(10 * 60 * 1000);   // 10 min
  res.setTimeout(10 * 60 * 1000);
  next();
});
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

// ---- API ----
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', time: new Date().toISOString() }),
);

app.get('/api/config', (req, res) =>
  res.json({ googleEnabled: !!env.GOOGLE_CLIENT_ID }),
);

app.use('/api', apiLimiter);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/conversations', require('./routes/conversations'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/users', require('./routes/users'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/chat', require('./routes/chatbotRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;