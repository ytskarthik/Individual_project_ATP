const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const mongoose = require('mongoose');

const { commonRouter } = require('./APIs/commonapi');
const { authRouter } = require('./APIs/authAPI');
const { expenseRouter } = require('./APIs/expenseAPI');
const { incomeRouter } = require('./APIs/incomeAPI');
const { budgetRouter } = require('./APIs/budgetAPI');
const { taxRouter } = require('./APIs/taxAPI');

const app = express();

// Middleware
app.use(helmet());

const allowedOrigins = [
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
]
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS origin not allowed: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// MongoDB Connection
const mongoUri = process.env.MONGODB_URI || process.env.DB_URL || 'mongodb://127.0.0.1:27017/indian_tax_expense_planner';

if (!mongoUri || typeof mongoUri !== 'string') {
  throw new Error('MongoDB connection string is missing. Set MONGODB_URI or DB_URL in Backend/.env.');
}

console.log(`MongoDB URI loaded: ${mongoUri.replace(/:\/\/.*@/, '://***@')}`);

mongoose
  .connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

app.use('/api', commonRouter);
app.use('/api/auth', authRouter);
app.use('/api/expenses', expenseRouter);
app.use('/api/income', incomeRouter);
app.use('/api/budget', budgetRouter);
app.use('/api/tax', taxRouter);

app.use((req, res) => {
  res.status(404).json({ message: `${req.url} is an invalid path` });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});