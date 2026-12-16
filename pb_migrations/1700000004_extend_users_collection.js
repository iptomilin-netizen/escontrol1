migrate((app) => {
  const users = app.findCollectionByNameOrId('users');
  const owners = app.findCollectionByNameOrId('owners');
  const tenants = app.findCollectionByNameOrId('tenants');

  users.fields.add(new Field({ name: 'role', type: 'select', required: true, values: ['manager', 'owner', 'tenant'], maxSelect: 1 }));
users.fields.add(new Field({ name: 'owner', type: 'relation', collectionId: owners.id, maxSelect: 1 }));
users.fields.add(new Field({ name: 'tenant', type: 'relation', collectionId: tenants.id, maxSelect: 1 }));
users.fields.add(new Field({ name: 'full_name', type: 'text' }));

  users.listRule = '@request.auth.role = "manager" || id = @request.auth.id';
  users.viewRule = '@request.auth.role = "manager" || id = @request.auth.id';
  users.createRule = '@request.auth.role = "manager"';
  users.updateRule = '@request.auth.role = "manager"';
  users.deleteRule = '@request.auth.role = "manager"';
  users.manageRule = '@request.auth.role = "manager"';
  users.authToken.duration = 604800;

  app.save(users);
  console.log('✅ users расширена, регистрация закрыта');
}, (app) => {
  const users = app.findCollectionByNameOrId('users');
  ['role', 'owner', 'tenant', 'full_name'].forEach(n => {
    try { users.fields.remove(users.fields.getByName(n)); } catch (e) {}
  });
  app.save(users);
});