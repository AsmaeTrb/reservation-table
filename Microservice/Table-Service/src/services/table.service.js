// src/services/table.service.js
const Table = require('../models/Table');

class TableService {
  /**
   * Vérifie la disponibilité des tables
   */
  async checkAvailability(date, time, numberOfPeople) {
    // Validation des heures d'ouverture
    if (!this.isWithinBusinessHours(time)) {
      return {
        available: false,
        error: `Le restaurant est fermé à ${time}. Horaires: ${process.env.OPEN_TIME} - ${process.env.CLOSE_TIME}`
      };
    }

    // Trouver tables disponibles
    const availableTables = await Table.findAvailableTables(date, time, numberOfPeople);
    
    // Si pas de tables, suggérer des créneaux
    if (availableTables.length === 0) {
      const suggestedTimes = await this.suggestAlternativeTimes(date, time, numberOfPeople);
      
      return {
        available: false,
        tables: [],
        suggestedTimes,
        message: 'Aucune table disponible pour ce créneau'
      };
    }
    
    return {
      available: true,
      tables: availableTables.map(table => ({
        id: table.id,
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        location: table.location,
        features: table.features
      })),
      suggestedTimes: []
    };
  }

  /**
   * Réserve une table
   */
  async reserveTable(tableId, reservationId, date, time) {
    const table = await Table.findByPk(tableId);
    
    if (!table) {
      throw new Error(`Table ${tableId} non trouvée`);
    }
    
    if (!table.isAvailable(date, time)) {
      throw new Error(`Table ${table.tableNumber} déjà réservée`);
    }
    
    await table.reserve(reservationId, date, time);
    
    return {
      success: true,
      table: {
        id: table.id,
        tableNumber: table.tableNumber,
        capacity: table.capacity
      }
    };
  }

  /**
   * Libère une table
   */
  async releaseTable(tableId, reservationId) {
    const table = await Table.findByPk(tableId);
    
    if (!table) {
      console.warn(`Table ${tableId} non trouvée pour libération`);
      return;
    }
    
    await table.release(reservationId);
  }

  /**
   * Récupère les infos d'une table
   */
  async getTableInfo(tableId) {
    const table = await Table.findByPk(tableId);
    
    if (!table) {
      throw new Error(`Table ${tableId} non trouvée`);
    }
    
    return {
      id: table.id,
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      location: table.location,
      isActive: table.isActive,
      features: table.features,
      isAvailable: table.isAvailable(),
      currentReservation: table.currentReservationId ? {
        reservationId: table.currentReservationId,
        date: table.reservedDate,
        time: table.reservedTime
      } : null
    };
  }

  /**
   * Vérifie si l'heure est dans les horaires d'ouverture
   */
  isWithinBusinessHours(time) {
    const openTime = process.env.OPEN_TIME || '12:00';
    const closeTime = process.env.CLOSE_TIME || '23:00';
    
    return time >= openTime && time <= closeTime;
  }

  /**
   * Suggère des créneaux alternatifs
   */
  async suggestAlternativeTimes(date, time, numberOfPeople) {
    const suggestions = [];
    const timeSlots = this.generateTimeSlots();
    
    for (const slot of timeSlots) {
      if (slot === time) continue;
      
      const availability = await this.checkAvailability(date, slot, numberOfPeople);
      if (availability.available) {
        suggestions.push(slot);
        if (suggestions.length >= 3) break;
      }
    }
    
    return suggestions;
  }

  /**
   * Génère les créneaux horaires
   */
  generateTimeSlots() {
    const slots = [];
    const openHour = parseInt(process.env.OPEN_TIME?.split(':')[0] || 12);
    const closeHour = parseInt(process.env.CLOSE_TIME?.split(':')[0] || 23);
    
    for (let hour = openHour; hour < closeHour; hour++) {
      for (let minute of ['00', '30']) {
        slots.push(`${hour.toString().padStart(2, '0')}:${minute}`);
      }
    }
    
    return slots;
  }

  /**
   * Récupère l'occupation du jour
   */
  async getDailyOccupancy(date) {
    return await Table.getOccupancy(date);
  }

  /**
   * Crée une nouvelle table (admin)
   */
  async createTable(data) {
    const table = await Table.create(data);
    return table;
  }

  /**
   * Liste toutes les tables
   */
  async getAllTables(filters = {}) {
    const where = {};
    
    if (filters.location) where.location = filters.location;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.minCapacity) where.capacity = { [Op.gte]: filters.minCapacity };
    if (filters.maxCapacity) where.capacity = { ...where.capacity, [Op.lte]: filters.maxCapacity };
    
    return await Table.findAll({
      where,
      order: [['tableNumber', 'ASC']]
    });
  }
}

module.exports = new TableService();