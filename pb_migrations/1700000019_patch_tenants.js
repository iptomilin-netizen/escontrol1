// Миграция: правки tenants — Паспорт жильца нужен для подстановки в договор найма
migrate((app) => {
  const c = app.findCollectionByNameOrId('tenants');
  c.fields.add(new Field({ name: 'passport_series', type: 'text' }));
  c.fields.add(new Field({ name: 'passport_number', type: 'text' }));
  c.fields.add(new Field({ name: 'passport_issued_by', type: 'text' }));
  c.fields.add(new Field({ name: 'passport_date', type: 'date' }));
  c.fields.add(new Field({ name: 'birth_date', type: 'date' }));
  c.fields.add(new Field({ name: 'registration_address', type: 'text' }));

  c.listRule = '@request.auth.role = "manager" || id = @request.auth.tenant';
  c.viewRule = '@request.auth.role = "manager" || id = @request.auth.tenant';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager" || id = @request.auth.tenant';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ tenants обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('tenants');
    try { c.fields.remove(c.fields.getByName('passport_series')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('passport_number')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('passport_issued_by')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('passport_date')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('birth_date')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('registration_address')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
