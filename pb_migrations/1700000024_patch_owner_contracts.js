// Миграция: правки owner_contracts — Договор ДУ: шкала и обязанности. Жильцу не виден вообще
migrate((app) => {
  const c = app.findCollectionByNameOrId('owner_contracts');
  c.fields.add(new Field({ name: 't1', type: 'number' }));
  c.fields.add(new Field({ name: 't2', type: 'number' }));
  c.fields.add(new Field({ name: 't3', type: 'number' }));
  c.fields.add(new Field({ name: 'min_fee_kop', type: 'number' }));
  c.fields.add(new Field({ name: 'duties', type: 'json' }));
  c.fields.add(new Field({ name: 'signed_owner', type: 'bool' }));
  c.fields.add(new Field({ name: 'signed_manager', type: 'bool' }));

  c.listRule = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.viewRule = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.createRule = '@request.auth.role = "manager"';
  c.updateRule = '@request.auth.role = "manager" || owner = @request.auth.owner';
  c.deleteRule = '@request.auth.role = "manager"';
  app.save(c);
  console.log('✅ owner_contracts обновлена');
}, (app) => {
  try {
    const c = app.findCollectionByNameOrId('owner_contracts');
    try { c.fields.remove(c.fields.getByName('t1')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('t2')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('t3')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('min_fee_kop')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('duties')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('signed_owner')); } catch (e) {}
    try { c.fields.remove(c.fields.getByName('signed_manager')); } catch (e) {}
    app.save(c);
  } catch (e) {}
});
