// Миграция: правки leases
migrate((app) => {
  const c = app.findCollectionByNameOrId('leases');


  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ leases обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('leases');

    app.save(c);
  } catch (e) {}
});
