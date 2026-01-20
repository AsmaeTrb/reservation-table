// server.js - VERSION SIMPLE
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./src/config/database');
const reservationRoutes = require('./src/routes/reservation.routes');
const errorMiddleware = require('./src/middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/reservations', reservationRoutes);

// Health check
app.get('/health', async (req, res) => {
  try {
    const db = require('./src/config/database').sequelize;
    await db.authenticate();
    
    res.json({
      status: 'OK',
      service: 'reservation-service',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'ERROR',
      error: error.message
    });
  }
});

// Root
app.get('/', (req, res) => {
  res.json({
    service: 'reservation-service',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      reservations: '/api/reservations',
      documentation: 'Voir /api/reservations pour la liste complète'
    }
  });
});

// Error handling
app.use(errorMiddleware);

// 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`✅ Reservation service running on port ${PORT}`);
      console.log(`📊 Health: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Startup error:', error.message);
    process.exit(1);
  }
};

startServer();