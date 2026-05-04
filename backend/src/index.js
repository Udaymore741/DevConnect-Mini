require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Route imports — these modules will be created in later tasks
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const postRoutes = require('./routes/posts');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────

// CORS — origin read from environment variable (Req 13.2)
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));

// JSON body parser
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/posts', postRoutes);

// ── Global Error Handler ──────────────────────────────────────────────────────

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Map Mongoose CastError (invalid ObjectId) to 404
  if (err.name === 'CastError') {
    return res.status(404).json({ success: false, message: 'Resource not found' });
  }

  console.error(err);

  // Generic 500 for all other unhandled errors (Req 14.1, 14.2)
  return res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start Server ──────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

// Only connect to MongoDB and start listening when run directly (not during tests)
if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
}

module.exports = app;
