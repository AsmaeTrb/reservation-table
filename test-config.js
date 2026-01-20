// test-config.js
require('dotenv').config();
const { connectDB } = require('./src/config/database');
const { httpClient } = require('./src/config/http-client');

async function testDatabase() {
  try {
    console.log('🧪 Test connexion base de données...');
    const db = await connectDB();
    console.log('✅ Base de données: OK');
    return db;
  } catch (error) {
    console.error('❌ Base de données: ÉCHEC');
    return null;
  }
}

async function testHttpClient() {
  try {
    console.log('🧪 Test client HTTP...');
    
    // Test avec une API publique
    const response = await httpClient.get('https://httpbin.org/get', {
      params: { test: 'reservation-service' }
    });
    
    console.log('✅ Client HTTP: OK');
    console.log('   Status:', response.status);
    console.log('   URL testée:', response.config.url);
    
    return true;
  } catch (error) {
    console.error('❌ Client HTTP: ÉCHEC');
    console.error('   Message:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Lancement des tests de configuration...\n');
  
  const dbResult = await testDatabase();
  console.log('');
  
  const httpResult = await testHttpClient();
  console.log('');
  
  if (dbResult && httpResult) {
    console.log('🎉 TOUS LES TESTS PASSÉS !');
    console.log('La configuration est prête.');
  } else {
    console.log('⚠️ Certains tests ont échoué.');
    console.log('Vérifie ta configuration.');
  }
  
  process.exit(0);
}

runTests();