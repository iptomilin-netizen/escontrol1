import React, { useState, useEffect, useRef } from 'react';
import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as store from './store';
import {
  Building2, FileText, Gauge, Bell, Plus, Edit2, Trash2,
  CheckCircle, XCircle, Home, TrendingUp, AlertTriangle,
  Calendar, Phone, ChevronRight, Save, X, Droplets, Zap, Flame,
  LogOut, User as UserIcon, Users, Shield, Eye, EyeOff, Lock,
  Camera, Upload, CreditCard, FileCheck, Briefcase, Key, Menu, PenTool
} from 'lucide-react';
import { format, differenceInDays, isAfter } from 'date-fns';
import { ru } from 'date-fns/locale';
import SignaturePad from './SignaturePad';
import PassportOCR from './PassportOCR';
import ContractView from './ContractView';
import { useIsMobile } from './hooks';

// ============ LOGIN ============
function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = store.getUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (user) { store.setCurrentUser(user); onLogin(user); }
    else { setError('Неверный логин или пароль'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold">Управление недвижимостью</h1>
          <p className="text-slate-500 mt-1">Войдите в систему</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Логин</label>
            <input type="text" value={login} onChange={e => { setLogin(e.target.value); setError(''); }}
              className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Логин" autoFocus />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Пароль</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
                className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Пароль" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Войти</button>
        </form>
        <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
          <p className="font-medium mb-1">Демо: admin / admin</p>
        </div>
      </div>
    </div>
  );
}

// ============ ADMIN SIDEBAR ============
function AdminSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string; setActiveTab: (tab: string) => void; currentUser: User; onLogout: () => void;
  isMobile: boolean; isOpen: boolean; onClose: () => void;
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Обзор', icon: Home },
    { id: 'properties', label: 'Объекты', icon: Building2 },
    { id: 'contracts', label: 'Договоры аренды', icon: FileText },
    { id: 'owners', label: 'Собственники', icon: Key },
    { id: 'management', label: 'Управление', icon: Briefcase },
    { id: 'templates', label: 'Шаблоны', icon: FileCheck },
    { id: 'meters', label: 'Счётчики', icon: Gauge },
    { id: 'reminders', label: 'Напоминания', icon: Bell },
    { id: 'users', label: 'Пользователи', icon: Users },
    { id: 'settings', label: 'Тарифы', icon: TrendingUp },
  ];
  const handleClick = (tab: string) => { setActiveTab(tab); if (isMobile) onClose(); };
  const content = (
    <>
      <div className="flex items-center gap-2 mb-6 px-2">
        <Building2 className="w-7 h-7 text-blue-400" />
        <div className="flex-1"><h1 className="text-base font-bold">Управление</h1><p className="text-xs text-slate-400">Администратор</p></div>
        {isMobile && <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg"><X className="w-5 h-5" /></button>}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button key={item.id} onClick={() => handleClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
            <item.icon className="w-5 h-5" /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-slate-700 pt-3 mt-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center"><Shield className="w-4 h-4" /></div>
          <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate text-white">{currentUser.name}</p></div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg text-sm"><LogOut className="w-4 h-4" />Выйти</button>
      </div>
    </>
  );
  if (isMobile) {
    if (!isOpen) return null;
    return (<><div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} /><aside className="fixed left-0 top-0 bottom-0 w-64 bg-slate-800 text-white p-4 flex flex-col z-50">{content}</aside></>);
  }
  return <aside className="w-60 bg-slate-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">{content}</aside>;
}

// ============ TENANT SIDEBAR ============
function TenantSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string; setActiveTab: (tab: string) => void; currentUser: User; onLogout: () => void;
  isMobile: boolean; isOpen: boolean; onClose: () => void;
}) {
  const menuItems = [
    { id: 'tenant-dashboard', label: 'Мой кабинет', icon: Home },
    { id: 'tenant-contract', label: 'Мой договор', icon: FileText },
    { id: 'tenant-meters', label: 'Показания', icon: Gauge },
    { id: 'tenant-bills', label: 'Начисления', icon: TrendingUp },
    { id: 'tenant-reminders', label: 'Напоминания', icon: Bell },
  ];
  const handleClick = (tab: string) => { setActiveTab(tab); if (isMobile) onClose(); };
  const content = (
    <>
      <div className="flex items-center gap-2 mb-6 px-2">
        <Home className="w-7 h-7 text-emerald-300" />
        <div className="flex-1"><h1 className="text-base font-bold">Мой дом</h1><p className="text-xs text-emerald-300">Личный кабинет</p></div>
        {isMobile && <button onClick={onClose} className="p-2 hover:bg-emerald-700 rounded-lg"><X className="w-5 h-5" /></button>}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button key={item.id} onClick={() => handleClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition ${activeTab === item.id ? 'bg-emerald-600 text-white' : 'text-emerald-100 hover:bg-emerald-700'}`}>
            <item.icon className="w-5 h-5" /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-emerald-700 pt-3 mt-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center"><UserIcon className="w-4 h-4" /></div>
          <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate text-white">{currentUser.name}</p></div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg text-sm"><LogOut className="w-4 h-4" />Выйти</button>
      </div>
    </>
  );
  if (isMobile) {
    if (!isOpen) return null;
    return (<><div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} /><aside className="fixed left-0 top-0 bottom-0 w-64 bg-emerald-800 text-white p-4 flex flex-col z-50">{content}</aside></>);
  }
  return <aside className="w-60 bg-emerald-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">{content}</aside>;
}

// ============ OWNER SIDEBAR ============
function OwnerSidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose }: {
  activeTab: string; setActiveTab: (tab: string) => void; currentUser: User; onLogout: () => void;
  isMobile: boolean; isOpen: boolean; onClose: () => void;
}) {
  const menuItems = [
    { id: 'owner-dashboard', label: 'Мои объекты', icon: Home },
    { id: 'owner-contracts', label: 'Договоры аренды', icon: FileText },
    { id: 'owner-management', label: 'Управление', icon: Briefcase },
    { id: 'owner-passport', label: 'Паспорт', icon: CreditCard },
    { id: 'owner-reminders', label: 'Напоминания', icon: Bell },
  ];
  const handleClick = (tab: string) => { setActiveTab(tab); if (isMobile) onClose(); };
  const content = (
    <>
      <div className="flex items-center gap-2 mb-6 px-2">
        <Key className="w-7 h-7 text-amber-300" />
        <div className="flex-1"><h1 className="text-base font-bold">Собственник</h1><p className="text-xs text-amber-300">Личный кабинет</p></div>
        {isMobile && <button onClick={onClose} className="p-2 hover:bg-amber-700 rounded-lg"><X className="w-5 h-5" /></button>}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button key={item.id} onClick={() => handleClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition ${activeTab === item.id ? 'bg-amber-600 text-white' : 'text-amber-100 hover:bg-amber-700'}`}>
            <item.icon className="w-5 h-5" /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-amber-700 pt-3 mt-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center"><Key className="w-4 h-4" /></div>
          <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate text-white">{currentUser.name}</p></div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-amber-300 hover:text-white hover:bg-amber-700 rounded-lg text-sm"><LogOut className="w-4 h-4" />Выйти</button>
      </div>
    </>
  );
  if (isMobile) {
    if (!isOpen) return null;
    return (<><div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} /><aside className="fixed left-0 top-0 bottom-0 w-64 bg-amber-800 text-white p-4 flex flex-col z-50">{content}</aside></>);
  }
  return <aside className="w-60 bg-amber-800 text-white min-h-screen p-4 flex flex-col flex-shrink-0">{content}</aside>;
}

// ============ DASHBOARD (Admin) ============
function Dashboard({ properties, contracts, reminders, meterReadings }: {
  properties: Property[]; contracts: Contract[]; reminders: Reminder[]; meterReadings: MeterReading[];
}) {
  const activeContracts = contracts.filter(c => c.status === 'signed');
  const pendingContracts = contracts.filter(c => c.status === 'pending_signatures');
  const upcomingReminders = reminders.filter(r => !r.isCompleted).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);
  const totalRent = activeContracts.reduce((sum, c) => sum + c.rentAmount, 0);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Обзор</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
        <StatCard icon={Building2} label="Объектов" value={properties.length} color="blue" />
        <StatCard icon={FileText} label="Активных" value={activeContracts.length} color="green" />
        <StatCard icon={TrendingUp} label="Доход/мес" value={`${totalRent.toLocaleString()} ₽`} color="purple" />
        <StatCard icon={AlertTriangle} label="Ожидают подписи" value={pendingContracts.length} color="orange" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Bell className="w-5 h-5 text-orange-500" />Уведомления</h3>
          {upcomingReminders.length === 0 ? <p className="text-slate-500 text-sm">Нет уведомлений</p> : (
            <div className="space-y-2">{upcomingReminders.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${r.type === 'sign_contract' ? 'bg-blue-500' : r.type === 'payment' ? 'bg-green-500' : 'bg-orange-500'}`} />
                <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{r.title}</p><p className="text-xs text-slate-400">{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p></div>
              </div>
            ))}</div>
          )}
        </div>
        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><FileText className="w-5 h-5 text-blue-500" />Договоры</h3>
          <div className="space-y-2">
            <div className="flex justify-between p-2 bg-green-50 rounded-lg"><span className="text-sm">Подписано</span><span className="font-bold text-green-700">{activeContracts.length}</span></div>
            <div className="flex justify-between p-2 bg-yellow-50 rounded-lg"><span className="text-sm">Ожидают подписи</span><span className="font-bold text-yellow-700">{pendingContracts.length}</span></div>
            <div className="flex justify-between p-2 bg-slate-50 rounded-lg"><span className="text-sm">Черновики</span><span className="font-bold">{contracts.filter(c => c.status === 'draft').length}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
  const colors: Record<string, string> = { blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600', purple: 'bg-purple-50 text-purple-600', orange: 'bg-orange-50 text-orange-600' };
  return (
    <div className="bg-white rounded-xl shadow p-3 md:p-5">
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
        <div className={`p-2 md:p-3 rounded-lg ${colors[color]} self-start`}><Icon className="w-5 h-5 md:w-6 md:h-6" /></div>
        <div className="min-w-0"><p className="text-xs md:text-sm text-slate-500 truncate">{label}</p><p className="text-lg md:text-2xl font-bold truncate">{value}</p></div>
      </div>
    </div>
  );
}

// ============ PROPERTIES ============
function PropertiesTab({ properties, setProperties, tenants, contracts }: {
  properties: Property[]; setProperties: (p: Property[]) => void; tenants: Tenant[]; contracts: Contract[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [form, setForm] = useState<Partial<Property>>({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, notes: '' });

  const handleSubmit = () => {
    if (!form.name || !form.address) return;
    if (editing) { setProperties(properties.map(p => p.id === editing.id ? { ...p, ...form } as Property : p)); }
    else { setProperties([...properties, { id: uuidv4(), name: form.name!, address: form.address!, type: form.type as Property['type'], area: form.area || 0, rooms: form.rooms || 1, notes: form.notes || '', createdAt: new Date().toISOString() }]); }
    resetForm();
  };
  const resetForm = () => { setForm({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, notes: '' }); setShowForm(false); setEditing(null); };
  const typeLabels: Record<string, string> = { apartment: 'Квартира', house: 'Дом', commercial: 'Коммерция', room: 'Комната' };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Объекты недвижимости</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Добавить</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Редактировать' : 'Новый объект'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Название *</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Адрес *</label><input type="text" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Тип</label><select value={form.type || 'apartment'} onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="apartment">Квартира</option><option value="house">Дом</option><option value="commercial">Коммерция</option><option value="room">Комната</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Площадь (м²)</label><input type="number" value={form.area || ''} onChange={e => setForm({ ...form, area: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Комнат</label><input type="number" value={form.rooms || ''} onChange={e => setForm({ ...form, rooms: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex flex-col-reverse md:flex-row gap-2 mt-4">
            <button onClick={resetForm} className="bg-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-300">Отмена</button>
            <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">Сохранить</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(property => {
          const contract = contracts.find(c => c.propertyId === property.id && c.status === 'signed');
          const tenant = contract ? tenants.find(t => t.id === contract.tenantId) : null;
          return (
            <div key={property.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-start justify-between mb-2">
                <div><h3 className="font-semibold">{property.name}</h3><p className="text-sm text-slate-500">{property.address}</p></div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{typeLabels[property.type]}</span>
              </div>
              <p className="text-sm text-slate-600">{property.area} м² • {property.rooms} комн.</p>
              {tenant && <p className="text-sm text-blue-600 mt-1">{tenant.name} • {contract?.rentAmount.toLocaleString()} ₽/мес</p>}
              {!contract && <p className="text-sm text-orange-500 mt-1">Свободно</p>}
              <div className="flex gap-1 mt-2">
                <button onClick={() => { setForm(property); setEditing(property); setShowForm(true); }} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => { if (confirm('Удалить?')) setProperties(properties.filter(p => p.id !== property.id)); }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============ CONTRACTS (новая логика) ============
function ContractsTab({ properties, tenants, contracts, setContracts, setTenants, owners, users, setUsers, setReminders, reminders,
  onSign, onView, onOCR }: {
  properties: Property[]; tenants: Tenant[]; contracts: Contract[];
  setContracts: (c: Contract[]) => void; setTenants: (t: Tenant[]) => void;
  owners: Owner[]; users: User[]; setUsers: (u: User[]) => void;
  setReminders: (r: Reminder[]) => void; reminders: Reminder[];
  onSign: (c: Contract, role: 'tenant' | 'owner') => void;
  onView: (c: Contract) => void;
  onOCR: (contractId: string, role: 'tenant' | 'owner') => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [form, setForm] = useState<Partial<Contract>>({
    propertyId: '', ownerId: '', tenantId: '', startDate: '', endDate: '',
    rentAmount: 0, deposit: 0, notes: '', contractTerms: [],
    tenantPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
    ownerPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
  });
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [newTenantLogin, setNewTenantLogin] = useState('');
  const [newTenantPassword, setNewTenantPassword] = useState('');
  const [editingTerms, setEditingTerms] = useState(false);
  const templates = store.getContractTemplates();

  const applyTemplate = (templateId: string) => {
    const t = templates.find(t => t.id === templateId);
    if (t) setForm({ ...form, contractTerms: [...t.clauses, ...t.specialConditions] });
  };

  const handleSubmit = () => {
    if (!form.propertyId || !form.ownerId || !form.startDate || !form.endDate || !form.rentAmount) return;
    let tenantId = form.tenantId;
    if (!tenantId && newTenantName) {
      const nt: Tenant = { id: uuidv4(), name: newTenantName, phone: newTenantPhone, email: '' };
      let userId: string | undefined;
      if (newTenantLogin && newTenantPassword) {
        userId = uuidv4();
        setUsers([...users, { id: userId, login: newTenantLogin, password: newTenantPassword, role: 'tenant', tenantId: nt.id, name: newTenantName, createdAt: new Date().toISOString() }]);
      }
      setTenants([...tenants, nt]);
      tenantId = nt.id;
    }
    if (!tenantId) return;
    const owner = owners.find(o => o.id === form.ownerId);
    if (editingContract) {
      setContracts(contracts.map(c => c.id === editingContract.id ? { ...c, ...form, tenantId, status: c.status } as Contract : c));
    } else {
      const nc: Contract = {
        id: uuidv4(), propertyId: form.propertyId!, ownerId: form.ownerId!, tenantId,
        startDate: form.startDate!, endDate: form.endDate!, rentAmount: form.rentAmount!,
        deposit: form.deposit || 0, status: 'draft', notes: form.notes || '',
        contractTerms: form.contractTerms || [],
        tenantPassport: form.tenantPassport,
        ownerPassport: owner ? { fullName: owner.fullName, series: owner.passportSeries || '', number: owner.passportNumber || '', issuedBy: owner.passportIssuedBy || '', issueDate: owner.passportDate || '', registrationAddress: owner.registrationAddress || '' } : undefined,
        createdAt: new Date().toISOString(),
      };
      setContracts([...contracts, nc]);
      setReminders([...reminders, { id: uuidv4(), type: 'sign_contract', propertyId: nc.propertyId, contractId: nc.id, title: 'Подписать договор', description: `По объекту "${properties.find(p => p.id === nc.propertyId)?.name}"`, dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() }]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ propertyId: '', ownerId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: '', contractTerms: [], tenantPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' }, ownerPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' } });
    setShowForm(false); setEditingContract(null); setEditingTerms(false);
    setNewTenantName(''); setNewTenantPhone(''); setNewTenantLogin(''); setNewTenantPassword('');
  };

  const statusLabels: Record<string, string> = { draft: 'Черновик', pending_signatures: 'Ожидает подписания', signed: 'Подписан', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { draft: 'bg-slate-100 text-slate-700', pending_signatures: 'bg-yellow-100 text-yellow-700', signed: 'bg-green-100 text-green-700', terminated: 'bg-red-100 text-red-700' };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Договоры аренды</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Новый договор</button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingContract ? 'Редактировать' : 'Новый договор'}</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Объект *</label><select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Собственник *</label><select value={form.ownerId || ''} onChange={e => { const o = owners.find(x => x.id === e.target.value); setForm({ ...form, ownerId: e.target.value, ownerPassport: o ? { fullName: o.fullName, series: o.passportSeries || '', number: o.passportNumber || '', issuedBy: o.passportIssuedBy || '', issueDate: o.passportDate || '', registrationAddress: o.registrationAddress || '' } : form.ownerPassport }); }} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}</select></div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Арендатор</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Существующий</label><select value={form.tenantId || ''} onChange={e => setForm({ ...form, tenantId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">— Новый —</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
                {!form.tenantId && (<>
                  <div><label className="block text-sm font-medium mb-1">ФИО *</label><input type="text" value={newTenantName} onChange={e => setNewTenantName(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                  <div><label className="block text-sm font-medium mb-1">Телефон</label><input type="text" value={newTenantPhone} onChange={e => setNewTenantPhone(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                  <div><label className="block text-sm font-medium mb-1">Логин ЛК</label><input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                  <div><label className="block text-sm font-medium mb-1">Пароль ЛК</label><input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                </>)}
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Паспорт арендатора</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div className="col-span-2"><label className="block text-xs font-medium mb-1">ФИО</label><input type="text" value={form.tenantPassport?.fullName || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, fullName: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
                <div><label className="block text-xs font-medium mb-1">Серия</label><input type="text" value={form.tenantPassport?.series || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, series: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" maxLength={4} /></div>
                <div><label className="block text-xs font-medium mb-1">Номер</label><input type="text" value={form.tenantPassport?.number || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, number: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" maxLength={6} /></div>
                <div className="col-span-2"><label className="block text-xs font-medium mb-1">Кем выдан</label><input type="text" value={form.tenantPassport?.issuedBy || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, issuedBy: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
                <div><label className="block text-xs font-medium mb-1">Дата выдачи</label><input type="date" value={form.tenantPassport?.issueDate || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, issueDate: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
                <div><label className="block text-xs font-medium mb-1">Адрес рег.</label><input type="text" value={form.tenantPassport?.registrationAddress || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, registrationAddress: e.target.value } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
              </div>
              {editingContract && <button onClick={() => onOCR(editingContract.id, 'tenant')} className="mt-2 text-sm text-blue-600 flex items-center gap-1"><Camera className="w-4 h-4" />Распознать из фото</button>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t pt-4">
              <div><label className="block text-sm font-medium mb-1">Дата начала *</label><input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Дата окончания *</label><input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Аренда ₽/мес *</label><input type="number" value={form.rentAmount || ''} onChange={e => setForm({ ...form, rentAmount: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Залог ₽</label><input type="number" value={form.deposit || ''} onChange={e => setForm({ ...form, deposit: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Условия договора</h4>
                <div className="flex gap-2">
                  <select onChange={e => applyTemplate(e.target.value)} className="text-sm border rounded-lg px-2 py-1 outline-none" defaultValue=""><option value="" disabled>Шаблон...</option>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                  <button onClick={() => setEditingTerms(!editingTerms)} className="text-sm text-blue-600 flex items-center gap-1"><Edit2 className="w-3 h-3" />{editingTerms ? 'Готово' : 'Ред.'}</button>
                </div>
              </div>
              {editingTerms ? (
                <textarea value={(form.contractTerms || []).join('\n')} onChange={e => setForm({ ...form, contractTerms: e.target.value.split('\n').filter(s => s.trim()) })} className="w-full border rounded-lg px-3 py-2 outline-none h-40 text-sm" />
              ) : (
                <div className="bg-slate-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                  {(form.contractTerms || []).length === 0 ? <p className="text-sm text-slate-400">Примените шаблон или добавьте вручную</p> : <ol className="list-decimal list-inside space-y-1 text-sm">{(form.contractTerms || []).map((t, i) => <li key={i}>{t}</li>)}</ol>}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col-reverse md:flex-row gap-2 mt-4">
            <button onClick={resetForm} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button>
            <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">{editingContract ? 'Сохранить' : 'Создать'}</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {contracts.map(contract => {
          const property = properties.find(p => p.id === contract.propertyId);
          const tenant = tenants.find(t => t.id === contract.tenantId);
          const owner = owners.find(o => o.id === contract.ownerId);
          return (
            <div key={contract.id} className="bg-white rounded-xl shadow p-4 md:p-5">
              <div className="flex flex-col md:flex-row md:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="font-semibold truncate">{property?.name || 'Объект'}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 text-sm text-slate-600">
                    <div><span className="text-slate-400">Собств.:</span> {owner?.fullName || '—'}</div>
                    <div><span className="text-slate-400">Аренд.:</span> {tenant?.name || '—'}</div>
                    <div><span className="text-slate-400">Платёж:</span> <span className="font-semibold">{contract.rentAmount.toLocaleString()} ₽</span></div>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs">
                    {contract.tenantSignature && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" />Арендатор</span>}
                    {contract.ownerSignature && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" />Собственник</span>}
                    {!contract.tenantSignature && contract.status !== 'draft' && <span className="text-yellow-600">⏳ Арендатор</span>}
                    {!contract.ownerSignature && contract.status !== 'draft' && <span className="text-yellow-600">⏳ Собственник</span>}
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0 flex-wrap">
                  <button onClick={() => onView(contract)} className="p-2 text-slate-400 hover:text-blue-600" title="Просмотр"><Eye className="w-4 h-4" /></button>
                  {contract.status === 'draft' && <button onClick={() => { setForm(contract); setEditingContract(contract); setShowForm(true); }} className="p-2 text-slate-400 hover:text-blue-600" title="Редактировать"><Edit2 className="w-4 h-4" /></button>}
                  {contract.status === 'draft' && <button onClick={() => { setContracts(contracts.map(c => c.id === contract.id ? { ...c, status: 'pending_signatures' as const } : c)); setReminders([...reminders, { id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id, title: 'Подписать договор', description: 'Ожидает подписи', dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() }]); }} className="p-2 text-yellow-600 hover:bg-yellow-50" title="Отправить на подпись"><PenTool className="w-4 h-4" /></button>}
                  {(contract.status === 'pending_signatures' || contract.status === 'signed') && <button onClick={() => onSign(contract, 'owner')} className="p-2 text-amber-600 hover:bg-amber-50" title="Подписать (собств.)"><PenTool className="w-4 h-4" /></button>}
                  {(contract.status === 'pending_signatures' || contract.status === 'signed') && <button onClick={() => onSign(contract, 'tenant')} className="p-2 text-emerald-600 hover:bg-emerald-50" title="Подписать (аренд.)"><PenTool className="w-4 h-4 rotate-180" /></button>}
                  {contract.status !== 'terminated' && <button onClick={() => { if (confirm('Расторгнуть?')) setContracts(contracts.map(c => c.id === contract.id ? { ...c, status: 'terminated' as const } : c)); }} className="p-2 text-slate-400 hover:text-red-600"><XCircle className="w-4 h-4" /></button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {contracts.length === 0 && <div className="text-center py-12 text-slate-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров</p></div>}
    </div>
  );
}

// ============ METERS ============
function MetersTab({ properties, meterReadings, setMeterReadings, utilityRates }: {
  properties: Property[]; meterReadings: MeterReading[]; setMeterReadings: (r: MeterReading[]) => void; utilityRates: UtilityRates;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<MeterReading>>({ propertyId: '', type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
  const meterTypeLabels: Record<string, string> = { water_cold: 'Хол. вода', water_hot: 'Гор. вода', electricity: 'Электрич.', gas: 'Газ' };
  const meterTypeUnits: Record<string, string> = { water_cold: 'м³', water_hot: 'м³', electricity: 'кВт·ч', gas: 'м³' };

  const handleSubmit = () => {
    if (!form.propertyId || !form.currentValue) return;
    const consumption = (form.currentValue || 0) - (form.previousValue || 0);
    setMeterReadings([...meterReadings, { id: uuidv4(), propertyId: form.propertyId!, type: form.type as MeterReading['type'], previousValue: form.previousValue || 0, currentValue: form.currentValue!, date: new Date().toISOString().split('T')[0], tariff: form.tariff || 0, totalAmount: consumption * (form.tariff || 0) }]);
    setForm({ propertyId: '', type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
    setShowForm(false);
  };

  const readingsByProperty: Record<string, MeterReading[]> = {};
  meterReadings.forEach(r => { if (!readingsByProperty[r.propertyId]) readingsByProperty[r.propertyId] = []; readingsByProperty[r.propertyId].push(r); });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Счётчики</h2>
        <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Показания</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Объект</label><select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Тип</label><select value={form.type || 'water_cold'} onChange={e => setForm({ ...form, type: e.target.value as MeterReading['type'], tariff: utilityRates[e.target.value as keyof UtilityRates] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="water_cold">Хол. вода</option><option value="water_hot">Гор. вода</option><option value="electricity">Электричество</option><option value="gas">Газ</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Пред. ({form.type ? meterTypeUnits[form.type] : ''})</label><input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Текущ. ({form.type ? meterTypeUnits[form.type] : ''})</label><input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Тариф ₽</label><input type="number" step="0.01" value={form.tariff || ''} onChange={e => setForm({ ...form, tariff: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Итого</label><div className="border rounded-lg px-3 py-2.5 bg-slate-50 font-semibold text-blue-600">{(((form.currentValue || 0) - (form.previousValue || 0)) * (form.tariff || 0)).toLocaleString()} ₽</div></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">Сохранить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      {Object.entries(readingsByProperty).map(([pid, readings]) => (
        <div key={pid} className="bg-white rounded-xl shadow p-4 mb-4">
          <h3 className="font-semibold mb-2">{properties.find(p => p.id === pid)?.name}</h3>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500 border-b"><th className="pb-2 pr-3">Дата</th><th className="pb-2 pr-3">Тип</th><th className="pb-2 pr-3">Расход</th><th className="pb-2">Сумма</th></tr></thead><tbody>{readings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(r => (<tr key={r.id} className="border-b border-slate-100"><td className="py-2 pr-3">{format(new Date(r.date), 'd MMM yyyy', { locale: ru })}</td><td className="py-2 pr-3">{meterTypeLabels[r.type]}</td><td className="py-2 pr-3">{(r.currentValue - r.previousValue).toFixed(2)} {meterTypeUnits[r.type]}</td><td className="py-2 font-semibold">{r.totalAmount.toLocaleString()} ₽</td></tr>))}</tbody></table></div>
        </div>
      ))}
      {meterReadings.length === 0 && <div className="text-center py-12 text-slate-500"><Gauge className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет показаний</p></div>}
    </div>
  );
}

// ============ REMINDERS ============
function RemindersTab({ reminders, setReminders, properties }: { reminders: Reminder[]; setReminders: (r: Reminder[]) => void; properties: Property[]; }) {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const filtered = reminders.filter(r => { if (filter === 'active') return !r.isCompleted; if (filter === 'completed') return r.isCompleted; return true; }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const toggle = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));
  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор', sign_contract: 'Подписание' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700', sign_contract: 'bg-purple-100 text-purple-700' };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Напоминания</h2>
      <div className="flex gap-2 mb-4">{[{ id: 'active', label: 'Активные' }, { id: 'completed', label: 'Выполненные' }, { id: 'all', label: 'Все' }].map(f => (<button key={f.id} onClick={() => setFilter(f.id as any)} className={`px-3 py-2 rounded-lg text-sm ${filter === f.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>{f.label}</button>))}</div>
      <div className="space-y-2">{filtered.map(r => {
        const daysUntil = differenceInDays(new Date(r.dueDate), new Date());
        const isOverdue = daysUntil < 0 && !r.isCompleted;
        return (
          <div key={r.id} className={`bg-white rounded-xl shadow p-3 md:p-4 flex items-center gap-3 ${isOverdue ? 'border-l-4 border-red-500' : r.isCompleted ? 'opacity-60' : ''}`}>
            <button onClick={() => toggle(r.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${r.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'}`}>{r.isCompleted && <CheckCircle className="w-4 h-4" />}</button>
            <div className="flex-1 min-w-0">
              <p className={`font-medium text-sm ${r.isCompleted ? 'line-through text-slate-400' : ''}`}>{r.title}</p>
              <div className="flex items-center gap-2 mt-1"><span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[r.type] || 'bg-slate-100 text-slate-600'}`}>{typeLabels[r.type] || r.type}</span><span className="text-xs text-slate-400 truncate">{properties.find(p => p.id === r.propertyId)?.name}</span></div>
            </div>
            <div className="text-right flex-shrink-0"><p className={`text-sm ${isOverdue ? 'text-red-600' : 'text-slate-600'}`}>{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p>{!r.isCompleted && <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>{isOverdue ? `-${Math.abs(daysUntil)}д` : daysUntil === 0 ? 'Сегодня' : `${daysUntil}д`}</p>}</div>
            <button onClick={() => setReminders(reminders.filter(x => x.id !== r.id))} className="p-1 text-slate-400 hover:text-red-600 flex-shrink-0"><Trash2 className="w-4 h-4" /></button>
          </div>
        );
      })}</div>
      {filtered.length === 0 && <div className="text-center py-12 text-slate-500"><Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p></div>}
    </div>
  );
}

// ============ USERS ============
function UsersTab({ users, setUsers, tenants }: { users: User[]; setUsers: (u: User[]) => void; tenants: Tenant[]; }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<User>>({ login: '', password: '', role: 'tenant', name: '' });
  const handleSubmit = () => {
    if (!form.login || !form.password || !form.name) return;
    setUsers([...users, { id: uuidv4(), login: form.login!, password: form.password!, role: form.role as User['role'], name: form.name!, createdAt: new Date().toISOString() }]);
    setForm({ login: '', password: '', role: 'tenant', name: '' }); setShowForm(false);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Пользователи</h2><button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Добавить</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Имя *</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Роль</label><select value={form.role || 'tenant'} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="tenant">Арендатор</option><option value="owner">Собственник</option><option value="admin">Администратор</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Логин *</label><input type="text" value={form.login || ''} onChange={e => setForm({ ...form, login: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Пароль *</label><input type="text" value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg">Сохранить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr className="text-left text-sm text-slate-500"><th className="px-4 py-3">Имя</th><th className="px-4 py-3">Логин</th><th className="px-4 py-3">Роль</th><th className="px-4 py-3"></th></tr></thead><tbody>{users.map(u => (<tr key={u.id} className="border-t"><td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3 text-sm">{u.login}</td><td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-blue-100 text-blue-700' : u.role === 'owner' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{u.role === 'admin' ? 'Админ' : u.role === 'owner' ? 'Собств.' : 'Аренд.'}</span></td><td className="px-4 py-3"><button onClick={() => { if (u.id !== 'admin-001' && confirm('Удалить?')) setUsers(users.filter(x => x.id !== u.id)); }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody></table></div>
    </div>
  );
}

// ============ OWNERS ============
function OwnersTab({ owners, setOwners, users, setUsers }: { owners: Owner[]; setOwners: (o: Owner[]) => void; users: User[]; setUsers: (u: User[]) => void; }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Owner>>({ fullName: '', phone: '', email: '' });
  const [createLogin, setCreateLogin] = useState(false);
  const [login, setLogin] = useState(''); const [password, setPassword] = useState('');
  const handleSubmit = () => {
    if (!form.fullName) return;
    let userId: string | undefined;
    if (createLogin && login && password) { userId = uuidv4(); setUsers([...users, { id: userId, login, password, role: 'owner', name: form.fullName!, createdAt: new Date().toISOString() }]); }
    const newOwner: Owner = { id: uuidv4(), fullName: form.fullName!, phone: form.phone || '', email: form.email || '', userId, createdAt: new Date().toISOString() };
    setOwners([...owners, newOwner]);
    if (userId) setUsers(users.map(u => u.id === userId ? { ...u, ownerId: newOwner.id } : u));
    setForm({ fullName: '', phone: '', email: '' }); setShowForm(false); setCreateLogin(false); setLogin(''); setPassword('');
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Собственники</h2><button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Добавить</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">ФИО *</label><input type="text" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Телефон</label><input type="text" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <label className="flex items-center gap-2 mt-3 cursor-pointer"><input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)} className="w-4 h-4" /><span className="text-sm">Создать логин</span></label>
          {createLogin && <div className="grid grid-cols-2 gap-3 mt-2"><div><input type="text" value={login} onChange={e => setLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Логин" /></div><div><input type="text" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Пароль" /></div></div>}
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg">Сохранить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr className="text-left text-sm text-slate-500"><th className="px-4 py-3">ФИО</th><th className="px-4 py-3">Телефон</th><th className="px-4 py-3">ЛК</th><th className="px-4 py-3"></th></tr></thead><tbody>{owners.map(o => (<tr key={o.id} className="border-t"><td className="px-4 py-3 font-medium">{o.fullName}</td><td className="px-4 py-3 text-sm">{o.phone || '—'}</td><td className="px-4 py-3">{o.userId ? <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Есть</span> : <span className="text-xs bg-slate-100 px-2 py-1 rounded-full">Нет</span>}</td><td className="px-4 py-3"><button onClick={() => { if (confirm('Удалить?')) { if (o.userId) setUsers(users.filter(u => u.id !== o.userId)); setOwners(owners.filter(x => x.id !== o.id)); } }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody></table></div>
    </div>
  );
}

// ============ MANAGEMENT CONTRACTS ============
function ManagementContractsTab({ owners, properties, managementContracts, setManagementContracts }: {
  owners: Owner[]; properties: Property[]; managementContracts: ManagementContract[]; setManagementContracts: (c: ManagementContract[]) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<ManagementContract>>({ ownerId: '', propertyId: '', startDate: '', endDate: '', commissionPercent: 10, responsibilities: [] });
  const handleSubmit = () => {
    if (!form.ownerId || !form.propertyId || !form.startDate || !form.endDate) return;
    setManagementContracts([...managementContracts, { id: uuidv4(), ownerId: form.ownerId!, propertyId: form.propertyId!, startDate: form.startDate!, endDate: form.endDate!, commissionPercent: form.commissionPercent || 10, responsibilities: form.responsibilities || [], status: 'active', notes: '', createdAt: new Date().toISOString() }]);
    setForm({ ownerId: '', propertyId: '', startDate: '', endDate: '', commissionPercent: 10, responsibilities: [] }); setShowForm(false);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Договоры управления</h2><button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Новый</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Собственник</label><select value={form.ownerId || ''} onChange={e => setForm({ ...form, ownerId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Объект</label><select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Начало</label><input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Окончание</label><input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Комиссия %</label><input type="number" value={form.commissionPercent || ''} onChange={e => setForm({ ...form, commissionPercent: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg">Создать</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      <div className="space-y-3">{managementContracts.map(c => (<div key={c.id} className="bg-white rounded-xl shadow p-4"><div className="flex items-center gap-3"><Briefcase className="w-5 h-5 text-amber-600" /><div className="flex-1"><p className="font-semibold">{properties.find(p => p.id === c.propertyId)?.name}</p><p className="text-sm text-slate-500">{owners.find(o => o.id === c.ownerId)?.fullName} • Комиссия {c.commissionPercent}%</p></div><span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Активный</span></div></div>))}</div>
    </div>
  );
}

// ============ TEMPLATES ============
function TemplatesTab() {
  const templates = store.getContractTemplates();
  const typeLabels: Record<string, string> = { apartment: 'Квартира', house: 'Дом', commercial: 'Коммерция', room: 'Комната' };
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Шаблоны договоров</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{templates.map(t => (
        <div key={t.id} className="bg-white rounded-xl shadow p-5"><div className="flex items-center gap-3 mb-3"><FileCheck className="w-6 h-6 text-blue-500" /><div><h3 className="font-semibold">{t.name}</h3><span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">{typeLabels[t.propertyType]}</span></div></div><p className="text-sm text-slate-500">Пунктов: {t.clauses.length} • Условий: {t.specialConditions.length}</p></div>
      ))}</div>
    </div>
  );
}

// ============ SETTINGS ============
function SettingsTab({ utilityRates, setUtilityRates }: { utilityRates: UtilityRates; setUtilityRates: (r: UtilityRates) => void; }) {
  const [rates, setRates] = useState(utilityRates);
  const [saved, setSaved] = useState(false);
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Тарифы</h2>
      <div className="bg-white rounded-xl shadow p-4 md:p-6 max-w-lg space-y-4">
        <div><label className="block text-sm font-medium mb-1 flex items-center gap-2"><Droplets className="w-4 h-4 text-blue-500" />Хол. вода ₽/м³</label><input type="number" step="0.01" value={rates.water_cold} onChange={e => setRates({ ...rates, water_cold: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1 flex items-center gap-2"><Droplets className="w-4 h-4 text-red-500" />Гор. вода ₽/м³</label><input type="number" step="0.01" value={rates.water_hot} onChange={e => setRates({ ...rates, water_hot: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1 flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-500" />Электричество ₽/кВт·ч</label><input type="number" step="0.01" value={rates.electricity} onChange={e => setRates({ ...rates, electricity: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-500" />Газ ₽/м³</label><input type="number" step="0.01" value={rates.gas} onChange={e => setRates({ ...rates, gas: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
        <button onClick={() => { setUtilityRates(rates); setSaved(true); setTimeout(() => setSaved(false), 2000); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-white ${saved ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}`}>{saved ? <><CheckCircle className="w-4 h-4" />Сохранено</> : <><Save className="w-4 h-4" />Сохранить</>}</button>
      </div>
    </div>
  );
}

// ============ TENANT DASHBOARD ============
function TenantDashboard({ currentUser, tenants, contracts, properties, meterReadings, reminders }: {
  currentUser: User; tenants: Tenant[]; contracts: Contract[]; properties: Property[]; meterReadings: MeterReading[]; reminders: Reminder[];
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;
  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);
  const myReminders = reminders.filter(r => r.propertyId === contract?.propertyId && !r.isCompleted);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-2">Добро пожаловать, {currentUser.name}!</h2>
      <p className="text-slate-500 mb-6">Ваш личный кабинет</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Объект</p><p className="font-bold">{property?.name || '—'}</p><p className="text-xs text-slate-400">{property?.address}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Аренда/мес</p><p className="text-2xl font-bold">{contract?.rentAmount.toLocaleString() || 0} ₽</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Ком. услуги</p><p className="text-2xl font-bold text-blue-600">{myReadings.reduce((s, r) => s + r.totalAmount, 0).toLocaleString()} ₽</p></div>
      </div>
      {contract && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><FileText className="w-5 h-5 text-blue-500" />Ваш договор</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div><p className="text-slate-400">Период</p><p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p></div>
            <div><p className="text-slate-400">Осталось</p><p>{differenceInDays(new Date(contract.endDate), new Date())} дн.</p></div>
            <div><p className="text-slate-400">Статус</p><span className={`text-xs px-2 py-1 rounded-full ${contract.status === 'signed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{contract.status === 'signed' ? 'Подписан' : 'Ожидает подписи'}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ TENANT CONTRACT ============
function TenantContractTab({ currentUser, contracts, properties, owners, onView, onSign }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; owners: Owner[];
  onView: (c: Contract) => void; onSign: (c: Contract, role: 'tenant' | 'owner') => void;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;
  const owner = contract ? owners.find(o => o.id === contract.ownerId) : null;
  if (!contract) return <div className="text-center py-12 text-slate-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договора</p></div>;

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Мой договор</h2>
      <div className="bg-white rounded-xl shadow p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="flex-1"><h3 className="text-lg font-semibold">{property?.name}</h3><p className="text-sm text-slate-500">{property?.address}</p></div>
          <span className={`text-xs px-3 py-1 rounded-full self-start ${contract.status === 'signed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{contract.status === 'signed' ? 'Подписан' : 'Ожидает подписи'}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
          <div><p className="text-slate-400">Собственник</p><p className="font-medium">{owner?.fullName}</p></div>
          <div><p className="text-slate-400">Период</p><p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p></div>
          <div><p className="text-slate-400">Аренда</p><p className="text-xl font-bold text-blue-600">{contract.rentAmount.toLocaleString()} ₽<span className="text-sm text-slate-400">/мес</span></p></div>
          <div><p className="text-slate-400">Залог</p><p className="font-medium">{contract.deposit.toLocaleString()} ₽</p></div>
        </div>
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Статус подписания</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className={`p-3 rounded-lg ${contract.ownerSignature ? 'bg-green-50' : 'bg-yellow-50'}`}><p className="text-sm">{contract.ownerSignature ? '✅ Собственник подписал' : '⏳ Ожидает подпись собственника'}</p></div>
            <div className={`p-3 rounded-lg ${contract.tenantSignature ? 'bg-green-50' : 'bg-yellow-50'}`}><p className="text-sm">{contract.tenantSignature ? '✅ Вы подписали' : '⏳ Ожидает ваша подпись'}</p></div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button onClick={() => onView(contract)} className="flex items-center gap-2 bg-slate-100 px-4 py-2.5 rounded-lg hover:bg-slate-200 text-sm"><Eye className="w-4 h-4" />Просмотр</button>
            {!contract.tenantSignature && (contract.status === 'pending_signatures' || contract.status === 'signed') && <button onClick={() => onSign(contract, 'tenant')} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 text-sm"><PenTool className="w-4 h-4" />Подписать</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ TENANT METERS ============
function TenantMetersTab({ currentUser, contracts, properties, meterReadings, setMeterReadings, utilityRates }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; meterReadings: MeterReading[]; setMeterReadings: (r: MeterReading[]) => void; utilityRates: UtilityRates;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<MeterReading>>({ type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold });
  const meterTypeLabels: Record<string, string> = { water_cold: 'Хол. вода', water_hot: 'Гор. вода', electricity: 'Электрич.', gas: 'Газ' };
  const meterTypeUnits: Record<string, string> = { water_cold: 'м³', water_hot: 'м³', electricity: 'кВт·ч', gas: 'м³' };
  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);

  const handleSubmit = () => {
    if (!contract || !form.currentValue) return;
    const consumption = (form.currentValue || 0) - (form.previousValue || 0);
    if (consumption < 0) { alert('Ошибка'); return; }
    setMeterReadings([...meterReadings, { id: uuidv4(), propertyId: contract.propertyId, type: form.type as MeterReading['type'], previousValue: form.previousValue || 0, currentValue: form.currentValue!, date: new Date().toISOString().split('T')[0], tariff: form.tariff || 0, totalAmount: consumption * (form.tariff || 0) }]);
    setForm({ type: 'water_cold', previousValue: 0, currentValue: 0, tariff: utilityRates.water_cold }); setShowForm(false);
  };

  if (!contract) return <div className="text-center py-12 text-slate-500"><Gauge className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договора</p></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Показания</h2><button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700"><Plus className="w-4 h-4" />Передать</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Тип</label><select value={form.type || 'water_cold'} onChange={e => setForm({ ...form, type: e.target.value as MeterReading['type'], tariff: utilityRates[e.target.value as keyof UtilityRates] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="water_cold">Хол. вода</option><option value="water_hot">Гор. вода</option><option value="electricity">Электричество</option><option value="gas">Газ</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Тариф ₽</label><input type="number" step="0.01" value={form.tariff || ''} onChange={e => setForm({ ...form, tariff: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Пред. ({form.type ? meterTypeUnits[form.type] : ''})</label><input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Текущ. ({form.type ? meterTypeUnits[form.type] : ''})</label><input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="mt-3 p-3 bg-blue-50 rounded-lg"><p className="text-sm">К оплате: <span className="font-bold text-blue-600">{(((form.currentValue || 0) - (form.previousValue || 0)) * (form.tariff || 0)).toLocaleString()} ₽</span></p></div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg">Отправить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow p-4 md:p-6">
        <h3 className="font-semibold mb-3">История</h3>
        {myReadings.length === 0 ? <p className="text-slate-500 text-sm">Нет показаний</p> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500 border-b"><th className="pb-2 pr-3">Дата</th><th className="pb-2 pr-3">Тип</th><th className="pb-2 pr-3">Расход</th><th className="pb-2">Сумма</th></tr></thead><tbody>{myReadings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(r => (<tr key={r.id} className="border-b border-slate-100"><td className="py-2 pr-3">{format(new Date(r.date), 'd MMM yyyy', { locale: ru })}</td><td className="py-2 pr-3">{meterTypeLabels[r.type]}</td><td className="py-2 pr-3">{(r.currentValue - r.previousValue).toFixed(2)} {meterTypeUnits[r.type]}</td><td className="py-2 font-semibold">{r.totalAmount.toLocaleString()} ₽</td></tr>))}</tbody></table></div>
        )}
      </div>
    </div>
  );
}

// ============ TENANT BILLS ============
function TenantBillsTab({ currentUser, contracts, meterReadings }: { currentUser: User; contracts: Contract[]; meterReadings: MeterReading[]; }) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);
  const meterTypeLabels: Record<string, string> = { water_cold: 'Хол. вода', water_hot: 'Гор. вода', electricity: 'Электрич.', gas: 'Газ' };
  const byMonth: Record<string, MeterReading[]> = {};
  myReadings.forEach(r => { const m = r.date.substring(0, 7); if (!byMonth[m]) byMonth[m] = []; byMonth[m].push(r); });
  const sortedMonths = Object.keys(byMonth).sort().reverse();
  if (!contract) return <div className="text-center py-12 text-slate-500"><TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет данных</p></div>;

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Начисления</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Аренда/мес</p><p className="text-2xl font-bold">{contract.rentAmount.toLocaleString()} ₽</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Ком. услуги (всего)</p><p className="text-2xl font-bold text-blue-600">{myReadings.reduce((s, r) => s + r.totalAmount, 0).toLocaleString()} ₽</p></div>
      </div>
      {sortedMonths.map(month => {
        const readings = byMonth[month]; const total = readings.reduce((s, r) => s + r.totalAmount, 0);
        const [y, m] = month.split('-'); const d = new Date(Number(y), Number(m) - 1);
        return (
          <div key={month} className="bg-white rounded-xl shadow p-4 mb-4">
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">{format(d, 'MMMM yyyy', { locale: ru })}</h3><span className="font-bold text-blue-600">{total.toLocaleString()} ₽</span></div>
            {readings.map(r => (<div key={r.id} className="flex justify-between text-sm py-1 border-b border-slate-100 last:border-0"><span>{meterTypeLabels[r.type]}</span><span className="font-semibold">{r.totalAmount.toLocaleString()} ₽</span></div>))}
          </div>
        );
      })}
      {myReadings.length === 0 && <div className="text-center py-12 text-slate-500"><TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет начислений</p></div>}
    </div>
  );
}

// ============ TENANT REMINDERS ============
function TenantRemindersTab({ currentUser, contracts, reminders, setReminders }: {
  currentUser: User; contracts: Contract[]; reminders: Reminder[]; setReminders: (r: Reminder[]) => void;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const myReminders = reminders.filter(r => r.propertyId === contract?.propertyId);
  const toggle = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));
  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор', sign_contract: 'Подписание' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700', sign_contract: 'bg-purple-100 text-purple-700' };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Напоминания</h2>
      <div className="space-y-2">{myReminders.sort((a, b) => { if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1; return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(); }).map(r => {
        const daysUntil = differenceInDays(new Date(r.dueDate), new Date()); const isOverdue = daysUntil < 0 && !r.isCompleted;
        return (
          <div key={r.id} className={`bg-white rounded-xl shadow p-3 flex items-center gap-3 ${isOverdue ? 'border-l-4 border-red-500' : r.isCompleted ? 'opacity-60' : ''}`}>
            <button onClick={() => toggle(r.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${r.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'}`}>{r.isCompleted && <CheckCircle className="w-4 h-4" />}</button>
            <div className="flex-1"><p className={`font-medium text-sm ${r.isCompleted ? 'line-through text-slate-400' : ''}`}>{r.title}</p><span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[r.type] || 'bg-slate-100'}`}>{typeLabels[r.type] || r.type}</span></div>
            <p className={`text-sm ${isOverdue ? 'text-red-600' : 'text-slate-600'}`}>{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p>
          </div>
        );
      })}</div>
      {myReminders.length === 0 && <div className="text-center py-12 text-slate-500"><Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p></div>}
    </div>
  );
}

// ============ OWNER DASHBOARD ============
function OwnerDashboard({ currentUser, owners, properties, contracts, managementContracts }: {
  currentUser: User; owners: Owner[]; properties: Property[]; contracts: Contract[]; managementContracts: ManagementContract[];
}) {
  const myProperties = properties.filter(p => managementContracts.find(c => c.propertyId === p.id && c.ownerId === currentUser.ownerId && c.status === 'active'));
  const myContracts = contracts.filter(c => myProperties.some(p => p.id === c.propertyId));
  const active = myContracts.filter(c => c.status === 'signed');
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-2">Мои объекты</h2>
      <p className="text-slate-500 mb-6">{owners.find(o => o.id === currentUser.ownerId)?.fullName}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Объектов</p><p className="text-2xl font-bold">{myProperties.length}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Активных договоров</p><p className="text-2xl font-bold">{active.length}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Доход/мес</p><p className="text-2xl font-bold">{active.reduce((s, c) => s + c.rentAmount, 0).toLocaleString()} ₽</p></div>
      </div>
    </div>
  );
}

// ============ OWNER CONTRACTS ============
function OwnerContractsTab({ currentUser, contracts, properties, owners, tenants, onView, onSign }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; owners: Owner[]; tenants: Tenant[];
  onView: (c: Contract) => void; onSign: (c: Contract, role: 'tenant' | 'owner') => void;
}) {
  const myContracts = contracts.filter(c => c.ownerId === currentUser.ownerId);
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Договоры аренды</h2>
      {myContracts.length === 0 ? <div className="text-center py-12 text-slate-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров</p></div> : (
        <div className="space-y-3">{myContracts.map(c => {
          const p = properties.find(x => x.id === c.propertyId); const t = tenants.find(x => x.id === c.tenantId);
          return (
            <div key={c.id} className="bg-white rounded-xl shadow p-4">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1"><h3 className="font-semibold">{p?.name}</h3><p className="text-sm text-slate-500">{t?.name} • {c.rentAmount.toLocaleString()} ₽/мес</p>
                  <div className="flex flex-wrap gap-2 mt-2 text-xs">
                    <span className={`px-2 py-0.5 rounded-full ${c.status === 'signed' ? 'bg-green-100 text-green-700' : c.status === 'pending_signatures' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>{c.status === 'signed' ? 'Подписан' : c.status === 'pending_signatures' ? 'Ожидает' : c.status}</span>
                    {c.ownerSignature && <span className="text-green-600">✅ Вы подписали</span>}
                    {!c.ownerSignature && <span className="text-yellow-600">⏳ Ожидает подпись</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onView(c)} className="flex items-center gap-1 bg-slate-100 px-3 py-2 rounded-lg text-sm"><Eye className="w-4 h-4" />Просмотр</button>
                  {!c.ownerSignature && (c.status === 'pending_signatures' || c.status === 'signed') && <button onClick={() => onSign(c, 'owner')} className="flex items-center gap-1 bg-amber-600 text-white px-3 py-2 rounded-lg text-sm"><PenTool className="w-4 h-4" />Подписать</button>}
                </div>
              </div>
            </div>
          );
        })}</div>
      )}
    </div>
  );
}

// ============ OWNER MANAGEMENT ============
function OwnerManagementTab({ currentUser, managementContracts, properties }: { currentUser: User; managementContracts: ManagementContract[]; properties: Property[]; }) {
  const my = managementContracts.filter(c => c.ownerId === currentUser.ownerId);
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Договоры управления</h2>
      {my.length === 0 ? <div className="text-center py-12 text-slate-500"><Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров</p></div> : (
        <div className="space-y-3">{my.map(c => (<div key={c.id} className="bg-white rounded-xl shadow p-4"><div className="flex items-center gap-3"><Briefcase className="w-5 h-5 text-amber-600" /><div><p className="font-semibold">{properties.find(p => p.id === c.propertyId)?.name}</p><p className="text-sm text-slate-500">Комиссия {c.commissionPercent}%</p></div></div></div>))}</div>
      )}
    </div>
  );
}

// ============ OWNER PASSPORT ============
function OwnerPassportTab({ currentUser, owners, setOwners }: { currentUser: User; owners: Owner[]; setOwners: (o: Owner[]) => void; }) {
  const owner = owners.find(o => o.id === currentUser.ownerId);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Owner>>(owner || {});
  const fileRef = useRef<HTMLInputElement>(null);
  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onloadend = () => setForm({ ...form, passportPhoto: r.result as string }); r.readAsDataURL(f); } };
  const handleSave = () => { if (!owner) return; setOwners(owners.map(o => o.id === owner.id ? { ...o, ...form } : o)); setEditing(false); };
  if (!owner) return <div className="text-center py-12 text-slate-500"><CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет данных</p></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Паспортные данные</h2>{!editing && <button onClick={() => { setForm(owner); setEditing(true); }} className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2.5 rounded-lg hover:bg-amber-700"><Edit2 className="w-4 h-4" />Редактировать</button>}</div>
      <div className="bg-white rounded-xl shadow p-4 md:p-6 max-w-2xl">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <div className="w-40 h-52 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative mx-auto md:mx-0">
              {form.passportPhoto ? <img src={form.passportPhoto} alt="" className="w-full h-full object-cover" /> : <div className="text-center text-slate-400"><Camera className="w-8 h-8 mx-auto mb-2" /><p className="text-xs">Фото</p></div>}
              {editing && <button onClick={() => fileRef.current?.click()} className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 flex items-center justify-center gap-1"><Upload className="w-3 h-3" />Загрузить</button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </div>
          <div className="flex-1 space-y-3">
            <div><label className="block text-sm font-medium mb-1">ФИО</label>{editing ? <input type="text" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p className="font-medium">{owner.fullName}</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Серия</label>{editing ? <input type="text" value={form.passportSeries || ''} onChange={e => setForm({ ...form, passportSeries: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" maxLength={4} /> : <p>{owner.passportSeries || '—'}</p>}</div>
              <div><label className="block text-sm font-medium mb-1">Номер</label>{editing ? <input type="text" value={form.passportNumber || ''} onChange={e => setForm({ ...form, passportNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" maxLength={6} /> : <p>{owner.passportNumber || '—'}</p>}</div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Кем выдан</label>{editing ? <input type="text" value={form.passportIssuedBy || ''} onChange={e => setForm({ ...form, passportIssuedBy: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p className="text-sm">{owner.passportIssuedBy || '—'}</p>}</div>
            <div><label className="block text-sm font-medium mb-1">Дата выдачи</label>{editing ? <input type="date" value={form.passportDate || ''} onChange={e => setForm({ ...form, passportDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p>{owner.passportDate ? format(new Date(owner.passportDate), 'd MMMM yyyy', { locale: ru }) : '—'}</p>}</div>
          </div>
        </div>
        {editing && <div className="flex gap-2 mt-4"><button onClick={handleSave} className="bg-amber-600 text-white px-4 py-2.5 rounded-lg">Сохранить</button><button onClick={() => { setForm(owner); setEditing(false); }} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>}
      </div>
    </div>
  );
}

// ============ OWNER REMINDERS ============
function OwnerRemindersTab({ currentUser, properties, reminders, managementContracts }: {
  currentUser: User; properties: Property[]; reminders: Reminder[]; managementContracts: ManagementContract[];
}) {
  const myProps = properties.filter(p => managementContracts.find(c => c.propertyId === p.id && c.ownerId === currentUser.ownerId && c.status === 'active'));
  const my = reminders.filter(r => myProps.some(p => p.id === r.propertyId) && !r.isCompleted);
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Напоминания</h2>
      {my.length === 0 ? <div className="text-center py-12 text-slate-500"><Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет напоминаний</p></div> : (
        <div className="space-y-2">{my.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map(r => (
          <div key={r.id} className="bg-white rounded-xl shadow p-3 flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-orange-500" /><div className="flex-1"><p className="font-medium text-sm">{r.title}</p><p className="text-xs text-slate-400">{properties.find(p => p.id === r.propertyId)?.name}</p></div><p className="text-sm text-slate-600">{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p></div>
        ))}</div>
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingContract, setSigningContract] = useState<{ contract: Contract; role: 'tenant' | 'owner' } | null>(null);
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);
  const [ocrForContract, setOcrForContract] = useState<{ contractId: string; role: 'tenant' | 'owner' } | null>(null);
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

  const handleLogin = (user: User) => {
    setCurrentUserState(user); store.setCurrentUser(user);
    if (user.role === 'admin') setActiveTab('dashboard');
    else if (user.role === 'owner') setActiveTab('owner-dashboard');
    else setActiveTab('tenant-dashboard');
  };
  const handleLogout = () => { setCurrentUserState(null); store.setCurrentUser(null); };

  const handleSign = (contract: Contract, role: 'tenant' | 'owner') => setSigningContract({ contract, role });

  const handleSignatureSave = (signature: string) => {
    if (!signingContract) return;
    const { contract, role } = signingContract;
    const updated = { ...contract };
    if (role === 'tenant') { updated.tenantSignature = signature; updated.tenantSignedAt = new Date().toISOString(); }
    else { updated.ownerSignature = signature; updated.ownerSignedAt = new Date().toISOString(); }

    if (updated.tenantSignature && updated.ownerSignature) {
      updated.status = 'signed'; updated.signedAt = new Date().toISOString();
      setReminders([...reminders, { id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id, title: 'Договор подписан!', description: `Обе стороны подписали договор по "${properties.find(p => p.id === contract.propertyId)?.name}"`, dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() }]);
    } else {
      if (updated.status === 'draft') updated.status = 'pending_signatures';
      const otherRole = role === 'tenant' ? 'owner' : 'tenant';
      setReminders([...reminders, { id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id, title: `${role === 'tenant' ? 'Арендатор' : 'Собственник'} подписал`, description: `Ожидает подпись ${otherRole === 'tenant' ? 'арендатора' : 'собственника'}`, dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() }]);
    }
    setContracts(contracts.map(c => c.id === contract.id ? updated : c));
    setSigningContract(null);
  };

  const handleOCRSave = (data: any) => {
    if (!ocrForContract) return;
    const contract = contracts.find(c => c.id === ocrForContract.contractId);
    if (contract) {
      const updated = { ...contract };
      if (ocrForContract.role === 'tenant') updated.tenantPassport = data;
      else updated.ownerPassport = data;
      setContracts(contracts.map(c => c.id === ocrForContract.contractId ? updated : c));
    }
    setOcrForContract(null);
  };

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  const renderContent = () => {
    if (currentUser.role === 'admin') {
      switch (activeTab) {
        case 'dashboard': return <Dashboard properties={properties} contracts={contracts} reminders={reminders} meterReadings={meterReadings} />;
        case 'properties': return <PropertiesTab properties={properties} setProperties={setProperties} tenants={tenants} contracts={contracts} />;
        case 'contracts': return <ContractsTab properties={properties} tenants={tenants} contracts={contracts} setContracts={setContracts} setTenants={setTenants} owners={owners} users={users} setUsers={setUsers} setReminders={setReminders} reminders={reminders} onSign={handleSign} onView={setViewingContract} onOCR={(id, role) => setOcrForContract({ contractId: id, role })} />;
        case 'owners': return <OwnersTab owners={owners} setOwners={setOwners} users={users} setUsers={setUsers} />;
        case 'management': return <ManagementContractsTab owners={owners} properties={properties} managementContracts={managementContracts} setManagementContracts={setManagementContracts} />;
        case 'templates': return <TemplatesTab />;
        case 'meters': return <MetersTab properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'reminders': return <RemindersTab reminders={reminders} setReminders={setReminders} properties={properties} />;
        case 'users': return <UsersTab users={users} setUsers={setUsers} tenants={tenants} />;
        case 'settings': return <SettingsTab utilityRates={utilityRates} setUtilityRates={setUtilityRates} />;
        default: return null;
      }
    } else if (currentUser.role === 'owner') {
      switch (activeTab) {
        case 'owner-dashboard': return <OwnerDashboard currentUser={currentUser} owners={owners} properties={properties} contracts={contracts} managementContracts={managementContracts} />;
        case 'owner-contracts': return <OwnerContractsTab currentUser={currentUser} contracts={contracts} properties={properties} owners={owners} tenants={tenants} onView={setViewingContract} onSign={handleSign} />;
        case 'owner-management': return <OwnerManagementTab currentUser={currentUser} managementContracts={managementContracts} properties={properties} />;
        case 'owner-passport': return <OwnerPassportTab currentUser={currentUser} owners={owners} setOwners={setOwners} />;
        case 'owner-reminders': return <OwnerRemindersTab currentUser={currentUser} properties={properties} reminders={reminders} managementContracts={managementContracts} />;
        default: return null;
      }
    } else {
      switch (activeTab) {
        case 'tenant-dashboard': return <TenantDashboard currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} meterReadings={meterReadings} reminders={reminders} />;
        case 'tenant-contract': return <TenantContractTab currentUser={currentUser} contracts={contracts} properties={properties} owners={owners} onView={setViewingContract} onSign={handleSign} />;
        case 'tenant-meters': return <TenantMetersTab currentUser={currentUser} contracts={contracts} properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'tenant-bills': return <TenantBillsTab currentUser={currentUser} contracts={contracts} meterReadings={meterReadings} />;
        case 'tenant-reminders': return <TenantRemindersTab currentUser={currentUser} contracts={contracts} reminders={reminders} setReminders={setReminders} />;
        default: return null;
      }
    }
  };

  const Sidebar = currentUser.role === 'admin' ? AdminSidebar : currentUser.role === 'owner' ? OwnerSidebar : TenantSidebar;
  const headerColor = currentUser.role === 'admin' ? 'bg-slate-800' : currentUser.role === 'owner' ? 'bg-amber-800' : 'bg-emerald-800';

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} currentUser={currentUser} onLogout={handleLogout} isMobile={isMobile} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        {isMobile && (
          <header className={`${headerColor} text-white p-4 flex items-center gap-3 sticky top-0 z-30`}>
            <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-lg"><Menu className="w-6 h-6" /></button>
            <h1 className="font-semibold text-sm truncate">
              {currentUser.role === 'admin' ? 'Админ-панель' : currentUser.role === 'owner' ? 'Кабинет собственника' : 'Мой дом'}
            </h1>
          </header>
        )}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{renderContent()}</main>
      </div>

      {signingContract && <SignaturePad title={`Подпись: ${signingContract.role === 'tenant' ? 'Арендатор' : 'Собственник'}`} subtitle={properties.find(p => p.id === signingContract.contract.propertyId)?.name || ''} onSave={handleSignatureSave} onCancel={() => setSigningContract(null)} />}
      {viewingContract && <ContractView contract={viewingContract} property={properties.find(p => p.id === viewingContract.propertyId)} tenant={tenants.find(t => t.id === viewingContract.tenantId)} owner={owners.find(o => o.id === viewingContract.ownerId)} onClose={() => setViewingContract(null)} />}
      {ocrForContract && <PassportOCR onRecognize={handleOCRSave} onCancel={() => setOcrForContract(null)} />}
    </div>
  );
}
