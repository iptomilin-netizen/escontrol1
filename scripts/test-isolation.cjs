/**
 * Тест изоляции данных
 * Проверяет, что собственник A не видит объекты собственника B
 * и жилец не видит чужие договоры
 * 
 * Запуск: node scripts/test-isolation.js
 */

const PocketBase = require('pocketbase/cjs');

const PB_URL = process.env.VITE_PB_URL || 'http://127.0.0.1:8090';

async function testIsolation() {
  console.log('🔒 Тест изоляции данных\n');
  
  let passed = 0;
  let failed = 0;

  try {
    // Тест 1: Собственник A не видит объекты собственника B
    console.log('Тест 1: Собственник A не видит объекты собственника B');
    const pbOwnerA = new PocketBase(PB_URL);
    await pbOwnerA.collection('users').authWithPassword('owner1@example.com', 'owner123');
    
    const ownerAObjects = await pbOwnerA.collection('objects').getFullList();
    console.log(`  Собственник A видит ${ownerAObjects.length} объектов`);
    
    // Проверяем, что все объекты принадлежат собственнику A
    const ownerARecords = await pbOwnerA.collection('owners').getFullList();
    if (ownerARecords.length !== 1) {
      console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Собственник A видит других собственников');
      failed++;
    } else {
      const allObjectsBelongToA = ownerAObjects.every(obj => obj.owner === ownerARecords[0].id);
      if (allObjectsBelongToA) {
        console.log('  ✅ Все объекты принадлежат собственнику A');
        passed++;
      } else {
        console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Найдены чужие объекты');
        failed++;
      }
    }

    // Тест 2: Собственник B не видит объекты собственника A
    console.log('\nТест 2: Собственник B не видит объекты собственника A');
    const pbOwnerB = new PocketBase(PB_URL);
    await pbOwnerB.collection('users').authWithPassword('owner2@example.com', 'owner123');
    
    const ownerBObjects = await pbOwnerB.collection('objects').getFullList();
    console.log(`  Собственник B видит ${ownerBObjects.length} объектов`);
    
    const ownerBRecords = await pbOwnerB.collection('owners').getFullList();
    if (ownerBRecords.length !== 1) {
      console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Собственник B видит других собственников');
      failed++;
    } else {
      const allObjectsBelongToB = ownerBObjects.every(obj => obj.owner === ownerBRecords[0].id);
      if (allObjectsBelongToB) {
        console.log('  ✅ Все объекты принадлежат собственнику B');
        passed++;
      } else {
        console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Найдены чужие объекты');
        failed++;
      }
    }

    // Тест 3: Жилец видит только свой договор
    console.log('\nТест 3: Жилец видит только свой договор');
    const pbTenant = new PocketBase(PB_URL);
    await pbTenant.collection('users').authWithPassword('tenant1@example.com', 'tenant123');
    
    const tenantLeases = await pbTenant.collection('leases').getFullList();
    console.log(`  Жилец видит ${tenantLeases.length} договоров`);
    
    const tenantRecords = await pbTenant.collection('tenants').getFullList();
    if (tenantRecords.length !== 1) {
      console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Жилец видит других жильцов');
      failed++;
    } else {
      const allLeasesBelongToTenant = tenantLeases.every(lease => lease.tenant === tenantRecords[0].id);
      if (allLeasesBelongToTenant) {
        console.log('  ✅ Все договоры принадлежат жильцу');
        passed++;
      } else {
        console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Найдены чужие договоры');
        failed++;
      }
    }

    // Тест 4: Жилец не видит объекты
        console.log('\nТест 4: Жилец не видит объекты');
    try {
      const tenantObjects = await pbTenant.collection('objects').getFullList();
      if (tenantObjects.length === 0) {
        console.log('  ✅ Жилец не видит ни одного объекта');
        passed++;
      } else {
        console.log(`  ❌ ПРОВАЛ: Жилец видит ${tenantObjects.length} объектов`);
        failed++;
      }
    } catch (e) {
      console.log('  ✅ Жилец не имеет доступа к объектам (403)');
      passed++;
    }

    // Тест 5: Жилец видит только свои показания счётчиков
    console.log('\nТест 5: Жилец видит только свои показания счётчиков');
    const tenantReadings = await pbTenant.collection('meter_readings').getFullList();
    console.log(`  Жилец видит ${tenantReadings.length} показаний`);
    
    if (tenantRecords.length === 1) {
      const allReadingsBelongToTenant = tenantReadings.every(reading => reading.tenant === tenantRecords[0].id);
      if (allReadingsBelongToTenant) {
        console.log('  ✅ Все показания принадлежат жильцу');
        passed++;
      } else {
        console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Найдены чужие показания');
        failed++;
      }
    }

    // Тест 6: Жилец не видит напоминания других жильцов
    console.log('\nТест 6: Жилец видит только свои напоминания');
    const tenantReminders = await pbTenant.collection('reminders').getFullList();
    console.log(`  Жилец видит ${tenantReminders.length} напоминаний`);
    
    const pbUser = await pbTenant.collection('users').authRefresh();
    const allRemindersBelongToTenant = tenantReminders.every(reminder => 
      !reminder.target_user || reminder.target_user === pbUser.record.id
    );
    
    if (allRemindersBelongToTenant) {
      console.log('  ✅ Все напоминания принадлежат жильцу или не имеют адресата');
      passed++;
    } else {
      console.log('  ❌ ОЖИДАЛСЯ ПРОВАЛ: Найдены чужие напоминания');
      failed++;
    }

    console.log('\n' + '='.repeat(50));
    console.log(`Результаты: ${passed} пройдено, ${failed} провалено`);
    console.log('='.repeat(50));

    if (failed > 0) {
      console.log('\n❌ ТЕСТ ИЗОЛЯЦИИ ПРОВАЛЕН');
      process.exit(1);
    } else {
      console.log('\n✅ ТЕСТ ИЗОЛЯЦИИ ПРОЙДЕН');
      process.exit(0);
    }

  } catch (error) {
    console.error('\n❌ Ошибка выполнения теста:', error.message);
    console.error('\nУбедитесь, что:');
    console.error('1. PocketBase запущен на', PB_URL);
    console.error('2. Демо-данные загружены (node scripts/seed-demo-data.js)');
    console.error('3. Правила доступа настроены в миграциях');
    process.exit(1);
  }
}

testIsolation();
