export interface Property {
  id: string;
  name: string;
  address: string;
  type: 'apartment' | 'house' | 'commercial' | 'room';
  area: number;
  rooms: number;
  notes: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  email: string;
  userId?: string; // связь с пользователем
}

export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  deposit: number;
  status: 'active' | 'expired' | 'terminated';
  notes: string;
  createdAt: string;
}

export interface MeterReading {
  id: string;
  propertyId: string;
  type: 'water_cold' | 'water_hot' | 'electricity' | 'gas';
  previousValue: number;
  currentValue: number;
  date: string;
  tariff: number;
  totalAmount: number;
}

export interface Reminder {
  id: string;
  type: 'meter_reading' | 'payment' | 'contract_expiry';
  propertyId: string;
  title: string;
  description: string;
  dueDate: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface UtilityRates {
  water_cold: number;
  water_hot: number;
  electricity: number;
  gas: number;
}

export interface User {
  id: string;
  login: string;
  password: string;
  role: 'admin' | 'tenant';
  tenantId?: string; // для арендаторов — связь с Tenant
  name: string;
  createdAt: string;
}
