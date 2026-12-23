// Миграция: коллекция photo_reports — Один фотоотчёт = вся квартира
migrate((app) => {
  const ref_leases = app.findCollectionByNameOrId('leases').id;
  const ref_tenants = app.findCollectionByNameOrId('tenants').id;
  const ref_objects = app.findCollectionByNameOrId('objects').id;
  const ref_owners = app.findCollectionByNameOrId('owners').id;
  const c = new Collection({
    name: 'photo_reports',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: ref_leases, maxSelect: 1 },
      { name: 'tenant', type: 'relation', required: true, collectionId: ref_tenants, maxSelect: 1 },
      { name: 'object', type: 'relation', required: true, collectionId: ref_objects, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: ref_owners, maxSelect: 1 },
      { name: 'period', type: 'text', required: true },
      { name: 'caption', type: 'text', required: true },
      { name: 'report_date', type: 'date', required: true },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_photo_reports_created ON photo_reports (created)'
    ]
  });
  app.save(c);
  console.log('✅ photo_reports');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('photo_reports')); } catch (e) {}
});
