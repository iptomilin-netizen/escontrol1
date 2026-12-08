/**
 * Скрипт инициализации PocketBase
 * Запуск: node scripts/init-pocketbase.js
 * 
 * Создаёт все необходимые коллекции и настраивает правила доступа.
 * Перед запуском убедитесь, что PocketBase запущен на http://127.0.0.1:8090
 */

const PocketBase = require('pocketbase/cjs');

const PB_URL = process.env.VITE_PB_URL || 'http://127.0.0.1:8090';
const pb = new PocketBase(PB_URL);

async function initDatabase() {
  console.log('🚀 Инициализация базы данных PocketBase...\n');

  try {
    // Проверка подключения
    await pb.health.check();
    console.log('✅ Подключение к PocketBase установлено\n');

    // 1. Коллекция owners
    console.log('📦 Создание коллекции owners...');
    try {
      await pb.collections.create({
        name: 'owners',
        type: 'base',
        schema: [
          { name: 'full_name', type: 'text', required: true },
          { name: 'phone', type: 'text' },
          { name: 'email', type: 'email' },
          { name: 'registration_address', type: 'text' },
          { name: 'passport_series', type: 'text' },
          { name: 'passport_number', type: 'text' },
          { name: 'passport_issued_by', type: 'text' },
          { name: 'passport_date', type: 'date' },
          { name: 'pdn_consent_at', type: 'date' },
          { name: 'pdn_consent_version', type: 'text' },
        ],
      });
      console.log('✅ Коллекция owners создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция owners уже существует\n');
      } else {
        throw e;
      }
    }

    // 2. Коллекция tenants
    console.log('📦 Создание коллекции tenants...');
    try {
      await pb.collections.create({
        name: 'tenants',
        type: 'base',
        schema: [
          { name: 'full_name', type: 'text', required: true },
          { name: 'phone', type: 'text' },
          { name: 'email', type: 'email' },
          { name: 'pdn_consent_at', type: 'date' },
          { name: 'pdn_consent_version', type: 'text' },
        ],
      });
      console.log('✅ Коллекция tenants создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция tenants уже существует\n');
      } else {
        throw e;
      }
    }

    // 3. Коллекция objects
    console.log('📦 Создание коллекции objects...');
    try {
      await pb.collections.create({
        name: 'objects',
        type: 'base',
        schema: [
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1, cascadeDelete: false } },
          { name: 'name', type: 'text', required: true },
          { name: 'address', type: 'text', required: true },
          { name: 'type', type: 'select', required: true, options: { values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 } },
          { name: 'area', type: 'number' },
          { name: 'rooms', type: 'number' },
          { name: 'notes', type: 'editor' },
          { name: 'status', type: 'select', options: { values: ['active', 'inactive'], maxSelect: 1 } },
        ],
      });
      console.log('✅ Коллекция objects создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция objects уже существует\n');
      } else {
        throw e;
      }
    }

    // 4. Коллекция owner_contracts
    console.log('📦 Создание коллекции owner_contracts...');
    try {
      await pb.collections.create({
        name: 'owner_contracts',
        type: 'base',
        schema: [
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'date_from', type: 'date', required: true },
          { name: 'date_to', type: 'date', required: true },
          { name: 'autoconfirm_days', type: 'number', options: { min: 1, max: 365 } },
          { name: 'status', type: 'select', options: { values: ['active', 'expired', 'terminated'], maxSelect: 1 } },
          { name: 'notes', type: 'editor' },
        ],
      });
      console.log('✅ Коллекция owner_contracts создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция owner_contracts уже существует\n');
      } else {
        throw e;
      }
    }

    // 5. Коллекция tariff_versions
    console.log('📦 Создание коллекции tariff_versions...');
    try {
      await pb.collections.create({
        name: 'tariff_versions',
        type: 'base',
        schema: [
          { name: 'owner_contract', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'mode', type: 'select', required: true, options: { values: ['flat', 'no_fall', 'marginal'], maxSelect: 1 } },
          { name: 'brackets', type: 'json' },
          { name: 'min_fee_kop', type: 'number' },
          { name: 'valid_from', type: 'date', required: true },
        ],
      });
      console.log('✅ Коллекция tariff_versions создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция tariff_versions уже существует\n');
      } else {
        throw e;
      }
    }

    // 6. Коллекция leases
    console.log('📦 Создание коллекции leases...');
    try {
      await pb.collections.create({
        name: 'leases',
        type: 'base',
        schema: [
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'object', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'tenant', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'parent_lease', type: 'relation', options: { collectionId: '', maxSelect: 1 } },
          { name: 'rent_rate_kop', type: 'number', required: true },
          { name: 'deposit_kop', type: 'number' },
          { name: 'start_date', type: 'date', required: true },
          { name: 'end_date', type: 'date', required: true },
          { name: 'pay_day', type: 'number' },
          { name: 'status', type: 'select', required: true, options: { values: ['draft', 'pending_signatures', 'signed', 'terminated'], maxSelect: 1 } },
          { name: 'terms', type: 'json' },
          { name: 'notes', type: 'editor' },
          { name: 'template_id', type: 'text' },
        ],
      });
      console.log('✅ Коллекция leases создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция leases уже существует\n');
      } else {
        throw e;
      }
    }

    // 7. Коллекция lease_rate_versions
    console.log('📦 Создание коллекции lease_rate_versions...');
    try {
      await pb.collections.create({
        name: 'lease_rate_versions',
        type: 'base',
        schema: [
          { name: 'lease', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'rent_rate_kop', type: 'number', required: true },
          { name: 'valid_from', type: 'date', required: true },
        ],
      });
      console.log('✅ Коллекция lease_rate_versions создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция lease_rate_versions уже существует\n');
      } else {
        throw e;
      }
    }

    // 8. Коллекция lease_passports
    console.log('📦 Создание коллекции lease_passports...');
    try {
      await pb.collections.create({
        name: 'lease_passports',
        type: 'base',
        schema: [
          { name: 'lease', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'party', type: 'select', required: true, options: { values: ['tenant', 'owner'], maxSelect: 1 } },
          { name: 'series', type: 'text' },
          { name: 'number', type: 'text' },
          { name: 'issued_by', type: 'text' },
          { name: 'issue_date', type: 'date' },
          { name: 'registration_address', type: 'text' },
          { name: 'birth_date', type: 'date' },
        ],
      });
      console.log('✅ Коллекция lease_passports создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция lease_passports уже существует\n');
      } else {
        throw e;
      }
    }

    // 9. Коллекция lease_signatures
    console.log('📦 Создание коллекции lease_signatures...');
    try {
      await pb.collections.create({
        name: 'lease_signatures',
        type: 'base',
        schema: [
          { name: 'lease', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'party', type: 'select', required: true, options: { values: ['tenant', 'owner'], maxSelect: 1 } },
          { name: 'image', type: 'file', required: true, options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true } },
          { name: 'signed_at', type: 'date', required: true },
          { name: 'doc_hash', type: 'text' },
          { name: 'template_version', type: 'text' },
        ],
      });
      console.log('✅ Коллекция lease_signatures создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция lease_signatures уже существует\n');
      } else {
        throw e;
      }
    }

    // 10. Коллекция handover_acts
    console.log('📦 Создание коллекции handover_acts...');
    try {
      await pb.collections.create({
        name: 'handover_acts',
        type: 'base',
        schema: [
          { name: 'lease', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'date', type: 'date', required: true },
          { name: 'notes', type: 'editor' },
        ],
      });
      console.log('✅ Коллекция handover_acts создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция handover_acts уже существует\n');
      } else {
        throw e;
      }
    }

    // 11. Коллекция handover_items
    console.log('📦 Создание коллекции handover_items...');
    try {
      await pb.collections.create({
        name: 'handover_items',
        type: 'base',
        schema: [
          { name: 'act', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'name', type: 'text', required: true },
          { name: 'category', type: 'select', required: true, options: { values: ['furniture', 'appliances', 'other'], maxSelect: 1 } },
          { name: 'checked', type: 'bool' },
          { name: 'condition', type: 'text' },
        ],
      });
      console.log('✅ Коллекция handover_items создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция handover_items уже существует\n');
      } else {
        throw e;
      }
    }

    // 12. Коллекция contract_templates
    console.log('📦 Создание коллекции contract_templates...');
    try {
      await pb.collections.create({
        name: 'contract_templates',
        type: 'base',
        schema: [
          { name: 'name', type: 'text', required: true },
          { name: 'property_type', type: 'select', required: true, options: { values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 } },
          { name: 'clauses', type: 'json' },
          { name: 'special_conditions', type: 'json' },
          { name: 'version', type: 'text' },
        ],
      });
      console.log('✅ Коллекция contract_templates создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция contract_templates уже существует\n');
      } else {
        throw e;
      }
    }

    // 13. Коллекция meters
    console.log('📦 Создание коллекции meters...');
    try {
      await pb.collections.create({
        name: 'meters',
        type: 'base',
        schema: [
          { name: 'object', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'type', type: 'select', required: true, options: { values: ['water_cold', 'water_hot', 'electricity', 'gas'], maxSelect: 1 } },
          { name: 'serial', type: 'text' },
          { name: 'verification_date', type: 'date' },
          { name: 'multiplier', type: 'number', options: { min: 0 } },
        ],
      });
      console.log('✅ Коллекция meters создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция meters уже существует\n');
      } else {
        throw e;
      }
    }

    // 14. Коллекция meter_readings
    console.log('📦 Создание коллекции meter_readings...');
    try {
      await pb.collections.create({
        name: 'meter_readings',
        type: 'base',
        schema: [
          { name: 'meter', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'lease', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'tenant', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'period', type: 'date', required: true },
          { name: 'value', type: 'number', required: true },
          { name: 'photo', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true } },
          { name: 'anomaly', type: 'bool' },
        ],
      });
      console.log('✅ Коллекция meter_readings создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция meter_readings уже существует\n');
      } else {
        throw e;
      }
    }

    // 15. Коллекция utility_tariffs
    console.log('📦 Создание коллекции utility_tariffs...');
    try {
      await pb.collections.create({
        name: 'utility_tariffs',
        type: 'base',
        schema: [
          { name: 'region', type: 'text' },
          { name: 'provider', type: 'text' },
          { name: 'service', type: 'text', required: true },
          { name: 'rate_kop', type: 'number', required: true },
          { name: 'valid_from', type: 'date', required: true },
        ],
      });
      console.log('✅ Коллекция utility_tariffs создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция utility_tariffs уже существует\n');
      } else {
        throw e;
      }
    }

    // 16. Коллекция utility_fixed
    console.log('📦 Создание коллекции utility_fixed...');
    try {
      await pb.collections.create({
        name: 'utility_fixed',
        type: 'base',
        schema: [
          { name: 'object', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'owner', type: 'relation', required: true, options: { collectionId: '', maxSelect: 1 } },
          { name: 'service', type: 'text', required: true },
          { name: 'amount_kop', type: 'number', required: true },
          { name: 'per_m2', type: 'bool' },
          { name: 'valid_from', type: 'date', required: true },
        ],
      });
      console.log('✅ Коллекция utility_fixed создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция utility_fixed уже существует\n');
      } else {
        throw e;
      }
    }

    // 17. Коллекция reminders
    console.log('📦 Создание коллекции reminders...');
    try {
      await pb.collections.create({
        name: 'reminders',
        type: 'base',
        schema: [
          { name: 'owner', type: 'relation', options: { collectionId: '', maxSelect: 1 } },
          { name: 'object', type: 'relation', options: { collectionId: '', maxSelect: 1 } },
          { name: 'lease', type: 'relation', options: { collectionId: '', maxSelect: 1 } },
          { name: 'type', type: 'select', required: true, options: { values: ['meter_reading', 'payment', 'contract_expiry', 'sign_contract', 'pdn_consent'], maxSelect: 1 } },
          { name: 'title', type: 'text', required: true },
          { name: 'description', type: 'text' },
          { name: 'due_date', type: 'date', required: true },
          { name: 'is_completed', type: 'bool' },
          { name: 'target_user', type: 'relation', options: { collectionId: '_pb_users_auth', maxSelect: 1 } },
        ],
      });
      console.log('✅ Коллекция reminders создана\n');
    } catch (e) {
      if (e.status === 404 || e.message?.includes('already exists')) {
        console.log('⚠️  Коллекция reminders уже существует\n');
      } else {
        throw e;
      }
    }

    console.log('🎉 Инициализация базы данных завершена!\n');
    console.log('📋 Следующие шаги:');
    console.log('1. Настройте правила доступа для каждой коллекции в админке PocketBase');
    console.log('2. Создайте первого пользователя с ролью manager');
    console.log('3. Запустите приложение: npm run dev\n');

  } catch (error) {
    console.error('❌ Ошибка инициализации:', error);
    process.exit(1);
  }
}

initDatabase();
