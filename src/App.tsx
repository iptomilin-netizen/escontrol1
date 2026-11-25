import React, { useState } from 'react';
import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as store from './store';
import { 
  Building2, FileText, Gauge, Bell, Plus, Edit2, Trash2, 
  CheckCircle, XCircle, Home, TrendingUp, AlertTriangle,
  Calendar, Phone, Mail, ChevronRight, Save, X, Droplets, Zap, Flame
} from 'lucide-react';
import { format, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';
import { ru } from 'date-fns/locale';

// ============ SIDEBAR ============
function Sidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  const menuItems = [
    { id: 'dashboard', label: 'Обзор', icon: Home },
    { id: 'properties', label: 'Объекты', icon: Building2 },
    { id: 'contracts', label: 'Договоры', icon: FileText },
    { id: 'meters', label: 'Счётчики', icon: Gauge },
    { id: 'reminders', label: 'Напоминания', icon: Bell },
    { id: 'settings', label: 'Тарифы', icon: TrendingUp },
  ];

  return (
    <aside className="w-64 bg-slate-800 text-white min-h-screen p-4 flex flex-col">
      <div className="flex items-center gap-2 mb-8 px-2">
        <Building2 className="w-8 h-8 text-blue-400" />
        <h1 className="text-xl font-bold">Управление</h1>
      </div>
      <nav className="flex-1">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 transition-colors ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-300 hover:bg-slate-700'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="text-xs text-slate-500 px-2 mt-4">
        v1.0 • Управление недвижимостью
      </div>
    </aside>
  );
}

// ============ DASHBOARD ============
function Dashboard({ properties, contracts, reminders, meterReadings }: {
  properties: Property[];
  contracts: Contract[];
  reminders: Reminder[];
  meterReadings: MeterReading[];
}) {
  const activeContracts = contracts.filter(c => c.status === 'active');
  const upcomingReminders = reminders.filter(r => !r.isCompleted).sort((a, b) => 
    new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  ).slice(0, 5);
  
  const totalRent = activeContracts.reduce((sum, c) => sum + c.rentAmount, 0);
  const totalUtilities = meterReadings.reduce((sum, r) => sum + r.totalAmount, 0);
  
  const expiringContracts = contracts.filter(c => {
    if (c.status !== 'active') return false;
    const daysLeft = differenceInDays(new Date(c.endDate), new Date());
    return daysLeft <= 30 && daysLeft >= 0;
  });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Обзор</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Building2} label="Объектов" value={properties.length} color="blue" />
        <StatCard icon={FileText} label="Активных договоров" value={activeContracts.length} color="green" />
        <StatCard icon={TrendingUp} label="Доход/мес" value={`${totalRent.toLocaleString()} ₽`} color="purple" />
        <StatCard icon={AlertTriangle} label="Истекают скоро" value={expiringContracts.length} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Reminders */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-500" />
            Ближайшие напоминания
          </h3>
          {upcomingReminders.length === 0 ? (
            <p className="text-slate-500">Нет активных напоминаний</p>
          ) : (
            <div className="space-y-3">
              {upcomingReminders.map(reminder => (
                <div key={reminder.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    reminder.type === 'payment' ? 'bg-green-500' :
                    reminder.type === 'meter_reading' ? 'bg-blue-500' : 'bg-orange-500'
                  }`} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{reminder.title}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(reminder.dueDate), 'd MMMM yyyy', { locale: ru })}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    reminder.type === 'payment' ? 'bg-green-100 text-green-700' :
                    reminder.type === 'meter_reading' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {reminder.type === 'payment' ? 'Оплата' : 
                     reminder.type === 'meter_reading' ? 'Показания' : 'Договор'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expiring Contracts */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-orange-500" />
            Истекающие договоры
          </h3>
          {expiringContracts.length === 0 ? (
            <p className="text-slate-500">Нет договоров, истекающих в ближайшие 30 дней</p>
          ) : (
            <div className="space-y-3">
              {expiringContracts.map(contract => (
                <div key={contract.id} className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Договор #{contract.id.slice(0, 6)}</p>
                    <p className="text-xs text-slate-500">
                      Истекает {format(new Date(contract.endDate), 'd MMMM yyyy', { locale: ru })}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                    {differenceInDays(new Date(contract.endDate), new Date())} дн.
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };
  
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <div className="flex items-center gap-3">
        <div className={`p-3 rounded-lg ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}

// ============ PROPERTIES ============
function PropertiesTab({ properties, setProperties, tenants, contracts }: {
  properties: Property[];
  setProperties: (p: Property[]) => void;
  tenants: Tenant[];
  contracts: Contract[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [form, setForm] = useState<Partial<Property>>({
    name: '', address: '', type: 'apartment', area: 0, rooms: 1, notes: ''
  });

  const handleSubmit = () => {
    if (!form.name || !form.address) return;
    
    if (editingProperty) {
      const updated = properties.map(p => p.id === editingProperty.id ? { ...p, ...form } as Property : p);
      setProperties(updated);
    } else {
      const newProperty: Property = {
        id: uuidv4(),
        name: form.name!,
        address: form.address!,
        type: form.type as Property['type'],
        area: form.area || 0,
        rooms: form.rooms || 1,
        notes: form.notes || '',
        createdAt: new Date().toISOString(),
      };
      setProperties([...properties, newProperty]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, notes: '' });
    setShowForm(false);
    setEditingProperty(null);
  };

  const handleEdit = (property: Property) => {
    setForm(property);
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Удалить объект?')) {
      setProperties(properties.filter(p => p.id !== id));
    }
  };

  const getPropertyContract = (propertyId: string) => {
    return contracts.find(c => c.propertyId === propertyId && c.status === 'active');
  };

  const getPropertyTenant = (tenantId: string) => {
    return tenants.find(t => t.id === tenantId);
  };

  const typeLabels: Record<string, string> = {
    apartment: 'Квартира',
    house: 'Дом',
    commercial: 'Коммерция',
    room: 'Комната',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Объекты недвижимости</h2>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Добавить объект
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingProperty ? 'Редактировать объект' : 'Новый объект'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Название *</label>
              <input
                type="text"
                value={form.name || ''}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Например: Квартира на Ленина 45"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Адрес *</label>
              <input
                type="text"
                value={form.address || ''}
                onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Город, улица, дом, квартира"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тип</label>
              <select
                value={form.type || 'apartment'}
                onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="apartment">Квартира</option>
                <option value="house">Дом</option>
                <option value="commercial">Коммерция</option>
                <option value="room">Комната</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Площадь (м²)</label>
              <input
                type="number"
                value={form.area || ''}
                onChange={e => setForm({ ...form, area: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Комнат</label>
              <input
                type="number"
                value={form.rooms || ''}
                onChange={e => setForm({ ...form, rooms: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Заметки</label>
              <input
                type="text"
                value={form.notes || ''}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Дополнительная информация"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={resetForm} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(property => {
          const contract = getPropertyContract(property.id);
          const tenant = contract ? getPropertyTenant(contract.tenantId) : null;
          
          return (
            <div key={property.id} className="bg-white rounded-xl shadow p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{property.name}</h3>
                  <p className="text-sm text-slate-500">{property.address}</p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                  {typeLabels[property.type]}
                </span>
              </div>
              <div className="text-sm text-slate-600 space-y-1 mb-3">
                <p>Площадь: {property.area} м² • Комнат: {property.rooms}</p>
                {tenant && (
                  <p className="flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {tenant.name} • {contract?.rentAmount.toLocaleString()} ₽/мес
                  </p>
                )}
                {!contract && (
                  <p className="text-orange-500 text-xs">Свободно</p>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(property)} className="p-2 text-slate-400 hover:text-blue-600 transition">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(property.id)} className="p-2 text-slate-400 hover:text-red-600 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {properties.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет добавленных объектов</p>
          <p className="text-sm">Нажмите "Добавить объект" чтобы начать</p>
        </div>
      )}
    </div>
  );
}

// ============ CONTRACTS ============
function ContractsTab({ properties, tenants, contracts, setContracts, setTenants, reminders, setReminders }: {
  properties: Property[];
  tenants: Tenant[];
  contracts: Contract[];
  setContracts: (c: Contract[]) => void;
  setTenants: (t: Tenant[]) => void;
  reminders: Reminder[];
  setReminders: (r: Reminder[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [form, setForm] = useState<Partial<Contract>>({
    propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: ''
  });
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [newTenantEmail, setNewTenantEmail] = useState('');

  const handleSubmit = () => {
    if (!form.propertyId || !form.startDate || !form.endDate || !form.rentAmount) return;
    
    let tenantId = form.tenantId;
    
    // Create new tenant if needed
    if (!tenantId && newTenantName) {
      const newTenant: Tenant = {
        id: uuidv4(),
        name: newTenantName,
        phone: newTenantPhone,
        email: newTenantEmail,
      };
      setTenants([...tenants, newTenant]);
      tenantId = newTenant.id;
    }
    
    if (!tenantId) return;

    if (editingContract) {
      const updated = contracts.map(c => 
        c.id === editingContract.id ? { ...c, ...form, tenantId, status: c.status } as Contract : c
      );
      setContracts(updated);
    } else {
      const newContract: Contract = {
        id: uuidv4(),
        propertyId: form.propertyId!,
        tenantId,
        startDate: form.startDate!,
        endDate: form.endDate!,
        rentAmount: form.rentAmount!,
        deposit: form.deposit || 0,
        status: 'active',
        notes: form.notes || '',
        createdAt: new Date().toISOString(),
      };
      setContracts([...contracts, newContract]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: '' });
    setShowForm(false);
    setEditingContract(null);
    setNewTenantName('');
    setNewTenantPhone('');
    setNewTenantEmail('');
  };

  const handleEdit = (contract: Contract) => {
    setForm(contract);
    setEditingContract(contract);
    setShowForm(true);
  };

  const handleTerminate = (id: string) => {
    if (confirm('Расторгнуть договор?')) {
      const updated = contracts.map(c => c.id === id ? { ...c, status: 'terminated' as const } : c);
      setContracts(updated);
    }
  };

  const handleRenew = (contract: Contract) => {
    const newEndDate = new Date(contract.endDate);
    newEndDate.setFullYear(newEndDate.getFullYear() + 1);
    
    const renewed: Contract = {
      ...contract,
      id: uuidv4(),
      startDate: contract.endDate,
      endDate: newEndDate.toISOString().split('T')[0],
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    
    const updated = contracts.map(c => c.id === contract.id ? { ...c, status: 'expired' as const } : c);
    setContracts([...updated, renewed]);
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const getTenant = (id: string) => tenants.find(t => t.id === id);

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    expired: 'bg-slate-100 text-slate-600',
    terminated: 'bg-red-100 text-red-700',
  };

  const statusLabels: Record<string, string> = {
    active: 'Активный',
    expired: 'Истёк',
    terminated: 'Расторгнут',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Договоры аренды</h2>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Новый договор
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingContract ? 'Редактировать договор' : 'Новый договор аренды'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select
                value={form.propertyId || ''}
                onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Выберите объект</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {p.address}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Арендатор</label>
              <select
                value={form.tenantId || ''}
                onChange={e => setForm({ ...form, tenantId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">— Выберите или создайте нового —</option>
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.phone})</option>
                ))}
              </select>
            </div>
            {!form.tenantId && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Имя арендатора *</label>
                  <input
                    type="text"
                    value={newTenantName}
                    onChange={e => setNewTenantName(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="ФИО арендатора"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Телефон</label>
                  <input
                    type="text"
                    value={newTenantPhone}
                    onChange={e => setNewTenantPhone(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={newTenantEmail}
                    onChange={e => setNewTenantEmail(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="email@example.com"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Дата начала *</label>
              <input
                type="date"
                value={form.startDate || ''}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата окончания *</label>
              <input
                type="date"
                value={form.endDate || ''}
                onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Арендная плата (₽/мес) *</label>
              <input
                type="number"
                value={form.rentAmount || ''}
                onChange={e => setForm({ ...form, rentAmount: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Залог (₽)</label>
              <input
                type="number"
                value={form.deposit || ''}
                onChange={e => setForm({ ...form, deposit: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Заметки</label>
              <input
                type="text"
                value={form.notes || ''}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Дополнительные условия"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Подписать договор
            </button>
            <button onClick={resetForm} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {contracts.map(contract => {
          const property = getProperty(contract.propertyId);
          const tenant = getTenant(contract.tenantId);
          const daysLeft = differenceInDays(new Date(contract.endDate), new Date());
          
          return (
            <div key={contract.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">
                      {property?.name || 'Объект удалён'}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${statusColors[contract.status]}`}>
                      {statusLabels[contract.status]}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-slate-600">
                    <div>
                      <p className="text-slate-400">Арендатор</p>
                      <p className="flex items-center gap-1">
                        {tenant?.name || 'Неизвестен'}
                        {tenant?.phone && <span className="text-xs text-slate-400">({tenant.phone})</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Период</p>
                      <p>
                        {format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Платеж</p>
                      <p className="font-semibold">{contract.rentAmount.toLocaleString()} ₽/мес</p>
                      {contract.deposit > 0 && <p className="text-xs text-slate-400">Залог: {contract.deposit.toLocaleString()} ₽</p>}
                    </div>
                  </div>
                  {contract.status === 'active' && daysLeft <= 30 && daysLeft >= 0 && (
                    <div className="mt-2 flex items-center gap-1 text-orange-600 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      Истекает через {daysLeft} дн.
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  {contract.status === 'active' && (
                    <>
                      <button 
                        onClick={() => handleRenew(contract)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        title="Продлить договор"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleEdit(contract)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition"
                        title="Редактировать"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleTerminate(contract.id)}
                        className="p-2 text-slate-400 hover:text-red-600 transition"
                        title="Расторгнуть"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {contracts.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет договоров</p>
          <p className="text-sm">Нажмите "Новый договор" чтобы создать первый</p>
        </div>
      )}
    </div>
  );
}

// ============ METERS ============
function MetersTab({ properties, meterReadings, setMeterReadings, utilityRates }: {
  properties: Property[];
  meterReadings: MeterReading[];
  setMeterReadings: (r: MeterReading[]) => void;
  utilityRates: UtilityRates;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<MeterReading>>({
    propertyId: '', type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold
  });

  const meterTypeLabels: Record<string, string> = {
    water_cold: 'Холодная вода',
    water_hot: 'Горячая вода',
    electricity: 'Электричество',
    gas: 'Газ',
  };

  const meterTypeUnits: Record<string, string> = {
    water_cold: 'м³',
    water_hot: 'м³',
    electricity: 'кВт·ч',
    gas: 'м³',
  };

  const meterTypeIcons: Record<string, any> = {
    water_cold: Droplets,
    water_hot: Droplets,
    electricity: Zap,
    gas: Flame,
  };

  const handleTypeChange = (type: string) => {
    setForm({ 
      ...form, 
      type: type as MeterReading['type'], 
      tariff: utilityRates[type as keyof UtilityRates] 
    });
  };

  const handleSubmit = () => {
    if (!form.propertyId || !form.currentValue) return;
    
    const consumption = (form.currentValue || 0) - (form.previousValue || 0);
    const totalAmount = consumption * (form.tariff || 0);
    
    const newReading: MeterReading = {
      id: uuidv4(),
      propertyId: form.propertyId!,
      type: form.type as MeterReading['type'],
      previousValue: form.previousValue || 0,
      currentValue: form.currentValue!,
      date: new Date().toISOString().split('T')[0],
      tariff: form.tariff || 0,
      totalAmount,
    };
    
    setMeterReadings([...meterReadings, newReading]);
    setForm({ propertyId: '', type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
    setShowForm(false);
  };

  const getLastReading = (propertyId: string, type: string) => {
    const readings = meterReadings
      .filter(r => r.propertyId === propertyId && r.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return readings.length > 0 ? readings[0] : null;
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);

  // Group readings by property
  const readingsByProperty: Record<string, MeterReading[]> = {};
  meterReadings.forEach(r => {
    if (!readingsByProperty[r.propertyId]) readingsByProperty[r.propertyId] = [];
    readingsByProperty[r.propertyId].push(r);
  });

  const totalThisMonth = meterReadings
    .filter(r => {
      const now = new Date();
      const date = new Date(r.date);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((sum, r) => sum + r.totalAmount, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Показания счётчиков</h2>
          <p className="text-sm text-slate-500">Расход за текущий месяц: <span className="font-semibold text-blue-600">{totalThisMonth.toLocaleString()} ₽</span></p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Передать показания
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Новые показания</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select
                value={form.propertyId || ''}
                onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Выберите объект</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тип счётчика *</label>
              <select
                value={form.type || 'water_cold'}
                onChange={e => handleTypeChange(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="water_cold">Холодная вода</option>
                <option value="water_hot">Горячая вода</option>
                <option value="electricity">Электричество</option>
                <option value="gas">Газ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Предыдущее показание ({form.type ? meterTypeUnits[form.type] : ''})
              </label>
              <input
                type="number"
                value={form.previousValue || ''}
                onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0"
              />
              {form.propertyId && form.type && (
                <p className="text-xs text-slate-400 mt-1">
                  Последнее: {getLastReading(form.propertyId, form.type)?.currentValue || 'Нет данных'}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Текущее показание ({form.type ? meterTypeUnits[form.type] : ''}) *
              </label>
              <input
                type="number"
                value={form.currentValue || ''}
                onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тариф (₽)</label>
              <input
                type="number"
                step="0.01"
                value={form.tariff || ''}
                onChange={e => setForm({ ...form, tariff: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Расчёт</label>
              <div className="border rounded-lg px-3 py-2 bg-slate-50">
                <p className="text-sm">
                  Расход: <span className="font-semibold">{((form.currentValue || 0) - (form.previousValue || 0)).toFixed(2)} {form.type ? meterTypeUnits[form.type] : ''}</span>
                </p>
                <p className="text-sm">
                  Сумма: <span className="font-semibold text-blue-600">
                    {(((form.currentValue || 0) - (form.previousValue || 0)) * (form.tariff || 0)).toLocaleString()} ₽
                  </span>
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить показания
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      {/* Readings by property */}
      {Object.entries(readingsByProperty).map(([propertyId, readings]) => (
        <div key={propertyId} className="bg-white rounded-xl shadow p-5 mb-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            {getProperty(propertyId)?.name || 'Удалённый объект'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-2 pr-4">Дата</th>
                  <th className="pb-2 pr-4">Тип</th>
                  <th className="pb-2 pr-4">Пред.</th>
                  <th className="pb-2 pr-4">Текущ.</th>
                  <th className="pb-2 pr-4">Расход</th>
                  <th className="pb-2 pr-4">Тариф</th>
                  <th className="pb-2">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {readings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(reading => {
                  const Icon = meterTypeIcons[reading.type];
                  return (
                    <tr key={reading.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4">{format(new Date(reading.date), 'd MMM yyyy', { locale: ru })}</td>
                      <td className="py-2 pr-4">
                        <span className="flex items-center gap-1">
                          <Icon className="w-3 h-3" />
                          {meterTypeLabels[reading.type]}
                        </span>
                      </td>
                      <td className="py-2 pr-4">{reading.previousValue}</td>
                      <td className="py-2 pr-4">{reading.currentValue}</td>
                      <td className="py-2 pr-4">{(reading.currentValue - reading.previousValue).toFixed(2)} {meterTypeUnits[reading.type]}</td>
                      <td className="py-2 pr-4">{reading.tariff} ₽</td>
                      <td className="py-2 font-semibold">{reading.totalAmount.toLocaleString()} ₽</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {meterReadings.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Gauge className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет показаний</p>
          <p className="text-sm">Нажмите "Передать показания" чтобы добавить</p>
        </div>
      )}
    </div>
  );
}

// ============ REMINDERS ============
function RemindersTab({ properties, reminders, setReminders, contracts }: {
  properties: Property[];
  reminders: Reminder[];
  setReminders: (r: Reminder[]) => void;
  contracts: Contract[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const [form, setForm] = useState<Partial<Reminder>>({
    type: 'meter_reading',
    propertyId: '',
    title: '',
    description: '',
    dueDate: '',
  });

  const handleSubmit = () => {
    if (!form.title || !form.dueDate || !form.propertyId) return;
    
    const newReminder: Reminder = {
      id: uuidv4(),
      type: form.type as Reminder['type'],
      propertyId: form.propertyId!,
      title: form.title!,
      description: form.description || '',
      dueDate: form.dueDate!,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    
    setReminders([...reminders, newReminder]);
    setForm({ type: 'meter_reading', propertyId: '', title: '', description: '', dueDate: '' });
    setShowForm(false);
  };

  const toggleComplete = (id: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r);
    setReminders(updated);
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const generateAutoReminders = () => {
    const newReminders: Reminder[] = [];
    const today = new Date();
    
    // Contract expiry reminders
    contracts.filter(c => c.status === 'active').forEach(contract => {
      const daysLeft = differenceInDays(new Date(contract.endDate), today);
      if (daysLeft <= 30 && daysLeft >= 0) {
        const exists = reminders.some(r => r.type === 'contract_expiry' && r.propertyId === contract.propertyId && !r.isCompleted);
        if (!exists) {
          newReminders.push({
            id: uuidv4(),
            type: 'contract_expiry',
            propertyId: contract.propertyId,
            title: `Договор истекает через ${daysLeft} дн.`,
            description: 'Необходимо продлить договор аренды',
            dueDate: contract.endDate,
            isCompleted: false,
            createdAt: new Date().toISOString(),
          });
        }
      }
    });

    // Monthly meter reading reminder (25th of month)
    properties.forEach(property => {
      const exists = reminders.some(r => 
        r.type === 'meter_reading' && 
        r.propertyId === property.id && 
        !r.isCompleted &&
        new Date(r.dueDate).getMonth() === today.getMonth()
      );
      if (!exists) {
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 25);
        if (isAfter(today, dueDate)) {
          dueDate.setMonth(dueDate.getMonth() + 1);
        }
        newReminders.push({
          id: uuidv4(),
          type: 'meter_reading',
          propertyId: property.id,
          title: `Передать показания — ${property.name}`,
          description: 'Необходимо передать показания счётчиков до 25 числа',
          dueDate: dueDate.toISOString().split('T')[0],
          isCompleted: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    // Payment reminder (1st of month)
    contracts.filter(c => c.status === 'active').forEach(contract => {
      const exists = reminders.some(r => 
        r.type === 'payment' && 
        r.propertyId === contract.propertyId && 
        !r.isCompleted &&
        new Date(r.dueDate).getMonth() === today.getMonth()
      );
      if (!exists) {
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 5);
        if (isAfter(today, dueDate)) {
          dueDate.setMonth(dueDate.getMonth() + 1);
        }
        newReminders.push({
          id: uuidv4(),
          type: 'payment',
          propertyId: contract.propertyId,
          title: `Оплата аренды — ${properties.find(p => p.id === contract.propertyId)?.name}`,
          description: `Ожидается оплата ${contract.rentAmount.toLocaleString()} ₽`,
          dueDate: dueDate.toISOString().split('T')[0],
          isCompleted: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    if (newReminders.length > 0) {
      setReminders([...reminders, ...newReminders]);
    }
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);

  const filteredReminders = reminders
    .filter(r => {
      if (filter === 'active') return !r.isCompleted;
      if (filter === 'completed') return r.isCompleted;
      return true;
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const typeLabels: Record<string, string> = {
    meter_reading: 'Показания',
    payment: 'Оплата',
    contract_expiry: 'Договор',
  };

  const typeColors: Record<string, string> = {
    meter_reading: 'bg-blue-100 text-blue-700',
    payment: 'bg-green-100 text-green-700',
    contract_expiry: 'bg-orange-100 text-orange-700',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Напоминания</h2>
        <div className="flex gap-2">
          <button
            onClick={generateAutoReminders}
            className="flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-200 transition"
          >
            <Bell className="w-4 h-4" /> Создать автоматически
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" /> Новое напоминание
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        {[
          { id: 'active', label: 'Активные' },
          { id: 'completed', label: 'Выполненные' },
          { id: 'all', label: 'Все' },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as any)}
            className={`px-4 py-2 rounded-lg text-sm transition ${
              filter === f.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Новое напоминание</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Тип</label>
              <select
                value={form.type || 'meter_reading'}
                onChange={e => setForm({ ...form, type: e.target.value as Reminder['type'] })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="meter_reading">Передача показаний</option>
                <option value="payment">Оплата аренды</option>
                <option value="contract_expiry">Окончание договора</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select
                value={form.propertyId || ''}
                onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Выберите объект</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Заголовок *</label>
              <input
                type="text"
                value={form.title || ''}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Например: Передать показания воды"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата *</label>
              <input
                type="date"
                value={form.dueDate || ''}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Описание</label>
              <input
                type="text"
                value={form.description || ''}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Дополнительная информация"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Создать
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredReminders.map(reminder => {
          const daysUntil = differenceInDays(new Date(reminder.dueDate), new Date());
          const isOverdue = daysUntil < 0 && !reminder.isCompleted;
          
          return (
            <div key={reminder.id} className={`bg-white rounded-xl shadow p-4 flex items-center gap-4 ${
              isOverdue ? 'border-l-4 border-red-500' : reminder.isCompleted ? 'opacity-60' : ''
            }`}>
              <button
                onClick={() => toggleComplete(reminder.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                  reminder.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-blue-500'
                }`}
              >
                {reminder.isCompleted && <CheckCircle className="w-4 h-4" />}
              </button>
              <div className="flex-1">
                <p className={`font-medium ${reminder.isCompleted ? 'line-through text-slate-400' : ''}`}>
                  {reminder.title}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[reminder.type]}`}>
                    {typeLabels[reminder.type]}
                  </span>
                  <span className="text-xs text-slate-400">
                    {getProperty(reminder.propertyId)?.name}
                  </span>
                  {reminder.description && (
                    <span className="text-xs text-slate-400">{reminder.description}</span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${
                  isOverdue ? 'text-red-600' : daysUntil <= 3 ? 'text-orange-600' : 'text-slate-600'
                }`}>
                  {format(new Date(reminder.dueDate), 'd MMM', { locale: ru })}
                </p>
                {!reminder.isCompleted && (
                  <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>
                    {isOverdue ? `Просрочено на ${Math.abs(daysUntil)} дн.` : daysUntil === 0 ? 'Сегодня' : `через ${daysUntil} дн.`}
                  </p>
                )}
              </div>
              <button
                onClick={() => deleteReminder(reminder.id)}
                className="p-2 text-slate-400 hover:text-red-600 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {filteredReminders.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет напоминаний</p>
          <p className="text-sm">Создайте напоминание вручную или автоматически</p>
        </div>
      )}
    </div>
  );
}

// ============ SETTINGS (Utility Rates) ============
function SettingsTab({ utilityRates, setUtilityRates }: {
  utilityRates: UtilityRates;
  setUtilityRates: (r: UtilityRates) => void;
}) {
  const [rates, setRates] = useState(utilityRates);

  const handleSave = () => {
    setUtilityRates(rates);
    alert('Тарифы сохранены!');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Тарифы на коммунальные услуги</h2>
      
      <div className="bg-white rounded-xl shadow p-6 max-w-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" />
              Холодная вода (₽/м³)
            </label>
            <input
              type="number"
              step="0.01"
              value={rates.water_cold}
              onChange={e => setRates({ ...rates, water_cold: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-red-500" />
              Горячая вода (₽/м³)
            </label>
            <input
              type="number"
              step="0.01"
              value={rates.water_hot}
              onChange={e => setRates({ ...rates, water_hot: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              Электричество (₽/кВт·ч)
            </label>
            <input
              type="number"
              step="0.01"
              value={rates.electricity}
              onChange={e => setRates({ ...rates, electricity: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Газ (₽/м³)
            </label>
            <input
              type="number"
              step="0.01"
              value={rates.gas}
              onChange={e => setRates({ ...rates, gas: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
        <button
          onClick={handleSave}
          className="mt-6 flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Save className="w-4 h-4" /> Сохранить тарифы
        </button>
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [properties, setPropertiesState] = useState<Property[]>([]);
  const [tenants, setTenantsState] = useState<Tenant[]>([]);
  const [contracts, setContractsState] = useState<Contract[]>([]);
  const [meterReadings, setMeterReadingsState] = useState<MeterReading[]>([]);
  const [reminders, setRemindersState] = useState<Reminder[]>([]);
  const [utilityRates, setUtilityRatesState] = useState<UtilityRates>({
    water_cold: 45.50,
    water_hot: 220.00,
    electricity: 7.50,
    gas: 7.80,
  });

  // Load from localStorage
  React.useEffect(() => {
    setPropertiesState(store.getProperties());
    setTenantsState(store.getTenants());
    setContractsState(store.getContracts());
    setMeterReadingsState(store.getMeterReadings());
    setRemindersState(store.getReminders());
    setUtilityRatesState(store.getUtilityRates());
  }, []);

  // Save helpers
  const setProperties = (p: Property[]) => {
    setPropertiesState(p);
    store.saveProperties(p);
  };
  const setTenants = (t: Tenant[]) => {
    setTenantsState(t);
    store.saveTenants(t);
  };
  const setContracts = (c: Contract[]) => {
    setContractsState(c);
    store.saveContracts(c);
  };
  const setMeterReadings = (r: MeterReading[]) => {
    setMeterReadingsState(r);
    store.saveMeterReadings(r);
  };
  const setReminders = (r: Reminder[]) => {
    setRemindersState(r);
    store.saveReminders(r);
  };
  const setUtilityRates = (r: UtilityRates) => {
    setUtilityRatesState(r);
    store.saveUtilityRates(r);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard properties={properties} contracts={contracts} reminders={reminders} meterReadings={meterReadings} />;
      case 'properties':
        return <PropertiesTab properties={properties} setProperties={setProperties} tenants={tenants} contracts={contracts} />;
      case 'contracts':
        return <ContractsTab properties={properties} tenants={tenants} contracts={contracts} setContracts={setContracts} setTenants={setTenants} reminders={reminders} setReminders={setReminders} />;
      case 'meters':
        return <MetersTab properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
      case 'reminders':
        return <RemindersTab properties={properties} reminders={reminders} setReminders={setReminders} contracts={contracts} />;
      case 'settings':
        return <SettingsTab utilityRates={utilityRates} setUtilityRates={setUtilityRates} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8">
        {renderContent()}
      </main>
    </div>
  );
}
