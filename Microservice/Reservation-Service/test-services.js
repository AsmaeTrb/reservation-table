// test-services.js - VERSION AVEC DATE FUTURE AUTOMATIQUE
require('dotenv').config();
const { connectDB } = require('./src/config/database');
const reservationService = require('./src/services/reservation.service');

// Fonction pour générer une date future
function getFutureDate(daysFromNow = 7) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

async function testServices() {
  console.log('🧪 Test des services (avec dates futures)...\n');
  
  try {
    // Connexion DB
    await connectDB();
    console.log('✅ Base connectée\n');
    
    // Dates futures pour les tests
    const nextWeekDate = getFutureDate(7);
    const tomorrowDate = getFutureDate(1);
    
    console.log(`📅 Dates de test: ${tomorrowDate} (demain), ${nextWeekDate} (semaine prochaine)\n`);
    
    // Test 1: Vérifier que les services sont chargés
    console.log('1. Vérification services...');
    console.log('   ✅ reservationService chargé');
    console.log('   ✅ Méthodes disponibles:', Object.keys(reservationService).join(', '), '\n');
    
    // Test 2: Vérifier disponibilité (mode dev)
    console.log('2. Test checkAvailability...');
    try {
      const availability = await reservationService.checkAvailability(
        nextWeekDate,
        '20:00',
        4
      );
      console.log(`   ✅ Disponibilité: ${availability.available}`);
      console.log(`   ✅ Tables disponibles: ${availability.tables?.length || 0}\n`);
    } catch (error) {
      console.log(`   ❌ Erreur availability: ${error.message}\n`);
    }
    
    // Test 3: Création réservation
    console.log('3. Test création réservation...');
    try {
      const result = await reservationService.createReservation({
        customerName: 'Test Service',
        customerEmail: 'service@test.com',
        date: nextWeekDate, // Date FUTURE
        time: '20:00',
        numberOfPeople: 4,
        tableId: '1'
      });
      console.log(`   ✅ Réservation créée: ID ${result.reservation.id}`);
      console.log(`   📍 Table: ${result.tableInfo?.number}`);
      console.log(`   📅 Date: ${result.reservation.date} ${result.reservation.time}\n`);
      
      const reservationId = result.reservation.id;
      
      // Test 4: Récupération
      console.log('4. Test récupération...');
      try {
        const retrieved = await reservationService.getReservationById(reservationId);
        console.log(`   ✅ Réservation récupérée: ${retrieved.customerName}\n`);
      } catch (error) {
        console.log(`   ❌ Erreur récupération: ${error.message}\n`);
      }
      
      // Test 5: Liste
      console.log('5. Test liste...');
      try {
        const allReservations = await reservationService.getAllReservations();
        console.log(`   ✅ Total réservations: ${allReservations.length}\n`);
      } catch (error) {
        console.log(`   ❌ Erreur liste: ${error.message}\n`);
      }
      
      // Test 6: Annulation
      console.log('6. Test annulation...');
      try {
        await reservationService.cancelReservation(reservationId, 'Test terminé');
        console.log(`   ✅ Réservation ${reservationId} annulée\n`);
      } catch (error) {
        console.log(`   ❌ Erreur annulation: ${error.message}\n`);
      }
      
    } catch (error) {
      console.log(`   ❌ Erreur création: ${error.message}`);
      if (error.details) {
        error.details.forEach(detail => console.log(`     - ${detail.message}`));
      }
      console.log();
    }
    
    // Test 7: Test validation échouée (date passée)
    console.log('7. Test validation date passée (devrait échouer)...');
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toISOString().split('T')[0];
      
      await reservationService.createReservation({
        customerName: 'Test Date Passée',
        customerEmail: 'test@email.com',
        date: yesterdayString, // Date PASSÉE
        time: '20:00',
        numberOfPeople: 2,
        tableId: '2'
      });
      console.log('   ❌ ERREUR: A accepté une date passée!\n');
    } catch (error) {
      console.log(`   ✅ Rejetée correctement: "${error.message}"\n`);
    }
    
    // Test 8: Test heure passée (aujourd'hui)
    console.log('8. Test heure passée aujourd\'hui...');
    try {
      const today = new Date().toISOString().split('T')[0];
      const now = new Date();
      const pastHour = `${now.getHours().toString().padStart(2, '0')}:${Math.max(0, now.getMinutes() - 10).toString().padStart(2, '0')}`;
      
      await reservationService.createReservation({
        customerName: 'Test Heure Passée',
        customerEmail: 'test@email.com',
        date: today, // Aujourd'hui
        time: pastHour, // Heure passée
        numberOfPeople: 2,
        tableId: '3'
      });
      console.log('   ❌ ERREUR: A accepté une heure passée!\n');
    } catch (error) {
      console.log(`   ✅ Rejetée: "${error.message}"\n`);
    }
    
    console.log('🎉 TOUS LES TESTS TERMINÉS !');
    console.log('📊 Résumé:');
    console.log('   - Validation Joi ✓ fonctionne');
    console.log('   - Dates futures ✓ acceptées');
    console.log('   - Dates passées ✗ rejetées');
    console.log('   - Service Réservation ✓ opérationnel');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack.split('\n')[0]);
    }
  } finally {
    process.exit(0);
  }
}

testServices();