// src/routes/reservation.routes.js
const express = require('express');
const router = express.Router();
const {
  createReservation,
  getAllReservations,
  checkAvailability,
  getReservationById,
  updateReservation,
  cancelReservation,
  checkInReservation,
  getUpcomingReservations,
  getStatistics
} = require('../controllers/reservation.controller');

// ========================
// ROUTES PUBLIQUES
// ========================

// Vérifier disponibilité
router.get('/availability', checkAvailability);

// Récupérer les statistiques
router.get('/stats', getStatistics);

// Récupérer les réservations à venir
router.get('/upcoming', getUpcomingReservations);

// ========================
// CRUD COMPLET
// ========================

// Créer une réservation
router.post('/', createReservation);

// Récupérer toutes les réservations
router.get('/', getAllReservations);

// Récupérer une réservation par ID
router.get('/:id', getReservationById);

// Mettre à jour une réservation
router.put('/:id', updateReservation);

// Annuler une réservation
router.delete('/:id', cancelReservation);

// Marquer comme arrivé
router.post('/:id/checkin', checkInReservation);

// ========================
// DOCUMENTATION
// ========================
router.get('/', (req, res) => {
  res.json({
    service: 'Réservation API',
    endpoints: [
      { method: 'GET', path: '/api/reservations', desc: 'Liste toutes les réservations' },
      { method: 'POST', path: '/api/reservations', desc: 'Créer une réservation' },
      { method: 'GET', path: '/api/reservations/availability', desc: 'Vérifier disponibilité' },
      { method: 'GET', path: '/api/reservations/:id', desc: 'Récupérer une réservation' },
      { method: 'PUT', path: '/api/reservations/:id', desc: 'Mettre à jour une réservation' },
      { method: 'DELETE', path: '/api/reservations/:id', desc: 'Annuler une réservation' },
      { method: 'GET', path: '/api/reservations/upcoming', desc: 'Réservations à venir' },
      { method: 'GET', path: '/api/reservations/stats', desc: 'Statistiques' }
    ]
  });
});

module.exports = router;