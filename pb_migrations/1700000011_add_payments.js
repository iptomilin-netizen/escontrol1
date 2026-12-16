// Миграция: коллекция payments — Платёж жильца + квитанция файлом
migrate((app) => {
  const ref_charges = app.findCollectionByNameOrId('charges').id;
  const ref_leases = app.findCollectionByNameOrId('leases').id;
  const ref_tenants = app.findCollectionByNameOrId('tenants').id;
  const c = new Collection({
    name: 'payments',
    type: 'base',
    listRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'charge', type: 'relation', required: true, collectionId: ref_charges, maxSelect: 1 },
      { name: 'lease', type: 'relation', required: true, collectionId: ref_leases, maxSelect: 1 },
      { name: 'tenant', type: 'relation', required: true, collectionId: ref_tenants, maxSelect: 1 },
      { name: 'amount_kop', type: 'number', required: true },
      { name: 'paid_at', type: 'date', required: true },
      { name: 'status', type: 'select', required: true, values: ['pending', 'confirmed', 'rejected'], maxSelect: 1 },
      { name: 'receipt', type: 'file', maxSelect: 1, maxSize: 8388608, mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], protected: true },
      { name: 'comment', type: 'text' },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_payments_created ON payments (created)'
    ]
  });
  app.save(c);
  console.log('✅ payments');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('payments')); } catch (e) {}
});
