// src/services/reservation.service.js
const Reservation = require('../models/Reservation');
const tableService = require('./table.service');
const { createReservationSchema, updateReservationSchema } = require('../utils/validation');

class ReservationService {
  /**
   * Crée une nouvelle réservation
   */
  async createReservation(data) {
    // 1. Validation des données
    const { error, value } = createReservationSchema.validate(data);
    if (error) throw error;

    const { date, time, numberOfPeople, tableId } = value;

    // 2. Vérifier disponibilité avec Table Service
    const availability = await tableService.checkAvailability(date, time, numberOfPeople);
    
    if (!availability.available) {
      const err = new Error('Aucune table disponible');
      err.suggestedTimes = availability.suggestedTimes || [];
      throw err;
    }

    // 3. Vérifier que la table demandée est disponible
    const requestedTable = availability.tables.find(t => t.id == tableId);
    if (!requestedTable) {
      throw new Error(`Table ${tableId} non disponible`);
    }

    // 4. Réserver la table (temporairement)
    const tempReservationId = `temp-${Date.now()}`;
    await tableService.reserveTable(tableId, tempReservationId, date, time);

    try {
      // 5. Créer la réservation
      const reservation = await Reservation.create({
        ...value,
        tableNumber: requestedTable.tableNumber || `Table-${tableId}`,
        status: 'confirmed'
      });

      // 6. Mettre à jour la table avec le vrai ID
      await tableService.reserveTable(tableId, reservation.id.toString(), date, time);

      return {
        reservation,
        tableInfo: {
          id: tableId,
          number: requestedTable.tableNumber,
          capacity: requestedTable.capacity,
          location: requestedTable.location
        }
      };

    } catch (error) {
      // 7. Compensation en cas d'erreur
      await tableService.releaseTable(tableId, tempReservationId);
      throw error;
    }
  }

  /**
   * Récupère toutes les réservations avec filtres
   */
  async getAllReservations(filters = {}) {
    const where = {};
    
    // Filtrage
    if (filters.date) where.date = filters.date;
    if (filters.status) where.status = filters.status;
    if (filters.tableId) where.tableId = filters.tableId;
    if (filters.customerEmail) where.customerEmail = filters.customerEmail;

    return await Reservation.findAll({
      where,
      order: [['date', 'ASC'], ['time', 'ASC']]
    });
  }

  /**
   * Récupère une réservation par ID
   */
  async getReservationById(id) {
    const reservation = await Reservation.findByPk(id);
    if (!reservation) throw new Error('Réservation non trouvée');
    return reservation;
  }

  /**
   * Met à jour une réservation
   */
  async updateReservation(id, data) {
    // Validation
    const { error, value } = updateReservationSchema.validate(data);
    if (error) throw error;

    // Trouver la réservation
    const reservation = await Reservation.findByPk(id);
    if (!reservation) throw new Error('Réservation non trouvée');

    // Si changement de table/date/heure → vérifier disponibilité
    const needsTableCheck = value.date || value.time || value.tableId || value.numberOfPeople;
    
    if (needsTableCheck) {
      const date = value.date || reservation.date;
      const time = value.time || reservation.time;
      const numberOfPeople = value.numberOfPeople || reservation.numberOfPeople;
      const tableId = value.tableId || reservation.tableId;

      // Libérer ancienne table
      await tableService.releaseTable(reservation.tableId, id);

      // Vérifier nouvelle disponibilité
      const availability = await tableService.checkAvailability(date, time, numberOfPeople);
      
      if (!availability.available) {
        // Remettre ancienne table
        await tableService.reserveTable(reservation.tableId, id, reservation.date, reservation.time);
        throw new Error('Nouveau créneau non disponible');
      }

      // Réserver nouvelle table
      await tableService.reserveTable(tableId, id, date, time);
    }

    // Mettre à jour
    await reservation.update(value);
    return reservation;
  }

  /**
   * Annule une réservation
   */
  async cancelReservation(id, reason = '') {
    const reservation = await Reservation.findByPk(id);
    if (!reservation) throw new Error('Réservation non trouvée');

    if (!reservation.isCancellable()) {
      throw new Error('Cette réservation ne peut plus être annulée');
    }

    // Libérer la table
    if (reservation.tableId) {
      await tableService.releaseTable(reservation.tableId, id);
    }

    // Annuler
    await reservation.cancel(reason);
    return reservation;
  }

  /**
   * Marque une réservation comme "arrivée"
   */
  async checkInReservation(id) {
    const reservation = await Reservation.findByPk(id);
    if (!reservation) throw new Error('Réservation non trouvée');

    if (reservation.status !== 'confirmed') {
      throw new Error('Seules les réservations confirmées peuvent être check-in');
    }

    return await reservation.markAsCheckedIn();
  }

  /**
   * Récupère les statistiques
   */
  async getStatistics() {
    return await Reservation.getStatistics();
  }

  /**
   * Récupère les réservations à venir
   */
  async getUpcomingReservations() {
    return await Reservation.findUpcomingReservations();
  }

  /**
   * Vérifie la disponibilité (pour l'API publique)
   */
  async checkAvailability(date, time, numberOfPeople) {
    return await tableService.checkAvailability(date, time, numberOfPeople);
  }
}

// Exporte une instance unique
module.exports = new ReservationService();