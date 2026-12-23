// Миграция: коллекция charges — Начисления: аренда + коммуналка за период
migrate((app) => {
  const ref_leases = app.findCollectionByNameOrId('leases').id;
  const ref_owners = app.findCollectionByNameOrId('owners').id;
  const ref_tenants = app.findCollectionByNameOrId('tenants').id;
  const c = new Collection({
    name: 'charges',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: ref_leases, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: ref_owners, maxSelect: 1 },
      { name: 'tenant', type: 'relation', required: true, collectionId: ref_tenants, maxSelect: 1 },
      { name: 'period', type: 'text', required: true },
      { name: 'rent_kop', type: 'number', required: true },
      { name: 'utilities_kop', type: 'number' },
      { name: 'paid_kop', type: 'number' },
      { name: 'status', type: 'select', required: true, values: ['due', 'paid', 'partial'], maxSelect: 1 },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_charges_created ON charges (created)'
    ]
  });
  app.save(c);
  console.log('✅ charges');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('charges')); } catch (e) {}
});
