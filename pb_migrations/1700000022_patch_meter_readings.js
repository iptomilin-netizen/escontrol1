// Миграция: правки meter_readings — Первые показания вносит управляющий в акте, дальше жилец
migrate((app) => {
  const c = app.findCollectionByNameOrId('meter_readings');
  c.fields.add(new Field({ name: 'is_initial', type: 'bool' }));
  c.fields.add(new Field({ name: 'verified', type: 'bool' }));

  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant';
  c.createRule = '@request.auth.role = "manager" || tenant = @request.auth.tenant';
  c.updateRule = '@request.auth.role = "manager" || tenant = @request.auth.tenant';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ meter_readings обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('meter_readings');
    try { c.fields.remove(c.fields.getByName('is_initial')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('verified')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
