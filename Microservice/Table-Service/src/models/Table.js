// src/models/Table.js
const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../config/database');

const Table = sequelize.define('Table', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  tableNumber: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },

  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 20
    }
  },

  location: {
    type: DataTypes.ENUM('terrace', 'main_room', 'private_room', 'garden'),
    defaultValue: 'main_room'
  },

  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  features: {
    type: DataTypes.JSON,
    defaultValue: []
  },

  currentReservationId: {
    type: DataTypes.STRING(50),
    allowNull: true
  },

  reservedDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },

  reservedTime: {
    type: DataTypes.STRING(5),
    allowNull: true
  }
}, {
  tableName: 'tables',
  timestamps: true,
  indexes: [
    { fields: ['capacity'] },
    { fields: ['location'] },
    { fields: ['isActive'] },
    { fields: ['reservedDate', 'reservedTime'] }
  ]
});

// Méthode pour vérifier si la table est disponible
Table.prototype.isAvailable = function(date, time) {
  if (!this.isActive) return false;
  
  // Si pas de réservation
  if (!this.currentReservationId) return true;
  
  // Si réservation à une autre date/heure
  return !(this.reservedDate === date && this.reservedTime === time);
};

// Méthode pour réserver la table
Table.prototype.reserve = async function(reservationId, date, time) {
  if (!this.isAvailable(date, time)) {
    throw new Error(`Table ${this.tableNumber} déjà réservée pour ${date} ${time}`);
  }
  
  this.currentReservationId = reservationId;
  this.reservedDate = date;
  this.reservedTime = time;
  
  return await this.save();
};

// Méthode pour libérer la table
Table.prototype.release = async function(reservationId) {
  if (this.currentReservationId === reservationId) {
    this.currentReservationId = null;
    this.reservedDate = null;
    this.reservedTime = null;
    return await this.save();
  }
  return this;
};

// Méthodes statiques
Table.findAvailableTables = async function(date, time, numberOfPeople, duration = 2) {
  return await this.findAll({
    where: {
      isActive: true,
      capacity: {
        [Op.gte]: numberOfPeople
      },
      [Op.or]: [
        // Table libre
        { currentReservationId: null },
        // Ou réservée mais pas à cette date/heure
        {
          [Op.and]: [
            { currentReservationId: { [Op.not]: null } },
            {
              [Op.or]: [
                { reservedDate: { [Op.ne]: date } },
                { reservedTime: { [Op.ne]: time } }
              ]
            }
          ]
        }
      ]
    },
    order: [['capacity', 'ASC']]
  });
};

Table.getOccupancy = async function(date) {
  const tables = await this.findAll({
    where: {
      reservedDate: date,
      currentReservationId: { [Op.not]: null }
    }
  });
  
  const totalTables = await this.count({ where: { isActive: true } });
  const occupied = tables.length;
  
  return {
    date,
    totalTables,
    occupiedTables: occupied,
    availableTables: totalTables - occupied,
    occupancyRate: totalTables > 0 ? (occupied / totalTables * 100).toFixed(2) : 0
  };
};

module.exports = Table;