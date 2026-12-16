migrate((app) => {
  const owners = app.findCollectionByNameOrId('owners');
  const objects = app.findCollectionByNameOrId('objects');
  const tenants = app.findCollectionByNameOrId('tenants');

  const ownerContracts = new Collection({
    name: 'owner_contracts',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'object', type: 'relation', collectionId: objects.id, maxSelect: 1 },
      { name: 'date_from', type: 'date', required: true },
      { name: 'date_to', type: 'date', required: true },
      { name: 'commission_percent', type: 'number' },
      { name: 'fixed_fee_kop', type: 'number' },
      { name: 'responsibilities', type: 'json' },
      { name: 'autoconfirm_days', type: 'number', min: 1, max: 365 },
      { name: 'status', type: 'select', values: ['active', 'expired', 'terminated'], maxSelect: 1 },
      { name: 'notes', type: 'editor' },
    ],
  });
  app.save(ownerContracts);

  const tariffVersions = new Collection({
    name: 'tariff_versions',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner_contract.owner = @request.auth.owner',
    viewRule: '@request.auth.role = "manager" || owner_contract.owner = @request.auth.owner',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner_contract', type: 'relation', required: true, collectionId: ownerContracts.id, maxSelect: 1 },
      { name: 'mode', type: 'select', required: true, values: ['flat', 'no_fall', 'marginal'], maxSelect: 1 },
      { name: 'brackets', type: 'json' },
      { name: 'min_fee_kop', type: 'number' },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(tariffVersions);

  // leases создаём БЕЗ parent_lease, потом добавляем поле
  const leases = new Collection({
    name: 'leases',
    type: 'base',
    listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'object', type: 'relation', required: true, collectionId: objects.id, maxSelect: 1 },
      { name: 'tenant', type: 'relation', required: true, collectionId: tenants.id, maxSelect: 1 },
      { name: 'rent_rate_kop', type: 'number', required: true },
      { name: 'deposit_kop', type: 'number' },
      { name: 'start_date', type: 'date', required: true },
      { name: 'end_date', type: 'date', required: true },
      { name: 'pay_day', type: 'number' },
      { name: 'status', type: 'select', required: true, values: ['draft', 'pending_signatures', 'signed', 'terminated'], maxSelect: 1 },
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
  });
  app.save(leases);
  leases.fields.add(new Field({ name: 'parent_lease', type: 'relation', collectionId: leases.id, maxSelect: 1 }));
  app.save(leases);

  const leaseRates = new Collection({
    name: 'lease_rate_versions',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: leases.id, maxSelect: 1 },
      { name: 'rent_rate_kop', type: 'number', required: true },
      { name: 'valid_from', type: 'date', required: true },
    ],
  });
  app.save(leaseRates);

  const passports = new Collection({
    name: 'lease_passports',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: leases.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'party', type: 'select', required: true, values: ['tenant', 'owner'], maxSelect: 1 },
      { name: 'series', type: 'text' },
      { name: 'number', type: 'text' },
      { name: 'issued_by', type: 'text' },
      { name: 'issue_date', type: 'date' },
      { name: 'registration_address', type: 'text' },
      { name: 'birth_date', type: 'date' },
    ],
  });
  app.save(passports);

  const signatures = new Collection({
    name: 'lease_signatures',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: leases.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'party', type: 'select', required: true, values: ['tenant', 'owner'], maxSelect: 1 },
      { name: 'image', type: 'file', required: true, maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], protected: true },
      { name: 'signed_at', type: 'date', required: true },
      { name: 'doc_hash', type: 'text' },
      { name: 'template_version', type: 'text' },
    ],
  });
  app.save(signatures);

  const acts = new Collection({
    name: 'handover_acts',
    type: 'base',
    listRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || lease.owner = @request.auth.owner || lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'lease', type: 'relation', required: true, collectionId: leases.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'date', type: 'date', required: true },
      { name: 'notes', type: 'editor' },
    ],
  });
  app.save(acts);

  const items = new Collection({
    name: 'handover_items',
    type: 'base',
    listRule: '@request.auth.role = "manager" || act.lease.owner = @request.auth.owner || act.lease.tenant = @request.auth.tenant',
    viewRule: '@request.auth.role = "manager" || act.lease.owner = @request.auth.owner || act.lease.tenant = @request.auth.tenant',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'act', type: 'relation', required: true, collectionId: acts.id, maxSelect: 1 },
      { name: 'owner', type: 'relation', required: true, collectionId: owners.id, maxSelect: 1 },
      { name: 'name', type: 'text', required: true },
      { name: 'category', type: 'select', required: true, values: ['furniture', 'appliances', 'other'], maxSelect: 1 },
      { name: 'checked', type: 'bool' },
      { name: 'condition', type: 'text' },
    ],
  });
  app.save(items);

  const templates = new Collection({
    name: 'contract_templates',
    type: 'base',
    listRule: '@request.auth.id != ""',
    viewRule: '@request.auth.id != ""',
    createRule: '@request.auth.role = "manager"',
    updateRule: '@request.auth.role = "manager"',
    deleteRule: '@request.auth.role = "manager"',
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'property_type', type: 'select', required: true, values: ['apartment', 'house', 'commercial', 'room'], maxSelect: 1 },
      { name: 'clauses', type: 'json' },
      { name: 'special_conditions', type: 'json' },
      { name: 'version', type: 'text' },
    ],
  });
  app.save(templates);
  console.log('✅ договоры, подписи, акты, шаблоны');
}, (app) => {
  ['contract_templates','handover_items','handover_acts','lease_signatures','lease_passports','lease_rate_versions','leases','tariff_versions','owner_contracts'].forEach(n => {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (e) {}
  });
});