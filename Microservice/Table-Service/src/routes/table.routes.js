// src/routes/table.routes.js
const express = require('express');
const router = express.Router();
const {
  checkAvailability,
  reserveTable,
  releaseTable,
  getTableInfo,
  getAllTables,
  createTable,
  getOccupancy
} = require('../controllers/table.controller');

// Public routes
router.get('/', getAllTables);
router.get('/occupancy', getOccupancy);
router.post('/availability', checkAvailability);
router.get('/:id', getTableInfo);

// Reservation management
router.put('/:id/reserve', reserveTable);
router.put('/:id/release', releaseTable);

// Admin routes
router.post('/', createTable);

module.exports = router;