// Миграция: правки owners — Собственник правит свой паспорт сам — иначе 403 в кабинете
migrate((app) => {
  const c = app.findCollectionByNameOrId('owners');
  c.fields.add(new Field({ name: 'birth_date', type: 'date' }));

  c.listRule = '@request.auth.role = "manager" || id = @request.auth.owner';
  c.viewRule = '@request.auth.role = "manager" || id = @request.auth.owner';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager" || id = @request.auth.owner';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ owners обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('owners');
    try { c.fields.remove(c.fields.getByName('birth_date')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
