// src/middleware/errorMiddleware.js
const errorMiddleware = (err, req, res, next) => {
  console.error('🚨 Erreur API:', {
    message: err.message,
    path: req.path,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // Défaut
  let statusCode = 500;
  let message = 'Erreur interne du serveur';

  // Erreurs Joi (validation)
  if (err.isJoi) {
    statusCode = 400;
    message = err.details[0].message;
  }

  // Erreurs Sequelize
  else if (err.name && err.name.includes('Sequelize')) {
    switch (err.name) {
      case 'SequelizeValidationError':
        statusCode = 400;
        message = 'Données invalides: ' + err.errors.map(e => e.message).join(', ');
        break;
      case 'SequelizeUniqueConstraintError':
        statusCode = 409;
        message = 'Donnée dupliquée';
        break;
      default:
        statusCode = 400;
        message = 'Erreur base de données';
    }
  }

  // Erreurs personnalisées
  else if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Erreurs "non trouvé"
  else if (err.message.toLowerCase().includes('non trouvé') || 
           err.message.toLowerCase().includes('not found')) {
    statusCode = 404;
    message = err.message;
  }

  // Réponse
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorMiddleware;