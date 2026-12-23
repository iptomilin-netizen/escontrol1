// Миграция: правки utility_tariffs — Тарифы ЖКУ видит и жилец — по ним считается коммуналка
migrate((app) => {
  const c = app.findCollectionByNameOrId('utility_tariffs');
  c.fields.add(new Field({ name: 'unit', type: 'text' }));

  c.listRule = '@request.auth.id != ""';
  c.viewRule = '@request.auth.id != ""';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ utility_tariffs обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('utility_tariffs');
    try { c.fields.remove(c.fields.getByName('unit')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
