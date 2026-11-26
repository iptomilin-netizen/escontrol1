import React, { useState, useEffect, useRef } from 'react';
import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as store from './store';
import {
  Building2, FileText, Gauge, Bell, Plus, Edit2, Trash2,
  CheckCircle, XCircle, Home, TrendingUp, AlertTriangle,
  Calendar, Phone, Mail, ChevronRight, Save, X, Droplets, Zap, Flame,
  LogOut, User as UserIcon, Users, Shield, Eye, EyeOff, Lock,
  Camera, Upload, CreditCard, FileCheck, Briefcase, Key, Menu
} from 'lucide-react';
import { format, differenceInDays, isAfter } from 'date-fns';
import { ru } from 'date-fns/locale';
import SignaturePad from './SignaturePad';
import { useIsMobile } from './hooks';

// ============ LOGIN PAGE ============
function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = store.getUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (user) {
      store.setCurrentUser(user);
      onLogin(user);
    } else {
      setError('Неверный логин или пароль');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md">
        <div className="text-center mb-6 md:mb-8">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7 md:w-8 md:h-8 text-blue-600" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">Управление недвижимостью</h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Войдите в систему</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Логин</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={login}
                onChange={e => { setLogin(e.target.value); setError(''); }}
                className="w-full border border-slate-300 rounded-lg pl-10 pr-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Введите логин"
                autoFocus
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                className="w-full border border-slate-300 rounded-lg pl-10 pr-10 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Введите пароль"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Войти
          </button>
        </form>

        <div className="mt-6 p-4 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-500 font-medium mb-2">Демо-доступ:</p>
          <div className="space-y-1 text-xs text-slate-600">
            <p><span className="font-medium">Админ:</span> admin / admin</p>
            <p><span className="font-medium">Арендатор:</span> создаётся при подписании договора</p>
            <p><span className="font-medium">Собственник:</span> создаётся администратором</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ ADMIN SIDEBAR ============
function AdminSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
  isMobile: boolean;
  isOpen: boolean;
  onClose: () => void;
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Обзор', icon: Home },
    { id: 'properties', label: 'Объекты', icon: Building2 },
    { id: 'contracts', label: 'Договоры аренды', icon: FileText },
    { id: 'owners', label: 'Собственники', icon: Key },
    { id: 'management', label: 'Управление', icon: Briefcase },
    { id: 'templates', label: 'Шаблоны договоров', icon: FileCheck },
    { id: 'meters', label: 'Счётчики', icon: Gauge },
    { id: 'reminders', label: 'Напоминания', icon: Bell },
    { id: 'users', label: 'Пользователи', icon: Users },
    { id: 'settings', label: 'Тарифы', icon: TrendingUp },
  ];

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    if (isMobile) onClose();
  };

  const sidebarContent = (
    <>
      <div className="flex items-center gap-2 mb-8 px-2">
        <Building2 className="w-8 h-8 text-blue-400" />
        <div>
          <h1 className="text-lg font-bold">Управление</h1>
          <p className="text-xs text-slate-400">Панель администратора</p>
        </div>
        {isMobile && (
          <button onClick={onClose} className="ml-auto p-2 hover:bg-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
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
      <div className="border-t border-slate-700 pt-4 mt-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-400">Администратор</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Выйти</span>
        </button>
      </div>
    </>
  );

  if (isMobile) {
    if (!isOpen) return null;
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
        <aside className="fixed left-0 top-0 bottom-0 w-64 bg-slate-800 text-white p-4 flex flex-col z-50">
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="w-64 bg-slate-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">
      {sidebarContent}
    </aside>
  );
}

// ============ TENANT SIDEBAR ============
function TenantSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
  isMobile: boolean;
  isOpen: boolean;
  onClose: () => void;
}) {
  const menuItems = [
    { id: 'tenant-dashboard', label: 'Мой кабинет', icon: Home },
    { id: 'tenant-contract', label: 'Мой договор', icon: FileText },
    { id: 'tenant-meters', label: 'Показания', icon: Gauge },
    { id: 'tenant-bills', label: 'Начисления', icon: TrendingUp },
    { id: 'tenant-reminders', label: 'Напоминания', icon: Bell },
  ];

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    if (isMobile) onClose();
  };

  const sidebarContent = (
    <>
      <div className="flex items-center gap-2 mb-8 px-2">
        <Home className="w-8 h-8 text-emerald-300" />
        <div>
          <h1 className="text-lg font-bold">Мой дом</h1>
          <p className="text-xs text-emerald-300">Личный кабинет</p>
        </div>
        {isMobile && (
          <button onClick={onClose} className="ml-auto p-2 hover:bg-emerald-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 transition-colors ${
              activeTab === item.id
                ? 'bg-emerald-600 text-white'
                : 'text-emerald-100 hover:bg-emerald-700'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-emerald-700 pt-4 mt-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-xs text-emerald-300">Арендатор</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Выйти</span>
        </button>
      </div>
    </>
  );

  if (isMobile) {
    if (!isOpen) return null;
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
        <aside className="fixed left-0 top-0 bottom-0 w-64 bg-emerald-800 text-white p-4 flex flex-col z-50">
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="w-64 bg-emerald-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">
      {sidebarContent}
    </aside>
  );
}

// ============ OWNER SIDEBAR ============
function OwnerSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
  isMobile: boolean;
  isOpen: boolean;
  onClose: () => void;
}) {
  const menuItems = [
    { id: 'owner-dashboard', label: 'Мои объекты', icon: Home },
    { id: 'owner-contracts', label: 'Договоры аренды', icon: FileText },
    { id: 'owner-management', label: 'Управление', icon: Briefcase },
    { id: 'owner-passport', label: 'Паспортные данные', icon: CreditCard },
    { id: 'owner-reminders', label: 'Напоминания', icon: Bell },
  ];

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    if (isMobile) onClose();
  };

  const sidebarContent = (
    <>
      <div className="flex items-center gap-2 mb-8 px-2">
        <Key className="w-8 h-8 text-amber-300" />
        <div>
          <h1 className="text-lg font-bold">Собственник</h1>
          <p className="text-xs text-amber-300">Личный кабинет</p>
        </div>
        {isMobile && (
          <button onClick={onClose} className="ml-auto p-2 hover:bg-amber-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 transition-colors ${
              activeTab === item.id
                ? 'bg-amber-600 text-white'
                : 'text-amber-100 hover:bg-amber-700'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-amber-700 pt-4 mt-4">
        <div className="flex items-center gap-2 px-2 mb-3">
          <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center">
            <Key className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-xs text-amber-300">Собственник</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-amber-300 hover:text-white hover:bg-amber-700 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Выйти</span>
        </button>
      </div>
    </>
  );

  if (isMobile) {
    if (!isOpen) return null;
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
        <aside className="fixed left-0 top-0 bottom-0 w-64 bg-amber-800 text-white p-4 flex flex-col z-50">
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="w-64 bg-amber-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">
      {sidebarContent}
    </aside>
  );
}

// ============ DASHBOARD (Admin) ============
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

  const expiringContracts = contracts.filter(c => {
    if (c.status !== 'active') return false;
    const daysLeft = differenceInDays(new Date(c.endDate), new Date());
    return daysLeft <= 30 && daysLeft >= 0;
  });

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Обзор</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
        <StatCard icon={Building2} label="Объектов" value={properties.length} color="blue" />
        <StatCard icon={FileText} label="Активных договоров" value={activeContracts.length} color="green" />
        <StatCard icon={TrendingUp} label="Доход/мес" value={`${totalRent.toLocaleString()} ₽`} color="purple" />
        <StatCard icon={AlertTriangle} label="Истекают скоро" value={expiringContracts.length} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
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
                </div>
              ))}
            </div>
          )}
        </div>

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
    <div className="bg-white rounded-xl shadow p-3 md:p-5">
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
        <div className={`p-2 md:p-3 rounded-lg ${colors[color]} self-start`}>
          <Icon className="w-5 h-5 md:w-6 md:h-6" />
        </div>
        <div className="min-w-0">
          <p className="text-xs md:text-sm text-slate-500 truncate">{label}</p>
          <p className="text-lg md:text-2xl font-bold truncate">{value}</p>
        </div>
      </div>
    </div>
  );
}

// ============ PROPERTIES (Admin) ============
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
        id: uuidv4(), name: form.name!, address: form.address!,
        type: form.type as Property['type'], area: form.area || 0,
        rooms: form.rooms || 1, notes: form.notes || '', createdAt: new Date().toISOString(),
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

  const typeLabels: Record<string, string> = {
    apartment: 'Квартира', house: 'Дом', commercial: 'Коммерция', room: 'Комната',
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Объекты недвижимости</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition">
          <Plus className="w-4 h-4" /> Добавить объект
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingProperty ? 'Редактировать' : 'Новый объект'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Название *</label>
              <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Например: Квартира на Ленина 45" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Адрес *</label>
              <input type="text" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Город, улица, дом" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тип</label>
              <select value={form.type || 'apartment'} onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="apartment">Квартира</option>
                <option value="house">Дом</option>
                <option value="commercial">Коммерция</option>
                <option value="room">Комната</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Площадь (м²)</label>
              <input type="number" value={form.area || ''} onChange={e => setForm({ ...form, area: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Комнат</label>
              <input type="number" value={form.rooms || ''} onChange={e => setForm({ ...form, rooms: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Заметки</label>
              <input type="text" value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex flex-col-reverse md:flex-row gap-2 mt-4">
            <button onClick={resetForm} className="flex items-center justify-center gap-2 bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
            <button onClick={handleSubmit} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(property => {
          const contract = contracts.find(c => c.propertyId === property.id && c.status === 'active');
          const tenant = contract ? tenants.find(t => t.id === contract.tenantId) : null;
          return (
            <div key={property.id} className="bg-white rounded-xl shadow p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{property.name}</h3>
                  <p className="text-sm text-slate-500">{property.address}</p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{typeLabels[property.type]}</span>
              </div>
              <div className="text-sm text-slate-600 space-y-1 mb-3">
                <p>Площадь: {property.area} м² • Комнат: {property.rooms}</p>
                {tenant && <p className="flex items-center gap-1"><Phone className="w-3 h-3" /> {tenant.name} • {contract?.rentAmount.toLocaleString()} ₽/мес</p>}
                {!contract && <p className="text-orange-500 text-xs">Свободно</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(property)} className="p-2 text-slate-400 hover:text-blue-600 transition"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(property.id)} className="p-2 text-slate-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          );
        })}
      </div>

      {properties.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет добавленных объектов</p>
        </div>
      )}
    </div>
  );
}

// ============ CONTRACTS (Admin) ============
function ContractsTab({ properties, tenants, contracts, setContracts, setTenants, users, setUsers, onSignContract }: {
  properties: Property[];
  tenants: Tenant[];
  contracts: Contract[];
  setContracts: (c: Contract[]) => void;
  setTenants: (t: Tenant[]) => void;
  users: User[];
  setUsers: (u: User[]) => void;
  onSignContract?: (contract: Contract) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [form, setForm] = useState<Partial<Contract>>({
    propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: ''
  });
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [newTenantEmail, setNewTenantEmail] = useState('');
  const [newTenantLogin, setNewTenantLogin] = useState('');
  const [newTenantPassword, setNewTenantPassword] = useState('');

  const handleSubmit = () => {
    if (!form.propertyId || !form.startDate || !form.endDate || !form.rentAmount) return;

    let tenantId = form.tenantId;

    if (!tenantId && newTenantName) {
      const newTenant: Tenant = {
        id: uuidv4(), name: newTenantName, phone: newTenantPhone, email: newTenantEmail,
      };

      // Создаём пользователя-арендатора
      let userId: string | undefined;
      if (newTenantLogin && newTenantPassword) {
        userId = uuidv4();
        const newUser: User = {
          id: userId,
          login: newTenantLogin,
          password: newTenantPassword,
          role: 'tenant',
          tenantId: newTenant.id,
          name: newTenantName,
          createdAt: new Date().toISOString(),
        };
        setUsers([...users, newUser]);
      }

      newTenant.userId = userId;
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
        id: uuidv4(), propertyId: form.propertyId!, tenantId,
        startDate: form.startDate!, endDate: form.endDate!,
        rentAmount: form.rentAmount!, deposit: form.deposit || 0,
        status: 'active', notes: form.notes || '', createdAt: new Date().toISOString(),
      };
      setContracts([...contracts, newContract]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ propertyId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: '' });
    setShowForm(false);
    setEditingContract(null);
    setNewTenantName(''); setNewTenantPhone(''); setNewTenantEmail('');
    setNewTenantLogin(''); setNewTenantPassword('');
  };

  const handleEdit = (contract: Contract) => {
    setForm(contract);
    setEditingContract(contract);
    setShowForm(true);
  };

  const handleTerminate = (id: string) => {
    if (confirm('Расторгнуть договор?')) {
      setContracts(contracts.map(c => c.id === id ? { ...c, status: 'terminated' as const } : c));
    }
  };

  const handleRenew = (contract: Contract) => {
    const newEndDate = new Date(contract.endDate);
    newEndDate.setFullYear(newEndDate.getFullYear() + 1);
    const renewed: Contract = {
      ...contract, id: uuidv4(), startDate: contract.endDate,
      endDate: newEndDate.toISOString().split('T')[0], status: 'active', createdAt: new Date().toISOString(),
    };
    const updated = contracts.map(c => c.id === contract.id ? { ...c, status: 'expired' as const } : c);
    setContracts([...updated, renewed]);
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const getTenant = (id: string) => tenants.find(t => t.id === id);

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700', expired: 'bg-slate-100 text-slate-600', terminated: 'bg-red-100 text-red-700',
  };
  const statusLabels: Record<string, string> = { active: 'Активный', expired: 'Истёк', terminated: 'Расторгнут' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Договоры аренды</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
          <Plus className="w-4 h-4" /> Новый договор
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingContract ? 'Редактировать договор' : 'Новый договор аренды'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">Выберите объект</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name} — {p.address}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Арендатор</label>
              <select value={form.tenantId || ''} onChange={e => setForm({ ...form, tenantId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">— Выберите или создайте нового —</option>
                {tenants.map(t => <option key={t.id} value={t.id}>{t.name} ({t.phone})</option>)}
              </select>
            </div>
            {!form.tenantId && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Имя арендатора *</label>
                  <input type="text" value={newTenantName} onChange={e => setNewTenantName(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="ФИО" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Телефон</label>
                  <input type="text" value={newTenantPhone} onChange={e => setNewTenantPhone(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="+7 (999) 123-45-67" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" value={newTenantEmail} onChange={e => setNewTenantEmail(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="email@example.com" />
                </div>
                <div className="md:col-span-2 border-t pt-4 mt-2">
                  <p className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Доступ в личный кабинет арендатора
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Логин</label>
                      <input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Логин для входа" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Пароль</label>
                      <input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Пароль для входа" />
                    </div>
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Дата начала *</label>
              <input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата окончания *</label>
              <input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Арендная плата (₽/мес) *</label>
              <input type="number" value={form.rentAmount || ''} onChange={e => setForm({ ...form, rentAmount: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Залог (₽)</label>
              <input type="number" value={form.deposit || ''} onChange={e => setForm({ ...form, deposit: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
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
                    <h3 className="font-semibold text-lg">{property?.name || 'Объект удалён'}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-slate-600">
                    <div>
                      <p className="text-slate-400">Арендатор</p>
                      <p>{tenant?.name || 'Неизвестен'} {tenant?.phone && <span className="text-xs text-slate-400">({tenant.phone})</span>}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Период</p>
                      <p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Платеж</p>
                      <p className="font-semibold">{contract.rentAmount.toLocaleString()} ₽/мес</p>
                    </div>
                  </div>
                  {contract.status === 'active' && daysLeft <= 30 && daysLeft >= 0 && (
                    <div className="mt-2 flex items-center gap-1 text-orange-600 text-sm">
                      <AlertTriangle className="w-4 h-4" /> Истекает через {daysLeft} дн.
                    </div>
                  )}
                  {contract.tenantSignature && (
                    <div className="mt-2 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-green-700">Подписан</span>
                      {contract.signedAt && (
                        <span className="text-xs text-slate-400">
                          {format(new Date(contract.signedAt), 'd MMM yyyy', { locale: ru })}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  {contract.status === 'active' && (
                    <>
                      {!contract.tenantSignature && onSignContract && (
                        <button onClick={() => onSignContract(contract)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Подписать">
                          <FileCheck className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleRenew(contract)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Продлить">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleEdit(contract)} className="p-2 text-slate-400 hover:text-blue-600" title="Редактировать">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleTerminate(contract.id)} className="p-2 text-slate-400 hover:text-red-600" title="Расторгнуть">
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
        </div>
      )}
    </div>
  );
}

// ============ METERS (Admin) ============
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

  const meterTypeLabels: Record<string, string> = { water_cold: 'Холодная вода', water_hot: 'Горячая вода', electricity: 'Электричество', gas: 'Газ' };
  const meterTypeUnits: Record<string, string> = { water_cold: 'м³', water_hot: 'м³', electricity: 'кВт·ч', gas: 'м³' };
  const meterTypeIcons: Record<string, any> = { water_cold: Droplets, water_hot: Droplets, electricity: Zap, gas: Flame };

  const handleTypeChange = (type: string) => {
    setForm({ ...form, type: type as MeterReading['type'], tariff: utilityRates[type as keyof UtilityRates] });
  };

  const handleSubmit = () => {
    if (!form.propertyId || !form.currentValue) return;
    const consumption = (form.currentValue || 0) - (form.previousValue || 0);
    const newReading: MeterReading = {
      id: uuidv4(), propertyId: form.propertyId!, type: form.type as MeterReading['type'],
      previousValue: form.previousValue || 0, currentValue: form.currentValue!,
      date: new Date().toISOString().split('T')[0], tariff: form.tariff || 0, totalAmount: consumption * (form.tariff || 0),
    };
    setMeterReadings([...meterReadings, newReading]);
    setForm({ propertyId: '', type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
    setShowForm(false);
  };

  const getLastReading = (propertyId: string, type: string) => {
    return meterReadings.filter(r => r.propertyId === propertyId && r.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] || null;
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);

  const readingsByProperty: Record<string, MeterReading[]> = {};
  meterReadings.forEach(r => {
    if (!readingsByProperty[r.propertyId]) readingsByProperty[r.propertyId] = [];
    readingsByProperty[r.propertyId].push(r);
  });

  const totalThisMonth = meterReadings.filter(r => {
    const now = new Date(); const date = new Date(r.date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, r) => sum + r.totalAmount, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Показания счётчиков</h2>
          <p className="text-sm text-slate-500">Расход за текущий месяц: <span className="font-semibold text-blue-600">{totalThisMonth.toLocaleString()} ₽</span></p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Передать показания
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Новые показания</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="">Выберите объект</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тип счётчика</label>
              <select value={form.type || 'water_cold'} onChange={e => handleTypeChange(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="water_cold">Холодная вода</option>
                <option value="water_hot">Горячая вода</option>
                <option value="electricity">Электричество</option>
                <option value="gas">Газ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Предыдущее ({form.type ? meterTypeUnits[form.type] : ''})</label>
              <input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Текущее ({form.type ? meterTypeUnits[form.type] : ''}) *</label>
              <input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тариф (₽)</label>
              <input type="number" step="0.01" value={form.tariff || ''} onChange={e => setForm({ ...form, tariff: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Расчёт</label>
              <div className="border rounded-lg px-3 py-2 bg-slate-50">
                <p className="text-sm">Расход: <span className="font-semibold">{((form.currentValue || 0) - (form.previousValue || 0)).toFixed(2)} {form.type ? meterTypeUnits[form.type] : ''}</span></p>
                <p className="text-sm">Сумма: <span className="font-semibold text-blue-600">{(((form.currentValue || 0) - (form.previousValue || 0)) * (form.tariff || 0)).toLocaleString()} ₽</span></p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      {Object.entries(readingsByProperty).map(([propertyId, readings]) => (
        <div key={propertyId} className="bg-white rounded-xl shadow p-5 mb-4">
          <h3 className="font-semibold mb-3">{getProperty(propertyId)?.name || 'Удалённый объект'}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-2 pr-4">Дата</th><th className="pb-2 pr-4">Тип</th>
                  <th className="pb-2 pr-4">Пред.</th><th className="pb-2 pr-4">Текущ.</th>
                  <th className="pb-2 pr-4">Расход</th><th className="pb-2">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {readings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(reading => {
                  const Icon = meterTypeIcons[reading.type];
                  return (
                    <tr key={reading.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4">{format(new Date(reading.date), 'd MMM yyyy', { locale: ru })}</td>
                      <td className="py-2 pr-4"><span className="flex items-center gap-1"><Icon className="w-3 h-3" />{meterTypeLabels[reading.type]}</span></td>
                      <td className="py-2 pr-4">{reading.previousValue}</td>
                      <td className="py-2 pr-4">{reading.currentValue}</td>
                      <td className="py-2 pr-4">{(reading.currentValue - reading.previousValue).toFixed(2)} {meterTypeUnits[reading.type]}</td>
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
          <Gauge className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет показаний</p>
        </div>
      )}
    </div>
  );
}

// ============ REMINDERS (Admin) ============
function RemindersTab({ properties, reminders, setReminders, contracts }: {
  properties: Property[];
  reminders: Reminder[];
  setReminders: (r: Reminder[]) => void;
  contracts: Contract[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const [form, setForm] = useState<Partial<Reminder>>({ type: 'meter_reading', propertyId: '', title: '', description: '', dueDate: '' });

  const handleSubmit = () => {
    if (!form.title || !form.dueDate || !form.propertyId) return;
    const newReminder: Reminder = {
      id: uuidv4(), type: form.type as Reminder['type'], propertyId: form.propertyId!,
      title: form.title!, description: form.description || '', dueDate: form.dueDate!,
      isCompleted: false, createdAt: new Date().toISOString(),
    };
    setReminders([...reminders, newReminder]);
    setForm({ type: 'meter_reading', propertyId: '', title: '', description: '', dueDate: '' });
    setShowForm(false);
  };

  const toggleComplete = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));
  const deleteReminder = (id: string) => setReminders(reminders.filter(r => r.id !== id));

  const generateAutoReminders = () => {
    const newReminders: Reminder[] = [];
    const today = new Date();
    contracts.filter(c => c.status === 'active').forEach(contract => {
      const daysLeft = differenceInDays(new Date(contract.endDate), today);
      if (daysLeft <= 30 && daysLeft >= 0) {
        const exists = reminders.some(r => r.type === 'contract_expiry' && r.propertyId === contract.propertyId && !r.isCompleted);
        if (!exists) {
          newReminders.push({ id: uuidv4(), type: 'contract_expiry', propertyId: contract.propertyId,
            title: `Договор истекает через ${daysLeft} дн.`, description: 'Продлите договор', dueDate: contract.endDate,
            isCompleted: false, createdAt: new Date().toISOString() });
        }
      }
    });
    properties.forEach(property => {
      const exists = reminders.some(r => r.type === 'meter_reading' && r.propertyId === property.id && !r.isCompleted && new Date(r.dueDate).getMonth() === today.getMonth());
      if (!exists) {
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 25);
        if (isAfter(today, dueDate)) dueDate.setMonth(dueDate.getMonth() + 1);
        newReminders.push({ id: uuidv4(), type: 'meter_reading', propertyId: property.id,
          title: `Передать показания — ${property.name}`, description: 'До 25 числа', dueDate: dueDate.toISOString().split('T')[0],
          isCompleted: false, createdAt: new Date().toISOString() });
      }
    });
    contracts.filter(c => c.status === 'active').forEach(contract => {
      const exists = reminders.some(r => r.type === 'payment' && r.propertyId === contract.propertyId && !r.isCompleted && new Date(r.dueDate).getMonth() === today.getMonth());
      if (!exists) {
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 5);
        if (isAfter(today, dueDate)) dueDate.setMonth(dueDate.getMonth() + 1);
        newReminders.push({ id: uuidv4(), type: 'payment', propertyId: contract.propertyId,
          title: `Оплата — ${properties.find(p => p.id === contract.propertyId)?.name}`, description: `${contract.rentAmount.toLocaleString()} ₽`,
          dueDate: dueDate.toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() });
      }
    });
    if (newReminders.length > 0) setReminders([...reminders, ...newReminders]);
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const filteredReminders = reminders.filter(r => {
    if (filter === 'active') return !r.isCompleted;
    if (filter === 'completed') return r.isCompleted;
    return true;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Напоминания</h2>
        <div className="flex gap-2">
          <button onClick={generateAutoReminders} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-200">
            <Bell className="w-4 h-4" /> Авто-создание
          </button>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Новое
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {[{ id: 'active', label: 'Активные' }, { id: 'completed', label: 'Выполненные' }, { id: 'all', label: 'Все' }].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id as any)}
            className={`px-4 py-2 rounded-lg text-sm ${filter === f.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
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
              <select value={form.type || 'meter_reading'} onChange={e => setForm({ ...form, type: e.target.value as Reminder['type'] })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="meter_reading">Передача показаний</option>
                <option value="payment">Оплата аренды</option>
                <option value="contract_expiry">Окончание договора</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="">Выберите</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Заголовок *</label>
              <input type="text" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата *</label>
              <input type="date" value={form.dueDate || ''} onChange={e => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Создать
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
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
            <div key={reminder.id} className={`bg-white rounded-xl shadow p-4 flex items-center gap-4 ${isOverdue ? 'border-l-4 border-red-500' : reminder.isCompleted ? 'opacity-60' : ''}`}>
              <button onClick={() => toggleComplete(reminder.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${reminder.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-blue-500'}`}>
                {reminder.isCompleted && <CheckCircle className="w-4 h-4" />}
              </button>
              <div className="flex-1">
                <p className={`font-medium ${reminder.isCompleted ? 'line-through text-slate-400' : ''}`}>{reminder.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[reminder.type]}`}>{typeLabels[reminder.type]}</span>
                  <span className="text-xs text-slate-400">{getProperty(reminder.propertyId)?.name}</span>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${isOverdue ? 'text-red-600' : daysUntil <= 3 ? 'text-orange-600' : 'text-slate-600'}`}>
                  {format(new Date(reminder.dueDate), 'd MMM', { locale: ru })}
                </p>
                {!reminder.isCompleted && <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>{isOverdue ? `Просрочено ${Math.abs(daysUntil)} дн.` : daysUntil === 0 ? 'Сегодня' : `через ${daysUntil} дн.`}</p>}
              </div>
              <button onClick={() => deleteReminder(reminder.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          );
        })}
      </div>

      {filteredReminders.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p>
        </div>
      )}
    </div>
  );
}

// ============ USERS MANAGEMENT (Admin) ============
function UsersTab({ users, setUsers, tenants }: {
  users: User[];
  setUsers: (u: User[]) => void;
  tenants: Tenant[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<Partial<User>>({ login: '', password: '', role: 'tenant', name: '', tenantId: '' });

  const handleSubmit = () => {
    if (!form.login || !form.password || !form.name) return;
    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...form } as User : u));
    } else {
      const newUser: User = {
        id: uuidv4(), login: form.login!, password: form.password!,
        role: form.role as User['role'], name: form.name!,
        tenantId: form.tenantId || undefined, createdAt: new Date().toISOString(),
      };
      setUsers([...users, newUser]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ login: '', password: '', role: 'tenant', name: '', tenantId: '' });
    setShowForm(false);
    setEditingUser(null);
  };

  const handleDelete = (id: string) => {
    if (id === 'admin-001') { alert('Нельзя удалить главного администратора'); return; }
    if (confirm('Удалить пользователя?')) setUsers(users.filter(u => u.id !== id));
  };

  const getTenantName = (tenantId?: string) => {
    if (!tenantId) return '—';
    return tenants.find(t => t.id === tenantId)?.name || 'Не привязан';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Пользователи системы</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Добавить пользователя
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingUser ? 'Редактировать' : 'Новый пользователь'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Имя *</label>
              <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="ФИО" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Роль</label>
              <select value={form.role || 'tenant'} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="tenant">Арендатор</option>
                <option value="owner">Собственник</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Логин *</label>
              <input type="text" value={form.login || ''} onChange={e => setForm({ ...form, login: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Пароль *</label>
              <input type="text" value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            {form.role === 'tenant' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Привязать к арендатору</label>
                <select value={form.tenantId || ''} onChange={e => setForm({ ...form, tenantId: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none">
                  <option value="">— Не привязан —</option>
                  {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={resetForm} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr className="text-left text-sm text-slate-500">
              <th className="px-5 py-3">Пользователь</th>
              <th className="px-5 py-3">Логин</th>
              <th className="px-5 py-3">Роль</th>
              <th className="px-5 py-3">Привязка</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t hover:bg-slate-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.role === 'admin' ? 'bg-blue-100 text-blue-600' : user.role === 'owner' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {user.role === 'admin' ? <Shield className="w-4 h-4" /> : user.role === 'owner' ? <Key className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                    </div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{user.login}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${user.role === 'admin' ? 'bg-blue-100 text-blue-700' : user.role === 'owner' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {user.role === 'admin' ? 'Администратор' : user.role === 'owner' ? 'Собственник' : 'Арендатор'}
                  </span>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{getTenantName(user.tenantId)}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => { setForm(user); setEditingUser(user); setShowForm(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(user.id)}
                      className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ SETTINGS ============
function SettingsTab({ utilityRates, setUtilityRates }: {
  utilityRates: UtilityRates;
  setUtilityRates: (r: UtilityRates) => void;
}) {
  const [rates, setRates] = useState(utilityRates);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setUtilityRates(rates);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Тарифы на коммунальные услуги</h2>
      <div className="bg-white rounded-xl shadow p-6 max-w-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2"><Droplets className="w-4 h-4 text-blue-500" /> Холодная вода (₽/м³)</label>
            <input type="number" step="0.01" value={rates.water_cold} onChange={e => setRates({ ...rates, water_cold: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2"><Droplets className="w-4 h-4 text-red-500" /> Горячая вода (₽/м³)</label>
            <input type="number" step="0.01" value={rates.water_hot} onChange={e => setRates({ ...rates, water_hot: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-500" /> Электричество (₽/кВт·ч)</label>
            <input type="number" step="0.01" value={rates.electricity} onChange={e => setRates({ ...rates, electricity: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-500" /> Газ (₽/м³)</label>
            <input type="number" step="0.01" value={rates.gas} onChange={e => setRates({ ...rates, gas: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2 outline-none" />
          </div>
        </div>
        <button onClick={handleSave}
          className={`mt-6 flex items-center gap-2 px-6 py-2 rounded-lg text-white transition ${saved ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
          {saved ? <><CheckCircle className="w-4 h-4" /> Сохранено!</> : <><Save className="w-4 h-4" /> Сохранить тарифы</>}
        </button>
      </div>
    </div>
  );
}

// ============ TENANT DASHBOARD ============
function TenantDashboard({ currentUser, tenants, contracts, properties, meterReadings, reminders }: {
  currentUser: User;
  tenants: Tenant[];
  contracts: Contract[];
  properties: Property[];
  meterReadings: MeterReading[];
  reminders: Reminder[];
}) {
  const tenant = tenants.find(t => t.id === currentUser.tenantId);
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && c.status === 'active');
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;

  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);
  const myReminders = reminders.filter(r => r.propertyId === contract?.propertyId && !r.isCompleted);

  const totalUtilities = myReadings.reduce((sum, r) => sum + r.totalAmount, 0);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Добро пожаловать, {currentUser.name}!</h2>
      <p className="text-slate-500 mb-6">Ваш личный кабинет арендатора</p>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
              <Home className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Ваш объект</p>
              <p className="font-bold">{property?.name || '—'}</p>
              <p className="text-xs text-slate-400">{property?.address}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Аренда/мес</p>
              <p className="text-2xl font-bold">{contract?.rentAmount.toLocaleString() || 0} ₽</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
              <Gauge className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Ком. услуги (всего)</p>
              <p className="text-2xl font-bold">{totalUtilities.toLocaleString()} ₽</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contract Info */}
      {contract && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" /> Ваш договор
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-slate-400">Период аренды</p>
              <p className="font-medium">
                {format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Осталось дней</p>
              <p className="font-medium">{differenceInDays(new Date(contract.endDate), new Date())} дн.</p>
            </div>
            <div>
              <p className="text-slate-400">Статус</p>
              <span className="inline-block mt-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">Активный</span>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Reminders */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Bell className="w-5 h-5 text-orange-500" /> Ваши напоминания
        </h3>
        {myReminders.length === 0 ? (
          <p className="text-slate-500 text-sm">Нет активных напоминаний</p>
        ) : (
          <div className="space-y-2">
            {myReminders.slice(0, 3).map(r => (
              <div key={r.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${r.type === 'payment' ? 'bg-green-500' : r.type === 'meter_reading' ? 'bg-blue-500' : 'bg-orange-500'}`} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{r.title}</p>
                  <p className="text-xs text-slate-400">{format(new Date(r.dueDate), 'd MMMM', { locale: ru })}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ TENANT CONTRACT ============
function TenantContractTab({ currentUser, tenants, contracts, properties, onSignContract }: {
  currentUser: User;
  tenants: Tenant[];
  contracts: Contract[];
  properties: Property[];
  onSignContract?: (contract: Contract) => void;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && c.status === 'active');
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;

  if (!contract) {
    return (
      <div className="text-center py-12 text-slate-500">
        <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>У вас нет активного договора</p>
      </div>
    );
  }

  const daysLeft = differenceInDays(new Date(contract.endDate), new Date());

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Мой договор аренды</h2>
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{property?.name}</h3>
            <p className="text-sm text-slate-500">{property?.address}</p>
          </div>
          <span className="ml-auto text-xs px-3 py-1 rounded-full bg-green-100 text-green-700">Активный</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-400">Дата начала</p>
              <p className="font-medium">{format(new Date(contract.startDate), 'd MMMM yyyy', { locale: ru })}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Дата окончания</p>
              <p className="font-medium">{format(new Date(contract.endDate), 'd MMMM yyyy', { locale: ru })}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Осталось</p>
              <p className={`font-medium ${daysLeft <= 30 ? 'text-orange-600' : ''}`}>{daysLeft} дней</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-400">Арендная плата</p>
              <p className="text-2xl font-bold text-blue-600">{contract.rentAmount.toLocaleString()} ₽<span className="text-sm text-slate-400">/мес</span></p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Залог</p>
              <p className="font-medium">{contract.deposit.toLocaleString()} ₽</p>
            </div>
          </div>
        </div>

        {contract.notes && (
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-400 mb-1">Дополнительные условия</p>
            <p className="text-sm">{contract.notes}</p>
          </div>
        )}

        {/* Подпись */}
        <div className="mt-6 border-t pt-6">
          <h4 className="font-medium mb-3">Подпись договора</h4>
          {contract.tenantSignature ? (
            <div className="flex items-center gap-4">
              <div className="border rounded-lg p-2 bg-green-50">
                <img src={contract.tenantSignature} alt="Подпись" className="h-16" />
              </div>
              <div>
                <p className="text-sm text-green-700 font-medium flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Договор подписан
                </p>
                {contract.signedAt && (
                  <p className="text-xs text-slate-400">
                    {format(new Date(contract.signedAt), 'd MMMM yyyy в HH:mm', { locale: ru })}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <button
              onClick={() => onSignContract?.(contract)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              <FileCheck className="w-4 h-4" /> Подписать договор
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ TENANT METERS ============
function TenantMetersTab({ currentUser, tenants, contracts, properties, meterReadings, setMeterReadings, utilityRates }: {
  currentUser: User;
  tenants: Tenant[];
  contracts: Contract[];
  properties: Property[];
  meterReadings: MeterReading[];
  setMeterReadings: (r: MeterReading[]) => void;
  utilityRates: UtilityRates;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && c.status === 'active');
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<MeterReading>>({
    type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold
  });

  const meterTypeLabels: Record<string, string> = { water_cold: 'Холодная вода', water_hot: 'Горячая вода', electricity: 'Электричество', gas: 'Газ' };
  const meterTypeUnits: Record<string, string> = { water_cold: 'м³', water_hot: 'м³', electricity: 'кВт·ч', gas: 'м³' };
  const meterTypeIcons: Record<string, any> = { water_cold: Droplets, water_hot: Droplets, electricity: Zap, gas: Flame };

  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);

  const handleTypeChange = (type: string) => {
    const lastReading = myReadings.filter(r => r.type === type).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    setForm({
      ...form, type: type as MeterReading['type'],
      tariff: utilityRates[type as keyof UtilityRates],
      previousValue: lastReading?.currentValue || 0,
      currentValue: 0,
    });
  };

  const handleSubmit = () => {
    if (!contract || !form.currentValue) return;
    const consumption = (form.currentValue || 0) - (form.previousValue || 0);
    if (consumption < 0) { alert('Текущее показание не может быть меньше предыдущего'); return; }
    const newReading: MeterReading = {
      id: uuidv4(), propertyId: contract.propertyId, type: form.type as MeterReading['type'],
      previousValue: form.previousValue || 0, currentValue: form.currentValue!,
      date: new Date().toISOString().split('T')[0], tariff: form.tariff || 0, totalAmount: consumption * (form.tariff || 0),
    };
    setMeterReadings([...meterReadings, newReading]);
    setForm({ type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
    setShowForm(false);
  };

  if (!contract) {
    return (
      <div className="text-center py-12 text-slate-500">
        <Gauge className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет активного договора</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Передать показания</h2>
          <p className="text-sm text-slate-500">{property?.name}</p>
        </div>
        <button onClick={() => { handleTypeChange('water_cold'); setShowForm(true); }}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          <Plus className="w-4 h-4" /> Передать показания
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Новые показания</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Тип счётчика</label>
              <select value={form.type || 'water_cold'} onChange={e => handleTypeChange(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="water_cold">Холодная вода</option>
                <option value="water_hot">Горячая вода</option>
                <option value="electricity">Электричество</option>
                <option value="gas">Газ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тариф (₽)</label>
              <input type="number" step="0.01" value={form.tariff || ''} onChange={e => setForm({ ...form, tariff: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Предыдущее ({form.type ? meterTypeUnits[form.type] : ''})</label>
              <input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Текущее ({form.type ? meterTypeUnits[form.type] : ''}) *</label>
              <input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm">Расход: <span className="font-semibold">{((form.currentValue || 0) - (form.previousValue || 0)).toFixed(2)} {form.type ? meterTypeUnits[form.type] : ''}</span></p>
            <p className="text-sm">К оплате: <span className="font-bold text-blue-600">{(((form.currentValue || 0) - (form.previousValue || 0)) * (form.tariff || 0)).toLocaleString()} ₽</span></p>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
              <Save className="w-4 h-4" /> Отправить показания
            </button>
            <button onClick={() => setShowForm(false)} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      {/* History */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">История показаний</h3>
        {myReadings.length === 0 ? (
          <p className="text-slate-500 text-sm">Пока нет переданных показаний</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-2 pr-4">Дата</th><th className="pb-2 pr-4">Тип</th>
                  <th className="pb-2 pr-4">Расход</th><th className="pb-2">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {myReadings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(r => {
                  const Icon = meterTypeIcons[r.type];
                  return (
                    <tr key={r.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4">{format(new Date(r.date), 'd MMM yyyy', { locale: ru })}</td>
                      <td className="py-2 pr-4"><span className="flex items-center gap-1"><Icon className="w-3 h-3" />{meterTypeLabels[r.type]}</span></td>
                      <td className="py-2 pr-4">{(r.currentValue - r.previousValue).toFixed(2)} {meterTypeUnits[r.type]}</td>
                      <td className="py-2 font-semibold">{r.totalAmount.toLocaleString()} ₽</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ TENANT BILLS ============
function TenantBillsTab({ currentUser, tenants, contracts, meterReadings }: {
  currentUser: User;
  tenants: Tenant[];
  contracts: Contract[];
  meterReadings: MeterReading[];
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && c.status === 'active');
  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);

  const meterTypeLabels: Record<string, string> = { water_cold: 'Холодная вода', water_hot: 'Горячая вода', electricity: 'Электричество', gas: 'Газ' };

  // Group by month
  const byMonth: Record<string, MeterReading[]> = {};
  myReadings.forEach(r => {
    const month = r.date.substring(0, 7);
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(r);
  });

  const sortedMonths = Object.keys(byMonth).sort().reverse();

  if (!contract) {
    return (
      <div className="text-center py-12 text-slate-500">
        <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет данных</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Начисления</h2>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-sm text-slate-500">Арендная плата/мес</p>
          <p className="text-2xl font-bold">{contract.rentAmount.toLocaleString()} ₽</p>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-sm text-slate-500">Ком. услуги (всего)</p>
          <p className="text-2xl font-bold text-blue-600">{myReadings.reduce((s, r) => s + r.totalAmount, 0).toLocaleString()} ₽</p>
        </div>
      </div>

      {/* Monthly breakdown */}
      {sortedMonths.map(month => {
        const readings = byMonth[month];
        const monthTotal = readings.reduce((s, r) => s + r.totalAmount, 0);
        const [year, m] = month.split('-');
        const monthDate = new Date(Number(year), Number(m) - 1);

        return (
          <div key={month} className="bg-white rounded-xl shadow p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{format(monthDate, 'MMMM yyyy', { locale: ru })}</h3>
              <span className="text-lg font-bold text-blue-600">{monthTotal.toLocaleString()} ₽</span>
            </div>
            <div className="space-y-2">
              {readings.map(r => (
                <div key={r.id} className="flex items-center justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                  <span className="text-slate-600">{meterTypeLabels[r.type]}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-400">{(r.currentValue - r.previousValue).toFixed(2)} × {r.tariff} ₽</span>
                    <span className="font-semibold w-24 text-right">{r.totalAmount.toLocaleString()} ₽</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {myReadings.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет начислений</p>
          <p className="text-sm">Показания появятся здесь после передачи</p>
        </div>
      )}
    </div>
  );
}

// ============ TENANT REMINDERS ============
function TenantRemindersTab({ currentUser, tenants, contracts, reminders, setReminders }: {
  currentUser: User;
  tenants: Tenant[];
  contracts: Contract[];
  reminders: Reminder[];
  setReminders: (r: Reminder[]) => void;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && c.status === 'active');
  const myReminders = reminders.filter(r => r.propertyId === contract?.propertyId);

  const toggleComplete = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));

  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700' };

  if (!contract) {
    return (
      <div className="text-center py-12 text-slate-500">
        <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Мои напоминания</h2>
      <div className="space-y-3">
        {myReminders.sort((a, b) => {
          if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }).map(reminder => {
          const daysUntil = differenceInDays(new Date(reminder.dueDate), new Date());
          const isOverdue = daysUntil < 0 && !reminder.isCompleted;
          return (
            <div key={reminder.id} className={`bg-white rounded-xl shadow p-4 flex items-center gap-4 ${isOverdue ? 'border-l-4 border-red-500' : reminder.isCompleted ? 'opacity-60' : ''}`}>
              <button onClick={() => toggleComplete(reminder.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${reminder.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-emerald-500'}`}>
                {reminder.isCompleted && <CheckCircle className="w-4 h-4" />}
              </button>
              <div className="flex-1">
                <p className={`font-medium ${reminder.isCompleted ? 'line-through text-slate-400' : ''}`}>{reminder.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[reminder.type]}`}>{typeLabels[reminder.type]}</span>
                  {reminder.description && <span className="text-xs text-slate-400">{reminder.description}</span>}
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${isOverdue ? 'text-red-600' : daysUntil <= 3 ? 'text-orange-600' : 'text-slate-600'}`}>
                  {format(new Date(reminder.dueDate), 'd MMM', { locale: ru })}
                </p>
                {!reminder.isCompleted && <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>{isOverdue ? `Просрочено ${Math.abs(daysUntil)} дн.` : daysUntil === 0 ? 'Сегодня' : `через ${daysUntil} дн.`}</p>}
              </div>
            </div>
          );
        })}
      </div>
      {myReminders.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p>
        </div>
      )}
    </div>
  );
}

// ============ OWNER DASHBOARD ============
function OwnerDashboard({ currentUser, owners, properties, contracts, managementContracts }: {
  currentUser: User;
  owners: Owner[];
  properties: Property[];
  contracts: Contract[];
  managementContracts: ManagementContract[];
}) {
  const owner = owners.find(o => o.id === currentUser.ownerId);
  const myProperties = properties.filter(p => {
    const mc = managementContracts.find(c => c.propertyId === p.id && c.ownerId === currentUser.ownerId && c.status === 'active');
    return mc || false;
  });
  const myContracts = contracts.filter(c => myProperties.some(p => p.id === c.propertyId));
  const activeContracts = myContracts.filter(c => c.status === 'active');
  const totalIncome = activeContracts.reduce((sum, c) => sum + c.rentAmount, 0);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Мои объекты недвижимости</h2>
      <p className="text-slate-500 mb-6">Добро пожаловать, {owner?.fullName || currentUser.name}!</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-amber-50 text-amber-600"><Building2 className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-500">Объектов в управлении</p>
              <p className="text-2xl font-bold">{myProperties.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-green-50 text-green-600"><FileText className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-500">Активных договоров</p>
              <p className="text-2xl font-bold">{activeContracts.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-50 text-purple-600"><TrendingUp className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-slate-500">Общий доход/мес</p>
              <p className="text-2xl font-bold">{totalIncome.toLocaleString()} ₽</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Ваши объекты</h3>
        {myProperties.length === 0 ? (
          <p className="text-slate-500">Нет объектов в управлении</p>
        ) : (
          <div className="space-y-3">
            {myProperties.map(property => {
              const contract = contracts.find(c => c.propertyId === property.id && c.status === 'active');
              const tenant = contract ? store.getTenants().find(t => t.id === contract.tenantId) : null;
              return (
                <div key={property.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  <Building2 className="w-8 h-8 text-slate-400" />
                  <div className="flex-1">
                    <p className="font-medium">{property.name}</p>
                    <p className="text-sm text-slate-500">{property.address}</p>
                  </div>
                  {tenant && (
                    <div className="text-right text-sm">
                      <p className="text-slate-600">{tenant.name}</p>
                      <p className="font-semibold text-blue-600">{contract?.rentAmount.toLocaleString()} ₽/мес</p>
                    </div>
                  )}
                  {!contract && <span className="text-xs text-orange-500">Свободно</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ OWNER CONTRACTS ============
function OwnerContractsTab({ currentUser, properties, contracts, tenants, managementContracts }: {
  currentUser: User;
  properties: Property[];
  contracts: Contract[];
  tenants: Tenant[];
  managementContracts: ManagementContract[];
}) {
  const myProperties = properties.filter(p =>
    managementContracts.find(c => c.propertyId === p.id && c.ownerId === currentUser.ownerId && c.status === 'active')
  );
  const myContracts = contracts.filter(c => myProperties.some(p => p.id === c.propertyId));

  const getTenant = (id: string) => tenants.find(t => t.id === id);
  const getProperty = (id: string) => properties.find(p => p.id === id);

  const statusLabels: Record<string, string> = { active: 'Активный', expired: 'Истёк', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { active: 'bg-green-100 text-green-700', expired: 'bg-slate-100 text-slate-600', terminated: 'bg-red-100 text-red-700' };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Договоры аренды</h2>
      {myContracts.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет договоров аренды</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myContracts.map(contract => {
            const property = getProperty(contract.propertyId);
            const tenant = getTenant(contract.tenantId);
            return (
              <div key={contract.id} className="bg-white rounded-xl shadow p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{property?.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-slate-600">
                      <div><p className="text-slate-400">Арендатор</p><p>{tenant?.name}</p></div>
                      <div><p className="text-slate-400">Период</p><p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p></div>
                      <div><p className="text-slate-400">Платеж</p><p className="font-semibold">{contract.rentAmount.toLocaleString()} ₽/мес</p></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ OWNER MANAGEMENT ============
function OwnerManagementTab({ currentUser, managementContracts, properties }: {
  currentUser: User;
  managementContracts: ManagementContract[];
  properties: Property[];
}) {
  const myContracts = managementContracts.filter(c => c.ownerId === currentUser.ownerId);
  const getProperty = (id: string) => properties.find(p => p.id === id);

  const statusLabels: Record<string, string> = { active: 'Активный', expired: 'Истёк', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { active: 'bg-green-100 text-green-700', expired: 'bg-slate-100 text-slate-600', terminated: 'bg-red-100 text-red-700' };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Договоры управления</h2>
      {myContracts.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Нет договоров управления</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myContracts.map(contract => {
            const property = getProperty(contract.propertyId);
            return (
              <div key={contract.id} className="bg-white rounded-xl shadow p-5">
                <div className="flex items-center gap-3 mb-3">
                  <Briefcase className="w-6 h-6 text-amber-600" />
                  <div>
                    <h3 className="font-semibold">{property?.name || 'Объект'}</h3>
                    <p className="text-sm text-slate-500">{property?.address}</p>
                  </div>
                  <span className={`ml-auto text-xs px-2 py-1 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">Период</p>
                    <p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Комиссия управляющего</p>
                    <p className="font-semibold">{contract.commissionPercent}%</p>
                  </div>
                  {contract.fixedFee && (
                    <div>
                      <p className="text-slate-400">Фикс. плата</p>
                      <p className="font-semibold">{contract.fixedFee.toLocaleString()} ₽/мес</p>
                    </div>
                  )}
                </div>
                {contract.responsibilities.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-slate-400 mb-1">Обязанности управляющего:</p>
                    <ul className="text-sm space-y-1">
                      {contract.responsibilities.map((r, i) => <li key={i} className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" />{r}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ OWNER PASSPORT ============
function OwnerPassportTab({ currentUser, owners, setOwners }: {
  currentUser: User;
  owners: Owner[];
  setOwners: (o: Owner[]) => void;
}) {
  const owner = owners.find(o => o.id === currentUser.ownerId);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Owner>>(owner || {});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, passportPhoto: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!owner) return;
    const updated = owners.map(o => o.id === owner.id ? { ...o, ...form } : o);
    setOwners(updated);
    setEditing(false);
  };

  if (!owner) {
    return (
      <div className="text-center py-12 text-slate-500">
        <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>Данные не найдены</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Паспортные данные</h2>
        {!editing && (
          <button onClick={() => { setForm(owner); setEditing(true); }}
            className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700">
            <Edit2 className="w-4 h-4" /> Редактировать
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6 max-w-2xl">
        <div className="flex gap-6 mb-6">
          {/* Photo */}
          <div className="flex-shrink-0">
            <div className="w-40 h-52 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative">
              {form.passportPhoto ? (
                <img src={form.passportPhoto} alt="Паспорт" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-slate-400">
                  <Camera className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-xs">Фото паспорта</p>
                </div>
              )}
              {editing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 flex items-center justify-center gap-1"
                >
                  <Upload className="w-3 h-3" /> Загрузить
                </button>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            <p className="text-xs text-slate-400 mt-1 text-center">Загрузите фото разворота паспорта</p>
          </div>

          {/* Data */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ФИО</label>
              {editing ? (
                <input type="text" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none" />
              ) : (
                <p className="text-lg font-medium">{owner.fullName}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Серия</label>
                {editing ? (
                  <input type="text" value={form.passportSeries || ''} onChange={e => setForm({ ...form, passportSeries: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="0000" maxLength={4} />
                ) : (
                  <p>{owner.passportSeries || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Номер</label>
                {editing ? (
                  <input type="text" value={form.passportNumber || ''} onChange={e => setForm({ ...form, passportNumber: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="000000" maxLength={6} />
                ) : (
                  <p>{owner.passportNumber || '—'}</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Кем выдан</label>
              {editing ? (
                <input type="text" value={form.passportIssuedBy || ''} onChange={e => setForm({ ...form, passportIssuedBy: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none" />
              ) : (
                <p className="text-sm">{owner.passportIssuedBy || '—'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Дата выдачи</label>
              {editing ? (
                <input type="date" value={form.passportDate || ''} onChange={e => setForm({ ...form, passportDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none" />
              ) : (
                <p>{owner.passportDate ? format(new Date(owner.passportDate), 'd MMMM yyyy', { locale: ru }) : '—'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Адрес регистрации</label>
              {editing ? (
                <input type="text" value={form.registrationAddress || ''} onChange={e => setForm({ ...form, registrationAddress: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none" />
              ) : (
                <p className="text-sm">{owner.registrationAddress || '—'}</p>
              )}
            </div>
          </div>
        </div>

        {editing && (
          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={() => { setForm(owner); setEditing(false); }}
              className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ OWNER REMINDERS ============
function OwnerRemindersTab({ currentUser, properties, reminders, managementContracts }: {
  currentUser: User;
  properties: Property[];
  reminders: Reminder[];
  managementContracts: ManagementContract[];
}) {
  const myProperties = properties.filter(p =>
    managementContracts.find(c => c.propertyId === p.id && c.ownerId === currentUser.ownerId && c.status === 'active')
  );
  const myReminders = reminders.filter(r => myProperties.some(p => p.id === r.propertyId));

  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700' };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Напоминания</h2>
      {myReminders.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myReminders.filter(r => !r.isCompleted).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map(reminder => {
            const daysUntil = differenceInDays(new Date(reminder.dueDate), new Date());
            const isOverdue = daysUntil < 0;
            return (
              <div key={reminder.id} className={`bg-white rounded-xl shadow p-4 flex items-center gap-4 ${isOverdue ? 'border-l-4 border-red-500' : ''}`}>
                <div className={`w-2 h-2 rounded-full ${reminder.type === 'payment' ? 'bg-green-500' : reminder.type === 'meter_reading' ? 'bg-blue-500' : 'bg-orange-500'}`} />
                <div className="flex-1">
                  <p className="font-medium">{reminder.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[reminder.type]}`}>{typeLabels[reminder.type]}</span>
                    <span className="text-xs text-slate-400">{properties.find(p => p.id === reminder.propertyId)?.name}</span>
                  </div>
                </div>
                <p className={`text-sm font-medium ${isOverdue ? 'text-red-600' : daysUntil <= 3 ? 'text-orange-600' : 'text-slate-600'}`}>
                  {format(new Date(reminder.dueDate), 'd MMM', { locale: ru })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ CONTRACT TEMPLATES (Admin) ============
function ContractTemplatesTab({ templates, setTemplates }: {
  templates: ContractTemplate[];
  setTemplates: (t: ContractTemplate[]) => void;
}) {
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<ContractTemplate>>({});

  const typeLabels: Record<string, string> = { apartment: 'Квартира', house: 'Дом', commercial: 'Коммерция', room: 'Комната' };
  const typeColors: Record<string, string> = { apartment: 'bg-blue-100 text-blue-700', house: 'bg-green-100 text-green-700', commercial: 'bg-purple-100 text-purple-700', room: 'bg-orange-100 text-orange-700' };

  const handleEdit = (template: ContractTemplate) => {
    setForm(template);
    setSelectedTemplate(template);
    setEditing(true);
  };

  const handleSave = () => {
    if (!form.name || !form.propertyType) return;
    if (editing && selectedTemplate) {
      setTemplates(templates.map(t => t.id === selectedTemplate.id ? { ...t, ...form } as ContractTemplate : t));
    }
    setEditing(false);
    setSelectedTemplate(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Шаблоны договоров аренды</h2>
      <p className="text-slate-500 mb-4">Шаблоны для разных типов недвижимости с типовыми условиями</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {templates.map(template => (
          <div key={template.id} className="bg-white rounded-xl shadow p-5 hover:shadow-md transition cursor-pointer"
            onClick={() => { setSelectedTemplate(template); setEditing(false); }}>
            <div className="flex items-center gap-3 mb-3">
              <FileCheck className="w-6 h-6 text-blue-500" />
              <div className="flex-1">
                <h3 className="font-semibold">{template.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[template.propertyType]}`}>{typeLabels[template.propertyType]}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleEdit(template); }}
                className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
            </div>
            <div className="text-sm text-slate-600">
              <p className="text-slate-400">Пунктов: {template.clauses.length}</p>
              <p className="text-slate-400">Спец. условий: {template.specialConditions.length}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedTemplate && !editing && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">{selectedTemplate.name}</h3>
          <div className="mb-4">
            <h4 className="font-medium text-slate-700 mb-2">Основные пункты:</h4>
            <ol className="space-y-2">
              {selectedTemplate.clauses.map((clause, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-blue-600 font-bold">{i + 1}.</span>
                  <span>{clause}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="font-medium text-slate-700 mb-2">Специальные условия:</h4>
            <ul className="space-y-2">
              {selectedTemplate.specialConditions.map((cond, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {editing && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Редактирование шаблона</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Название</label>
              <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Тип недвижимости</label>
              <select value={form.propertyType || 'apartment'} onChange={e => setForm({ ...form, propertyType: e.target.value as Property['type'] })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="apartment">Квартира</option>
                <option value="house">Дом</option>
                <option value="commercial">Коммерция</option>
                <option value="room">Комната</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Пункты договора (каждый с новой строки)</label>
              <textarea value={(form.clauses || []).join('\n')} onChange={e => setForm({ ...form, clauses: e.target.value.split('\n').filter(s => s.trim()) })}
                className="w-full border rounded-lg px-3 py-2 outline-none h-40" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Специальные условия (каждое с новой строки)</label>
              <textarea value={(form.specialConditions || []).join('\n')} onChange={e => setForm({ ...form, specialConditions: e.target.value.split('\n').filter(s => s.trim()) })}
                className="w-full border rounded-lg px-3 py-2 outline-none h-32" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={() => { setEditing(false); setSelectedTemplate(null); }}
              className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ MANAGEMENT CONTRACTS (Admin) ============
function ManagementContractsTab({ owners, properties, managementContracts, setManagementContracts }: {
  owners: Owner[];
  properties: Property[];
  managementContracts: ManagementContract[];
  setManagementContracts: (c: ManagementContract[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<ManagementContract | null>(null);
  const [form, setForm] = useState<Partial<ManagementContract>>({
    ownerId: '', propertyId: '', startDate: '', endDate: '', commissionPercent: 10, fixedFee: 0, responsibilities: [], notes: ''
  });
  const [newResponsibility, setNewResponsibility] = useState('');

  const defaultResponsibilities = [
    'Поиск и заселение арендаторов',
    'Сбор арендной платы',
    'Контроль состояния объекта',
    'Организация мелкого ремонта',
    'Взаимодействие с коммунальными службами',
    'Подготовка отчётов собственнику',
  ];

  const handleSubmit = () => {
    if (!form.ownerId || !form.propertyId || !form.startDate || !form.endDate) return;
    if (editingContract) {
      setManagementContracts(managementContracts.map(c => c.id === editingContract.id ? { ...c, ...form } as ManagementContract : c));
    } else {
      const newContract: ManagementContract = {
        id: uuidv4(), ownerId: form.ownerId!, propertyId: form.propertyId!,
        startDate: form.startDate!, endDate: form.endDate!,
        commissionPercent: form.commissionPercent || 10, fixedFee: form.fixedFee || 0,
        responsibilities: form.responsibilities || [], status: 'active',
        notes: form.notes || '', createdAt: new Date().toISOString(),
      };
      setManagementContracts([...managementContracts, newContract]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ ownerId: '', propertyId: '', startDate: '', endDate: '', commissionPercent: 10, fixedFee: 0, responsibilities: [], notes: '' });
    setShowForm(false);
    setEditingContract(null);
    setNewResponsibility('');
  };

  const addResponsibility = () => {
    if (newResponsibility.trim()) {
      setForm({ ...form, responsibilities: [...(form.responsibilities || []), newResponsibility.trim()] });
      setNewResponsibility('');
    }
  };

  const removeResponsibility = (index: number) => {
    setForm({ ...form, responsibilities: (form.responsibilities || []).filter((_, i) => i !== index) });
  };

  const handleTerminate = (id: string) => {
    if (confirm('Расторгнуть договор управления?')) {
      setManagementContracts(managementContracts.map(c => c.id === id ? { ...c, status: 'terminated' as const } : c));
    }
  };

  const getOwner = (id: string) => owners.find(o => o.id === id);
  const getProperty = (id: string) => properties.find(p => p.id === id);

  const statusLabels: Record<string, string> = { active: 'Активный', expired: 'Истёк', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { active: 'bg-green-100 text-green-700', expired: 'bg-slate-100 text-slate-600', terminated: 'bg-red-100 text-red-700' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Договоры управления с собственниками</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Новый договор
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingContract ? 'Редактировать' : 'Новый договор управления'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Собственник *</label>
              <select value={form.ownerId || ''} onChange={e => setForm({ ...form, ownerId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="">Выберите собственника</option>
                {owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Объект *</label>
              <select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none">
                <option value="">Выберите объект</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата начала *</label>
              <input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата окончания *</label>
              <input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Комиссия (%)</label>
              <input type="number" value={form.commissionPercent || ''} onChange={e => setForm({ ...form, commissionPercent: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Фикс. плата (₽/мес)</label>
              <input type="number" value={form.fixedFee || ''} onChange={e => setForm({ ...form, fixedFee: Number(e.target.value) })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">Обязанности управляющего</label>
            <div className="flex gap-2 mb-2">
              <input type="text" value={newResponsibility} onChange={e => setNewResponsibility(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addResponsibility()}
                className="flex-1 border rounded-lg px-3 py-2 outline-none" placeholder="Добавить обязанность" />
              <button onClick={addResponsibility} className="bg-blue-100 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-200">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {(form.responsibilities || []).map((r, i) => (
                <span key={i} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full">
                  {r}
                  <button onClick={() => removeResponsibility(i)} className="hover:text-red-600"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-400 mb-2">Быстрое добавление:</p>
            <div className="flex flex-wrap gap-2">
              {defaultResponsibilities.filter(r => !(form.responsibilities || []).includes(r)).map(r => (
                <button key={r} onClick={() => setForm({ ...form, responsibilities: [...(form.responsibilities || []), r] })}
                  className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded hover:bg-slate-200">+ {r}</button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={resetForm} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {managementContracts.map(contract => {
          const owner = getOwner(contract.ownerId);
          const property = getProperty(contract.propertyId);
          return (
            <div key={contract.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Briefcase className="w-5 h-5 text-amber-600" />
                    <h3 className="font-semibold">{property?.name || 'Объект'}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-slate-600">
                    <div><p className="text-slate-400">Собственник</p><p>{owner?.fullName || '—'}</p></div>
                    <div><p className="text-slate-400">Период</p><p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p></div>
                    <div><p className="text-slate-400">Комиссия</p><p className="font-semibold">{contract.commissionPercent}% {contract.fixedFee ? `+ ${contract.fixedFee.toLocaleString()} ₽` : ''}</p></div>
                  </div>
                  {contract.responsibilities.length > 0 && (
                    <div className="mt-2">
                      <div className="flex flex-wrap gap-1">
                        {contract.responsibilities.slice(0, 3).map((r, i) => (
                          <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{r}</span>
                        ))}
                        {contract.responsibilities.length > 3 && <span className="text-xs text-slate-400">+{contract.responsibilities.length - 3} ещё</span>}
                      </div>
                    </div>
                  )}
                </div>
                {contract.status === 'active' && (
                  <button onClick={() => handleTerminate(contract.id)} className="p-2 text-slate-400 hover:text-red-600">
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {managementContracts.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров управления</p>
        </div>
      )}
    </div>
  );
}

// ============ OWNERS MANAGEMENT (Admin) ============
function OwnersTab({ owners, setOwners, users, setUsers }: {
  owners: Owner[];
  setOwners: (o: Owner[]) => void;
  users: User[];
  setUsers: (u: User[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);
  const [form, setForm] = useState<Partial<Owner>>({ fullName: '', phone: '', email: '' });
  const [createLogin, setCreateLogin] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = () => {
    if (!form.fullName) return;
    if (editingOwner) {
      setOwners(owners.map(o => o.id === editingOwner.id ? { ...o, ...form } : o));
    } else {
      let userId: string | undefined;
      if (createLogin && login && password) {
        userId = uuidv4();
        const newUser: User = {
          id: userId, login, password, role: 'owner', name: form.fullName!,
          ownerId: '', createdAt: new Date().toISOString(),
        };
        setUsers([...users, newUser]);
      }
      const newOwner: Owner = {
        id: uuidv4(), fullName: form.fullName!, phone: form.phone || '', email: form.email || '',
        userId, createdAt: new Date().toISOString(),
      };
      setOwners([...owners, newOwner]);
      if (userId) {
        setUsers(users.map(u => u.id === userId ? { ...u, ownerId: newOwner.id } : u));
      }
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ fullName: '', phone: '', email: '' });
    setShowForm(false);
    setEditingOwner(null);
    setCreateLogin(false);
    setLogin('');
    setPassword('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Удалить собственника?')) {
      const owner = owners.find(o => o.id === id);
      if (owner?.userId) {
        setUsers(users.filter(u => u.id !== owner.userId));
      }
      setOwners(owners.filter(o => o.id !== id));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Собственники</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Добавить собственника
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingOwner ? 'Редактировать' : 'Новый собственник'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">ФИО *</label>
              <input type="text" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Иванов Иван Иванович" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Телефон</label>
              <input type="text" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="+7 (999) 123-45-67" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none" />
            </div>
          </div>
          {!editingOwner && (
            <div className="mt-4 border-t pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)}
                  className="w-4 h-4 rounded" />
                <span className="text-sm font-medium">Создать логин для личного кабинета</span>
              </label>
              {createLogin && (
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Логин</label>
                    <input type="text" value={login} onChange={e => setLogin(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Пароль</label>
                    <input type="text" value={password} onChange={e => setPassword(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 outline-none" />
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <button onClick={handleSubmit} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> Сохранить
            </button>
            <button onClick={resetForm} className="flex items-center gap-2 bg-slate-200 px-4 py-2 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr className="text-left text-sm text-slate-500">
              <th className="px-5 py-3">Собственник</th>
              <th className="px-5 py-3">Телефон</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Личный кабинет</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {owners.map(owner => (
              <tr key={owner.id} className="border-t hover:bg-slate-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <Key className="w-4 h-4" />
                    </div>
                    <span className="font-medium">{owner.fullName}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-sm text-slate-600">{owner.phone || '—'}</td>
                <td className="px-5 py-3 text-sm text-slate-600">{owner.email || '—'}</td>
                <td className="px-5 py-3">
                  {owner.userId ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Есть доступ</span>
                  ) : (
                    <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">Нет</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => { setForm(owner); setEditingOwner(owner); setShowForm(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(owner.id)}
                      className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {owners.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Key className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет собственников</p>
        </div>
      )}
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [properties, setPropertiesState] = useState<Property[]>([]);
  const [tenants, setTenantsState] = useState<Tenant[]>([]);
  const [contracts, setContractsState] = useState<Contract[]>([]);
  const [meterReadings, setMeterReadingsState] = useState<MeterReading[]>([]);
  const [reminders, setRemindersState] = useState<Reminder[]>([]);
  const [utilityRates, setUtilityRatesState] = useState<UtilityRates>({ water_cold: 45.50, water_hot: 220.00, electricity: 7.50, gas: 7.80 });
  const [users, setUsersState] = useState<User[]>([]);
  const [owners, setOwnersState] = useState<Owner[]>([]);
  const [managementContracts, setManagementContractsState] = useState<ManagementContract[]>([]);
  const [contractTemplates, setContractTemplatesState] = useState<ContractTemplate[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingContract, setSigningContract] = useState<Contract | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    setPropertiesState(store.getProperties());
    setTenantsState(store.getTenants());
    setContractsState(store.getContracts());
    setMeterReadingsState(store.getMeterReadings());
    setRemindersState(store.getReminders());
    setUtilityRatesState(store.getUtilityRates());
    setUsersState(store.getUsers());
    setOwnersState(store.getOwners());
    setManagementContractsState(store.getManagementContracts());
    setContractTemplatesState(store.getContractTemplates());
    setCurrentUserState(store.getCurrentUser());
  }, []);

  const setProperties = (p: Property[]) => { setPropertiesState(p); store.saveProperties(p); };
  const setTenants = (t: Tenant[]) => { setTenantsState(t); store.saveTenants(t); };
  const setContracts = (c: Contract[]) => { setContractsState(c); store.saveContracts(c); };
  const setMeterReadings = (r: MeterReading[]) => { setMeterReadingsState(r); store.saveMeterReadings(r); };
  const setReminders = (r: Reminder[]) => { setRemindersState(r); store.saveReminders(r); };
  const setUtilityRates = (r: UtilityRates) => { setUtilityRatesState(r); store.saveUtilityRates(r); };
  const setUsers = (u: User[]) => { setUsersState(u); store.saveUsers(u); };
  const setOwners = (o: Owner[]) => { setOwnersState(o); store.saveOwners(o); };
  const setManagementContracts = (c: ManagementContract[]) => { setManagementContractsState(c); store.saveManagementContracts(c); };
  const setContractTemplates = (t: ContractTemplate[]) => { setContractTemplatesState(t); store.saveContractTemplates(t); };

  const handleLogin = (user: User) => {
    setCurrentUserState(user);
    store.setCurrentUser(user);
    if (user.role === 'admin') setActiveTab('dashboard');
    else if (user.role === 'owner') setActiveTab('owner-dashboard');
    else setActiveTab('tenant-dashboard');
  };

  const handleLogout = () => {
    setCurrentUserState(null);
    store.setCurrentUser(null);
  };

  // Not logged in
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Admin panel
  if (currentUser.role === 'admin') {
    const renderAdminContent = () => {
      switch (activeTab) {
        case 'dashboard': return <Dashboard properties={properties} contracts={contracts} reminders={reminders} meterReadings={meterReadings} />;
        case 'properties': return <PropertiesTab properties={properties} setProperties={setProperties} tenants={tenants} contracts={contracts} />;
        case 'contracts': return <ContractsTab properties={properties} tenants={tenants} contracts={contracts} setContracts={setContracts} setTenants={setTenants} users={users} setUsers={setUsers} onSignContract={setSigningContract} />;
        case 'meters': return <MetersTab properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'reminders': return <RemindersTab properties={properties} reminders={reminders} setReminders={setReminders} contracts={contracts} />;
        case 'users': return <UsersTab users={users} setUsers={setUsers} tenants={tenants} />;
        case 'owners': return <OwnersTab owners={owners} setOwners={setOwners} users={users} setUsers={setUsers} />;
        case 'management': return <ManagementContractsTab owners={owners} properties={properties} managementContracts={managementContracts} setManagementContracts={setManagementContracts} />;
        case 'templates': return <ContractTemplatesTab templates={contractTemplates} setTemplates={setContractTemplates} />;
        case 'settings': return <SettingsTab utilityRates={utilityRates} setUtilityRates={setUtilityRates} />;
        default: return null;
      }
    };

    return (
      <div className="flex min-h-screen bg-slate-100">
        <AdminSidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          isMobile={isMobile}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          {isMobile && (
            <header className="bg-slate-800 text-white p-4 flex items-center gap-3 sticky top-0 z-30">
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-slate-700 rounded-lg">
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="font-semibold">Панель администратора</h1>
            </header>
          )}
          <main className="flex-1 p-4 md:p-8 overflow-auto">{renderAdminContent()}</main>
        </div>
        {signingContract && (
          <SignaturePad
            title={`Подписание договора`}
            subtitle={`Объект: ${properties.find(p => p.id === signingContract.propertyId)?.name || ''}`}
            onSave={(signature) => {
              const updated = { ...signingContract, tenantSignature: signature, signedAt: new Date().toISOString() };
              setContracts(contracts.map(c => c.id === signingContract.id ? updated : c));
              setSigningContract(null);
            }}
            onCancel={() => setSigningContract(null)}
          />
        )}
      </div>
    );
  }

  // Owner panel
  if (currentUser.role === 'owner') {
    const renderOwnerContent = () => {
      switch (activeTab) {
        case 'owner-dashboard': return <OwnerDashboard currentUser={currentUser} owners={owners} properties={properties} contracts={contracts} managementContracts={managementContracts} />;
        case 'owner-contracts': return <OwnerContractsTab currentUser={currentUser} properties={properties} contracts={contracts} tenants={tenants} managementContracts={managementContracts} />;
        case 'owner-management': return <OwnerManagementTab currentUser={currentUser} managementContracts={managementContracts} properties={properties} />;
        case 'owner-passport': return <OwnerPassportTab currentUser={currentUser} owners={owners} setOwners={setOwners} />;
        case 'owner-reminders': return <OwnerRemindersTab currentUser={currentUser} properties={properties} reminders={reminders} managementContracts={managementContracts} />;
        default: return null;
      }
    };

    return (
      <div className="flex min-h-screen bg-slate-100">
        <OwnerSidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          isMobile={isMobile}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          {isMobile && (
            <header className="bg-amber-800 text-white p-4 flex items-center gap-3 sticky top-0 z-30">
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-amber-700 rounded-lg">
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="font-semibold">Кабинет собственника</h1>
            </header>
          )}
          <main className="flex-1 p-4 md:p-8 overflow-auto">{renderOwnerContent()}</main>
        </div>
      </div>
    );
  }

  // Tenant panel
  if (currentUser.role === 'tenant') {
    const renderTenantContent = () => {
      switch (activeTab) {
        case 'tenant-dashboard': return <TenantDashboard currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} meterReadings={meterReadings} reminders={reminders} />;
        case 'tenant-contract': return <TenantContractTab currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} onSignContract={setSigningContract} />;
        case 'tenant-meters': return <TenantMetersTab currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'tenant-bills': return <TenantBillsTab currentUser={currentUser} tenants={tenants} contracts={contracts} meterReadings={meterReadings} />;
        case 'tenant-reminders': return <TenantRemindersTab currentUser={currentUser} tenants={tenants} contracts={contracts} reminders={reminders} setReminders={setReminders} />;
        default: return null;
      }
    };

    return (
      <div className="flex min-h-screen bg-slate-100">
        <TenantSidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          isMobile={isMobile}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          {isMobile && (
            <header className="bg-emerald-800 text-white p-4 flex items-center gap-3 sticky top-0 z-30">
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-emerald-700 rounded-lg">
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="font-semibold">Мой дом</h1>
            </header>
          )}
          <main className="flex-1 p-4 md:p-8 overflow-auto">{renderTenantContent()}</main>
        </div>
        {signingContract && (
          <SignaturePad
            title="Подписание договора"
            subtitle={`Объект: ${properties.find(p => p.id === signingContract.propertyId)?.name || ''}`}
            onSave={(signature) => {
              const updated = { ...signingContract, tenantSignature: signature, signedAt: new Date().toISOString() };
              setContracts(contracts.map(c => c.id === signingContract.id ? updated : c));
              setSigningContract(null);
            }}
            onCancel={() => setSigningContract(null)}
          />
        )}
      </div>
    );
  }

  return null;
}
