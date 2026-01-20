// src/config/http-client.js
const axios = require('axios');

/**
 * Client HTTP configuré et réutilisable
 * Pour communiquer avec d'autres services (comme Table Service)
 */

// 1. Crée une instance axios avec configuration par défaut
const httpClient = axios.create({
  timeout: 10000, // Timeout de 10 secondes
  maxRedirects: 5,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'Reservation-Service/1.0'
  }
});

// 2. Intercepteur pour LOGGER les requêtes (développement)
httpClient.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`📡 [HTTP OUT] ${config.method?.toUpperCase()} ${config.baseURL || ''}${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('❌ Erreur requête HTTP:', error.message);
    return Promise.reject(error);
  }
);

// 3. Intercepteur pour gérer les réponses
httpClient.interceptors.response.use(
  (response) => {
    // Réponse réussie
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ [HTTP IN] ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    // Gestion des erreurs HTTP
    const { config, response, code, message } = error;
    
    console.error('❌ Erreur HTTP:', {
      url: config?.url,
      method: config?.method,
      status: response?.status,
      code: code,
      message: message,
      data: response?.data
    });
    
    // Crée une erreur personnalisée
    const customError = new Error(
      response?.data?.error || message || 'Erreur de communication'
    );
    
    // Ajoute des propriétés utiles
    customError.status = response?.status || 500;
    customError.code = code;
    customError.data = response?.data;
    customError.url = config?.url;
    
    // Gestion spécifique par code d'erreur
    if (code === 'ECONNREFUSED') {
      customError.message = 'Service distant indisponible';
      customError.status = 503;
    }
    
    if (code === 'ETIMEDOUT') {
      customError.message = 'Timeout de connexion';
      customError.status = 504;
    }
    
    return Promise.reject(customError);
  }
);

/**
 * Fonctions utilitaires pour des appels courants
 */
const httpUtils = {
  // GET avec gestion d'erreur
  async get(url, config = {}) {
    return httpClient.get(url, config);
  },
  
  // POST avec gestion d'erreur
  async post(url, data, config = {}) {
    return httpClient.post(url, data, config);
  },
  
  // PUT avec gestion d'erreur
  async put(url, data, config = {}) {
    return httpClient.put(url, data, config);
  },
  
  // DELETE avec gestion d'erreur
  async delete(url, config = {}) {
    return httpClient.delete(url, config);
  },
  
  // Vérifie la santé d'un service
  async healthCheck(url) {
    try {
      const response = await httpClient.get(`${url}/health`, { timeout: 3000 });
      return {
        healthy: true,
        status: response.status,
        data: response.data
      };
    } catch (error) {
      return {
        healthy: false,
        error: error.message
      };
    }
  }
};

// Exporte tout
module.exports = {
  httpClient,
  ...httpUtils
};