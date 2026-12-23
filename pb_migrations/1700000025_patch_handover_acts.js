// Миграция: правки handover_acts
migrate((app) => {
  const c = app.findCollectionByNameOrId('handover_acts');


  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner || lease.tenant = @request.auth.tenant';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner || lease.tenant = @request.auth.tenant';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ handover_acts обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('handover_acts');

    app.save(c);
  } catch (e) {}
});
