import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates } from './types';

const STORAGE_KEYS = {
  properties: 'pm_properties',
  tenants: 'pm_tenants',
  contracts: 'pm_contracts',
  meterReadings: 'pm_meter_readings',
  reminders: 'pm_reminders',
  utilityRates: 'pm_utility_rates',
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
