import pb from './lib/pb';
import type { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate } from './types';

// Кэш данных в памяти
let propertiesCache: Property[] = [];
let tenantsCache: Tenant[] = [];
let contractsCache: Contract[] = [];
let meterReadingsCache: MeterReading[] = [];
let remindersCache: Reminder[] = [];
let utilityRatesCache: UtilityRates = { water_cold: 45.50, water_hot: 220.00, electricity: 7.50, gas: 7.80 };
let usersCache: User[] = [];
let ownersCache: Owner[] = [];
let managementContractsCache: ManagementContract[] = [];
let contractTemplatesCache: ContractTemplate[] = [];
let currentUserCache: User | null = null;

// ============ Properties (objects) ============
export function getProperties(): Property[] {
  return propertiesCache;
}

export async function loadProperties(): Promise<Property[]> {
  const records = await pb.collection('objects').getFullList({ sort: '-created' });
  propertiesCache = records.map(r => ({
    id: r.id,
    name: r.name,
    address: r.address,
    type: r.type,
    area: r.area || 0,
    rooms: r.rooms || 1,
    ownerId: r.owner,
    notes: r.notes || '',
    createdAt: r.created,
  }));
  return propertiesCache;
}

export async function saveProperties(properties: Property[]): Promise<void> {
  propertiesCache = properties;
  for (const p of properties) {
    try {
      await pb.collection('objects').update(p.id, {
        name: p.name,
        address: p.address,
        type: p.type,
        area: p.area,
        rooms: p.rooms,
        owner: p.ownerId,
        notes: p.notes,
      });
    } catch (e) {
      await pb.collection('objects').create({
        name: p.name,
        address: p.address,
        type: p.type,
        area: p.area,
        rooms: p.rooms,
        owner: p.ownerId,
        notes: p.notes,
      });
    }
  }
}

// ============ Tenants ============
export function getTenants(): Tenant[] {
  return tenantsCache;
}

export async function loadTenants(): Promise<Tenant[]> {
  const records = await pb.collection('tenants').getFullList({ sort: '-created' });
  tenantsCache = records.map(r => ({
    id: r.id,
    name: r.full_name,
    phone: r.phone || '',
    email: r.email || '',
    userId: r.user_id,
    pdnConsent: !!r.pdn_consent_at,
    pdnConsentDate: r.pdn_consent_at,
  }));
  return tenantsCache;
}

export async function saveTenants(tenants: Tenant[]): Promise<void> {
  tenantsCache = tenants;
  for (const t of tenants) {
    try {
      await pb.collection('tenants').update(t.id, {
        full_name: t.name,
        phone: t.phone,
        email: t.email,
        user_id: t.userId,
        pdn_consent_at: t.pdnConsentDate,
      });
    } catch (e) {
      await pb.collection('tenants').create({
        full_name: t.name,
        phone: t.phone,
        email: t.email,
        user_id: t.userId,
        pdn_consent_at: t.pdnConsentDate,
      });
    }
  }
}

// ============ Contracts (leases) ============
export function getContracts(): Contract[] {
  return contractsCache;
}

export async function loadContracts(): Promise<Contract[]> {
  const records = await pb.collection('leases').getFullList({ sort: '-created' });
  contractsCache = records.map(r => ({
    id: r.id,
    propertyId: r.object,
    tenantId: r.tenant,
    ownerId: r.owner,
    startDate: r.start_date,
    endDate: r.end_date,
    rentAmount: Math.round((r.rent_rate_kop || 0) / 100),
    deposit: Math.round((r.deposit_kop || 0) / 100),
    status: r.status,
    notes: r.notes || '',
    createdAt: r.created,
    contractTerms: r.terms || [],
    tenantPdnConsent: !!r.tenant_pdn_consent,
    tenantPdnConsentDate: r.tenant_pdn_consent_date,
    ownerPdnConsent: !!r.owner_pdn_consent,
    ownerPdnConsentDate: r.owner_pdn_consent_date,
    renewalTenantConfirmed: !!r.renewal_tenant_confirmed,
    renewalOwnerConfirmed: !!r.renewal_owner_confirmed,
    templateId: r.template_id,
  }));
  return contractsCache;
}

export async function saveContracts(contracts: Contract[]): Promise<void> {
  contractsCache = contracts;
  for (const c of contracts) {
    const data = {
      owner: c.ownerId,
      object: c.propertyId,
      tenant: c.tenantId,
      start_date: c.startDate,
      end_date: c.endDate,
      rent_rate_kop: Math.round(c.rentAmount * 100),
      deposit_kop: Math.round(c.deposit * 100),
      status: c.status,
      notes: c.notes,
      terms: c.contractTerms,
      tenant_pdn_consent: c.tenantPdnConsent,
      tenant_pdn_consent_date: c.tenantPdnConsentDate,
      owner_pdn_consent: c.ownerPdnConsent,
      owner_pdn_consent_date: c.ownerPdnConsentDate,
      renewal_tenant_confirmed: c.renewalTenantConfirmed,
      renewal_owner_confirmed: c.renewalOwnerConfirmed,
      template_id: c.templateId,
    };
    try {
      await pb.collection('leases').update(c.id, data);
    } catch (e) {
      await pb.collection('leases').create(data);
    }
  }
}

// ============ Meter Readings ============
export function getMeterReadings(): MeterReading[] {
  return meterReadingsCache;
}

export async function loadMeterReadings(): Promise<MeterReading[]> {
  const records = await pb.collection('meter_readings').getFullList({ sort: '-period' });
  meterReadingsCache = records.map(r => ({
    id: r.id,
    propertyId: r.object,
    type: r.type,
    previousValue: r.previous_value || 0,
    currentValue: r.value,
    date: r.period,
    tariff: Math.round((r.tariff_kop || 0) / 100),
    totalAmount: Math.round((r.total_kop || 0) / 100),
  }));
  return meterReadingsCache;
}

export async function saveMeterReadings(readings: MeterReading[]): Promise<void> {
  meterReadingsCache = readings;
  for (const r of readings) {
    try {
      await pb.collection('meter_readings').update(r.id, {
        object: r.propertyId,
        type: r.type,
        previous_value: r.previousValue,
        value: r.currentValue,
        period: r.date,
        tariff_kop: Math.round(r.tariff * 100),
        total_kop: Math.round(r.totalAmount * 100),
      });
    } catch (e) {
      await pb.collection('meter_readings').create({
        object: r.propertyId,
        type: r.type,
        previous_value: r.previousValue,
        value: r.currentValue,
        period: r.date,
        tariff_kop: Math.round(r.tariff * 100),
        total_kop: Math.round(r.totalAmount * 100),
      });
    }
  }
}

// ============ Reminders ============
export function getReminders(): Reminder[] {
  return remindersCache;
}

export async function loadReminders(): Promise<Reminder[]> {
  const records = await pb.collection('reminders').getFullList({ sort: 'due_date' });
  remindersCache = records.map(r => ({
    id: r.id,
    type: r.type,
    propertyId: r.object,
    contractId: r.lease,
    title: r.title,
    description: r.description || '',
    dueDate: r.due_date,
    isCompleted: !!r.is_completed,
    createdAt: r.created,
    targetUserId: r.target_user,
  }));
  return remindersCache;
}

export async function saveReminders(reminders: Reminder[]): Promise<void> {
  remindersCache = reminders;
  for (const r of reminders) {
    try {
      await pb.collection('reminders').update(r.id, {
        type: r.type,
        object: r.propertyId,
        lease: r.contractId,
        title: r.title,
        description: r.description,
        due_date: r.dueDate,
        is_completed: r.isCompleted,
        target_user: r.targetUserId,
      });
    } catch (e) {
      await pb.collection('reminders').create({
        type: r.type,
        object: r.propertyId,
        lease: r.contractId,
        title: r.title,
        description: r.description,
        due_date: r.dueDate,
        is_completed: r.isCompleted,
        target_user: r.targetUserId,
      });
    }
  }
}

// ============ Utility Rates ============
export function getUtilityRates(): UtilityRates {
  return utilityRatesCache;
}

export async function loadUtilityRates(): Promise<UtilityRates> {
  try {
    const records = await pb.collection('utility_tariffs').getFullList({ sort: '-valid_from' });
    const latest = records.reduce((acc, r) => {
      if (!acc[r.service] || new Date(r.valid_from) > new Date(acc[r.service].valid_from)) {
        acc[r.service] = r;
      }
      return acc;
    }, {} as Record<string, any>);

    utilityRatesCache = {
      water_cold: latest.water_cold ? Math.round(latest.water_cold.rate_kop / 100) : 45.50,
      water_hot: latest.water_hot ? Math.round(latest.water_hot.rate_kop / 100) : 220.00,
      electricity: latest.electricity ? Math.round(latest.electricity.rate_kop / 100) : 7.50,
      gas: latest.gas ? Math.round(latest.gas.rate_kop / 100) : 7.80,
    };
  } catch (e) {
    utilityRatesCache = { water_cold: 45.50, water_hot: 220.00, electricity: 7.50, gas: 7.80 };
  }
  return utilityRatesCache;
}

export async function saveUtilityRates(rates: UtilityRates): Promise<void> {
  utilityRatesCache = rates;
  const services = [
    { service: 'water_cold', rate: rates.water_cold },
    { service: 'water_hot', rate: rates.water_hot },
    { service: 'electricity', rate: rates.electricity },
    { service: 'gas', rate: rates.gas },
  ];

  for (const s of services) {
    await pb.collection('utility_tariffs').create({
      service: s.service,
      rate_kop: Math.round(s.rate * 100),
      valid_from: new Date().toISOString().split('T')[0],
    });
  }
}

// ============ Users ============
export function getUsers(): User[] {
  return usersCache;
}

export async function loadUsers(): Promise<User[]> {
  try {
    const records = await pb.collection('users').getFullList({ sort: '-created' });
    usersCache = records.map(r => ({
      id: r.id,
      login: r.email,
      password: '',
      role: r.role,
      tenantId: r.tenant,
      ownerId: r.owner,
      name: r.full_name || r.email,
      createdAt: r.created,
    }));
  } catch (e) {
    usersCache = [];
  }
  return usersCache;
}

export async function saveUsers(users: User[]): Promise<void> {
  usersCache = users;
  for (const u of users) {
    try {
      await pb.collection('users').update(u.id, {
        email: u.login,
        role: u.role,
        tenant: u.tenantId,
        owner: u.ownerId,
        full_name: u.name,
      });
    } catch (e) {
      if (u.password) {
        await pb.collection('users').create({
          email: u.login,
          password: u.password,
          passwordConfirm: u.password,
          role: u.role,
          tenant: u.tenantId,
          owner: u.ownerId,
          full_name: u.name,
        });
      }
    }
  }
}

// ============ Owners ============
export function getOwners(): Owner[] {
  return ownersCache;
}

export async function loadOwners(): Promise<Owner[]> {
  const records = await pb.collection('owners').getFullList({ sort: '-created' });
  ownersCache = records.map(r => ({
    id: r.id,
    fullName: r.full_name,
    phone: r.phone || '',
    email: r.email || '',
    passportSeries: r.passport_series || '',
    passportNumber: r.passport_number || '',
    passportIssuedBy: r.passport_issued_by || '',
    passportDate: r.passport_date || '',
    registrationAddress: r.registration_address || '',
    userId: r.user_id,
    pdnConsent: !!r.pdn_consent_at,
    pdnConsentDate: r.pdn_consent_at,
    createdAt: r.created,
  }));
  return ownersCache;
}

export async function saveOwners(owners: Owner[]): Promise<void> {
  ownersCache = owners;
  for (const o of owners) {
    const data = {
      full_name: o.fullName,
      phone: o.phone,
      email: o.email,
      passport_series: o.passportSeries,
      passport_number: o.passportNumber,
      passport_issued_by: o.passportIssuedBy,
      passport_date: o.passportDate,
      registration_address: o.registrationAddress,
      user_id: o.userId,
      pdn_consent_at: o.pdnConsentDate,
    };
    try {
      await pb.collection('owners').update(o.id, data);
    } catch (e) {
      await pb.collection('owners').create(data);
    }
  }
}

// ============ Management Contracts ============
export function getManagementContracts(): ManagementContract[] {
  return managementContractsCache;
}

export async function loadManagementContracts(): Promise<ManagementContract[]> {
  const records = await pb.collection('owner_contracts').getFullList({ sort: '-created' });
  managementContractsCache = records.map(r => ({
    id: r.id,
    ownerId: r.owner,
    propertyId: r.object || '',
    startDate: r.date_from,
    endDate: r.date_to,
    commissionPercent: r.commission_percent || 10,
    fixedFee: r.fixed_fee_kop ? Math.round(r.fixed_fee_kop / 100) : undefined,
    responsibilities: r.responsibilities || [],
    status: r.status,
    notes: r.notes || '',
    createdAt: r.created,
  }));
  return managementContractsCache;
}

export async function saveManagementContracts(contracts: ManagementContract[]): Promise<void> {
  managementContractsCache = contracts;
  for (const c of contracts) {
    const data = {
      owner: c.ownerId,
      object: c.propertyId,
      date_from: c.startDate,
      date_to: c.endDate,
      commission_percent: c.commissionPercent,
      fixed_fee_kop: c.fixedFee ? Math.round(c.fixedFee * 100) : 0,
      responsibilities: c.responsibilities,
      status: c.status,
      notes: c.notes,
    };
    try {
      await pb.collection('owner_contracts').update(c.id, data);
    } catch (e) {
      await pb.collection('owner_contracts').create(data);
    }
  }
}

// ============ Contract Templates ============
export function getContractTemplates(): ContractTemplate[] {
  return contractTemplatesCache;
}

export async function loadContractTemplates(): Promise<ContractTemplate[]> {
  try {
    const records = await pb.collection('contract_templates').getFullList({ sort: '-created' });
    contractTemplatesCache = records.map(r => ({
      id: r.id,
      name: r.name,
      propertyType: r.property_type,
      clauses: r.clauses || [],
      specialConditions: r.special_conditions || [],
      createdAt: r.created,
    }));
  } catch (e) {
    contractTemplatesCache = [];
  }
  return contractTemplatesCache;
}

export async function saveContractTemplates(templates: ContractTemplate[]): Promise<void> {
  contractTemplatesCache = templates;
  for (const t of templates) {
    const data = {
      name: t.name,
      property_type: t.propertyType,
      clauses: t.clauses,
      special_conditions: t.specialConditions,
    };
    try {
      await pb.collection('contract_templates').update(t.id, data);
    } catch (e) {
      await pb.collection('contract_templates').create(data);
    }
  }
}

// ============ Auth ============
export function getCurrentUser(): User | null {
  return currentUserCache;
}

export async function loadCurrentUser(): Promise<User | null> {
  if (!pb.authStore.model) {
    currentUserCache = null;
    return null;
  }
  const u = pb.authStore.model;
  currentUserCache = {
    id: u.id,
    login: u.email,
    password: '',
    role: u.role,
    tenantId: u.tenant,
    ownerId: u.owner,
    name: u.full_name || u.email,
    createdAt: u.created,
  };
  return currentUserCache;
}

export async function setCurrentUser(user: User | null): Promise<void> {
  if (user) {
    currentUserCache = user;
  } else {
    currentUserCache = null;
    pb.authStore.clear();
  }
}

export async function login(email: string, password: string): Promise<User> {
  const authData = await pb.collection('users').authWithPassword(email, password);
  const u = authData.record;
  currentUserCache = {
    id: u.id,
    login: u.email,
    password: '',
    role: u.role,
    tenantId: u.tenant,
    ownerId: u.owner,
    name: u.full_name || u.email,
    createdAt: u.created,
  };
  return currentUserCache;
}

export async function logout(): Promise<void> {
  pb.authStore.clear();
  currentUserCache = null;
}

// ============ Load All Data ============
export async function loadAllData(): Promise<void> {
  await Promise.all([
    loadProperties(),
    loadTenants(),
    loadContracts(),
    loadMeterReadings(),
    loadReminders(),
    loadUtilityRates(),
    loadUsers(),
    loadOwners(),
    loadManagementContracts(),
    loadContractTemplates(),
    loadCurrentUser(),
  ]);
}
