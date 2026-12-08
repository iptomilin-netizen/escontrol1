// Миграция: Расширение auth-коллекции users
// Добавление полей role, owner, tenant, full_name

migrate((app) => {
  const usersCollection = app.findCollectionByNameOrId('_pb_users_auth');
  const ownersCollection = app.findCollectionByNameOrId('owners');
  const tenantsCollection = app.findCollectionByNameOrId('tenants');

  // Добавляем новые поля
  usersCollection.fields.add(
    { name: 'role', type: 'select', required: true, options: { values: ['manager', 'owner', 'tenant'], maxSelect: 1 } },
    { name: 'owner', type: 'relation', options: { collectionId: ownersCollection.id, maxSelect: 1 } },
    { name: 'tenant', type: 'relation', options: { collectionId: tenantsCollection.id, maxSelect: 1 } },
    { name: 'full_name', type: 'text' }
  );

  // Отключаем публичную регистрацию
  usersCollection.authToken.duration = 604800; // 7 дней
  usersCollection.passwordAuth.enabled = true;
  usersCollection.oauth2.enabled = false;
  usersCollection.allowOAuth2 = false;
  usersCollection.requireEmail = false;

  app.save(usersCollection);
}, (app) => {
  const usersCollection = app.findCollectionByNameOrId('_pb_users_auth');
  
  // Удаляем добавленные поля
  const fieldsToRemove = ['role', 'owner', 'tenant', 'full_name'];
  fieldsToRemove.forEach(fieldName => {
    const field = usersCollection.fields.getByName(fieldName);
    if (field) {
      usersCollection.fields.remove(field);
    }
  });
  
  app.save(usersCollection);
});
