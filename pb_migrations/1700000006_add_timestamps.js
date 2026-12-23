// Добавление системных autodate-полей created/updated во все базовые коллекции
migrate((app) => {
  const names = [
    'owners', 'tenants', 'objects',
    'owner_contracts', 'tariff_versions', 'leases', 'lease_rate_versions',
    'lease_passports', 'lease_signatures', 'handover_acts', 'handover_items',
    'contract_templates',
    'meters', 'meter_readings', 'utility_tariffs', 'utility_fixed', 'reminders',
    'leads',
  ];

  names.forEach((n) => {
    const c = app.findCollectionByNameOrId(n);

    let hasCreated = false;
    let hasUpdated = false;
    try { hasCreated = !!c.fields.getByName('created'); } catch (e) {}
    try { hasUpdated = !!c.fields.getByName('updated'); } catch (e) {}

    if (!hasCreated) {
      c.fields.add(new Field({ name: 'created', type: 'autodate', onCreate: true }));
    }
    if (!hasUpdated) {
      c.fields.add(new Field({ name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }));
    }

    app.save(c);
    console.log('✅ timestamps: ' + n);
  });
}, (app) => {
  const names = [
    'owners', 'tenants', 'objects',
    'owner_contracts', 'tariff_versions', 'leases', 'lease_rate_versions',
    'lease_passports', 'lease_signatures', 'handover_acts', 'handover_items',
    'contract_templates',
    'meters', 'meter_readings', 'utility_tariffs', 'utility_fixed', 'reminders',
    'leads',
  ];
  names.forEach((n) => {
    try {
      const c = app.findCollectionByNameOrId(n);
      ['created', 'updated'].forEach((f) => {
        try { c.fields.remove(c.fields.getByName(f)); } catch (e) {}
      });
      app.save(c);
    } catch (e) {}
  });
});