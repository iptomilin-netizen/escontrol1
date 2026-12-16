// Миграция: правки leads — Заявка с квиза приходит без собственника и объекта
migrate((app) => {
  const c = app.findCollectionByNameOrId('leads');
  c.fields.add(new Field({ name: 'reject_reason', type: 'text' }));
  try { const f = c.fields.getByName('owner'); f.required = false; } catch (e) {}
  try { const f = c.fields.getByName('object'); f.required = false; } catch (e) {}
  c.listRule = '@request.auth.role = "manager"';
  c.viewRule = '@request.auth.role = "manager"';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager"';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ leads обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('leads');
    try { c.fields.remove(c.fields.getByName('reject_reason')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
