// Миграция: Создание коллекций счётчиков, коммунальных услуг и напоминаний
// meters, meter_readings, utility_tariffs, utility_fixed, reminders

migrate((app) => {
  const ownersCollection = app.findCollectionByNameOrId('owners');
  const objectsCollection = app.findCollectionByNameOrId('objects');
  const tenantsCollection = app.findCollectionByNameOrId('tenants');
  const leasesCollection = app.findCollectionByNameOrId('leases');
  const usersCollection = app.findCollectionByNameOrId('_pb_users_auth');

  // Коллекция meters
  const metersCollection = new Collection({
    name: 'meters',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'object', type: 'relation', required: true, options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'type', type: 'select', required: true, options: { values: ['water_cold', 'water_hot', 'electricity', 'gas'], maxSelect: 1 } },
      { name: 'serial', type: 'text' },
      { name: 'verification_date', type: 'date' },
      { name: 'multiplier', type: 'number', options: { min: 0 } },
    ],
    indexes: [
      'CREATE INDEX idx_meters_object ON meters (object)',
      'CREATE INDEX idx_meters_type ON meters (type)',
    ],
  });
  app.save(metersCollection);

  // Коллекция meter_readings
  const meterReadingsCollection = new Collection({
    name: 'meter_readings',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'meter', type: 'relation', required: true, options: { collectionId: metersCollection.id, maxSelect: 1 } },
      { name: 'lease', type: 'relation', required: true, options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'tenant', type: 'relation', required: true, options: { collectionId: tenantsCollection.id, maxSelect: 1 } },
      { name: 'period', type: 'date', required: true },
      { name: 'value', type: 'number', required: true },
      { name: 'previous_value', type: 'number' },
      { name: 'photo', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true } },
      { name: 'anomaly', type: 'bool' },
    ],
    indexes: [
      'CREATE INDEX idx_meter_readings_period ON meter_readings (period)',
      'CREATE INDEX idx_meter_readings_lease ON meter_readings (lease)',
    ],
  });
  app.save(meterReadingsCollection);

  // Коллекция utility_tariffs
  const utilityTariffsCollection = new Collection({
    name: 'utility_tariffs',
    type: 'base',
    listRule: '@request.auth.role = "manager" || @request.auth.owner != "" || @request.auth.tenant != ""',
    viewRule: '@request.auth.role = "manager" || @request.auth.owner != "" || @request.auth.tenant != ""',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'region', type: 'text' },
      { name: 'provider', type: 'text' },
      { name: 'service', type: 'text', required: true },
      { name: 'rate_kop', type: 'number', required: true },
      { name: 'valid_from', type: 'date', required: true },
    ],
    indexes: [
      'CREATE INDEX idx_utility_tariffs_service ON utility_tariffs (service)',
      'CREATE INDEX idx_utility_tariffs_valid_from ON utility_tariffs (valid_from)',
    ],
  });
  app.save(utilityTariffsCollection);

  // Коллекция utility_fixed
  const utilityFixedCollection = new Collection({
    name: 'utility_fixed',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'object', type: 'relation', required: true, options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'service', type: 'text', required: true },
      { name: 'amount_kop', type: 'number', required: true },
      { name: 'per_m2', type: 'bool' },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(utilityFixedCollection);

  // Коллекция reminders
  const remindersCollection = new Collection({
    name: 'reminders',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager" || target_user = @request.auth.id',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'object', type: 'relation', options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'lease', type: 'relation', options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'type', type: 'select', required: true, options: { values: ['meter_reading', 'payment', 'contract_expiry', 'sign_contract', 'pdn_consent'], maxSelect: 1 } },
      { name: 'title', type: 'text', required: true },
      { name: 'description', type: 'text' },
      { name: 'due_date', type: 'date', required: true },
      { name: 'is_completed', type: 'bool' },
      { name: 'target_user', type: 'relation', options: { collectionId: usersCollection.id, maxSelect: 1 } },
    ],
    indexes: [
      'CREATE INDEX idx_reminders_due_date ON reminders (due_date)',
      'CREATE INDEX idx_reminders_target_user ON reminders (target_user)',
    ],
  });
  app.save(remindersCollection);
}, (app) => {
  const collections = [
    'reminders',
    'utility_fixed',
    'utility_tariffs',
    'meter_readings',
    'meters',
  ];
  
  collections.forEach(name => {
    try {
      const collection = app.findCollectionByNameOrId(name);
      app.delete(collection);
    } catch (e) {
      // silent
    }
  });
});
