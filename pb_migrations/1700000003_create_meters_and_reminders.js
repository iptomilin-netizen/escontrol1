migrate((app) => {
  const owners = app.findCollectionByNameOrId('owners');
  const objects = app.findCollectionByNameOrId('objects');
  const tenants = app.findCollectionByNameOrId('tenants');
  const leases = app.findCollectionByNameOrId('leases');
  const users = app.findCollectionByNameOrId('users');

  const meters = new Collection({
    name: 'meters',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'object', type: 'relation', required: true, collectionId: objects.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'type', type: 'select', required: true, values: ['water_cold', 'water_hot', 'electricity', 'gas'], maxSelect: 1 },
      { name: 'serial', type: 'text' },
      { name: 'verification_date', type: 'date' },
      { name: 'multiplier', type: 'number', min: 0 },
    ],
  });
  app.save(meters);

  const readings = new Collection({
    name: 'meter_readings',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'meter', type: 'relation', required: true, collectionId: meters.id, maxSelect: 1 },
      { name: 'lease', type: 'relation', required: true, collectionId: leases.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'tenant', type: 'relation', required: true, collectionId: tenants.id, maxSelect: 1 },
      { name: 'period', type: 'date', required: true },
      { name: 'value', type: 'number', required: true },
      { name: 'previous_value', type: 'number' },
      { name: 'photo', type: 'file', maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true },
      { name: 'anomaly', type: 'bool' },
    ],
  });
  app.save(readings);

  const tariffs = new Collection({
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
  });
  app.save(tariffs);

  const fixed = new Collection({
    name: 'utility_fixed',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'object', type: 'relation', required: true, collectionId: objects.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'service', type: 'text', required: true },
      { name: 'amount_kop', type: 'number', required: true },
      { name: 'per_m2', type: 'bool' },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(fixed);

  const reminders = new Collection({
    name: 'reminders',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager" || target_user = @request.auth.id',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', collectionId: owners.id, maxSelect: 1 },
      { name: 'object', type: 'relation', collectionId: objects.id, maxSelect: 1 },
      { name: 'lease', type: 'relation', collectionId: leases.id, maxSelect: 1 },
      { name: 'type', type: 'select', required: true, values: ['meter_reading', 'payment', 'contract_expiry', 'sign_contract', 'pdn_consent'], maxSelect: 1 },
      { name: 'title', type: 'text', required: true },
      { name: 'description', type: 'text' },
      { name: 'due_date', type: 'date', required: true },
      { name: 'is_completed', type: 'bool' },
      { name: 'target_user', type: 'relation', collectionId: users.id, maxSelect: 1 },
    ],
  });
  app.save(reminders);
  console.log('✅ счётчики, показания, тарифы, напоминания');
}, (app) => {
  ['reminders','utility_fixed','utility_tariffs','meter_readings','meters'].forEach(n => {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (e) {}
  });
});