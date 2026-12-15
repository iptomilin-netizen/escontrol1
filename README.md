# ESControl - Система управления арендой недвижимости

Система для управления долгосрочной арендой недвижимости с ролями: менеджер, собственник, арендатор.

## Технологии

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: PocketBase v0.43
- **База данных**: SQLite (встроена в PocketBase)
- **Авторизация**: PocketBase Auth (email + пароль)

## Установка и запуск

### 1. Установка зависимостей

```bash
npm install
```

### 2. Установка PocketBase

Скачайте PocketBase для вашей ОС с официального сайта:
https://pocketbase.io/docs/

Распакуйте в любую директорию.

### 3. Запуск PocketBase

```bash
# Linux/Mac
./pocketbase serve

# Windows
pocketbase.exe serve
```

PocketBase запустится на `http://127.0.0.1:8090`

### 4. Настройка переменных окружения

Создайте файл `.env.local` в корне проекта:

```env
VITE_PB_URL=http://127.0.0.1:8090
```

### 5. Инициализация базы данных

Откройте админку PocketBase: `http://127.0.0.1:8090/_/`

Создайте первого суперпользователя (email + пароль).

Миграции выполняются автоматически при запуске PocketBase. Все коллекции и правила доступа создаются из файлов в `pb_migrations/`:

- `1700000001_create_base_collections.js` - owners, tenants, objects
- `1700000002_create_contracts_collections.js` - owner_contracts, leases, lease_passports, lease_signatures, handover_acts, handover_items, contract_templates
- `1700000003_create_meters_and_reminders.js` - meters, meter_readings, utility_tariffs, utility_fixed, reminders
- `1700000004_extend_users_collection.js` - расширение auth-коллекции users

### 6. Наполнение демо-данными

Установите переменные окружения для суперпользователя:

```bash
export PB_ADMIN_EMAIL=your_admin_email
export PB_ADMIN_PASSWORD=your_admin_password
```

Запустите скрипт наполнения демо-данными:

```bash
node scripts/seed-demo-data.js
```

Скрипт создаст тестовых пользователей:
- Менеджер: manager@example.com / manager123
- Собственник 1: owner1@example.com / owner123
- Собственник 2: owner2@example.com / owner123
- Арендатор 1: tenant1@example.com / tenant123
- Арендатор 2: tenant2@example.com / tenant123

### 7. Тестирование изоляции данных

Запустите тест изоляции:

```bash
node scripts/test-isolation.js
```

Тест проверяет:
- Собственник A не видит объекты собственника B
- Жилец видит только свои договоры
- Жилец не имеет доступа к объектам
- Жилец видит только свои показания счётчиков
- Жилец видит только свои напоминания

### 8. Запуск приложения

```bash
npm run dev
```

Приложение откроется на `http://localhost:5173`

Войдите с учётными данными менеджера.

## Миграция данных из localStorage

Если у вас есть данные в старой версии (localStorage):

1. Войдите как менеджер
2. Перейдите в раздел "Импорт данных"
3. Нажмите "Экспорт в JSON" для создания резервной копии
4. Включите "Тестовый прогон" для проверки
5. Нажмите "Запустить тестовый прогон"
6. Проверьте отчёт
7. Отключите "Тестовый прогон"
8. Нажмите "Начать импорт"

**Важно:** После импорта связи между объектами (owner, tenant, property) могут требовать ручного маппинга ID.

## Структура проекта

```
escontrol1/
├── src/
│   ├── components/       # Компоненты UI
│   ├── lib/             # Утилиты и клиенты
│   │   └── pb.ts        # PocketBase клиент
│   ├── store.ts         # Слой данных (работа с PocketBase)
│   ├── types.ts         # TypeScript типы
│   ├── App.tsx          # Главный компонент
│   └── main.tsx         # Точка входа
├── scripts/
│   └── init-pocketbase.js  # Скрипт инициализации БД
├── pb_migrations/       # Миграции PocketBase
├── pb_hooks/            # Хуки PocketBase
├── .env.local           # Переменные окружения (не в git)
└── package.json
```

## Роли пользователей

### Менеджер (manager)
- Полный доступ ко всем данным
- Управление объектами, собственниками, арендаторами
- Создание и подписание договоров
- Просмотр всех напоминаний и показаний

### Собственник (owner)
- Просмотр своих объектов
- Просмотр договоров по своим объектам
- Подписание договоров
- Просмотр показаний счётчиков
- Получение напоминаний

### Арендатор (tenant)
- Просмотр своего договора
- Подписание договора
- Передача показаний счётчиков
- Просмотр начислений
- Получение напоминаний

## Безопасность

- Все пароли хешируются PocketBase (bcrypt)
- Правила доступа (RLS) на уровне базы данных
- Файлы (подписи, фото) хранятся в protected файлах
- ПДн не хранятся в localStorage
- Все суммы хранятся в копейках (целые числа)

## Разработка

```bash
# Запуск dev-сервера
npm run dev

# Сборка для продакшена
npm run build

# Проверка типов
npm run typecheck
```

## Лицензия

Проект в разработке.
