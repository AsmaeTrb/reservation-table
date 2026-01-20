// src/utils/validation.js
const Joi = require('joi');

// Schéma pour créer une réservation
const createReservationSchema = Joi.object({
  customerName: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Le nom du client est requis',
      'string.min': 'Le nom doit contenir au moins 2 caractères',
      'string.max': 'Le nom ne peut pas dépasser 100 caractères'
    }),

  customerEmail: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Format email invalide',
      'string.empty': 'L\'email est requis'
    }),

  customerPhone: Joi.string()
    .pattern(/^[0-9+\s()-]{10,20}$/)
    .optional()
    .allow('')
    .messages({
      'string.pattern.base': 'Format téléphone invalide (10-20 chiffres)'
    }),

  date: Joi.date()
    .iso()
    .greater('now')
    .required()
    .messages({
      'date.greater': 'La date doit être dans le futur',
      'date.format': 'Format date invalide (YYYY-MM-DD)'
    }),

  time: Joi.string()
    .pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .required()
    .messages({
      'string.pattern.base': 'Format heure invalide (HH:MM, 24h)'
    }),

  numberOfPeople: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .required()
    .messages({
      'number.min': 'Minimum 1 personne',
      'number.max': 'Maximum 50 personnes',
      'number.base': 'Nombre de personnes invalide'
    }),

  tableId: Joi.string()
    .required()
    .messages({
      'string.empty': 'L\'ID de la table est requis'
    }),

  specialRequests: Joi.string()
    .max(500)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Les demandes spéciales ne peuvent pas dépasser 500 caractères'
    })
});

// Schéma pour mettre à jour une réservation
const updateReservationSchema = Joi.object({
  customerName: Joi.string().min(2).max(100),
  customerEmail: Joi.string().email(),
  customerPhone: Joi.string().pattern(/^[0-9+\s()-]{10,20}$/).allow(''),
  date: Joi.date().iso().greater('now'),
  time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  numberOfPeople: Joi.number().integer().min(1).max(50),
  tableId: Joi.string(),
  specialRequests: Joi.string().max(500).allow(''),
  status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed', 'no_show')
}).min(1);

module.exports = {
  createReservationSchema,
  updateReservationSchema
};