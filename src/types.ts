export interface Property {
  id: string;
  name: string;
  address: string;
  type: 'apartment' | 'house' | 'commercial' | 'room';
  area: number;
  rooms: number;
  ownerId: string; // привязка к собственнику
  dealType: 'managed' | 'one_time';
  notes: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  ownerId: string;
  objectId: string;
  status: 'new' | 'in_progress' | 'converted' | 'lost';
  source?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  notes?: string;
  expectedRentKop?: number;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  email: string;
  userId?: string;
  pdnConsent?: boolean; // согласие на обработку ПДн
  pdnConsentDate?: string;
}

export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  deposit: number;
  status: 'draft' | 'pending_signatures' | 'signed' | 'terminated';
  notes: string;
  createdAt: string;
  
  // Паспортные данные
  tenantPassport?: {
    series: string;
    number: string;
    issuedBy: string;
    issueDate: string;
    registrationAddress: string;
    birthDate?: string;
    photo?: string;
  };
  
  ownerPassport?: {
    series: string;
    number: string;
    issuedBy: string;
    issueDate: string;
    registrationAddress: string;
    birthDate?: string;
    photo?: string;
  };
  
  // Согласие на обработку ПДн
  tenantPdnConsent?: boolean;
  tenantPdnConsentDate?: string;
  ownerPdnConsent?: boolean;
  ownerPdnConsentDate?: string;
  
  // Условия договора
  contractTerms?: string[];
  
  // Подписи
  tenantSignature?: string;
  ownerSignature?: string;
  tenantSignedAt?: string;
  ownerSignedAt?: string;
  signedAt?: string;
  
  // Продление
  renewalTenantConfirmed?: boolean;
  renewalOwnerConfirmed?: boolean;
  
  // Акт приема-передачи
  handoverAct?: HandoverAct;
  
  templateId?: string;
}

export interface HandoverAct {
  id: string;
  contractId: string;
  date: string;
  items: HandoverItem[];
  notes: string;
  tenantSignature?: string;
  ownerSignature?: string;
  createdAt: string;
}

export interface HandoverItem {
  id: string;
  name: string;
  category: 'furniture' | 'appliances' | 'other';
  checked: boolean;
  condition?: string; // комментарий о состоянии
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
  type: 'meter_reading' | 'payment' | 'contract_expiry' | 'sign_contract' | 'pdn_consent';
  propertyId: string;
  contractId?: string;
  title: string;
  description: string;
  dueDate: string;
  isCompleted: boolean;
  createdAt: string;
  targetUserId?: string;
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
  role: 'manager' | 'tenant' | 'owner';
  tenantId?: string;
  ownerId?: string;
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
  passportPhoto?: string;
  registrationAddress?: string;
  userId?: string;
  pdnConsent?: boolean;
  pdnConsentDate?: string;
  createdAt: string;
}

export interface ManagementContract {
  id: string;
  ownerId: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  commissionPercent: number; // индивидуально для объекта
  fixedFee?: number;
  responsibilities: string[];
  status: 'active' | 'expired' | 'terminated';
  notes: string;
  createdAt: string;
}

export interface ContractTemplate {
  id: string;
  name: string;
  propertyType: 'apartment' | 'house' | 'commercial' | 'room';
  clauses: string[];
  specialConditions: string[];
  createdAt: string;
}
