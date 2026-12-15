// Миграция: Создание коллекций договоров аренды и связанных сущностей
// owner_contracts, tariff_versions, leases, lease_rate_versions, 
// lease_passports, lease_signatures, handover_acts, handover_items, contract_templates

migrate((app) => {
  // Получаем ID коллекций
  const ownersCollection = app.findCollectionByNameOrId('owners');
  const objectsCollection = app.findCollectionByNameOrId('objects');
  const tenantsCollection = app.findCollectionByNameOrId('tenants');

  // Коллекция owner_contracts (договоры управления)
  const ownerContractsCollection = new Collection({
    name: 'owner_contracts',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'object', type: 'relation', options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'date_from', type: 'date', required: true },
      { name: 'date_to', type: 'date', required: true },
      { name: 'commission_percent', type: 'number' },
      { name: 'fixed_fee_kop', type: 'number' },
      { name: 'responsibilities', type: 'json' },
      { name: 'autoconfirm_days', type: 'number', options: { min: 1, max: 365 } },
      { name: 'status', type: 'select', options: { values: ['active', 'expired', 'terminated'], maxSelect: 1 } },
      { name: 'notes', type: 'editor' },
    ],
  });
  app.save(ownerContractsCollection);

  // Коллекция tariff_versions
  const tariffVersionsCollection = new Collection({
    name: 'tariff_versions',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner_contract.owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner_contract.owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner_contract', type: 'relation', required: true, options: { collectionId: ownerContractsCollection.id, maxSelect: 1 } },
      { name: 'mode', type: 'select', required: true, options: { values: ['flat', 'no_fall', 'marginal'], maxSelect: 1 } },
      { name: 'brackets', type: 'json' },
      { name: 'min_fee_kop', type: 'number' },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(tariffVersionsCollection);

  // Коллекция leases (договоры аренды)
  const leasesCollection = new Collection({
    name: 'leases',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'object', type: 'relation', required: true, options: { collectionId: objectsCollection.id, maxSelect: 1 } },
      { name: 'tenant', type: 'relation', required: true, options: { collectionId: tenantsCollection.id, maxSelect: 1 } },
      { name: 'parent_lease', type: 'relation', options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'rent_rate_kop', type: 'number', required: true },
      { name: 'deposit_kop', type: 'number' },
      { name: 'start_date', type: 'date', required: true },
      { name: 'end_date', type: 'date', required: true },
      { name: 'pay_day', type: 'number' },
      { name: 'status', type: 'select', required: true, options: { values: ['draft', 'pending_signatures', 'signed', 'terminated'], maxSelect: 1 } },
      { name: 'terms', type: 'json' },
      { name: 'notes', type: 'editor' },
      { name: 'template_id', type: 'text' },
      { name: 'tenant_pdn_consent', type: 'bool' },
      { name: 'tenant_pdn_consent_date', type: 'date' },
      { name: 'owner_pdn_consent', type: 'bool' },
      { name: 'owner_pdn_consent_date', type: 'date' },
      { name: 'renewal_tenant_confirmed', type: 'bool' },
      { name: 'renewal_owner_confirmed', type: 'bool' },
    ],
    indexes: [
      'CREATE INDEX idx_leases_owner ON leases (owner)',
      'CREATE INDEX idx_leases_tenant ON leases (tenant)',
      'CREATE INDEX idx_leases_status ON leases (status)',
    ],
  });
  app.save(leasesCollection);

  // Коллекция lease_rate_versions
  const leaseRateVersionsCollection = new Collection({
    name: 'lease_rate_versions',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'rent_rate_kop', type: 'number', required: true },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(leaseRateVersionsCollection);

  // Коллекция lease_passports
  const leasePassportsCollection = new Collection({
    name: 'lease_passports',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'party', type: 'select', required: true, options: { values: ['tenant', 'owner'], maxSelect: 1 } },
      { name: 'series', type: 'text' },
      { name: 'number', type: 'text' },
      { name: 'issued_by', type: 'text' },
      { name: 'issue_date', type: 'date' },
      { name: 'registration_address', type: 'text' },
      { name: 'birth_date', type: 'date' },
    ],
  });
  app.save(leasePassportsCollection);

  // Коллекция lease_signatures
  const leaseSignaturesCollection = new Collection({
    name: 'lease_signatures',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'party', type: 'select', required: true, options: { values: ['tenant', 'owner'], maxSelect: 1 } },
      { name: 'image', type: 'file', required: true, options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true } },
      { name: 'signed_at', type: 'date', required: true },
      { name: 'doc_hash', type: 'text' },
      { name: 'template_version', type: 'text' },
    ],
  });
  app.save(leaseSignaturesCollection);

  // Коллекция handover_acts
  const handoverActsCollection = new Collection({
    name: 'handover_acts',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, options: { collectionId: leasesCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'date', type: 'date', required: true },
      { name: 'notes', type: 'editor' },
    ],
  });
  app.save(handoverActsCollection);

  // Коллекция handover_items
  const handoverItemsCollection = new Collection({
    name: 'handover_items',
    type: 'base',
    listRule: '@request.auth.role = "manager" || act.lease.owner = @request.auth.owner || act.lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || act.lease.owner = @request.auth.owner || act.lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'act', type: 'relation', required: true, options: { collectionId: handoverActsCollection.id, maxSelect: 1 } },
      { name: 'owner', type: 'relation', required: true, options: { collectionId: ownersCollection.id, maxSelect: 1 } },
      { name: 'name', type: 'text', required: true },
      { name: 'category', type: 'select', required: true, options: { values: ['furniture', 'appliances', 'other'], maxSelect: 1 } },
      { name: 'checked', type: 'bool' },
      { name: 'condition', type: 'text' },
    ],
  });
  app.save(handoverItemsCollection);

  // Коллекция contract_templates
  const contractTemplatesCollection = new Collection({
    name: 'contract_templates',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'property_type', type: 'select', required: true, options: { values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 } },
      { name: 'clauses', type: 'json' },
      { name: 'special_conditions', type: 'json' },
      { name: 'version', type: 'text' },
    ],
  });
  app.save(contractTemplatesCollection);
}, (app) => {
  const collections = [
    'contract_templates',
    'handover_items',
    'handover_acts',
    'lease_signatures',
    'lease_passports',
    'lease_rate_versions',
    'leases',
    'tariff_versions',
    'owner_contracts',
  ];
  
  collections.forEach(name => {
    try {
      const collection = app.findCollectionByNameOrId(name);
      app.delete(collection);
    } catch (e) {
      // silent
    }
  });
});
