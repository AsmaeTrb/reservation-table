// src/controllers/reservation.controller.js
const reservationService = require('../services/reservation.service');

/**
 * @route   POST /api/reservations
 * @desc    Créer une nouvelle réservation
 */
const createReservation = async (req, res, next) => {
  try {
    const result = await reservationService.createReservation(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Réservation créée avec succès',
      data: {
        reservation: result.reservation,
        tableInfo: result.tableInfo
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reservations
 * @desc    Récupérer toutes les réservations
 */
const getAllReservations = async (req, res, next) => {
  try {
    const filters = {
      date: req.query.date,
      status: req.query.status,
      tableId: req.query.tableId,
      customerEmail: req.query.email
    };
    
    const reservations = await reservationService.getAllReservations(filters);
    
    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reservations/availability
 * @desc    Vérifier la disponibilité
 */
const checkAvailability = async (req, res, next) => {
  try {
    const { date, time, numberOfPeople } = req.query;
    
    if (!date || !time || !numberOfPeople) {
      return res.status(400).json({
        success: false,
        error: 'Les paramètres date, time et numberOfPeople sont requis'
      });
    }
    
    const availability = await reservationService.checkAvailability(date, time, numberOfPeople);
    
    res.json({
      success: true,
      ...availability
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reservations/:id
 * @desc    Récupérer une réservation par ID
 */
const getReservationById = async (req, res, next) => {
  try {
    const reservation = await reservationService.getReservationById(req.params.id);
    
    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/reservations/:id
 * @desc    Mettre à jour une réservation
 */
const updateReservation = async (req, res, next) => {
  try {
    const reservation = await reservationService.updateReservation(req.params.id, req.body);
    
    res.json({
      success: true,
      message: 'Réservation mise à jour',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/reservations/:id
 * @desc    Annuler une réservation
 */
const cancelReservation = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const reservation = await reservationService.cancelReservation(req.params.id, reason || '');
    
    res.json({
      success: true,
      message: 'Réservation annulée',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/reservations/:id/checkin
 * @desc    Marquer une réservation comme "arrivée"
 */
const checkInReservation = async (req, res, next) => {
  try {
    const reservation = await reservationService.checkInReservation(req.params.id);
    
    res.json({
      success: true,
      message: 'Client marqué comme arrivé',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reservations/upcoming
 * @desc    Récupérer les réservations à venir
 */
const getUpcomingReservations = async (req, res, next) => {
  try {
    const reservations = await reservationService.getUpcomingReservations();
    
    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/reservations/stats
 * @desc    Récupérer les statistiques
 */
const getStatistics = async (req, res, next) => {
  try {
    const stats = await reservationService.getStatistics();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getAllReservations,
  checkAvailability,
  getReservationById,
  updateReservation,
  cancelReservation,
  checkInReservation,
  getUpcomingReservations,
  getStatistics
};