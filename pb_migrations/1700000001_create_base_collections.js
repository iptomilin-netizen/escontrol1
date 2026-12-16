migrate((app) => {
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
  });
  app.save(ownersCollection);
  console.log('✅ owners');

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
  });
  app.save(tenantsCollection);
  console.log('✅ tenants');

  const objectsCollection = new Collection({
    name: 'objects',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, collectionId: ownersCollection.id, maxSelect: 1, cascadeDelete: false },
      { name: 'name', type: 'text', required: true },
      { name: 'address', type: 'text', required: true },
      { name: 'type', type: 'select', required: true, values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 },
      { name: 'area', type: 'number' },
      { name: 'rooms', type: 'number' },
      { name: 'notes', type: 'editor' },
      { name: 'status', type: 'select', values: ['active', 'inactive'], maxSelect: 1 },
    ],
  });
  app.save(objectsCollection);
  console.log('✅ objects');
}, (app) => {
  ['objects', 'tenants', 'owners'].forEach(n => {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (e) {}
  });
});