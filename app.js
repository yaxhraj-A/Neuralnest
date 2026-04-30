const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const AppError = require('./utils/errorHandler');
const globalErrorHandler = require('./controllers/error.controller');

// Routes
const authRoutes = require('./routes/auth.routes');
const designRoutes = require('./routes/design.routes');
const iotRoutes = require('./routes/iot.routes');

const app = express();

// 1) GLOBAL MIDDLEWARES

// Security HTTP headers
app.use(helmet());

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Limit requests from same API
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!',
});
app.use('/api', limiter);

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Enable CORS
app.use(cors());
app.options('*', cors());

// 2) ROUTES
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/designs', designRoutes);
app.use('/api/v1/iot', iotRoutes);

// 3) ERROR HANDLING
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

module.exports = app;