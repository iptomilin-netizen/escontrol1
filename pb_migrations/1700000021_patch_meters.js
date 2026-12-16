// Миграция: правки meters — Теплосчётчиков несколько — нужна подпись «Тепло · отопление»
migrate((app) => {
  const c = app.findCollectionByNameOrId('meters');
  c.fields.add(new Field({ name: 'label', type: 'text' }));

  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ meters обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('meters');
    try { c.fields.remove(c.fields.getByName('label')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
