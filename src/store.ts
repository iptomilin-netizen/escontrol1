import pb from './lib/pb';
import type { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate, Lead } from './types';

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
    dealType: r.deal_type || 'managed',
    notes: r.notes || '',
    createdAt: r.created,
  }));
  return propertiesCache;
}

export async function createProperty(property: Omit<Property, 'id' | 'createdAt'>): Promise<Property> {
  const record = await pb.collection('objects').create({
    name: property.name,
    address: property.address,
    type: property.type,
    area: property.area,
    rooms: property.rooms,
    owner: property.ownerId,
    deal_type: property.dealType,
    notes: property.notes,
  });
  
  const newProperty: Property = {
    id: record.id,
    name: record.name,
    address: record.address,
    type: record.type,
    area: record.area || 0,
    rooms: record.rooms || 1,
    ownerId: record.owner,
    dealType: record.deal_type || 'managed',
    notes: record.notes || '',
    createdAt: record.created,
  };
  
  propertiesCache = [...propertiesCache, newProperty];
  return newProperty;
}

export async function updateProperty(id: string, updates: Partial<Property>): Promise<Property> {
  const record = await pb.collection('objects').update(id, {
    name: updates.name,
    address: updates.address,
    type: updates.type,
    area: updates.area,
    rooms: updates.rooms,
    owner: updates.ownerId,
    deal_type: updates.dealType,
    notes: updates.notes,
  });
  
  const updatedProperty: Property = {
    id: record.id,
    name: record.name,
    address: record.address,
    type: record.type,
    area: record.area || 0,
    rooms: record.rooms || 1,
    ownerId: record.owner,
    dealType: record.deal_type || 'managed',
    notes: record.notes || '',
    createdAt: record.created,
  };
  
  propertiesCache = propertiesCache.map(p => p.id === id ? updatedProperty : p);
  return updatedProperty;
}

export async function deleteProperty(id: string): Promise<void> {
  await pb.collection('objects').delete(id);
  propertiesCache = propertiesCache.filter(p => p.id !== id);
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

export async function createTenant(tenant: Omit<Tenant, 'id'>): Promise<Tenant> {
  const record = await pb.collection('tenants').create({
    full_name: tenant.name,
    phone: tenant.phone,
    email: tenant.email,
    user_id: tenant.userId,
    pdn_consent_at: tenant.pdnConsentDate,
  });
  
  const newTenant: Tenant = {
    id: record.id,
    name: record.full_name,
    phone: record.phone || '',
    email: record.email || '',
    userId: record.user_id,
    pdnConsent: !!record.pdn_consent_at,
    pdnConsentDate: record.pdn_consent_at,
  };
  
  tenantsCache = [...tenantsCache, newTenant];
  return newTenant;
}

export async function updateTenant(id: string, updates: Partial<Tenant>): Promise<Tenant> {
  const record = await pb.collection('tenants').update(id, {
    full_name: updates.name,
    phone: updates.phone,
    email: updates.email,
    user_id: updates.userId,
    pdn_consent_at: updates.pdnConsentDate,
  });
  
  const updatedTenant: Tenant = {
    id: record.id,
    name: record.full_name,
    phone: record.phone || '',
    email: record.email || '',
    userId: record.user_id,
    pdnConsent: !!record.pdn_consent_at,
    pdnConsentDate: record.pdn_consent_at,
  };
  
  tenantsCache = tenantsCache.map(t => t.id === id ? updatedTenant : t);
  return updatedTenant;
}

export async function deleteTenant(id: string): Promise<void> {
  await pb.collection('tenants').delete(id);
  tenantsCache = tenantsCache.filter(t => t.id !== id);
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

export async function createContract(contract: Omit<Contract, 'id' | 'createdAt'>): Promise<Contract> {
  const record = await pb.collection('leases').create({
    owner: contract.ownerId,
    object: contract.propertyId,
    tenant: contract.tenantId,
    start_date: contract.startDate,
    end_date: contract.endDate,
    rent_rate_kop: Math.round(contract.rentAmount * 100),
    deposit_kop: Math.round(contract.deposit * 100),
    status: contract.status,
    notes: contract.notes,
    terms: contract.contractTerms,
    tenant_pdn_consent: contract.tenantPdnConsent,
    tenant_pdn_consent_date: contract.tenantPdnConsentDate,
    owner_pdn_consent: contract.ownerPdnConsent,
    owner_pdn_consent_date: contract.ownerPdnConsentDate,
    renewal_tenant_confirmed: contract.renewalTenantConfirmed,
    renewal_owner_confirmed: contract.renewalOwnerConfirmed,
    template_id: contract.templateId,
  });
  
  const newContract: Contract = {
    id: record.id,
    propertyId: record.object,
    tenantId: record.tenant,
    ownerId: record.owner,
    startDate: record.start_date,
    endDate: record.end_date,
    rentAmount: Math.round((record.rent_rate_kop || 0) / 100),
    deposit: Math.round((record.deposit_kop || 0) / 100),
    status: record.status,
    notes: record.notes || '',
    createdAt: record.created,
    contractTerms: record.terms || [],
    tenantPdnConsent: !!record.tenant_pdn_consent,
    tenantPdnConsentDate: record.tenant_pdn_consent_date,
    ownerPdnConsent: !!record.owner_pdn_consent,
    ownerPdnConsentDate: record.owner_pdn_consent_date,
    renewalTenantConfirmed: !!record.renewal_tenant_confirmed,
    renewalOwnerConfirmed: !!record.renewal_owner_confirmed,
    templateId: record.template_id,
  };
  
  contractsCache = [...contractsCache, newContract];
  return newContract;
}

export async function updateContract(id: string, updates: Partial<Contract>): Promise<Contract> {
  const record = await pb.collection('leases').update(id, {
    owner: updates.ownerId,
    object: updates.propertyId,
    tenant: updates.tenantId,
    start_date: updates.startDate,
    end_date: updates.endDate,
    rent_rate_kop: updates.rentAmount ? Math.round(updates.rentAmount * 100) : undefined,
    deposit_kop: updates.deposit ? Math.round(updates.deposit * 100) : undefined,
    status: updates.status,
    notes: updates.notes,
    terms: updates.contractTerms,
    tenant_pdn_consent: updates.tenantPdnConsent,
    tenant_pdn_consent_date: updates.tenantPdnConsentDate,
    owner_pdn_consent: updates.ownerPdnConsent,
    owner_pdn_consent_date: updates.ownerPdnConsentDate,
    renewal_tenant_confirmed: updates.renewalTenantConfirmed,
    renewal_owner_confirmed: updates.renewalOwnerConfirmed,
    template_id: updates.templateId,
  });
  
  const updatedContract: Contract = {
    id: record.id,
    propertyId: record.object,
    tenantId: record.tenant,
    ownerId: record.owner,
    startDate: record.start_date,
    endDate: record.end_date,
    rentAmount: Math.round((record.rent_rate_kop || 0) / 100),
    deposit: Math.round((record.deposit_kop || 0) / 100),
    status: record.status,
    notes: record.notes || '',
    createdAt: record.created,
    contractTerms: record.terms || [],
    tenantPdnConsent: !!record.tenant_pdn_consent,
    tenantPdnConsentDate: record.tenant_pdn_consent_date,
    ownerPdnConsent: !!record.owner_pdn_consent,
    ownerPdnConsentDate: record.owner_pdn_consent_date,
    renewalTenantConfirmed: !!record.renewal_tenant_confirmed,
    renewalOwnerConfirmed: !!record.renewal_owner_confirmed,
    templateId: record.template_id,
  };
  
  contractsCache = contractsCache.map(c => c.id === id ? updatedContract : c);
  return updatedContract;
}

export async function deleteContract(id: string): Promise<void> {
  await pb.collection('leases').delete(id);
  contractsCache = contractsCache.filter(c => c.id !== id);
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

export async function createMeterReading(reading: Omit<MeterReading, 'id'> & { meterId?: string; leaseId?: string; ownerId?: string; tenantId?: string }): Promise<MeterReading> {
  // Находим meter по object и type, если не указан meterId
  let meterId = reading.meterId;
  if (!meterId && reading.propertyId && reading.type) {
    const meters = await pb.collection('meters').getList(1, 1, {
      filter: `object = "${reading.propertyId}" && type = "${reading.type}"`
    });
    if (meters.items.length > 0) {
      meterId = meters.items[0].id;
    }
  }

  // Находим lease по object и tenant, если не указан leaseId
  let leaseId = reading.leaseId;
  if (!leaseId && reading.propertyId) {
    const leases = await pb.collection('leases').getList(1, 1, {
      filter: `object = "${reading.propertyId}" && status = "signed"`,
      sort: '-created'
    });
    if (leases.items.length > 0) {
      leaseId = leases.items[0].id;
      // Если не указан ownerId и tenantId, берём из lease
      if (!reading.ownerId) reading.ownerId = leases.items[0].owner;
      if (!reading.tenantId) reading.tenantId = leases.items[0].tenant;
    }
  }

  // Если всё ещё нет meterId, создаём новый meter
  if (!meterId && reading.propertyId && reading.ownerId) {
    const newMeter = await pb.collection('meters').create({
      object: reading.propertyId,
      owner: reading.ownerId,
      type: reading.type,
      serial: '',
      multiplier: 1,
    });
    meterId = newMeter.id;
  }

  const record = await pb.collection('meter_readings').create({
    meter: meterId,
    lease: leaseId,
    owner: reading.ownerId,
    tenant: reading.tenantId,
    period: reading.date,
    value: reading.currentValue,
    previous_value: reading.previousValue,
  });
  
  const newReading: MeterReading = {
    id: record.id,
    propertyId: reading.propertyId,
    type: reading.type,
    previousValue: record.previous_value || 0,
    currentValue: record.value,
    date: record.period,
    tariff: reading.tariff,
    totalAmount: reading.totalAmount,
  };
  
  meterReadingsCache = [...meterReadingsCache, newReading];
  return newReading;
}

export async function updateMeterReading(id: string, updates: Partial<MeterReading>): Promise<MeterReading> {
  const record = await pb.collection('meter_readings').update(id, {
    object: updates.propertyId,
    type: updates.type,
    previous_value: updates.previousValue,
    value: updates.currentValue,
    period: updates.date,
    tariff_kop: updates.tariff ? Math.round(updates.tariff * 100) : undefined,
    total_kop: updates.totalAmount ? Math.round(updates.totalAmount * 100) : undefined,
  });
  
  const updatedReading: MeterReading = {
    id: record.id,
    propertyId: record.object,
    type: record.type,
    previousValue: record.previous_value || 0,
    currentValue: record.value,
    date: record.period,
    tariff: Math.round((record.tariff_kop || 0) / 100),
    totalAmount: Math.round((record.total_kop || 0) / 100),
  };
  
  meterReadingsCache = meterReadingsCache.map(r => r.id === id ? updatedReading : r);
  return updatedReading;
}

export async function deleteMeterReading(id: string): Promise<void> {
  await pb.collection('meter_readings').delete(id);
  meterReadingsCache = meterReadingsCache.filter(r => r.id !== id);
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

export async function createReminder(reminder: Omit<Reminder, 'id' | 'createdAt'>): Promise<Reminder> {
  const record = await pb.collection('reminders').create({
    type: reminder.type,
    object: reminder.propertyId,
    lease: reminder.contractId,
    title: reminder.title,
    description: reminder.description,
    due_date: reminder.dueDate,
    is_completed: reminder.isCompleted,
    target_user: reminder.targetUserId,
  });
  
  const newReminder: Reminder = {
    id: record.id,
    type: record.type,
    propertyId: record.object,
    contractId: record.lease,
    title: record.title,
    description: record.description || '',
    dueDate: record.due_date,
    isCompleted: !!record.is_completed,
    createdAt: record.created,
    targetUserId: record.target_user,
  };
  
  remindersCache = [...remindersCache, newReminder];
  return newReminder;
}

export async function updateReminder(id: string, updates: Partial<Reminder>): Promise<Reminder> {
  const record = await pb.collection('reminders').update(id, {
    type: updates.type,
    object: updates.propertyId,
    lease: updates.contractId,
    title: updates.title,
    description: updates.description,
    due_date: updates.dueDate,
    is_completed: updates.isCompleted,
    target_user: updates.targetUserId,
  });
  
  const updatedReminder: Reminder = {
    id: record.id,
    type: record.type,
    propertyId: record.object,
    contractId: record.lease,
    title: record.title,
    description: record.description || '',
    dueDate: record.due_date,
    isCompleted: !!record.is_completed,
    createdAt: record.created,
    targetUserId: record.target_user,
  };
  
  remindersCache = remindersCache.map(r => r.id === id ? updatedReminder : r);
  return updatedReminder;
}

export async function deleteReminder(id: string): Promise<void> {
  await pb.collection('reminders').delete(id);
  remindersCache = remindersCache.filter(r => r.id !== id);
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

export async function createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  const record = await pb.collection('users').create({
    email: user.login,
    password: user.password,
    passwordConfirm: user.password,
    role: user.role,
    tenant: user.tenantId,
    owner: user.ownerId,
    full_name: user.name,
  });
  
  const newUser: User = {
    id: record.id,
    login: record.email,
    password: '',
    role: record.role,
    tenantId: record.tenant,
    ownerId: record.owner,
    name: record.full_name || record.email,
    createdAt: record.created,
  };
  
  usersCache = [...usersCache, newUser];
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  const record = await pb.collection('users').update(id, {
    email: updates.login,
    role: updates.role,
    tenant: updates.tenantId,
    owner: updates.ownerId,
    full_name: updates.name,
  });
  
  const updatedUser: User = {
    id: record.id,
    login: record.email,
    password: '',
    role: record.role,
    tenantId: record.tenant,
    ownerId: record.owner,
    name: record.full_name || record.email,
    createdAt: record.created,
  };
  
  usersCache = usersCache.map(u => u.id === id ? updatedUser : u);
  return updatedUser;
}

export async function deleteUser(id: string): Promise<void> {
  await pb.collection('users').delete(id);
  usersCache = usersCache.filter(u => u.id !== id);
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

export async function createOwner(owner: Omit<Owner, 'id' | 'createdAt'>): Promise<Owner> {
  const record = await pb.collection('owners').create({
    full_name: owner.fullName,
    phone: owner.phone,
    email: owner.email,
    passport_series: owner.passportSeries,
    passport_number: owner.passportNumber,
    passport_issued_by: owner.passportIssuedBy,
    passport_date: owner.passportDate,
    registration_address: owner.registrationAddress,
    user_id: owner.userId,
    pdn_consent_at: owner.pdnConsentDate,
  });
  
  const newOwner: Owner = {
    id: record.id,
    fullName: record.full_name,
    phone: record.phone || '',
    email: record.email || '',
    passportSeries: record.passport_series || '',
    passportNumber: record.passport_number || '',
    passportIssuedBy: record.passport_issued_by || '',
    passportDate: record.passport_date || '',
    registrationAddress: record.registration_address || '',
    userId: record.user_id,
    pdnConsent: !!record.pdn_consent_at,
    pdnConsentDate: record.pdn_consent_at,
    createdAt: record.created,
  };
  
  ownersCache = [...ownersCache, newOwner];
  return newOwner;
}

export async function updateOwner(id: string, updates: Partial<Owner>): Promise<Owner> {
  const record = await pb.collection('owners').update(id, {
    full_name: updates.fullName,
    phone: updates.phone,
    email: updates.email,
    passport_series: updates.passportSeries,
    passport_number: updates.passportNumber,
    passport_issued_by: updates.passportIssuedBy,
    passport_date: updates.passportDate,
    registration_address: updates.registrationAddress,
    user_id: updates.userId,
    pdn_consent_at: updates.pdnConsentDate,
  });
  
  const updatedOwner: Owner = {
    id: record.id,
    fullName: record.full_name,
    phone: record.phone || '',
    email: record.email || '',
    passportSeries: record.passport_series || '',
    passportNumber: record.passport_number || '',
    passportIssuedBy: record.passport_issued_by || '',
    passportDate: record.passport_date || '',
    registrationAddress: record.registration_address || '',
    userId: record.user_id,
    pdnConsent: !!record.pdn_consent_at,
    pdnConsentDate: record.pdn_consent_at,
    createdAt: record.created,
  };
  
  ownersCache = ownersCache.map(o => o.id === id ? updatedOwner : o);
  return updatedOwner;
}

export async function deleteOwner(id: string): Promise<void> {
  await pb.collection('owners').delete(id);
  ownersCache = ownersCache.filter(o => o.id !== id);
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

export async function createManagementContract(contract: Omit<ManagementContract, 'id' | 'createdAt'>): Promise<ManagementContract> {
  const record = await pb.collection('owner_contracts').create({
    owner: contract.ownerId,
    object: contract.propertyId,
    date_from: contract.startDate,
    date_to: contract.endDate,
    commission_percent: contract.commissionPercent,
    fixed_fee_kop: contract.fixedFee ? Math.round(contract.fixedFee * 100) : 0,
    responsibilities: contract.responsibilities,
    status: contract.status,
    notes: contract.notes,
  });
  
  const newContract: ManagementContract = {
    id: record.id,
    ownerId: record.owner,
    propertyId: record.object || '',
    startDate: record.date_from,
    endDate: record.date_to,
    commissionPercent: record.commission_percent || 10,
    fixedFee: record.fixed_fee_kop ? Math.round(record.fixed_fee_kop / 100) : undefined,
    responsibilities: record.responsibilities || [],
    status: record.status,
    notes: record.notes || '',
    createdAt: record.created,
  };
  
  managementContractsCache = [...managementContractsCache, newContract];
  return newContract;
}

export async function updateManagementContract(id: string, updates: Partial<ManagementContract>): Promise<ManagementContract> {
  const record = await pb.collection('owner_contracts').update(id, {
    owner: updates.ownerId,
    object: updates.propertyId,
    date_from: updates.startDate,
    date_to: updates.endDate,
    commission_percent: updates.commissionPercent,
    fixed_fee_kop: updates.fixedFee ? Math.round(updates.fixedFee * 100) : 0,
    responsibilities: updates.responsibilities,
    status: updates.status,
    notes: updates.notes,
  });
  
  const updatedContract: ManagementContract = {
    id: record.id,
    ownerId: record.owner,
    propertyId: record.object || '',
    startDate: record.date_from,
    endDate: record.date_to,
    commissionPercent: record.commission_percent || 10,
    fixedFee: record.fixed_fee_kop ? Math.round(record.fixed_fee_kop / 100) : undefined,
    responsibilities: record.responsibilities || [],
    status: record.status,
    notes: record.notes || '',
    createdAt: record.created,
  };
  
  managementContractsCache = managementContractsCache.map(c => c.id === id ? updatedContract : c);
  return updatedContract;
}

export async function deleteManagementContract(id: string): Promise<void> {
  await pb.collection('owner_contracts').delete(id);
  managementContractsCache = managementContractsCache.filter(c => c.id !== id);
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

export async function createContractTemplate(template: Omit<ContractTemplate, 'id' | 'createdAt'>): Promise<ContractTemplate> {
  const record = await pb.collection('contract_templates').create({
    name: template.name,
    property_type: template.propertyType,
    clauses: template.clauses,
    special_conditions: template.specialConditions,
  });
  
  const newTemplate: ContractTemplate = {
    id: record.id,
    name: record.name,
    propertyType: record.property_type,
    clauses: record.clauses || [],
    specialConditions: record.special_conditions || [],
    createdAt: record.created,
  };
  
  contractTemplatesCache = [...contractTemplatesCache, newTemplate];
  return newTemplate;
}

export async function updateContractTemplate(id: string, updates: Partial<ContractTemplate>): Promise<ContractTemplate> {
  const record = await pb.collection('contract_templates').update(id, {
    name: updates.name,
    property_type: updates.propertyType,
    clauses: updates.clauses,
    special_conditions: updates.specialConditions,
  });
  
  const updatedTemplate: ContractTemplate = {
    id: record.id,
    name: record.name,
    propertyType: record.property_type,
    clauses: record.clauses || [],
    specialConditions: record.special_conditions || [],
    createdAt: record.created,
  };
  
  contractTemplatesCache = contractTemplatesCache.map(t => t.id === id ? updatedTemplate : t);
  return updatedTemplate;
}

export async function deleteContractTemplate(id: string): Promise<void> {
  await pb.collection('contract_templates').delete(id);
  contractTemplatesCache = contractTemplatesCache.filter(t => t.id !== id);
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

// ============ Leads ============
let leadsCache: Lead[] = [];

export function getLeads(): Lead[] {
  return leadsCache;
}

export async function loadLeads(): Promise<Lead[]> {
  const records = await pb.collection('leads').getFullList({ sort: '-created' });
  leadsCache = records.map(r => ({
    id: r.id,
    ownerId: r.owner,
    objectId: r.object,
    status: r.status,
    source: r.source || '',
    contactName: r.contact_name || '',
    contactPhone: r.contact_phone || '',
    contactEmail: r.contact_email || '',
    notes: r.notes || '',
    expectedRentKop: r.expected_rent_kop || 0,
    createdAt: r.created,
  }));
  return leadsCache;
}

export async function createLead(lead: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
  const record = await pb.collection('leads').create({
    owner: lead.ownerId,
    object: lead.objectId,
    status: lead.status,
    source: lead.source,
    contact_name: lead.contactName,
    contact_phone: lead.contactPhone,
    contact_email: lead.contactEmail,
    notes: lead.notes,
    expected_rent_kop: lead.expectedRentKop,
  });
  
  const newLead: Lead = {
    id: record.id,
    ownerId: record.owner,
    objectId: record.object,
    status: record.status,
    source: record.source || '',
    contactName: record.contact_name || '',
    contactPhone: record.contact_phone || '',
    contactEmail: record.contact_email || '',
    notes: record.notes || '',
    expectedRentKop: record.expected_rent_kop || 0,
    createdAt: record.created,
  };
  
  leadsCache = [...leadsCache, newLead];
  return newLead;
}

export async function updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
  const record = await pb.collection('leads').update(id, {
    owner: updates.ownerId,
    object: updates.objectId,
    status: updates.status,
    source: updates.source,
    contact_name: updates.contactName,
    contact_phone: updates.contactPhone,
    contact_email: updates.contactEmail,
    notes: updates.notes,
    expected_rent_kop: updates.expectedRentKop,
  });
  
  const updatedLead: Lead = {
    id: record.id,
    ownerId: record.owner,
    objectId: record.object,
    status: record.status,
    source: record.source || '',
    contactName: record.contact_name || '',
    contactPhone: record.contact_phone || '',
    contactEmail: record.contact_email || '',
    notes: record.notes || '',
    expectedRentKop: record.expected_rent_kop || 0,
    createdAt: record.created,
  };
  
  leadsCache = leadsCache.map(l => l.id === id ? updatedLead : l);
  return updatedLead;
}

export async function deleteLead(id: string): Promise<void> {
  await pb.collection('leads').delete(id);
  leadsCache = leadsCache.filter(l => l.id !== id);
}

// ============ Lease Passports ============
export interface LeasePassport {
  id: string;
  leaseId: string;
  ownerId: string;
  party: 'tenant' | 'owner';
  series: string;
  number: string;
  issuedBy: string;
  issueDate: string;
  registrationAddress: string;
  birthDate?: string;
}

let leasePassportsCache: LeasePassport[] = [];

export function getLeasePassports(): LeasePassport[] {
  return leasePassportsCache;
}

export async function loadLeasePassports(): Promise<LeasePassport[]> {
  const records = await pb.collection('lease_passports').getFullList({ sort: '-created' });
  leasePassportsCache = records.map(r => ({
    id: r.id,
    leaseId: r.lease,
    ownerId: r.owner,
    party: r.party,
    series: r.series || '',
    number: r.number || '',
    issuedBy: r.issued_by || '',
    issueDate: r.issue_date || '',
    registrationAddress: r.registration_address || '',
    birthDate: r.birth_date || '',
  }));
  return leasePassportsCache;
}

export async function createLeasePassport(passport: Omit<LeasePassport, 'id'>): Promise<LeasePassport> {
  const record = await pb.collection('lease_passports').create({
    lease: passport.leaseId,
    owner: passport.ownerId,
    party: passport.party,
    series: passport.series,
    number: passport.number,
    issued_by: passport.issuedBy,
    issue_date: passport.issueDate,
    registration_address: passport.registrationAddress,
    birth_date: passport.birthDate,
  });
  
  const newPassport: LeasePassport = {
    id: record.id,
    leaseId: record.lease,
    ownerId: record.owner,
    party: record.party,
    series: record.series || '',
    number: record.number || '',
    issuedBy: record.issued_by || '',
    issueDate: record.issue_date || '',
    registrationAddress: record.registration_address || '',
    birthDate: record.birth_date || '',
  };
  
  leasePassportsCache = [...leasePassportsCache, newPassport];
  return newPassport;
}

export async function updateLeasePassport(id: string, updates: Partial<LeasePassport>): Promise<LeasePassport> {
  const record = await pb.collection('lease_passports').update(id, {
    lease: updates.leaseId,
    owner: updates.ownerId,
    party: updates.party,
    series: updates.series,
    number: updates.number,
    issued_by: updates.issuedBy,
    issue_date: updates.issueDate,
    registration_address: updates.registrationAddress,
    birth_date: updates.birthDate,
  });
  
  const updatedPassport: LeasePassport = {
    id: record.id,
    leaseId: record.lease,
    ownerId: record.owner,
    party: record.party,
    series: record.series || '',
    number: record.number || '',
    issuedBy: record.issued_by || '',
    issueDate: record.issue_date || '',
    registrationAddress: record.registration_address || '',
    birthDate: record.birth_date || '',
  };
  
  leasePassportsCache = leasePassportsCache.map(p => p.id === id ? updatedPassport : p);
  return updatedPassport;
}

export async function deleteLeasePassport(id: string): Promise<void> {
  await pb.collection('lease_passports').delete(id);
  leasePassportsCache = leasePassportsCache.filter(p => p.id !== id);
}

// ============ Lease Signatures ============
export interface LeaseSignature {
  id: string;
  leaseId: string;
  ownerId: string;
  party: 'tenant' | 'owner';
  image: string; // URL файла
  signedAt: string;
  docHash?: string;
  templateVersion?: string;
}

let leaseSignaturesCache: LeaseSignature[] = [];

export function getLeaseSignatures(): LeaseSignature[] {
  return leaseSignaturesCache;
}

export async function loadLeaseSignatures(): Promise<LeaseSignature[]> {
  const records = await pb.collection('lease_signatures').getFullList({ sort: '-signed_at' });
  
  // Получаем токен для доступа к protected-файлам
  const token = pb.authStore.token;
  
  leaseSignaturesCache = await Promise.all(records.map(async r => {
    let imageUrl = '';
    if (r.image) {
      try {
        // Для protected-файлов нужно использовать токен
        imageUrl = pb.files.getUrl(r, r.image, { token });
      } catch (e) {
        console.error('Ошибка получения URL подписи:', e);
      }
    }
    
    return {
      id: r.id,
      leaseId: r.lease,
      ownerId: r.owner,
      party: r.party,
      image: imageUrl,
      signedAt: r.signed_at,
      docHash: r.doc_hash || '',
      templateVersion: r.template_version || '',
    };
  }));
  
  return leaseSignaturesCache;
}

export async function createLeaseSignature(
  signature: Omit<LeaseSignature, 'id' | 'image'>,
  imageFile: File
): Promise<LeaseSignature> {
  const formData = new FormData();
  formData.append('lease', signature.leaseId);
  formData.append('owner', signature.ownerId);
  formData.append('party', signature.party);
  formData.append('image', imageFile);
  formData.append('signed_at', signature.signedAt);
  if (signature.docHash) formData.append('doc_hash', signature.docHash);
  if (signature.templateVersion) formData.append('template_version', signature.templateVersion);
  
  const record = await pb.collection('lease_signatures').create(formData);
  
  const newSignature: LeaseSignature = {
    id: record.id,
    leaseId: record.lease,
    ownerId: record.owner,
    party: record.party,
    image: record.image ? pb.files.getUrl(record, record.image) : '',
    signedAt: record.signed_at,
    docHash: record.doc_hash || '',
    templateVersion: record.template_version || '',
  };
  
  leaseSignaturesCache = [...leaseSignaturesCache, newSignature];
  return newSignature;
}

export async function deleteLeaseSignature(id: string): Promise<void> {
  await pb.collection('lease_signatures').delete(id);
  leaseSignaturesCache = leaseSignaturesCache.filter(s => s.id !== id);
}

// ============ Handover Acts ============
export interface HandoverAct {
  id: string;
  leaseId: string;
  ownerId: string;
  date: string;
  notes: string;
}

export interface HandoverItem {
  id: string;
  actId: string;
  ownerId: string;
  name: string;
  category: 'furniture' | 'appliances' | 'other';
  checked: boolean;
  condition?: string;
}

let handoverActsCache: HandoverAct[] = [];
let handoverItemsCache: HandoverItem[] = [];

export function getHandoverActs(): HandoverAct[] {
  return handoverActsCache;
}

export function getHandoverItems(): HandoverItem[] {
  return handoverItemsCache;
}

export async function loadHandoverActs(): Promise<HandoverAct[]> {
  const records = await pb.collection('handover_acts').getFullList({ sort: '-date' });
  handoverActsCache = records.map(r => ({
    id: r.id,
    leaseId: r.lease,
    ownerId: r.owner,
    date: r.date,
    notes: r.notes || '',
  }));
  return handoverActsCache;
}

export async function loadHandoverItems(): Promise<HandoverItem[]> {
  const records = await pb.collection('handover_items').getFullList({ sort: '-created' });
  handoverItemsCache = records.map(r => ({
    id: r.id,
    actId: r.act,
    ownerId: r.owner,
    name: r.name,
    category: r.category,
    checked: !!r.checked,
    condition: r.condition || '',
  }));
  return handoverItemsCache;
}

export async function createHandoverAct(act: Omit<HandoverAct, 'id'>): Promise<HandoverAct> {
  const record = await pb.collection('handover_acts').create({
    lease: act.leaseId,
    owner: act.ownerId,
    date: act.date,
    notes: act.notes,
  });
  
  const newAct: HandoverAct = {
    id: record.id,
    leaseId: record.lease,
    ownerId: record.owner,
    date: record.date,
    notes: record.notes || '',
  };
  
  handoverActsCache = [...handoverActsCache, newAct];
  return newAct;
}

export async function updateHandoverAct(id: string, updates: Partial<HandoverAct>): Promise<HandoverAct> {
  const record = await pb.collection('handover_acts').update(id, {
    lease: updates.leaseId,
    owner: updates.ownerId,
    date: updates.date,
    notes: updates.notes,
  });
  
  const updatedAct: HandoverAct = {
    id: record.id,
    leaseId: record.lease,
    ownerId: record.owner,
    date: record.date,
    notes: record.notes || '',
  };
  
  handoverActsCache = handoverActsCache.map(a => a.id === id ? updatedAct : a);
  return updatedAct;
}

export async function deleteHandoverAct(id: string): Promise<void> {
  // Сначала удаляем все предметы этого акта
  const items = handoverItemsCache.filter(i => i.actId === id);
  for (const item of items) {
    await pb.collection('handover_items').delete(item.id);
  }
  handoverItemsCache = handoverItemsCache.filter(i => i.actId !== id);
  
  await pb.collection('handover_acts').delete(id);
  handoverActsCache = handoverActsCache.filter(a => a.id !== id);
}

export async function createHandoverItem(item: Omit<HandoverItem, 'id'>): Promise<HandoverItem> {
  const record = await pb.collection('handover_items').create({
    act: item.actId,
    owner: item.ownerId,
    name: item.name,
    category: item.category,
    checked: item.checked,
    condition: item.condition,
  });
  
  const newItem: HandoverItem = {
    id: record.id,
    actId: record.act,
    ownerId: record.owner,
    name: record.name,
    category: record.category,
    checked: !!record.checked,
    condition: record.condition || '',
  };
  
  handoverItemsCache = [...handoverItemsCache, newItem];
  return newItem;
}

export async function updateHandoverItem(id: string, updates: Partial<HandoverItem>): Promise<HandoverItem> {
  const record = await pb.collection('handover_items').update(id, {
    act: updates.actId,
    owner: updates.ownerId,
    name: updates.name,
    category: updates.category,
    checked: updates.checked,
    condition: updates.condition,
  });
  
  const updatedItem: HandoverItem = {
    id: record.id,
    actId: record.act,
    ownerId: record.owner,
    name: record.name,
    category: record.category,
    checked: !!record.checked,
    condition: record.condition || '',
  };
  
  handoverItemsCache = handoverItemsCache.map(i => i.id === id ? updatedItem : i);
  return updatedItem;
}

export async function deleteHandoverItem(id: string): Promise<void> {
  await pb.collection('handover_items').delete(id);
  handoverItemsCache = handoverItemsCache.filter(i => i.id !== id);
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
    loadLeasePassports(),
    loadLeaseSignatures(),
    loadHandoverActs(),
    loadHandoverItems(),
    loadLeads(),
  ]);
}
