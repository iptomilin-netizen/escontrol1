// Миграция: Добавление deal_type в objects и создание коллекции leads

migrate((app) => {
  const ownersCollection = app.findCollectionByNameOrId('owners');
  const objectsCollection = app.findCollectionByNameOrId('objects');

  // Добавляем поле deal_type в objects
  objectsCollection.fields.add({
    name: 'deal_type',
    type: 'select',
    required: true,
    options: {
      values: ['managed', 'one_time'],
      maxSelect: 1
    }
  });
  app.save(objectsCollection);

  // Создаём коллекцию leads
  const leadsCollection = new Collection({
    name: 'leads',
    type: 'base',
    listRule: '@request.auth.role = "manager"',
    viewRule: '@request.auth.role = "manager"',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'object', type: 'relation', required: true, options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'status', type: 'select', required: true, options: { values: ['new', 'in_progress', 'converted', 'lost'], maxSelect: 1 } },
      { name: 'source', type: 'text' },
      { name: 'contact_name', type: 'text' },
      { name: 'contact_phone', type: 'text' },
      { name: 'contact_email', type: 'email' },
      { name: 'notes', type: 'editor' },
      { name: 'expected_rent_kop', type: 'number' },
      { name: 'created_at', type: 'date' },
    ],
    indexes: [
      'CREATE INDEX idx_leads_status ON leads (status)',
      'CREATE INDEX idx_leads_owner ON leads (owner)',
    ],
  });
  app.save(leadsCollection);

  console.log('✅ Добавлено поле deal_type в objects и создана коллекция leads');
}, (app) => {
  // Откат: удаляем leads и поле deal_type
  try {
    const leadsCollection = app.findCollectionByNameOrId('leads');
    app.delete(leadsCollection);
  } catch (e) {
    // silent
  }

  try {
    const objectsCollection = app.findCollectionByNameOrId('objects');
    const dealTypeField = objectsCollection.fields.getByName('deal_type');
    if (dealTypeField) {
      objectsCollection.fields.remove(dealTypeField);
      app.save(objectsCollection);
    }
  } catch (e) {
    // silent
  }
});
