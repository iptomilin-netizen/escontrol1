// Миграция: правки reminders
migrate((app) => {
  const c = app.findCollectionByNameOrId('reminders');


  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager" || target_user = @request.auth.id';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ reminders обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('reminders');

    app.save(c);
  } catch (e) {}
});
