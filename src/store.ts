import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate } from './types';

const STORAGE_KEYS = {
  properties: 'pm_properties',
  tenants: 'pm_tenants',
  contracts: 'pm_contracts',
  meterReadings: 'pm_meter_readings',
  reminders: 'pm_reminders',
  utilityRates: 'pm_utility_rates',
  users: 'pm_users',
  currentUser: 'pm_current_user',
  owners: 'pm_owners',
  managementContracts: 'pm_management_contracts',
  contractTemplates: 'pm_contract_templates',
};

function getItem<T>(key: string, defaultValue: T): T {
  const item = localStorage.getItem(key);
  if (item) {
    return JSON.parse(item);
  }
  return defaultValue;
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Properties
export const getProperties = (): Property[] => getItem(STORAGE_KEYS.properties, []);
export const saveProperties = (properties: Property[]) => setItem(STORAGE_KEYS.properties, properties);

// Tenants
export const getTenants = (): Tenant[] => getItem(STORAGE_KEYS.tenants, []);
export const saveTenants = (tenants: Tenant[]) => setItem(STORAGE_KEYS.tenants, tenants);

// Contracts
export const getContracts = (): Contract[] => getItem(STORAGE_KEYS.contracts, []);
export const saveContracts = (contracts: Contract[]) => setItem(STORAGE_KEYS.contracts, contracts);

// Meter Readings
export const getMeterReadings = (): MeterReading[] => getItem(STORAGE_KEYS.meterReadings, []);
export const saveMeterReadings = (readings: MeterReading[]) => setItem(STORAGE_KEYS.meterReadings, readings);

// Reminders
export const getReminders = (): Reminder[] => getItem(STORAGE_KEYS.reminders, []);
export const saveReminders = (reminders: Reminder[]) => setItem(STORAGE_KEYS.reminders, reminders);

// Utility Rates
export const getUtilityRates = (): UtilityRates => getItem(STORAGE_KEYS.utilityRates, {
  water_cold: 45.50,
  water_hot: 220.00,
  electricity: 7.50,
  gas: 7.80,
});
export const saveUtilityRates = (rates: UtilityRates) => setItem(STORAGE_KEYS.utilityRates, rates);

// Users
export const getUsers = (): User[] => {
  const users = getItem<User[]>(STORAGE_KEYS.users, []);
  // Создаём админа по умолчанию, если пользователей нет
  if (users.length === 0) {
    const defaultAdmin: User = {
      id: 'admin-001',
      login: 'admin',
      password: 'admin',
      role: 'admin',
      name: 'Администратор',
      createdAt: new Date().toISOString(),
    };
    setItem(STORAGE_KEYS.users, [defaultAdmin]);
    return [defaultAdmin];
  }
  return users;
};
export const saveUsers = (users: User[]) => setItem(STORAGE_KEYS.users, users);

// Current user session
export const getCurrentUser = (): User | null => getItem<User | null>(STORAGE_KEYS.currentUser, null);
export const setCurrentUser = (user: User | null) => {
  if (user) {
    setItem(STORAGE_KEYS.currentUser, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.currentUser);
  }
};

// Owners
export const getOwners = (): Owner[] => getItem(STORAGE_KEYS.owners, []);
export const saveOwners = (owners: Owner[]) => setItem(STORAGE_KEYS.owners, owners);

// Management Contracts
export const getManagementContracts = (): ManagementContract[] => getItem(STORAGE_KEYS.managementContracts, []);
export const saveManagementContracts = (contracts: ManagementContract[]) => setItem(STORAGE_KEYS.managementContracts, contracts);

// Contract Templates
export const getContractTemplates = (): ContractTemplate[] => {
  const templates = getItem<ContractTemplate[]>(STORAGE_KEYS.contractTemplates, []);
  if (templates.length === 0) {
    // Создаём шаблоны по умолчанию
    const defaultTemplates: ContractTemplate[] = [
      {
        id: 'template-apartment',
        name: 'Договор аренды квартиры',
        propertyType: 'apartment',
        clauses: [
          'Предмет договора: Арендодатель передаёт, а Арендатор принимает во временное пользование жилое помещение (квартиру)',
          'Срок аренды устанавливается с даты подписания договора',
          'Арендная плата вносится ежемесячно до 5 числа каждого месяца',
          'Арендатор обязан содержать помещение в чистоте и порядке',
          'Запрещается перепланировка помещения без письменного согласия Арендодателя',
          'Арендатор несёт ответственность за сохранность имущества',
          'Договор может быть расторгнут с уведомлением за 30 дней',
        ],
        specialConditions: [
          'Запрещено содержание домашних животных без согласования',
          'Запрещено курение в помещении',
          'Арендатор оплачивает коммунальные услуги по счётчикам',
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'template-house',
        name: 'Договор аренды дома',
        propertyType: 'house',
        clauses: [
          'Предмет договора: Арендодатель передаёт во временное пользование жилой дом с земельным участком',
          'Арендатор обязан поддерживать в надлежащем состоянии дом и прилегающую территорию',
          'Арендатор несёт расходы по содержанию земельного участка',
          'Запрещено строительство новых построек без согласия Арендодателя',
          'Арендатор обязан обеспечивать безопасность имущества',
          'Договор может быть расторгнут с уведомлением за 60 дней',
        ],
        specialConditions: [
          'Арендатор самостоятельно оплачивает вывоз мусора',
          'Арендатор обязан следить за состоянием коммуникаций',
          'Зимняя уборка снега осуществляется Арендатором',
          'Уход за газоном и растениями — обязанность Арендатора',
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'template-commercial',
        name: 'Договор аренды коммерческой недвижимости',
        propertyType: 'commercial',
        clauses: [
          'Предмет договора: Передача нежилого помещения для коммерческого использования',
          'Арендатор обязан использовать помещение по назначению',
          'Арендная плата включает НДС (если применимо)',
          'Арендатор обязан получить все необходимые разрешения и лицензии',
          'Запрещено изменение целевого назначения помещения',
          'Арендатор несёт ответственность за соблюдение санитарных и пожарных норм',
          'Договор может быть расторгнут с уведомлением за 90 дней',
        ],
        specialConditions: [
          'Арендатор самостоятельно получает все разрешения на деятельность',
          'Реклама на фасаде согласовывается с Арендодателем',
          'Режим работы определяется Арендатором самостоятельно',
          'Арендатор обязан застраховать свою деятельность',
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'template-room',
        name: 'Договор аренды комнаты',
        propertyType: 'room',
        clauses: [
          'Предмет договора: Передача во временное пользование отдельной комнаты в квартире',
          'Места общего пользования (кухня, санузел) используются совместно с другими жильцами',
          'Арендатор обязан соблюдать правила общежития и тишину с 23:00 до 7:00',
          'Арендная плата вносится авансом за каждый месяц',
          'Арендатор несёт ответственность за свои личные вещи',
          'Договор может быть расторгнут с уведомлением за 14 дней',
        ],
        specialConditions: [
          'Запрещено приглашать гостей на ночёвку без согласования',
          'Курение запрещено на всей территории квартиры',
          'Арендатор обязан участвовать в уборке мест общего пользования',
        ],
        createdAt: new Date().toISOString(),
      },
    ];
    setItem(STORAGE_KEYS.contractTemplates, defaultTemplates);
    return defaultTemplates;
  }
  return templates;
};
export const saveContractTemplates = (templates: ContractTemplate[]) => setItem(STORAGE_KEYS.contractTemplates, templates);
