// src/config/database.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * Configuration de la connexion MySQL avec Sequelize
 */

// 1. Crée la connexion à MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME || 'reservations_db',     // Nom de la base
  process.env.DB_USER || 'root',                // Utilisateur
  process.env.DB_PASSWORD || '',                // Mot de passe
  {
    host: process.env.DB_HOST || 'localhost',   // Serveur MySQL
    port: process.env.DB_PORT || 3306,          // Port MySQL
    dialect: 'mysql',                           // Type de base de données
    
    // Options de logging
    logging: process.env.NODE_ENV === 'development' 
      ? console.log 
      : false,
    
    // Configuration du pool de connexions
    pool: {
      max: 10,      // Nombre maximum de connexions
      min: 0,       // Nombre minimum de connexions
      acquire: 30000, // Temps max pour obtenir une connexion (ms)
      idle: 10000   // Temps max d'inactivité avant libération (ms)
    },
    
    // Options de timezone
    timezone: '+00:00', // UTC
    
    // Définir les options de dialect
    dialectOptions: {
      decimalNumbers: true, // Pour les nombres décimaux
    }
  }
);

/**
 * Teste la connexion à la base de données
 */
const connectDB = async () => {
  try {
    console.log('🔗 Tentative de connexion à MySQL...');
    
    // Authentification
    await sequelize.authenticate();
    console.log(`✅ MySQL connecté: ${process.env.DB_NAME}`);
    
    // Synchronisation des modèles (DEV ONLY!)
    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 Synchronisation des modèles...');
      
      // { alter: true } → Modifie la table si nécessaire
      // { force: true } → Recrée la table (DANGEREUX!)
      await sequelize.sync({ alter: true });
      
      console.log('📊 Modèles synchronisés avec succès');
    }
    
    return sequelize;
    
  } catch (error) {
    console.error('❌ Échec de connexion à MySQL:', {
      message: error.message,
      code: error.parent?.code,
      errno: error.parent?.errno,
      sqlState: error.parent?.sqlState
    });
    
    // Suggestions de dépannage
    console.log('\n💡 TIPS DE DÉPANNAGE:');
    console.log('1. Vérifie que MySQL est démarré:');
    console.log('   docker run --name mysql -e MYSQL_ROOT_PASSWORD=password -p 3306:3306 -d mysql');
    console.log('2. Vérifie les variables dans .env:');
    console.log(`   DB_HOST=${process.env.DB_HOST}`);
    console.log(`   DB_PORT=${process.env.DB_PORT}`);
    console.log(`   DB_NAME=${process.env.DB_NAME}`);
    
    throw error;
  }
};

/**
 * Fonction utilitaire pour les transactions
 */
const transaction = async (callback) => {
  const t = await sequelize.transaction();
  
  try {
    const result = await callback(t);
    await t.commit();
    return result;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// Exporte les fonctions et l'instance
module.exports = {
  sequelize,
  connectDB,
  transaction
};