migrate((app) => {
  const owners = app.findCollectionByNameOrId('owners');
  const objects = app.findCollectionByNameOrId('objects');

  objects.fields.add(new Field({ name: 'deal_type', type: 'select', values: ['managed', 'one_time'], maxSelect: 1 }));
  app.save(objects);

  const leads = new Collection({
    name: 'leads',
    type: 'base',
    listRule: '@request.auth.role = "manager"',
    viewRule: '@request.auth.role = "manager"',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', collectionId: owners.id, maxSelect: 1 },
      { name: 'object', type: 'relation', collectionId: objects.id, maxSelect: 1 },
      { name: 'status', type: 'select', required: true, values: ['new', 'in_progress', 'converted', 'lost'], maxSelect: 1 },
      { name: 'source', type: 'text' },
      { name: 'contact_name', type: 'text' },
      { name: 'contact_phone', type: 'text' },
      { name: 'contact_email', type: 'email' },
      { name: 'reject_reason', type: 'text' },
      { name: 'notes', type: 'editor' },
      { name: 'expected_rent_kop', type: 'number' },
    ],
  });
  app.save(leads);
  console.log('✅ deal_type + leads');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('leads')); } catch (e) {}
  try {
    const objects = app.findCollectionByNameOrId('objects');
    objects.fields.remove(objects.fields.getByName('deal_type'));
    app.save(objects);
  } catch (e) {}
});