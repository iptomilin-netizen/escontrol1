// Миграция: Расширение auth-коллекции users
// Добавление полей role, owner, tenant, full_name
// Закрытие публичной регистрации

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

  // Закрываем публичную регистрацию - только manager может создавать пользователей
  usersCollection.listRule = '@request.auth.role = "manager" || id = @request.auth.id';
  usersCollection.viewRule = '@request.auth.role = "manager" || id = @request.auth.id';
  usersCollection.createRule = '@request.auth.role = "manager"';
  usersCollection.updateRule = '@request.auth.role = "manager"';
  usersCollection.deleteRule = '@request.auth.role = "manager"';
  usersCollection.manageRule = '@request.auth.role = "manager"';

  // Устанавливаем длительность токена
  usersCollection.authToken.duration = 604800; // 7 дней

  app.save(usersCollection);
  
  console.log('✅ Коллекция users расширена, публичная регистрация закрыта');
}, (app) => {
  const usersCollection = app.findCollectionByNameOrId('_pb_users_auth');
  
  // Удаляем добавленные поля
  const fieldsToRemove = ['role', 'owner', 'tenant', 'full_name'];
  fieldsToRemove.forEach(fieldName => {
    try {
      const field = usersCollection.fields.getByName(fieldName);
      if (field) {
        usersCollection.fields.remove(field);
      }
    } catch (e) {
      // silent
    }
  });
  
  // Восстанавливаем правила по умолчанию
  usersCollection.listRule = '';
  usersCollection.viewRule = '';
  usersCollection.createRule = '';
  usersCollection.updateRule = '';
  usersCollection.deleteRule = '';
  
  app.save(usersCollection);
});
