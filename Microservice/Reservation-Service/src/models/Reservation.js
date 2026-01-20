const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../config/database');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },

  customerName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },

  customerEmail: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      isEmail: true,
      notEmpty: true
    }
  },

  customerPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      len: [0, 20]
    }
  },

  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: true,
      isFromTomorrow(value) {
        const today = new Date().toISOString().split('T')[0];
        if (value <= today) {
          throw new Error('La date doit être à partir de demain');
        }
      }
    }
  },

  time: {
    type: DataTypes.STRING(5),
    allowNull: false,
    validate: {
      is: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    }
  },

  numberOfPeople: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 50
    }
  },

  tableId: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },

  tableNumber: {
    type: DataTypes.STRING(10),
    allowNull: true
  },

  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed', 'no_show'),
    allowNull: false,
    defaultValue: 'confirmed',
    validate: {
      isIn: [['pending', 'confirmed', 'cancelled', 'completed', 'no_show']]
    }
  },

  cancellationReason: {
    type: DataTypes.STRING(200),
    allowNull: true
  },

  checkedInAt: {
    type: DataTypes.DATE,
    allowNull: true
  },

  reminderSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'reservations',
  timestamps: true,
  paranoid: false,
  indexes: [
    { name: 'idx_date_time', fields: ['date', 'time'] },
    { name: 'idx_customer_email', fields: ['customerEmail'] },
    { name: 'idx_status', fields: ['status'] },
    { name: 'idx_table_id', fields: ['tableId'] },
    { name: 'idx_date', fields: ['date'] }
  ]
});

/* ===== Méthodes d’instance (logique métier) ===== */

Reservation.prototype.toJSON = function () {
  const values = { ...this.get() };
  values.isUpcoming = this.isUpcoming();
  values.isPast = this.isPast();
  values.isCancellable = this.isCancellable();
  return values;
};

Reservation.prototype.isCancellable = function () {
  // Sans paiement : annulation libre tant que ce n’est pas "terminé" ou déjà annulé
  return !['cancelled', 'completed', 'no_show'].includes(this.status);
};

Reservation.prototype.isUpcoming = function () {
  return new Date(`${this.date}T${this.time}:00`) > new Date() && this.status === 'confirmed';
};

Reservation.prototype.isPast = function () {
  return new Date(`${this.date}T${this.time}:00`) < new Date();
};

Reservation.prototype.markAsCheckedIn = async function () {
  this.checkedInAt = new Date();
  this.status = 'completed';
  return this.save();
};

Reservation.prototype.cancel = async function (reason = '') {
  if (!this.isCancellable()) {
    throw new Error('Cette réservation ne peut plus être annulée');
  }
  this.status = 'cancelled';
  this.cancellationReason = reason;
  return this.save();
};

/* ===== Méthodes statiques (requêtes) ===== */

Reservation.findByDateRange = async function (startDate, endDate) {
  return this.findAll({
    where: {
      date: { [Op.between]: [startDate, endDate] }
    },
    order: [['date', 'ASC'], ['time', 'ASC']]
  });
};

Reservation.findUpcomingReservations = async function () {
  const today = new Date().toISOString().split('T')[0];
  return this.findAll({
    where: {
      date: { [Op.gt]: today },
      status: { [Op.in]: ['pending', 'confirmed'] }
    },
    order: [['date', 'ASC'], ['time', 'ASC']]
  });
};

Reservation.getStatistics = async function () {
  return this.findAll({
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('AVG', sequelize.col('numberOfPeople')), 'avgPeople']
    ],
    group: ['status']
  });
};

Reservation.findByPeriod = async function (period = 'week') {
  const base = new Date();
  const now = new Date(base.getTime());
  let startDate, endDate;

  if (period === 'week') {
    const start = new Date(now);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    startDate = start.toISOString().split('T')[0];
    endDate = end.toISOString().split('T')[0];
  } else if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    startDate = start.toISOString().split('T')[0];
    endDate = end.toISOString().split('T')[0];
  } else {
    throw new Error('Période invalide');
  }

  return this.findByDateRange(startDate, endDate);
};

module.exports = Reservation;
