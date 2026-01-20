// src/services/table.service.js
const { httpClient } = require('../config/http-client');

class TableService {
  constructor() {
    this.baseURL = process.env.TABLE_SERVICE_URL || 'http://localhost:3002';
    console.log(`🔗 TableService configuré pour: ${this.baseURL}`);
  }

  /**
   * Vérifie la disponibilité des tables
   */
  async checkAvailability(date, time, numberOfPeople) {
    try {
      console.log(`🔍 Vérifie disponibilité: ${date} ${time} (${numberOfPeople} pers.)`);
      
      const response = await httpClient.post(`${this.baseURL}/api/tables/availability`, {
        date,
        time,
        numberOfPeople
      });
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur vérification disponibilité:', error.message);
      
      // Fallback pour développement
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️ Mode dev: retourne données fictives');
        return {
          available: true,
          tables: [
            { id: '1', tableNumber: 'T1', capacity: 4, location: 'main_room' },
            { id: '2', tableNumber: 'T2', capacity: 6, location: 'terrace' }
          ]
        };
      }
      
      throw new Error(`Service Table indisponible: ${error.message}`);
    }
  }

  /**
   * Réserve une table spécifique
   */
  async reserveTable(tableId, reservationId, date, time) {
    try {
      console.log(`🔒 Réserve table ${tableId} pour résa ${reservationId}`);
      
      await httpClient.put(`${this.baseURL}/api/tables/${tableId}/reserve`, {
        reservationId,
        date,
        time
      });
      
      console.log(`✅ Table ${tableId} réservée`);
    } catch (error) {
      console.error(`❌ Erreur réservation table ${tableId}:`, error.message);
      
      if (error.response?.status === 409) {
        throw new Error(`Table ${tableId} déjà réservée`);
      }
      
      throw new Error(`Impossible de réserver la table: ${error.message}`);
    }
  }

  /**
   * Libère une table (annulation)
   */
  async releaseTable(tableId, reservationId) {
    try {
      console.log(`🔓 Libère table ${tableId} (résa ${reservationId})`);
      
      await httpClient.put(`${this.baseURL}/api/tables/${tableId}/release`, {
        reservationId
      });
      
      console.log(`✅ Table ${tableId} libérée`);
    } catch (error) {
      console.warn(`⚠️ Erreur libération table ${tableId}:`, error.message);
      // Non bloquant pour l'annulation
    }
  }

  /**
   * Récupère les infos d'une table
   */
  async getTableInfo(tableId) {
    try {
      const response = await httpClient.get(`${this.baseURL}/api/tables/${tableId}`);
      return response.data;
    } catch (error) {
      console.warn(`⚠️ Impossible de récupérer infos table ${tableId}:`, error.message);
      return null;
    }
  }

  /**
   * Vérifie la santé du service Table
   */
  async healthCheck() {
    try {
      const response = await httpClient.get(`${this.baseURL}/health`, { timeout: 3000 });
      return {
        healthy: true,
        data: response.data
      };
    } catch (error) {
      return {
        healthy: false,
        error: error.message
      };
    }
  }
}

// Exporte une instance unique (Singleton)
module.exports = new TableService();