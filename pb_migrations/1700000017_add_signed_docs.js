// Миграция: коллекция signed_docs — Подписанный документ с хешем и ПЭП
migrate((app) => {
  const ref_leases = app.findCollectionByNameOrId('leases').id;
  const ref_owner_contracts = app.findCollectionByNameOrId('owner_contracts').id;
  const ref_owners = app.findCollectionByNameOrId('owners').id;
  const c = new Collection({
    name: 'signed_docs',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'kind', type: 'select', required: true, values: ['mgmt', 'lease', 'act'], maxSelect: 1 },
      { name: 'title', type: 'text', required: true },
      { name: 'lease', type: 'relation', collectionId: ref_leases, maxSelect: 1 },
      { name: 'owner_contract', type: 'relation', collectionId: ref_owner_contracts, maxSelect: 1 },
      { name: 'owner', type: 'relation', collectionId: ref_owners, maxSelect: 1 },
      { name: 'body', type: 'text', required: true },
      { name: 'signed_by', type: 'text', required: true },
      { name: 'doc_hash', type: 'text', required: true },
      { name: 'signed_at', type: 'date', required: true },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
    ],
    indexes: [
      'CREATE INDEX idx_signed_docs_created ON signed_docs (created)'
    ]
  });
  app.save(c);
  console.log('✅ signed_docs');
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId('signed_docs')); } catch (e) {}
});
