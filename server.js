// server.js - Final version for your blood-donation backend

// 1. Import required modules
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const session = require('express-session');
const dotenv = require('dotenv');
const path = require('path');

// 2. Load environment variables
dotenv.config();

// 3. Import your existing route files (make sure file names match exactly)
const authRoutes = require('./routes/authRoutes');         // Authentication routes
const geoSearchRoutes = require('./routes/geoSearchRoutes'); // Geo-search routes
const personRoutes = require('./routes/personRoutes');      // Donor/Person routes

// 4. Initialize Express app
const app = express();

// 5. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/blood-donation', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// 6. Middleware setup
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }, // Change to true in production with HTTPS
}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 7. Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/geosearch', geoSearchRoutes);
app.use('/api/person', personRoutes);

// 8. Root route (health check)
app.get('/', (req, res) => {
  res.json({
    message: '🩸 Blood Donation Backend is running successfully!',
    version: '1.0.0'
  });
});

// 9. Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 10. 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// 11. Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// Export app for testing or integration
module.exports = app;






