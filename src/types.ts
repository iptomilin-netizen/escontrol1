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
  ownerId: string; // ID собственника
  startDate: string;
  endDate: string;
  rentAmount: number;
  deposit: number;
  status: 'draft' | 'pending_signatures' | 'signed' | 'terminated';
  notes: string;
  createdAt: string;
  
  // Паспортные данные арендатора
  tenantPassport?: {
    fullName: string;
    series: string;
    number: string;
    issuedBy: string;
    issueDate: string;
    registrationAddress: string;
    birthDate?: string;
    photo?: string; // base64 фото паспорта
  };
  
  // Паспортные данные собственника
  ownerPassport?: {
    fullName: string;
    series: string;
    number: string;
    issuedBy: string;
    issueDate: string;
    registrationAddress: string;
    birthDate?: string;
    photo?: string;
  };
  
  // Условия договора (редактируемые)
  contractTerms?: string[];
  
  // Подписи
  tenantSignature?: string; // base64 подписи арендатора
  ownerSignature?: string; // base64 подписи собственника
  tenantSignedAt?: string;
  ownerSignedAt?: string;
  signedAt?: string; // дата когда обе стороны подписали
  
  templateId?: string; // ID использованного шаблона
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
  type: 'meter_reading' | 'payment' | 'contract_expiry' | 'sign_contract';
  propertyId: string;
  contractId?: string;
  title: string;
  description: string;
  dueDate: string;
  isCompleted: boolean;
  createdAt: string;
  targetUserId?: string; // для кого уведомление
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
  role: 'admin' | 'tenant' | 'owner';
  tenantId?: string; // для арендаторов — связь с Tenant
  ownerId?: string; // для собственников — связь с Owner
  name: string;
  createdAt: string;
}

export interface Owner {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  passportSeries?: string;
  passportNumber?: string;
  passportIssuedBy?: string;
  passportDate?: string;
  passportPhoto?: string; // base64 или URL
  registrationAddress?: string;
  userId?: string;
  createdAt: string;
}

export interface ManagementContract {
  id: string;
  ownerId: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  commissionPercent: number; // процент комиссии управляющего
  fixedFee?: number; // фиксированная плата за управление
  responsibilities: string[]; // обязанности управляющего
  status: 'active' | 'expired' | 'terminated';
  notes: string;
  createdAt: string;
}

export interface ContractTemplate {
  id: string;
  name: string;
  propertyType: 'apartment' | 'house' | 'commercial' | 'room';
  clauses: string[]; // пункты договора
  specialConditions: string[]; // специальные условия
  createdAt: string;
}

export interface PassportData {
  series: string;
  number: string;
  fullName: string;
  birthDate: string;
  issuedBy: string;
  issueDate: string;
  registrationAddress: string;
}
