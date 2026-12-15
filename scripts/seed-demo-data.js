/**
 * Скрипт наполнения демо-данными
 * Запуск: node scripts/seed-demo-data.js
 * 
 * Требует:
 * - PocketBase запущен на http://127.0.0.1:8090
 * - Переменные окружения PB_ADMIN_EMAIL и PB_ADMIN_PASSWORD
 */

const PocketBase = require('pocketbase/cjs');

const PB_URL = process.env.VITE_PB_URL || 'http://127.0.0.1:8090';
const ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('❌ Ошибка: Установите переменные окружения PB_ADMIN_EMAIL и PB_ADMIN_PASSWORD');
  console.error('Пример:');
  console.error('  export PB_ADMIN_EMAIL=admin@example.com');
  console.error('  export PB_ADMIN_PASSWORD=your_password');
  console.error('  node scripts/seed-demo-data.js');
  process.exit(1);
}

const pb = new PocketBase(PB_URL);

async function seedDemoData() {
  console.log('🌱 Наполнение демо-данными...\n');

  try {
    // Авторизация суперпользователем
    console.log('🔐 Авторизация суперпользователем...');
    await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
    console.log('✅ Авторизация успешна\n');

    // Создание тестового менеджера
    console.log('👤 Создание тестового менеджера...');
    const managerUser = await pb.collection('users').create({
      email: 'manager@example.com',
      password: 'manager123',
      passwordConfirm: 'manager123',
      role: 'manager',
      full_name: 'Иванов Иван Иванович',
    });
    console.log('✅ Менеджер создан: manager@example.com / manager123\n');

    // Создание тестовых собственников
    console.log('🏠 Создание тестовых собственников...');
    const owner1 = await pb.collection('owners').create({
      full_name: 'Петров Петр Петрович',
      phone: '+7 (999) 111-11-11',
      email: 'owner1@example.com',
      registration_address: 'г. Москва, ул. Ленина, д. 1, кв. 1',
      passport_series: '1234',
      passport_number: '567890',
      passport_issued_by: 'ОВД района Тверской',
      passport_date: '2010-05-15',
    });

    const owner2 = await pb.collection('owners').create({
      full_name: 'Сидорова Мария Ивановна',
      phone: '+7 (999) 222-22-22',
      email: 'owner2@example.com',
      registration_address: 'г. Москва, ул. Пушкина, д. 10, кв. 5',
      passport_series: '9876',
      passport_number: '543210',
      passport_issued_by: 'ОВД района Арбат',
      passport_date: '2015-08-20',
    });

    // Создание пользователей для собственников
    const owner1User = await pb.collection('users').create({
      email: 'owner1@example.com',
      password: 'owner123',
      passwordConfirm: 'owner123',
      role: 'owner',
      owner: owner1.id,
      full_name: owner1.full_name,
    });

    const owner2User = await pb.collection('users').create({
      email: 'owner2@example.com',
      password: 'owner123',
      passwordConfirm: 'owner123',
      role: 'owner',
      owner: owner2.id,
      full_name: owner2.full_name,
    });

    console.log('✅ Собственники созданы');
    console.log('   - owner1@example.com / owner123');
    console.log('   - owner2@example.com / owner123\n');

    // Создание тестовых объектов
    console.log('🏢 Создание тестовых объектов...');
    const object1 = await pb.collection('objects').create({
      owner: owner1.id,
      name: 'Квартира на Ленина',
      address: 'г. Москва, ул. Ленина, д. 1, кв. 1',
      type: 'apartment',
      area: 65,
      rooms: 2,
      deal_type: 'managed',
      notes: 'Двухкомнатная квартира в центре',
      status: 'active',
    });

    const object2 = await pb.collection('objects').create({
      owner: owner1.id,
      name: 'Квартира на Пушкина',
      address: 'г. Москва, ул. Пушкина, д. 10, кв. 5',
      type: 'apartment',
      area: 45,
      rooms: 1,
      deal_type: 'managed',
      notes: 'Однокомнатная квартира',
      status: 'active',
    });

    const object3 = await pb.collection('objects').create({
      owner: owner2.id,
      name: 'Коммерческое помещение',
      address: 'г. Москва, ул. Тверская, д. 15',
      type: 'commercial',
      area: 120,
      rooms: 3,
      deal_type: 'one_time',
      notes: 'Помещение на первом этаже',
      status: 'active',
    });

    console.log('✅ Объекты созданы\n');

    // Создание тестовых лидов
    console.log('📋 Создание тестовых лидов...');
    await pb.collection('leads').create({
      owner: owner1.id,
      object: object1.id,
      status: 'new',
      source: 'Сайт',
      contact_name: 'Смирнов Алексей',
      contact_phone: '+7 (999) 555-55-55',
      contact_email: 'smirnov@example.com',
      notes: 'Интересуется долгосрочной арендой',
      expected_rent_kop: 5500000,
    });

    await pb.collection('leads').create({
      owner: owner2.id,
      object: object3.id,
      status: 'in_progress',
      source: 'Авито',
      contact_name: 'ООО "Ромашка"',
      contact_phone: '+7 (999) 666-66-66',
      contact_email: 'info@romashka.ru',
      notes: 'Обсуждаются условия аренды',
      expected_rent_kop: 15000000,
    });

    console.log('✅ Лиды созданы\n');

    // Создание тестовых арендаторов
    console.log('👥 Создание тестовых арендаторов...');
    const tenant1 = await pb.collection('tenants').create({
      full_name: 'Козлов Алексей Сергеевич',
      phone: '+7 (999) 333-33-33',
      email: 'tenant1@example.com',
    });

    const tenant2 = await pb.collection('tenants').create({
      full_name: 'Новикова Елена Владимировна',
      phone: '+7 (999) 444-44-44',
      email: 'tenant2@example.com',
    });

    // Создание пользователей для арендаторов
    const tenant1User = await pb.collection('users').create({
      email: 'tenant1@example.com',
      password: 'tenant123',
      passwordConfirm: 'tenant123',
      role: 'tenant',
      tenant: tenant1.id,
      full_name: tenant1.full_name,
    });

    const tenant2User = await pb.collection('users').create({
      email: 'tenant2@example.com',
      password: 'tenant123',
      passwordConfirm: 'tenant123',
      role: 'tenant',
      tenant: tenant2.id,
      full_name: tenant2.full_name,
    });

    console.log('✅ Арендаторы созданы');
    console.log('   - tenant1@example.com / tenant123');
    console.log('   - tenant2@example.com / tenant123\n');

    // Создание тестовых договоров аренды
    console.log('📄 Создание тестовых договоров аренды...');
    const lease1 = await pb.collection('leases').create({
      owner: owner1.id,
      object: object1.id,
      tenant: tenant1.id,
      rent_rate_kop: 5000000, // 50 000 ₽
      deposit_kop: 5000000,
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      pay_day: 5,
      status: 'signed',
      terms: ['Запрещено курение', 'Содержание pets разрешено'],
      notes: 'Договор подписан обеими сторонами',
    });

    const lease2 = await pb.collection('leases').create({
      owner: owner1.id,
      object: object2.id,
      tenant: tenant2.id,
      rent_rate_kop: 3500000, // 35 000 ₽
      deposit_kop: 3500000,
      start_date: '2024-02-01',
      end_date: '2025-01-31',
      pay_day: 10,
      status: 'pending_signatures',
      terms: ['Запрещено курение'],
      notes: 'Ожидает подписи арендатора',
    });

    console.log('✅ Договоры созданы\n');

    // Создание тестовых договоров управления
    console.log('📋 Создание тестовых договоров управления...');
    await pb.collection('owner_contracts').create({
      owner: owner1.id,
      object: object1.id,
      date_from: '2024-01-01',
      date_to: '2024-12-31',
      commission_percent: 10,
      fixed_fee_kop: 0,
      responsibilities: ['Поиск арендаторов', 'Сбор платежей', 'Контроль состояния'],
      autoconfirm_days: 7,
      status: 'active',
      notes: 'Договор управления с собственником 1',
    });

    await pb.collection('owner_contracts').create({
      owner: owner2.id,
      object: object3.id,
      date_from: '2024-01-01',
      date_to: '2024-12-31',
      commission_percent: 15,
      fixed_fee_kop: 500000,
      responsibilities: ['Полное управление объектом'],
      autoconfirm_days: 7,
      status: 'active',
      notes: 'Договор управления с собственником 2',
    });

    console.log('✅ Договоры управления созданы\n');

    // Создание тестовых счётчиков
    console.log('📊 Создание тестовых счётчиков...');
    const meter1 = await pb.collection('meters').create({
      object: object1.id,
      owner: owner1.id,
      type: 'water_cold',
      serial: 'ХВ-001',
      verification_date: '2023-01-15',
      multiplier: 1,
    });

    const meter2 = await pb.collection('meters').create({
      object: object1.id,
      owner: owner1.id,
      type: 'water_hot',
      serial: 'ГВ-001',
      verification_date: '2023-01-15',
      multiplier: 1,
    });

    const meter3 = await pb.collection('meters').create({
      object: object1.id,
      owner: owner1.id,
      type: 'electricity',
      serial: 'ЭЛ-001',
      verification_date: '2022-06-20',
      multiplier: 1,
    });

    console.log('✅ Счётчики созданы\n');

    // Создание тестовых показаний
    console.log('📈 Создание тестовых показаний...');
    await pb.collection('meter_readings').create({
      meter: meter1.id,
      lease: lease1.id,
      owner: owner1.id,
      tenant: tenant1.id,
      period: '2024-01-01',
      value: 150,
      previous_value: 145,
    });

    await pb.collection('meter_readings').create({
      meter: meter2.id,
      lease: lease1.id,
      owner: owner1.id,
      tenant: tenant1.id,
      period: '2024-01-01',
      value: 80,
      previous_value: 75,
    });

    await pb.collection('meter_readings').create({
      meter: meter3.id,
      lease: lease1.id,
      owner: owner1.id,
      tenant: tenant1.id,
      period: '2024-01-01',
      value: 500,
      previous_value: 480,
    });

    console.log('✅ Показания созданы\n');

    // Создание тестовых тарифов ЖКУ
    console.log('💰 Создание тестовых тарифов ЖКУ...');
    await pb.collection('utility_tariffs').create({
      service: 'water_cold',
      rate_kop: 4550, // 45.50 ₽
      valid_from: '2024-01-01',
    });

    await pb.collection('utility_tariffs').create({
      service: 'water_hot',
      rate_kop: 22000, // 220.00 ₽
      valid_from: '2024-01-01',
    });

    await pb.collection('utility_tariffs').create({
      service: 'electricity',
      rate_kop: 750, // 7.50 ₽
      valid_from: '2024-01-01',
    });

    await pb.collection('utility_tariffs').create({
      service: 'gas',
      rate_kop: 780, // 7.80 ₽
      valid_from: '2024-01-01',
    });

    console.log('✅ Тарифы созданы\n');

    // Создание тестовых напоминаний
    console.log('🔔 Создание тестовых напоминаний...');
    await pb.collection('reminders').create({
      owner: owner1.id,
      object: object1.id,
      lease: lease1.id,
      type: 'meter_reading',
      title: 'Передать показания счётчиков',
      description: 'Необходимо передать показания до 25 числа',
      due_date: '2024-02-25',
      is_completed: false,
      target_user: tenant1User.id,
    });

    await pb.collection('reminders').create({
      owner: owner1.id,
      object: object1.id,
      lease: lease1.id,
      type: 'payment',
      title: 'Оплата аренды',
      description: 'Ожидается оплата 50 000 ₽',
      due_date: '2024-02-05',
      is_completed: false,
      target_user: tenant1User.id,
    });

    console.log('✅ Напоминания созданы\n');

    // Создание шаблонов договоров
    console.log('📋 Создание шаблонов договоров...');
    await pb.collection('contract_templates').create({
      name: 'Договор аренды квартиры',
      property_type: 'apartment',
      clauses: [
        'Предмет договора: Арендодатель передаёт, а Арендатор принимает во временное пользование жилое помещение',
        'Срок аренды устанавливается с даты подписания договора',
        'Арендная плата вносится ежемесячно до 5 числа каждого месяца',
        'Арендатор обязан содержать помещение в чистоте и порядке',
        'Запрещается перепланировка помещения без письменного согласия Арендодателя',
        'Арендатор несёт ответственность за сохранность имущества',
        'Договор может быть расторгнут с уведомлением за 30 дней',
      ],
      special_conditions: [
        'Запрещено содержание домашних животных без согласования',
        'Запрещено курение в помещении',
        'Арендатор оплачивает коммунальные услуги по счётчикам',
      ],
      version: '1.0',
    });

    await pb.collection('contract_templates').create({
      name: 'Договор аренды дома',
      property_type: 'house',
      clauses: [
        'Предмет договора: Арендодатель передаёт во временное пользование жилой дом с земельным участком',
        'Арендатор обязан поддерживать в надлежащем состоянии дом и прилегающую территорию',
        'Арендатор несёт расходы по содержанию земельного участка',
        'Запрещено строительство новых построек без согласия Арендодателя',
        'Арендатор обязан обеспечивать безопасность имущества',
        'Договор может быть расторгнут с уведомлением за 60 дней',
      ],
      special_conditions: [
        'Арендатор самостоятельно оплачивает вывоз мусора',
        'Арендатор обязан следить за состоянием коммуникаций',
        'Зимняя уборка снега осуществляется Арендатором',
        'Уход за газоном и растениями — обязанность Арендатора',
      ],
      version: '1.0',
    });

    await pb.collection('contract_templates').create({
      name: 'Договор аренды коммерческой недвижимости',
      property_type: 'commercial',
      clauses: [
        'Предмет договора: Передача нежилого помещения для коммерческого использования',
        'Арендатор обязан использовать помещение по назначению',
        'Арендная плата включает НДС (если применимо)',
        'Арендатор обязан получить все необходимые разрешения и лицензии',
        'Запрещено изменение целевого назначения помещения',
        'Арендатор несёт ответственность за соблюдение санитарных и пожарных норм',
        'Договор может быть расторгнут с уведомлением за 90 дней',
      ],
      special_conditions: [
        'Арендатор самостоятельно получает все разрешения на деятельность',
        'Реклама на фасаде согласовывается с Арендодателем',
        'Режим работы определяется Арендатором самостоятельно',
        'Арендатор обязан застраховать свою деятельность',
      ],
      version: '1.0',
    });

    await pb.collection('contract_templates').create({
      name: 'Договор аренды комнаты',
      property_type: 'room',
      clauses: [
        'Предмет договора: Передача во временное пользование отдельной комнаты в квартире',
        'Места общего пользования (кухня, санузел) используются совместно с другими жильцами',
        'Арендатор обязан соблюдать правила общежития и тишину с 23:00 до 7:00',
        'Арендная плата вносится авансом за каждый месяц',
        'Арендатор несёт ответственность за свои личные вещи',
        'Договор может быть расторгнут с уведомлением за 14 дней',
      ],
      special_conditions: [
        'Запрещено приглашать гостей на ночёвку без согласования',
        'Курение запрещено на всей территории квартиры',
        'Арендатор обязан участвовать в уборке мест общего пользования',
      ],
      version: '1.0',
    });

    console.log('✅ Шаблоны созданы\n');

    console.log('🎉 Наполнение демо-данными завершено!\n');
    console.log('📋 Учётные данные для входа:');
    console.log('   Менеджер:    manager@example.com / manager123');
    console.log('   Собственник: owner1@example.com / owner123');
    console.log('   Собственник: owner2@example.com / owner123');
    console.log('   Арендатор:   tenant1@example.com / tenant123');
    console.log('   Арендатор:   tenant2@example.com / tenant123\n');

  } catch (error) {
    console.error('❌ Ошибка:', error);
    process.exit(1);
  }
}

seedDemoData();
