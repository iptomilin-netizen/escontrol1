// Миграция: коллекция repairs — Заявки на ремонт от жильца
migrate((app) => {
  const ref_leases = app.findCollectionByNameOrId('leases').id;
  const ref_tenants = app.findCollectionByNameOrId('tenants').id;
  const ref_objects = app.findCollectionByNameOrId('objects').id;
  const c = new Collection({
    name: 'repairs',
    type: 'base',
    listRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant || object.owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant || object.owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', collectionId: ref_leases, maxSelect: 1 },
      { name: 'tenant', type: 'relation', collectionId: ref_tenants, maxSelect: 1 },
      { name: 'object', type: 'relation', collectionId: ref_objects, maxSelect: 1 },
      { name: 'category', type: 'select', required: true, values: ['plumbing', 'electric', 'appliance', 'other'], maxSelect: 1 },
      { name: 'description', type: 'text', required: true },
      { name: 'urgency', type: 'select', required: true, values: ['normal', 'high'], maxSelect: 1 },
      { name: 'status', type: 'select', required: true, values: ['new', 'in_progress', 'done'], maxSelect: 1 },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_repairs_created ON repairs (created)'
    ]
  });
  app.save(c);
  console.log('✅ repairs');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('repairs')); } catch (e) {}
});
