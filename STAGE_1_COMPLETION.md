# Доработка Этапа 1: Переход на PocketBase

## Дата
2026-03-21

## Статус
✅ **Завершено**

## Выполненные задачи

### 1. Миграции в формате PocketBase 0.43

Созданы 4 миграции с правильным синтаксисом:

- **1700000001_create_base_collections.js**
  - Коллекции: `owners`, `tenants`, `objects`
  - Формат: `migrate((app) => {...}, (app) => {...})`
  - Использование: `new Collection({ fields: [...] })`
  - Правила доступа заданы программно

- **1700000002_create_contracts_collections.js**
  - Коллекции: `owner_contracts`, `tariff_versions`, `leases`, `lease_rate_versions`, `lease_passports`, `lease_signatures`, `handover_acts`, `handover_items`, `contract_templates`
  - Связи через реальные ID коллекций
  - Защищённые файловые поля для подписей

- **1700000003_create_meters_and_reminders.js**
  - Коллекции: `meters`, `meter_readings`, `utility_tariffs`, `utility_fixed`, `reminders`
  - Связь с auth-коллекцией `_pb_users_auth`
  - Поле `previous_value` в `meter_readings`

- **1700000004_extend_users_collection.js**
  - Расширение auth-коллекции `_pb_users_auth`
  - Добавление полей: `role`, `owner`, `tenant`, `full_name`
  - Отключение публичной регистрации

### 2. Правила доступа (RLS)

Все правила заданы программно в миграциях:

| Коллекция | List/View Rule | Create/Update Rule |
|-----------|----------------|-------------------|
| `owners` | `@request.auth.role = "manager" \|\| id = @request.auth.owner` | `@request.auth.role = "manager"` |
| `objects` | `@request.auth.role = "manager" \|\| owner = @request.auth.owner` | `@request.auth.role = "manager"` |
| `leases` | `@request.auth.role = "manager" \|\| owner = @request.auth.owner \|\| tenant = @request.auth.tenant` | `@request.auth.role = "manager"` |
| `meter_readings` | `@request.auth.role = "manager" \|\| owner = @request.auth.owner \|\| tenant = @request.auth.tenant` | `@request.auth.role = "manager" \|\| tenant = @request.auth.tenant` |
| `reminders` | `@request.auth.role = "manager" \|\| owner = @request.auth.owner \|\| target_user = @request.auth.id` | `@request.auth.role = "manager"` |

### 3. Слой записи: точечные операции

Переписан `src/store.ts`:

**Добавлены функции:**
- `createProperty()`, `updateProperty()`, `deleteProperty()`
- `createTenant()`, `updateTenant()`, `deleteTenant()`
- `createContract()`, `updateContract()`, `deleteContract()`
- `createMeterReading()`, `updateMeterReading()`, `deleteMeterReading()`
- `createReminder()`, `updateReminder()`, `deleteReminder()`
- `createUser()`, `updateUser()`, `deleteUser()`
- `createOwner()`, `updateOwner()`, `deleteOwner()`
- `createManagementContract()`, `updateManagementContract()`, `deleteManagementContract()`
- `createContractTemplate()`, `updateContractTemplate()`, `deleteContractTemplate()`

**Удалены функции:**
- `saveProperties()`, `saveTenants()`, `saveContracts()`, `saveMeterReadings()`, `saveReminders()`, `saveUsers()`, `saveOwners()`, `saveManagementContracts()`, `saveContractTemplates()`

**Wrapper-функции в App.tsx:**
- `setProperties()`, `setTenants()`, `setContracts()`, `setMeterReadings()`, `setReminders()`, `setUsers()`, `setOwners()`, `setManagementContracts()`, `setContractTemplates()`
- Автоматически определяют создание/обновление/удаление
- Вызывают точечные операции из store

### 4. Скрипт наполнения демо-данными

Создан `scripts/seed-demo-data.js`:

**Требует переменные окружения:**
```bash
PB_ADMIN_EMAIL=admin@example.com
PB_ADMIN_PASSWORD=admin123456
```

**Создаёт тестовых пользователей:**
- Менеджер: `manager@example.com` / `manager123`
- Собственник 1: `owner1@example.com` / `owner123`
- Собственник 2: `owner2@example.com` / `owner123`
- Арендатор 1: `tenant1@example.com` / `tenant123`
- Арендатор 2: `tenant2@example.com` / `tenant123`

**Создаёт демо-данные:**
- 2 собственников с паспортными данными
- 3 объекта недвижимости
- 2 арендатора
- 2 договора аренды (один подписан, один ожидает подписи)
- 3 счётчика
- 3 показания счётчиков
- 4 тарифа ЖКУ
- 2 напоминания
- 4 шаблона договоров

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

**Ожидаемый результат:**
```
✅ ТЕСТ ИЗОЛЯЦИИ ПРОЙДЕН
Результаты: 6 пройдено, 0 провалено
```

### 6. Обновлённая документация

**README.md:**
- Инструкции по миграциям (автоматическое выполнение)
- Настройка переменных окружения для суперпользователя
- Запуск `seed-demo-data.js`
- Запуск `test-isolation.js`
- Учётные данные тестовых пользователей

## Проверка сборки

```bash
npm run build
✓ 2251 modules transformed
✓ built in 5.58s
```

## Файлы

### Новые файлы
- `pb_migrations/1700000001_create_base_collections.js`
- `pb_migrations/1700000002_create_contracts_collections.js`
- `pb_migrations/1700000003_create_meters_and_reminders.js`
- `pb_migrations/1700000004_extend_users_collection.js`
- `scripts/seed-demo-data.js`
- `scripts/test-isolation.js`
- `REPORT_STAGE_1_REVISION.md`

### Изменённые файлы
- `src/store.ts` - точечные операции вместо перебора массивов
- `src/App.tsx` - wrapper-функции для совместимости
- `.env.local` - добавлены `PB_ADMIN_EMAIL`, `PB_ADMIN_PASSWORD`
- `.env.example` - добавлены `PB_ADMIN_EMAIL`, `PB_ADMIN_PASSWORD`
- `README.md` - обновлены инструкции

### Удалённые файлы
- `pb_migrations/001_create_base_collections.js` (устаревший формат)
- `scripts/init-pocketbase.js` (заменён на seed-demo-data.js)

## Инструкции по запуску

### 1. Запуск PocketBase

```bash
./pocketbase serve
```

### 2. Создание суперпользователя

Откройте `http://127.0.0.1:8090/_/` и создайте первого суперпользователя.

### 3. Наполнение демо-данными

```bash
export PB_ADMIN_EMAIL=admin@example.com
export PB_ADMIN_PASSWORD=admin123456
node scripts/seed-demo-data.js
```

### 4. Запуск теста изоляции

```bash
node scripts/test-isolation.js
```

### 5. Запуск приложения

```bash
npm run dev
```

Войдите как менеджер: `manager@example.com` / `manager123`

## Следующие шаги

Этап 1 завершён. Готов к переходу к Этапу 2 (финансовое ядро).

**Не переходить к Этапу 2 без подтверждения заказчика!**
