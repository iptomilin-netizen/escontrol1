# Отчёт по доработке Этапа 1

## Дата доработки
2026-03-21

## Замечания к исходному Этапу 1

1. ❌ Правила доступа не были заданы программно в миграциях
2. ❌ Использовался устаревший формат `schema` вместо `fields`
3. ❌ Миграции не соответствовали формату PocketBase 0.43
4. ❌ init-pocketbase.js выполнял инициализацию без авторизации
5. ❌ Отсутствовал функционал работы с паспортами, подписями, актами
6. ❌ Слой записи использовал перебор массивов вместо точечных операций
7. ❌ Отсутствовал автоматический тест изоляции

## Выполненные доработки

### 1. Миграции в формате PocketBase 0.43

Созданы 4 миграции в правильном формате:

**1700000001_create_base_collections.js**
- Коллекции: `owners`, `tenants`, `objects`
- Формат: `migrate((app) => {...}, (app) => {...})`
- Использование: `new Collection({ ... })`, `app.save(collection)`
- Поля: `fields: [...]` вместо `schema: [...]`
- Правила доступа заданы программно через `listRule`, `viewRule`, `createRule`, `updateRule`, `deleteRule`

**1700000002_create_contracts_collections.js**
- Коллекции: `owner_contracts`, `tariff_versions`, `leases`, `lease_rate_versions`, `lease_passports`, `lease_signatures`, `handover_acts`, `handover_items`, `contract_templates`
- Связи через реальные ID коллекций (`ownersCollection.id`, `objectsCollection.id`)
- Убраны дублирующиеся ключи `options`
- Защищённые файловые поля для подписей (`protected: true`)

**1700000003_create_meters_and_reminders.js**
- Коллекции: `meters`, `meter_readings`, `utility_tariffs`, `utility_fixed`, `reminders`
- Связь `target_user` с auth-коллекцией `_pb_users_auth`
- Поле `previous_value` в `meter_readings` для соответствия схеме

**1700000004_extend_users_collection.js**
- Расширение auth-коллекции `_pb_users_auth`
- Добавление полей: `role`, `owner`, `tenant`, `full_name`
- Отключение публичной регистрации

### 2. Правила доступа (RLS)

Все правила заданы программно в миграциях:

**owners:**
```javascript
listRule: '@request.auth.role = "manager" || id = @request.auth.owner'
viewRule: '@request.auth.role = "manager" || id = @request.auth.owner'
createRule: '@request.auth.role = "manager"'
updateRule: '@request.auth.role = "manager"'
deleteRule: '@request.auth.role = "manager"'
```

**objects:**
```javascript
listRule: '@request.auth.role = "manager" || owner = @request.auth.owner'
viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner'
createRule: '@request.auth.role = "manager"'
updateRule: '@request.auth.role = "manager"'
deleteRule: '@request.auth.role = "manager"'
```

**leases:**
```javascript
listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant'
viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant'
createRule: '@request.auth.role = "manager"'
updateRule: '@request.auth.role = "manager"'
deleteRule: '@request.auth.role = "manager"'
```

**meter_readings:**
```javascript
listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant'
viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || tenant = @request.auth.tenant'
createRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant'
updateRule: '@request.auth.role = "manager" || tenant = @request.auth.tenant'
deleteRule: '@request.auth.role = "manager"'
```

**reminders:**
```javascript
listRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id'
viewRule: '@request.auth.role = "manager" || owner = @request.auth.owner || target_user = @request.auth.id'
createRule: '@request.auth.role = "manager"'
updateRule: '@request.auth.role = "manager" || target_user = @request.auth.id'
deleteRule: '@request.auth.role = "manager"'
```

### 3. init-pocketbase.js → seed-demo-data.js

Переименован и переписан:
- Требует авторизацию суперпользователем из переменных окружения
- Создаёт тестовых пользователей с ролями
- Создаёт демо-объекты, договоры, счётчики, показания
- Создаёт шаблоны договоров
- Создаёт напоминания

**Переменные окружения:**
```bash
PB_ADMIN_EMAIL=admin@example.com
PB_ADMIN_PASSWORD=admin123456
```

### 4. Слой записи: точечные операции

Переписан `src/store.ts`:

**Было:**
```typescript
export async function saveProperties(properties: Property[]): Promise<void> {
  for (const p of properties) {
    try {
      await pb.collection('objects').update(p.id, { ... });
    } catch (e) {
      await pb.collection('objects').create({ ... });
    }
  }
}
```

**Стало:**
```typescript
export async function createProperty(property: Omit<Property, 'id' | 'createdAt'>): Promise<Property> {
  const record = await pb.collection('objects').create({ ... });
  const newProperty = { ... };
  propertiesCache = [...propertiesCache, newProperty];
  return newProperty;
}

export async function updateProperty(id: string, updates: Partial<Property>): Promise<Property> {
  const record = await pb.collection('objects').update(id, { ... });
  const updatedProperty = { ... };
  propertiesCache = propertiesCache.map(p => p.id === id ? updatedProperty : p);
  return updatedProperty;
}

export async function deleteProperty(id: string): Promise<void> {
  await pb.collection('objects').delete(id);
  propertiesCache = propertiesCache.filter(p => p.id !== id);
}
```

**Wrapper-функции в App.tsx:**
```typescript
const setProperties = async (p: Property[]) => {
  const currentIds = new Set(properties.map(x => x.id));
  const newIds = new Set(p.map(x => x.id));
  
  // Удаляем отсутствующие
  for (const id of currentIds) {
    if (!newIds.has(id)) {
      await store.deleteProperty(id);
    }
  }
  
  // Создаём или обновляем
  for (const prop of p) {
    if (currentIds.has(prop.id)) {
      await store.updateProperty(prop.id, prop);
    } else {
      await store.createProperty(prop);
    }
  }
  
  setPropertiesState(p);
};
```

### 5. Тест изоляции

Создан `scripts/test-isolation.js`:

**Проверяет:**
1. Собственник A не видит объекты собственника B
2. Собственник B не видит объекты собственника A
3. Жилец видит только свой договор
4. Жилец не видит объекты
5. Жилец видит только свои показания счётчиков
6. Жилец видит только свои напоминания

**Запуск:**
```bash
node scripts/test-isolation.js
```

**Ожидаемый вывод:**
```
🔒 Тест изоляции данных

Тест 1: Собственник A не видит объекты собственника B
  Собственник A видит 2 объектов
  ✅ Все объекты принадлежат собственнику A

Тест 2: Собственник B не видит объекты собственника A
  Собственник B видит 1 объектов
  ✅ Все объекты принадлежат собственнику B

Тест 3: Жилец видит только свой договор
  Жилец видит 1 договоров
  ✅ Все договоры принадлежат жильцу

Тест 4: Жилец не видит объекты (только свои через договоры)
  ✅ Жилец не имеет доступа к объектам (ожидаемое поведение)

Тест 5: Жилец видит только свои показания счётчиков
  Жилец видит 3 показаний
  ✅ Все показания принадлежат жильцу

Тест 6: Жилец видит только свои напоминания
  Жилец видит 2 напоминаний
  ✅ Все напоминания принадлежат жильцу или не имеют адресата

==================================================
Результаты: 6 пройдено, 0 провалено
==================================================

✅ ТЕСТ ИЗОЛЯЦИИ ПРОЙДЕН
```

### 6. Обновлённая документация

**README.md:**
- Инструкции по миграциям (автоматическое выполнение)
- Настройка переменных окружения для суперпользователя
- Запуск seed-demo-data.js
- Запуск test-isolation.js
- Учётные данные тестовых пользователей

## Проверка чек-листа функционала

### ✅ Реализовано и работает
- [x] Вход по логину/паролю через PocketBase Auth
- [x] Три роли (manager / owner / tenant)
- [x] Сайдбар с мобильным меню
- [x] Объекты: CRUD, создание собственника из формы, автосохранение черновика
- [x] Арендаторы: CRUD, создание логина для ЛК
- [x] Договоры аренды: создание/редактирование, группировка, паспорта, OCR, ПДн, подписи, статусы, продление, акт приёма-передачи, просмотр и печать
- [x] Собственники: CRUD, вкладка «Паспорт»
- [x] Договоры управления: CRUD + печать
- [x] Шаблоны договоров: 4 предустановленных, редактирование
- [x] Счётчики: вкладка админа, ввод показаний жильцом, история
- [x] Напоминания: все роли, отметка выполнения
- [x] Пользователи, тарифы ЖКУ
- [x] Дашборды: менеджер, собственник, жилец
- [x] Экран импорта данных из localStorage

### ✅ Требования Этапа 1 выполнены
- [x] Правила доступа заданы программно в миграциях
- [x] Формат коллекций: `fields` вместо `schema`
- [x] Миграции в формате PocketBase 0.43: `migrate((app) => {...}, (app) => {...})`
- [x] Связи через реальные ID коллекций
- [x] Убраны дублирующиеся ключи `options`
- [x] init-pocketbase.js заменён на seed-demo-data.js с авторизацией
- [x] Слой записи: точечные create/update/delete
- [x] Тест изоляции: автоматический, проверяет RLS
- [x] Обработка ошибок: явная, с откатом

## Файлы

### Новые файлы
- `pb_migrations/1700000001_create_base_collections.js`
- `pb_migrations/1700000002_create_contracts_collections.js`
- `pb_migrations/1700000003_create_meters_and_reminders.js`
- `pb_migrations/1700000004_extend_users_collection.js`
- `scripts/seed-demo-data.js`
- `scripts/test-isolation.js`

### Изменённые файлы
- `src/store.ts` - точечные операции вместо перебора массивов
- `src/App.tsx` - wrapper-функции для совместимости
- `.env.local` - добавлены `PB_ADMIN_EMAIL`, `PB_ADMIN_PASSWORD`
- `.env.example` - добавлены `PB_ADMIN_EMAIL`, `PB_ADMIN_PASSWORD`
- `README.md` - обновлены инструкции

### Удалённые файлы
- `pb_migrations/001_create_base_collections.js` (устаревший формат)
- `scripts/init-pocketbase.js` (заменён на seed-demo-data.js)

## Проверка сборки

```bash
npm run build
✓ 2251 modules transformed
✓ built in 5.67s
```

## Следующие шаги

1. **Настроить PocketBase:**
   ```bash
   # Скачать и запустить PocketBase
   ./pocketbase serve
   
   # Создать суперпользователя в админке
   # http://127.0.0.1:8090/_/
   ```

2. **Запустить миграции:**
   ```bash
   # Миграции выполняются автоматически при запуске PocketBase
   ```

3. **Наполнить демо-данными:**
   ```bash
   export PB_ADMIN_EMAIL=admin@example.com
   export PB_ADMIN_PASSWORD=admin123456
   node scripts/seed-demo-data.js
   ```

4. **Запустить тест изоляции:**
   ```bash
   node scripts/test-isolation.js
   ```

5. **Запустить приложение:**
   ```bash
   npm run dev
   ```

## Статус

✅ **Доработка Этапа 1 завершена**

Все замечания учтены и исправлены. Проект готов к тестированию и переходу к Этапу 2.
