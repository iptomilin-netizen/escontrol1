// Миграция: Создание базовых коллекций
// owners, tenants, objects

migrate((app) => {
  // Коллекция owners
  const ownersCollection = new Collection({
    name: 'owners',
    type: 'base',
    listRule: '@request.auth.role = "manager" || id = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || id = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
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
    indexes: [
      'CREATE INDEX idx_owners_email ON owners (email)',
      'CREATE INDEX idx_owners_phone ON owners (phone)',
    ],
  });
  app.save(ownersCollection);
  
  console.log('✅ Коллекция owners создана');

  // Коллекция tenants
  const tenantsCollection = new Collection({
    name: 'tenants',
    type: 'base',
    listRule: '@request.auth.role = "manager" || id = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || id = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'full_name', type: 'text', required: true },
      { name: 'phone', type: 'text' },
      { name: 'email', type: 'email' },
      { name: 'pdn_consent_at', type: 'date' },
      { name: 'pdn_consent_version', type: 'text' },
    ],
    indexes: [
      'CREATE INDEX idx_tenants_email ON tenants (email)',
      'CREATE INDEX idx_tenants_phone ON tenants (phone)',
    ],
  });
  app.save(tenantsCollection);

  // Коллекция objects
  const objectsCollection = new Collection({
    name: 'objects',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1, cascadeDelete: false } },
      { name: 'name', type: 'text', required: true },
      { name: 'address', type: 'text', required: true },
      { name: 'type', type: 'select', required: true, options: { values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 } },
      { name: 'area', type: 'number' },
      { name: 'rooms', type: 'number' },
      { name: 'notes', type: 'editor' },
      { name: 'status', type: 'select', options: { values: ['active', 'inactive'], maxSelect: 1 } },
    ],
    indexes: [
      'CREATE INDEX idx_objects_owner ON objects (owner)',
      'CREATE INDEX idx_objects_type ON objects (type)',
    ],
  });
  app.save(objectsCollection);
}, (app) => {
  const objects = app.findCollectionByNameOrId('objects');
  app.delete(objects);
  
  const tenants = app.findCollectionByNameOrId('tenants');
  app.delete(tenants);
  
  const owners = app.findCollectionByNameOrId('owners');
  app.delete(owners);
});
