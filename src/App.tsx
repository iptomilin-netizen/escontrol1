import React, { useState, useEffect, useRef } from 'react';
import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate, HandoverAct, HandoverItem } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as store from './store';
import {
  Building2, FileText, Gauge, Bell, Plus, Edit2, Trash2,
  CheckCircle, XCircle, Home, TrendingUp, AlertTriangle,
  Calendar, Phone, ChevronRight, Save, X, Droplets, Zap, Flame,
  LogOut, User as UserIcon, Users, Shield, Eye, EyeOff, Lock,
  Camera, Upload, CreditCard, FileCheck, Briefcase, Key, Menu, PenTool, ClipboardList, Group, Printer, Download
} from 'lucide-react';
import { format, differenceInDays, isAfter, addMonths } from 'date-fns';
import { ru } from 'date-fns/locale';
import SignaturePad from './SignaturePad';
import PassportOCR from './PassportOCR';
import ContractView from './ContractView';
import ContractPrint from './ContractPrint';
import ManagementContractPrint from './ManagementContractPrint';
import InputMask from './InputMask';
import { useIsMobile } from './hooks';

// ============ PDN CONSENT MODAL ============
function PdnConsentModal({ onAccept, onDecline, partyName }: { onAccept: () => void; onDecline: () => void; partyName: string }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-6">
        <h3 className="text-lg font-semibold mb-3">Согласие на обработку персональных данных</h3>
        <div className="text-sm text-slate-600 space-y-2 mb-4 max-h-60 overflow-y-auto">
          <p>Я, <strong>{partyName}</strong>, в соответствии с требованиями Федерального закона №152-ФЗ «О персональных данных» даю согласие на обработку моих персональных данных.</p>
          <p><strong>Цель обработки:</strong> исполнение договора аренды недвижимости.</p>
          <p><strong>Перечень данных:</strong> ФИО, паспортные данные, контактная информация.</p>
          <p><strong>Срок действия:</strong> до момента отзыва согласия.</p>
          <p>Я проинформирован о праве отозвать настоящее согласие путём направления письменного заявления.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onDecline} className="flex-1 bg-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-300">Не согласен</button>
          <button onClick={onAccept} className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">Согласен</button>
        </div>
      </div>
    </div>
  );
}

// ============ RENEWAL CONFIRM MODAL ============
function RenewalConfirmModal({ contract, property, role, onConfirm, onCancel }: {
  contract: Contract; property: Property | undefined; role: 'tenant' | 'owner'; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
        <h3 className="text-lg font-semibold mb-3">Подтверждение продления договора</h3>
        <p className="text-sm text-slate-600 mb-4">
          Вы ({role === 'tenant' ? 'арендатор' : 'собственник'}) подтверждаете продление договора аренды объекта «{property?.name}» на новый период?
        </p>
        <div className="bg-slate-50 rounded-lg p-3 text-sm mb-4">
          <p>Арендная плата: <strong>{contract.rentAmount.toLocaleString()} ₽/мес</strong></p>
          <p>Новый период: <strong>{format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })} — {format(addMonths(new Date(contract.endDate), 11), 'd MMM yyyy', { locale: ru })}</strong></p>
        </div>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button>
          <button onClick={onConfirm} className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700">Подтверждаю</button>
        </div>
      </div>
    </div>
  );
}

// ============ HANDOVER ACT MODAL ============
function HandoverActModal({ contract, property, onSave, onClose }: {
  contract: Contract; property: Property | undefined; onSave: (act: HandoverAct) => void; onClose: () => void;
}) {
  const defaultItems: HandoverItem[] = [
    { id: uuidv4(), name: 'Диван', category: 'furniture', checked: false },
    { id: uuidv4(), name: 'Стол обеденный', category: 'furniture', checked: false },
    { id: uuidv4(), name: 'Стулья (4 шт)', category: 'furniture', checked: false },
    { id: uuidv4(), name: 'Кровать двуспальная', category: 'furniture', checked: false },
    { id: uuidv4(), name: 'Шкаф', category: 'furniture', checked: false },
    { id: uuidv4(), name: 'Телевизор', category: 'appliances', checked: false },
    { id: uuidv4(), name: 'Холодильник', category: 'appliances', checked: false },
    { id: uuidv4(), name: 'Стиральная машина', category: 'appliances', checked: false },
    { id: uuidv4(), name: 'Микроволновка', category: 'appliances', checked: false },
    { id: uuidv4(), name: 'Кондиционер', category: 'appliances', checked: false },
    { id: uuidv4(), name: 'Ключи от квартиры', category: 'other', checked: false },
    { id: uuidv4(), name: 'Пульт от ТВ', category: 'other', checked: false },
  ];
  const [items, setItems] = useState<HandoverItem[]>(defaultItems);
  const [notes, setNotes] = useState('');
  const [newItem, setNewItem] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleItem = (id: string) => setItems(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  const setCondition = (id: string, condition: string) => setItems(items.map(i => i.id === id ? { ...i, condition } : i));
  const addItem = () => {
    if (newItem.trim()) { setItems([...items, { id: uuidv4(), name: newItem.trim(), category: 'other', checked: false }]); setNewItem(''); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Создаём акт в PocketBase
      const newAct = await store.createHandoverAct({
        leaseId: contract.id,
        ownerId: contract.ownerId,
        date: new Date().toISOString().split('T')[0],
        notes,
      });

      // Создаём предметы акта
      const checkedItems = items.filter(i => i.checked);
      for (const item of checkedItems) {
        await store.createHandoverItem({
          actId: newAct.id,
          ownerId: contract.ownerId,
          name: item.name,
          category: item.category,
          checked: item.checked,
          condition: item.condition,
        });
      }

      // Обновляем локальное состояние
      const act: HandoverAct = {
        id: newAct.id,
        contractId: contract.id,
        date: newAct.date,
        items: checkedItems,
        notes,
        createdAt: new Date().toISOString(),
      };
      onSave(act);
    } catch (error) {
      console.error('Ошибка сохранения акта:', error);
      alert('Ошибка сохранения акта. Попробуйте еще раз.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between flex-shrink-0">
          <div><h3 className="font-semibold text-lg">Акт приема-передачи</h3><p className="text-sm text-slate-500">{property?.name}</p></div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-1">
          <p className="text-sm text-slate-600 mb-3">Отметьте имущество, передаваемое арендатору:</p>
          <div className="space-y-2">
            {items.map(item => (
              <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                <input type="checkbox" checked={item.checked} onChange={() => toggleItem(item.id)} className="w-5 h-5 rounded" />
                <span className="flex-1 text-sm">{item.name}</span>
                {item.checked && (
                  <input type="text" value={item.condition || ''} onChange={e => setCondition(item.id, e.target.value)}
                    placeholder="Состояние..." className="text-xs border rounded px-2 py-1 w-40 outline-none" />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <input type="text" value={newItem} onChange={e => setNewItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem()}
              placeholder="Добавить предмет..." className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none" />
            <button onClick={addItem} className="bg-blue-100 text-blue-600 px-3 py-2 rounded-lg"><Plus className="w-4 h-4" /></button>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Примечания</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none h-20" placeholder="Дополнительная информация" />
          </div>
        </div>
        <div className="p-4 border-t bg-slate-50 flex gap-2 flex-shrink-0">
          <button onClick={onClose} disabled={saving} className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg disabled:opacity-50">Отмена</button>
          <div className="flex-1" />
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            <Save className="w-4 h-4" /> {saving ? 'Сохранение...' : 'Сохранить акт'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ LOGIN ============
function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await store.login(login, password);
      onLogin(user);
    } catch (err) {
      setError('Неверный логин или пароль');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><Building2 className="w-8 h-8 text-blue-600" /></div>
          <h1 className="text-2xl font-bold">Управление недвижимостью</h1>
          <p className="text-slate-500 mt-1">Войдите в систему</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">Логин</label><input type="text" value={login} onChange={e => { setLogin(e.target.value); setError(''); }} className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Логин" autoFocus /></div>
          <div>
            <label className="block text-sm font-medium mb-1">Пароль</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }} className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Пароль" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
            </div>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Войти</button>
        </form>
        <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-600"><p className="font-medium mb-1">Демо: admin / admin</p></div>
      </div>
    </div>
  );
}

// ============ SIDEBARS ============
function Sidebar({ activeTab, setActiveTab, currentUser, onLogout, isMobile, isOpen, onClose, menuItems, color, activeColor }: {
  activeTab: string; setActiveTab: (tab: string) => void; currentUser: User; onLogout: () => void;
  isMobile: boolean; isOpen: boolean; onClose: () => void;
  menuItems: { id: string; label: string; icon: any }[]; color: string; activeColor: string;
}) {
  const handleClick = (tab: string) => { setActiveTab(tab); if (isMobile) onClose(); };
  const roleLabel = currentUser.role === 'manager' ? 'Администратор' : currentUser.role === 'owner' ? 'Собственник' : 'Арендатор';
  const content = (
    <>
      <div className="flex items-center gap-2 mb-6 px-2">
        <Building2 className="w-7 h-7 text-white/80" />
        <div className="flex-1"><h1 className="text-base font-bold text-white">Недвижимость</h1><p className="text-xs text-white/60">{roleLabel}</p></div>
        {isMobile && <button onClick={onClose} className="p-2 text-white/60 hover:text-white"><X className="w-5 h-5" /></button>}
      </div>
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map(item => (
          <button key={item.id} onClick={() => handleClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition ${activeTab === item.id ? `${activeColor} text-white` : 'text-white/70 hover:bg-white/10'}`}>
            <item.icon className="w-5 h-5" /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-white/20 pt-3 mt-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><UserIcon className="w-4 h-4 text-white" /></div>
          <div className="flex-1 min-w-0"><p className="text-sm font-medium text-white truncate">{currentUser.name}</p><p className="text-xs text-white/50">{roleLabel}</p></div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg text-sm"><LogOut className="w-4 h-4" />Выйти</button>
      </div>
    </>
  );
  if (isMobile) {
    if (!isOpen) return null;
    return (<><div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} /><aside className={`fixed left-0 top-0 bottom-0 w-64 ${color} p-4 flex flex-col z-50`}>{content}</aside></>);
  }
  return <aside className={`w-60 ${color} min-h-screen p-4 flex flex-col flex-shrink-0`}>{content}</aside>;
}

// ============ ADMIN MENU ============
import ImportScreen from './components/ImportScreen';

const adminMenu = [
  { id: 'dashboard', label: 'Обзор', icon: Home },
  { id: 'properties', label: 'Объекты', icon: Building2 },
  { id: 'contracts', label: 'Договоры аренды', icon: FileText },
  { id: 'owners', label: 'Собственники', icon: Key },
  { id: 'management', label: 'Управление (ДУ)', icon: Briefcase },
  { id: 'templates', label: 'Шаблоны', icon: FileCheck },
  { id: 'meters', label: 'Счётчики', icon: Gauge },
  { id: 'reminders', label: 'Напоминания', icon: Bell },
  { id: 'users', label: 'Пользователи', icon: Users },
  { id: 'settings', label: 'Тарифы', icon: TrendingUp },
  { id: 'import', label: 'Импорт данных', icon: Upload },
];

// ============ DASHBOARD ============
function Dashboard({ properties, contracts, reminders, owners }: { properties: Property[]; contracts: Contract[]; reminders: Reminder[]; owners: Owner[]; }) {
  const signed = contracts.filter(c => c.status === 'signed');
  const pending = contracts.filter(c => c.status === 'pending_signatures');
  const totalRent = signed.reduce((s, c) => s + c.rentAmount, 0);
  const upcoming = reminders.filter(r => !r.isCompleted).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Обзор</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard icon={Building2} label="Объектов" value={properties.length} color="blue" />
        <StatCard icon={FileText} label="Договоров" value={signed.length} color="green" />
        <StatCard icon={TrendingUp} label="Доход/мес" value={`${totalRent.toLocaleString()} ₽`} color="purple" />
        <StatCard icon={AlertTriangle} label="Ожидают подписи" value={pending.length} color="orange" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Bell className="w-5 h-5 text-orange-500" />Уведомления</h3>
          {upcoming.length === 0 ? <p className="text-slate-500 text-sm">Нет уведомлений</p> : (
            <div className="space-y-2">{upcoming.map(r => (
              <div key={r.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${r.type === 'sign_contract' ? 'bg-blue-500' : r.type === 'payment' ? 'bg-green-500' : 'bg-orange-500'}`} />
                <div className="flex-1 min-w-0"><p className="text-sm truncate">{r.title}</p><p className="text-xs text-slate-400">{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p></div>
              </div>
            ))}</div>
          )}
        </div>
        <div className="bg-white rounded-xl shadow p-4 md:p-6">
          <h3 className="font-semibold mb-3">Статусы договоров</h3>
          <div className="space-y-2">
            <div className="flex justify-between p-2 bg-green-50 rounded-lg text-sm"><span>Подписано</span><span className="font-bold text-green-700">{signed.length}</span></div>
            <div className="flex justify-between p-2 bg-yellow-50 rounded-lg text-sm"><span>Ожидают подписи</span><span className="font-bold text-yellow-700">{pending.length}</span></div>
            <div className="flex justify-between p-2 bg-slate-50 rounded-lg text-sm"><span>Черновики</span><span className="font-bold">{contracts.filter(c => c.status === 'draft').length}</span></div>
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
        <div className={`p-2 md:p-3 rounded-lg ${colors[color]}`}><Icon className="w-5 h-5 md:w-6 md:h-6" /></div>
        <div className="min-w-0"><p className="text-xs md:text-sm text-slate-500 truncate">{label}</p><p className="text-lg md:text-2xl font-bold truncate">{value}</p></div>
      </div>
    </div>
  );
}

// ============ PROPERTIES ============
function PropertiesTab({ properties, setProperties, owners, setOwners, users, setUsers }: { properties: Property[]; setProperties: (p: Property[]) => void; owners: Owner[]; setOwners: (o: Owner[]) => void; users: User[]; setUsers: (u: User[]) => void; }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [form, setForm] = useState<Partial<Property>>({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, ownerId: '', dealType: 'managed' });
  const [showCreateOwner, setShowCreateOwner] = useState(false);
  const [newOwnerForm, setNewOwnerForm] = useState<Partial<Owner>>({ fullName: '', phone: '', email: '', passportSeries: '', passportNumber: '', passportIssuedBy: '', passportDate: '', registrationAddress: '' });
  const [createOwnerLogin, setCreateOwnerLogin] = useState(false);
  const [ownerLogin, setOwnerLogin] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const typeLabels: Record<string, string> = { apartment: 'Квартира', house: 'Дом', commercial: 'Коммерция', room: 'Комната' };

  // Автосохранение черновика
  useEffect(() => {
    if (showForm && !editing) {
      const draft = localStorage.getItem('draft_property');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          setForm(parsed);
        } catch (e) {}
      }
    }
  }, [showForm, editing]);

  useEffect(() => {
    if (showForm && !editing) {
      localStorage.setItem('draft_property', JSON.stringify(form));
    }
  }, [form, showForm, editing]);

  const handleCreateOwner = () => {
    if (!newOwnerForm.fullName) return;
    let userId: string | undefined;
    if (createOwnerLogin && ownerLogin && ownerPassword) {
      userId = uuidv4();
      setUsers([...users, { id: userId, login: ownerLogin, password: ownerPassword, role: 'owner', name: newOwnerForm.fullName!, createdAt: new Date().toISOString() }]);
    }
    const newOwner: Owner = {
      id: uuidv4(),
      fullName: newOwnerForm.fullName!,
      phone: newOwnerForm.phone || '',
      email: newOwnerForm.email || '',
      passportSeries: newOwnerForm.passportSeries,
      passportNumber: newOwnerForm.passportNumber,
      passportIssuedBy: newOwnerForm.passportIssuedBy,
      passportDate: newOwnerForm.passportDate,
      registrationAddress: newOwnerForm.registrationAddress,
      userId,
      createdAt: new Date().toISOString()
    };
    setOwners([...owners, newOwner]);
    if (userId) {
      setUsers(users.map(u => u.id === userId ? { ...u, ownerId: newOwner.id } : u));
    }
    setForm({ ...form, ownerId: newOwner.id });
    setShowCreateOwner(false);
    setNewOwnerForm({ fullName: '', phone: '', email: '', passportSeries: '', passportNumber: '', passportIssuedBy: '', passportDate: '', registrationAddress: '' });
    setCreateOwnerLogin(false);
    setOwnerLogin('');
    setOwnerPassword('');
  };

  const handleSubmit = () => {
    if (!form.name || !form.address || !form.ownerId) return;
    if (editing) { setProperties(properties.map(p => p.id === editing.id ? { ...p, ...form } as Property : p)); }
    else { 
      setProperties([...properties, { id: uuidv4(), name: form.name!, address: form.address!, type: form.type as Property['type'], area: form.area || 0, rooms: form.rooms || 1, ownerId: form.ownerId!, dealType: 'managed', notes: '', createdAt: new Date().toISOString() }]);
      localStorage.removeItem('draft_property');
    }
    setForm({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, ownerId: '', dealType: 'managed' }); setShowForm(false); setEditing(null);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Объекты недвижимости</h2>
        <button onClick={() => { setForm({ name: '', address: '', type: 'apartment', area: 0, rooms: 1, ownerId: '', dealType: 'managed' }); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Добавить</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Редактировать' : 'Новый объект'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Название *</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Адрес *</label><input type="text" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div>
              <label className="block text-sm font-medium mb-1">Собственник *</label>
              <select value={form.ownerId || ''} onChange={e => setForm({ ...form, ownerId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none">
                <option value="">Выберите</option>
                {owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}
              </select>
              {owners.length === 0 && (
                <p className="text-xs text-orange-600 mt-1">Нет собственников. Создайте нового.</p>
              )}
              <button onClick={() => setShowCreateOwner(true)} className="text-sm text-blue-600 mt-1 hover:underline">+ Создать нового собственника</button>
            </div>
            <div><label className="block text-sm font-medium mb-1">Тип</label><select value={form.type || 'apartment'} onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="apartment">Квартира</option><option value="house">Дом</option><option value="commercial">Коммерция</option><option value="room">Комната</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Тип сделки</label><select value={form.dealType || 'managed'} onChange={e => setForm({ ...form, dealType: e.target.value as Property['dealType'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="managed">Управление (постоянное)</option><option value="one_time">Разовая сделка</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Площадь (м²)</label><input type="number" value={form.area || ''} onChange={e => setForm({ ...form, area: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Комнат</label><input type="number" value={form.rooms || ''} onChange={e => setForm({ ...form, rooms: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>

          {/* Форма создания собственника */}
          {showCreateOwner && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <h4 className="font-medium mb-3 text-blue-900">Новый собственник</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">ФИО *</label><input type="text" value={newOwnerForm.fullName || ''} onChange={e => setNewOwnerForm({ ...newOwnerForm, fullName: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Иванов Иван Иванович" /></div>
                <div><label className="block text-sm font-medium mb-1">Телефон</label><InputMask mask="phone" value={newOwnerForm.phone || ''} onChange={v => setNewOwnerForm({ ...newOwnerForm, phone: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={newOwnerForm.email || ''} onChange={e => setNewOwnerForm({ ...newOwnerForm, email: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Серия паспорта</label><InputMask mask="passport-series" value={newOwnerForm.passportSeries || ''} onChange={v => setNewOwnerForm({ ...newOwnerForm, passportSeries: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Номер паспорта</label><InputMask mask="passport-number" value={newOwnerForm.passportNumber || ''} onChange={v => setNewOwnerForm({ ...newOwnerForm, passportNumber: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Кем выдан</label><input type="text" value={newOwnerForm.passportIssuedBy || ''} onChange={e => setNewOwnerForm({ ...newOwnerForm, passportIssuedBy: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Дата выдачи</label><input type="date" value={newOwnerForm.passportDate || ''} onChange={e => setNewOwnerForm({ ...newOwnerForm, passportDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Адрес регистрации</label><input type="text" value={newOwnerForm.registrationAddress || ''} onChange={e => setNewOwnerForm({ ...newOwnerForm, registrationAddress: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              </div>
              <label className="flex items-center gap-2 mt-3 cursor-pointer"><input type="checkbox" checked={createOwnerLogin} onChange={e => setCreateOwnerLogin(e.target.checked)} className="w-4 h-4" /><span className="text-sm">Создать логин для ЛК</span></label>
              {createOwnerLogin && (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div><input type="text" value={ownerLogin} onChange={e => setOwnerLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Логин" /></div>
                  <div><input type="text" value={ownerPassword} onChange={e => setOwnerPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Пароль" /></div>
                </div>
              )}
              <div className="flex gap-2 mt-3">
                <button onClick={() => setShowCreateOwner(false)} className="bg-slate-200 px-3 py-2 rounded-lg text-sm">Отмена</button>
                <button onClick={handleCreateOwner} className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700">Создать собственника</button>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse md:flex-row gap-2 mt-4">
            <button onClick={() => { setShowForm(false); localStorage.removeItem('draft_property'); }} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button>
            <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">Сохранить</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(property => {
          const owner = owners.find(o => o.id === property.ownerId);
          return (
            <div key={property.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-start justify-between mb-2">
                <div><h3 className="font-semibold">{property.name}</h3><p className="text-sm text-slate-500">{property.address}</p></div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{typeLabels[property.type]}</span>
              </div>
              <p className="text-sm text-slate-600">{property.area} м² • {property.rooms} комн.</p>
              <p className="text-sm text-amber-600 mt-1">👤 {owner?.fullName || '—'}</p>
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
function ContractsTab({ properties, tenants, contracts, setContracts, setTenants, owners, users, setUsers, setReminders, reminders, leasePassports,
  onSign, onView, onOCR, onHandover, onPrint }: {
  properties: Property[]; tenants: Tenant[]; contracts: Contract[];
  setContracts: (c: Contract[]) => void; setTenants: (t: Tenant[]) => void;
  owners: Owner[]; users: User[]; setUsers: (u: User[]) => void;
  setReminders: (r: Reminder[]) => void; reminders: Reminder[];
  leasePassports: store.LeasePassport[];
  onSign: (c: Contract, role: 'tenant' | 'owner') => void;
  onView: (c: Contract) => void;
  onOCR: (contractId: string, role: 'tenant' | 'owner') => void;
  onHandover: (c: Contract) => void;
  onPrint: (c: Contract) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const today = new Date().toISOString().split('T')[0];
  const defaultEnd = addMonths(new Date(), 11).toISOString().split('T')[0];
  const [form, setForm] = useState<Partial<Contract>>({
    propertyId: '', ownerId: '', tenantId: '', startDate: today, endDate: defaultEnd,
    rentAmount: 0, deposit: 0, notes: '', contractTerms: [],
    tenantPassport: { series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
    ownerPassport: { series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
    tenantPdnConsent: false, ownerPdnConsent: false,
  });
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [newTenantLogin, setNewTenantLogin] = useState('');
  const [newTenantPassword, setNewTenantPassword] = useState('');
  const [editingTerms, setEditingTerms] = useState(false);
  const [groupBy, setGroupBy] = useState<'none' | 'owner' | 'property'>('none');
  const templates = store.getContractTemplates();

  // Автосохранение черновика
  useEffect(() => {
    if (showForm && !editingContract) {
      const draft = localStorage.getItem('draft_contract');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          setForm(parsed);
        } catch (e) {}
      }
    }
  }, [showForm, editingContract]);

  useEffect(() => {
    if (showForm && !editingContract) {
      localStorage.setItem('draft_contract', JSON.stringify(form));
    }
  }, [form, showForm, editingContract]);

  // При выборе объекта подставляем собственника
  const handlePropertySelect = (propertyId: string) => {
    const prop = properties.find(p => p.id === propertyId);
    if (prop) {
      const owner = owners.find(o => o.id === prop.ownerId);
      setForm({
        ...form, propertyId,
        ownerId: prop.ownerId,
        ownerPassport: owner ? { series: owner.passportSeries || '', number: owner.passportNumber || '', issuedBy: owner.passportIssuedBy || '', issueDate: owner.passportDate || '', registrationAddress: owner.registrationAddress || '' } : form.ownerPassport,
      });
    }
  };

  const applyTemplate = (templateId: string) => {
    const t = templates.find(t => t.id === templateId);
    if (t) setForm({ ...form, contractTerms: [...t.clauses, ...t.specialConditions] });
  };

  const handleSubmit = async () => {
    if (!form.propertyId || !form.ownerId || !form.startDate || !form.endDate || !form.rentAmount) return;
    let tenantId = form.tenantId;
    
    if (!tenantId && newTenantName) {
      // Создаём нового арендатора
      const nt: Tenant = { id: uuidv4(), name: newTenantName, phone: newTenantPhone, email: '' };
      let userId: string | undefined;
      if (newTenantLogin && newTenantPassword) {
        userId = uuidv4();
        setUsers([...users, { id: userId, login: newTenantLogin, password: newTenantPassword, role: 'tenant', tenantId: nt.id, name: newTenantName, createdAt: new Date().toISOString() }]);
      }
      nt.userId = userId;
      setTenants([...tenants, nt]);
      tenantId = nt.id;
    } else if (tenantId && editingContract) {
      // Редактируем существующего арендатора
      const existingTenant = tenants.find(t => t.id === tenantId);
      if (existingTenant) {
        const updatedTenant = { ...existingTenant };
        
        // Обновляем пользователя, если есть
        if (existingTenant.userId) {
          if (newTenantLogin) {
            // Обновляем существующего пользователя
            setUsers(users.map(u => u.id === existingTenant.userId ? { 
              ...u, 
              login: newTenantLogin, 
              password: newTenantPassword || u.password, 
              name: newTenantName || u.name 
            } : u));
          } else {
            // Убираем доступ к ЛК
            setUsers(users.filter(u => u.id !== existingTenant.userId));
            updatedTenant.userId = undefined;
          }
        } else if (newTenantLogin && newTenantPassword) {
          // Создаём нового пользователя для существующего арендатора
          const userId = uuidv4();
          setUsers([...users, { id: userId, login: newTenantLogin, password: newTenantPassword, role: 'tenant', tenantId: existingTenant.id, name: existingTenant.name, createdAt: new Date().toISOString() }]);
          updatedTenant.userId = userId;
        }
        
        // Обновляем данные арендатора
        if (newTenantName) updatedTenant.name = newTenantName;
        if (newTenantPhone) updatedTenant.phone = newTenantPhone;
        
        setTenants(tenants.map(t => t.id === tenantId ? updatedTenant : t));
      }
    }
    
    if (!tenantId) return;

    if (editingContract) {
      await setContracts(contracts.map(c => c.id === editingContract.id ? { ...c, ...form, tenantId, status: c.status } as Contract : c));
      
      // Сохраняем паспортные данные в lease_passports
      if (form.tenantPassport && (form.tenantPassport.series || form.tenantPassport.number)) {
        const existingTenantPassport = leasePassports.find(p => p.leaseId === editingContract.id && p.party === 'tenant');
        if (existingTenantPassport) {
          await store.updateLeasePassport(existingTenantPassport.id, {
            series: form.tenantPassport.series,
            number: form.tenantPassport.number,
            issuedBy: form.tenantPassport.issuedBy,
            issueDate: form.tenantPassport.issueDate,
            registrationAddress: form.tenantPassport.registrationAddress,
          });
        } else {
          await store.createLeasePassport({
            leaseId: editingContract.id,
            ownerId: form.ownerId!,
            party: 'tenant',
            series: form.tenantPassport.series || '',
            number: form.tenantPassport.number || '',
            issuedBy: form.tenantPassport.issuedBy || '',
            issueDate: form.tenantPassport.issueDate || '',
            registrationAddress: form.tenantPassport.registrationAddress || '',
          });
        }
      }
      
      if (form.ownerPassport && (form.ownerPassport.series || form.ownerPassport.number)) {
        const existingOwnerPassport = leasePassports.find(p => p.leaseId === editingContract.id && p.party === 'owner');
        if (existingOwnerPassport) {
          await store.updateLeasePassport(existingOwnerPassport.id, {
            series: form.ownerPassport.series,
            number: form.ownerPassport.number,
            issuedBy: form.ownerPassport.issuedBy,
            issueDate: form.ownerPassport.issueDate,
            registrationAddress: form.ownerPassport.registrationAddress,
          });
        } else {
          await store.createLeasePassport({
            leaseId: editingContract.id,
            ownerId: form.ownerId!,
            party: 'owner',
            series: form.ownerPassport.series || '',
            number: form.ownerPassport.number || '',
            issuedBy: form.ownerPassport.issuedBy || '',
            issueDate: form.ownerPassport.issueDate || '',
            registrationAddress: form.ownerPassport.registrationAddress || '',
          });
        }
      }
    } else {
      const nc: Contract = {
        id: uuidv4(), propertyId: form.propertyId!, ownerId: form.ownerId!, tenantId,
        startDate: form.startDate!, endDate: form.endDate!, rentAmount: form.rentAmount!,
        deposit: form.deposit || 0, status: 'draft', notes: form.notes || '',
        contractTerms: form.contractTerms || [],
        tenantPassport: form.tenantPassport, ownerPassport: form.ownerPassport,
        tenantPdnConsent: form.tenantPdnConsent, ownerPdnConsent: form.ownerPdnConsent,
        createdAt: new Date().toISOString(),
      };
      await setContracts([...contracts, nc]);
      
      // Сохраняем паспортные данные в lease_passports
      if (form.tenantPassport && (form.tenantPassport.series || form.tenantPassport.number)) {
        await store.createLeasePassport({
          leaseId: nc.id,
          ownerId: form.ownerId!,
          party: 'tenant',
          series: form.tenantPassport.series || '',
          number: form.tenantPassport.number || '',
          issuedBy: form.tenantPassport.issuedBy || '',
          issueDate: form.tenantPassport.issueDate || '',
          registrationAddress: form.tenantPassport.registrationAddress || '',
        });
      }
      
      if (form.ownerPassport && (form.ownerPassport.series || form.ownerPassport.number)) {
        await store.createLeasePassport({
          leaseId: nc.id,
          ownerId: form.ownerId!,
          party: 'owner',
          series: form.ownerPassport.series || '',
          number: form.ownerPassport.number || '',
          issuedBy: form.ownerPassport.issuedBy || '',
          issueDate: form.ownerPassport.issueDate || '',
          registrationAddress: form.ownerPassport.registrationAddress || '',
        });
      }
      
      localStorage.removeItem('draft_contract');
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ propertyId: '', ownerId: '', tenantId: '', startDate: today, endDate: defaultEnd, rentAmount: 0, deposit: 0, notes: '', contractTerms: [],
      tenantPassport: { series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
      ownerPassport: { series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
      tenantPdnConsent: false, ownerPdnConsent: false });
    setShowForm(false); setEditingContract(null); setEditingTerms(false);
    setNewTenantName(''); setNewTenantPhone(''); setNewTenantLogin(''); setNewTenantPassword('');
  };

  const sendToSign = (contract: Contract) => {
    const updated = { ...contract, status: 'pending_signatures' as const };
    setContracts(contracts.map(c => c.id === contract.id ? updated : c));
    // Уведомление собственнику
    setReminders([...reminders,
      { id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id, title: 'Подпишите договор', description: `Договор по "${properties.find(p => p.id === contract.propertyId)?.name}" ожидает вашей подписи`, dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() },
    ]);
  };

  const statusLabels: Record<string, string> = { draft: 'Черновик', pending_signatures: 'Ожидает подписания', signed: 'Подписан', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { draft: 'bg-slate-100 text-slate-700', pending_signatures: 'bg-yellow-100 text-yellow-700', signed: 'bg-green-100 text-green-700', terminated: 'bg-red-100 text-red-700' };

  // Группировка
  const renderContracts = () => {
    const list = contracts;
    if (groupBy === 'none') {
      return list.map(c => renderContractCard(c));
    }
    const groups: Record<string, Contract[]> = {};
    list.forEach(c => {
      const key = groupBy === 'owner' ? (owners.find(o => o.id === c.ownerId)?.fullName || '—') : (properties.find(p => p.id === c.propertyId)?.name || '—');
      if (!groups[key]) groups[key] = [];
      groups[key].push(c);
    });
    return Object.entries(groups).map(([group, items]) => (
      <div key={group} className="mb-6">
        <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><Group className="w-5 h-5 text-slate-400" />{group}</h3>
        <div className="space-y-3">{items.map(c => renderContractCard(c))}</div>
      </div>
    ));
  };

  const renderContractCard = (contract: Contract) => {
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
              {contract.handoverAct && <span className="text-blue-600 flex items-center gap-1"><ClipboardList className="w-3 h-3" />Акт передан</span>}
            </div>
          </div>
          <div className="flex gap-1 flex-shrink-0 flex-wrap">
            <button onClick={() => onView(contract)} className="p-2 text-slate-400 hover:text-blue-600" title="Просмотр"><Eye className="w-4 h-4" /></button>
            <button onClick={() => onPrint(contract)} className="p-2 text-slate-400 hover:text-purple-600" title="Печать/Скачать"><Printer className="w-4 h-4" /></button>
            {contract.status === 'draft' && <button onClick={() => { 
              setForm(contract); 
              setEditingContract(contract); 
              // Загружаем данные арендатора
              const tenant = tenants.find(t => t.id === contract.tenantId);
              if (tenant) {
                setNewTenantName(tenant.name);
                setNewTenantPhone(tenant.phone);
                if (tenant.userId) {
                  const user = users.find(u => u.id === tenant.userId);
                  if (user) {
                    setNewTenantLogin(user.login);
                    setNewTenantPassword('');
                  }
                } else {
                  setNewTenantLogin('');
                  setNewTenantPassword('');
                }
              }
              setShowForm(true); 
            }} className="p-2 text-slate-400 hover:text-blue-600" title="Редактировать"><Edit2 className="w-4 h-4" /></button>}
            {contract.status === 'draft' && <button onClick={() => sendToSign(contract)} className="p-2 text-yellow-600 hover:bg-yellow-50" title="Отправить на подпись"><PenTool className="w-4 h-4" /></button>}
            {contract.status === 'signed' && !contract.handoverAct && <button onClick={() => onHandover(contract)} className="p-2 text-blue-600 hover:bg-blue-50" title="Акт приема-передачи"><ClipboardList className="w-4 h-4" /></button>}
            {(contract.status === 'pending_signatures' || contract.status === 'signed') && <button onClick={() => onSign(contract, 'owner')} className="p-2 text-amber-600 hover:bg-amber-50" title="Подписать (собств.)"><PenTool className="w-4 h-4" /></button>}
            {(contract.status === 'pending_signatures' || contract.status === 'signed') && <button onClick={() => onSign(contract, 'tenant')} className="p-2 text-emerald-600 hover:bg-emerald-50" title="Подписать (аренд.)"><PenTool className="w-4 h-4 rotate-180" /></button>}
            {contract.status !== 'terminated' && <button onClick={() => { if (confirm('Расторгнуть?')) setContracts(contracts.map(c => c.id === contract.id ? { ...c, status: 'terminated' as const } : c)); }} className="p-2 text-slate-400 hover:text-red-600"><XCircle className="w-4 h-4" /></button>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl md:text-2xl font-bold">Договоры аренды</h2>
        <div className="flex gap-2">
          <select value={groupBy} onChange={e => setGroupBy(e.target.value as any)} className="border rounded-lg px-3 py-2 text-sm outline-none">
            <option value="none">Без группировки</option>
            <option value="owner">По собственнику</option>
            <option value="property">По объекту</option>
          </select>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Новый</button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6 max-h-[80vh] overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4">{editingContract ? 'Редактировать' : 'Новый договор'}</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Объект *</label><select value={form.propertyId || ''} onChange={e => handlePropertySelect(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Собственник</label><input type="text" value={owners.find(o => o.id === form.ownerId)?.fullName || ''} readOnly className="w-full border rounded-lg px-3 py-2.5 bg-slate-50 outline-none" /></div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Арендатор</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Существующий</label><select value={form.tenantId || ''} onChange={e => {
                  setForm({ ...form, tenantId: e.target.value });
                  // Загружаем данные арендатора при выборе
                  if (e.target.value) {
                    const tenant = tenants.find(t => t.id === e.target.value);
                    if (tenant) {
                      setNewTenantName(tenant.name);
                      setNewTenantPhone(tenant.phone);
                      if (tenant.userId) {
                        const user = users.find(u => u.id === tenant.userId);
                        if (user) {
                          setNewTenantLogin(user.login);
                          setNewTenantPassword('');
                        }
                      } else {
                        setNewTenantLogin('');
                        setNewTenantPassword('');
                      }
                    }
                  } else {
                    setNewTenantName('');
                    setNewTenantPhone('');
                    setNewTenantLogin('');
                    setNewTenantPassword('');
                  }
                }} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">— Новый —</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
                {!form.tenantId && (<>
                  <div><label className="block text-sm font-medium mb-1">ФИО *</label><input type="text" value={newTenantName} onChange={e => setNewTenantName(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Иванов Иван Иванович" /></div>
                  <div><label className="block text-sm font-medium mb-1">Телефон</label><InputMask mask="phone" value={newTenantPhone} onChange={setNewTenantPhone} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                  <div><label className="block text-sm font-medium mb-1">Логин ЛК</label><input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                  <div><label className="block text-sm font-medium mb-1">Пароль ЛК</label><input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                </>)}
              </div>
              
              {/* Блок редактирования данных доступа при редактировании договора */}
              {form.tenantId && editingContract && (() => {
                const tenant = tenants.find(t => t.id === form.tenantId);
                if (!tenant) return null;
                const user = tenant.userId ? users.find(u => u.id === tenant.userId) : null;
                
                return (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h5 className="font-medium text-sm mb-2 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Доступ к личному кабинету арендатора
                    </h5>
                    {user ? (
                      <div className="space-y-3">
                        <div className="p-2 bg-green-100 rounded text-sm text-green-700">
                          ✓ Доступ активен. Текущий логин: <strong>{user.login}</strong>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Новый логин (оставьте пустым, чтобы не менять)</label>
                            <input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" placeholder={user.login} />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Новый пароль (оставьте пустым, чтобы не менять)</label>
                            <input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" placeholder="••••••••" />
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (confirm('Убрать доступ к личному кабинету арендатора?')) {
                              setNewTenantLogin('');
                              setNewTenantPassword('');
                            }
                          }}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Убрать доступ к ЛК
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-2 bg-yellow-100 rounded text-sm text-yellow-700">
                          ⚠ Доступ к ЛК не создан
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Логин</label>
                            <input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Пароль</label>
                            <input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4" />Паспорт арендатора</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div><label className="block text-xs font-medium mb-1">Серия</label><InputMask mask="passport-series" value={form.tenantPassport?.series || ''} onChange={(v: string) => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, series: v } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
                <div><label className="block text-xs font-medium mb-1">Номер</label><InputMask mask="passport-number" value={form.tenantPassport?.number || ''} onChange={(v: string) => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, number: v } })} className="w-full border rounded-lg px-2 py-2 text-sm outline-none" /></div>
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

            {/* ПДн */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2 flex items-center gap-2"><Shield className="w-4 h-4 text-blue-600" />Согласие на обработку ПДн (152-ФЗ)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg cursor-pointer">
                  <input type="checkbox" checked={form.ownerPdnConsent || false} onChange={e => setForm({ ...form, ownerPdnConsent: e.target.checked, ownerPdnConsentDate: e.target.checked ? new Date().toISOString() : undefined })} className="w-5 h-5 rounded" />
                  <span className="text-sm">Собственник согласен</span>
                </label>
                <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg cursor-pointer">
                  <input type="checkbox" checked={form.tenantPdnConsent || false} onChange={e => setForm({ ...form, tenantPdnConsent: e.target.checked, tenantPdnConsentDate: e.target.checked ? new Date().toISOString() : undefined })} className="w-5 h-5 rounded" />
                  <span className="text-sm">Арендатор согласен</span>
                </label>
              </div>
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

      <div className="space-y-3">{renderContracts()}</div>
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
            <div><label className="block text-sm font-medium mb-1">Пред.</label><input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Текущ.</label><input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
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
    </div>
  );
}

// ============ REMINDERS ============
function RemindersTab({ reminders, setReminders, properties }: { reminders: Reminder[]; setReminders: (r: Reminder[]) => void; properties: Property[]; }) {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const filtered = reminders.filter(r => { if (filter === 'active') return !r.isCompleted; if (filter === 'completed') return r.isCompleted; return true; }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const toggle = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));
  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор', sign_contract: 'Подписание', pdn_consent: 'ПДн' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700', sign_contract: 'bg-purple-100 text-purple-700', pdn_consent: 'bg-indigo-100 text-indigo-700' };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Напоминания</h2>
      <div className="flex gap-2 mb-4">{[{ id: 'active', label: 'Активные' }, { id: 'completed', label: 'Выполненные' }, { id: 'all', label: 'Все' }].map(f => (<button key={f.id} onClick={() => setFilter(f.id as any)} className={`px-3 py-2 rounded-lg text-sm ${filter === f.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>{f.label}</button>))}</div>
      <div className="space-y-2">{filtered.map(r => {
        const daysUntil = differenceInDays(new Date(r.dueDate), new Date());
        return (
          <div key={r.id} className={`bg-white rounded-xl shadow p-3 md:p-4 flex items-center gap-3 ${daysUntil < 0 && !r.isCompleted ? 'border-l-4 border-red-500' : r.isCompleted ? 'opacity-60' : ''}`}>
            <button onClick={() => toggle(r.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${r.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'}`}>{r.isCompleted && <CheckCircle className="w-4 h-4" />}</button>
            <div className="flex-1 min-w-0"><p className={`font-medium text-sm ${r.isCompleted ? 'line-through text-slate-400' : ''}`}>{r.title}</p><div className="flex items-center gap-2 mt-1"><span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[r.type] || 'bg-slate-100'}`}>{typeLabels[r.type] || r.type}</span></div></div>
            <div className="text-right flex-shrink-0"><p className={`text-sm ${daysUntil < 0 ? 'text-red-600' : 'text-slate-600'}`}>{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p></div>
            <button onClick={() => setReminders(reminders.filter(x => x.id !== r.id))} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        );
      })}</div>
    </div>
  );
}

// ============ USERS ============
function UsersTab({ users, setUsers }: { users: User[]; setUsers: (u: User[]) => void; }) {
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
            <div><label className="block text-sm font-medium mb-1">Роль</label><select value={form.role || 'tenant'} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="tenant">Арендатор</option><option value="owner">Собственник</option><option value="manager">Администратор</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Логин *</label><input type="text" value={form.login || ''} onChange={e => setForm({ ...form, login: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Пароль *</label><input type="text" value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg">Сохранить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button></div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr className="text-left text-sm text-slate-500"><th className="px-4 py-3">Имя</th><th className="px-4 py-3">Логин</th><th className="px-4 py-3">Роль</th><th className="px-4 py-3"></th></tr></thead><tbody>{users.map(u => (<tr key={u.id} className="border-t"><td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3 text-sm">{u.login}</td><td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${u.role === 'manager' ? 'bg-blue-100 text-blue-700' : u.role === 'owner' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{u.role === 'manager' ? 'Админ' : u.role === 'owner' ? 'Собств.' : 'Аренд.'}</span></td><td className="px-4 py-3"><button onClick={() => { if (confirm('Удалить пользователя?')) setUsers(users.filter(x => x.id !== u.id)); }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody></table></div>
    </div>
  );
}

// ============ OWNERS ============
function OwnersTab({ owners, setOwners, users, setUsers, properties, managementContracts, setManagementContracts }: { owners: Owner[]; setOwners: (o: Owner[]) => void; users: User[]; setUsers: (u: User[]) => void; properties: Property[]; managementContracts: ManagementContract[]; setManagementContracts: (c: ManagementContract[]) => void; }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Owner | null>(null);
  const [form, setForm] = useState<Partial<Owner>>({ fullName: '', phone: '', email: '', passportSeries: '', passportNumber: '', passportIssuedBy: '', passportDate: '', registrationAddress: '' });
  const [createLogin, setCreateLogin] = useState(false);
  const [login, setLogin] = useState(''); const [password, setPassword] = useState('');
  const [createManagement, setCreateManagement] = useState(false);
  const [managementPropertyId, setManagementPropertyId] = useState('');
  const [managementCommission, setManagementCommission] = useState(10);

  // Автосохранение черновика
  useEffect(() => {
    if (showForm && !editing) {
      const draft = localStorage.getItem('draft_owner');
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          setForm(parsed);
        } catch (e) {}
      }
    }
  }, [showForm, editing]);

  useEffect(() => {
    if (showForm && !editing) {
      localStorage.setItem('draft_owner', JSON.stringify(form));
    }
  }, [form, showForm, editing]);

  const handleSubmit = () => {
    if (!form.fullName) return;
    let userId: string | undefined;
    
    if (editing) {
      // При редактировании - обновляем собственника
      const updatedOwner = { ...editing, ...form } as Owner;
      setOwners(owners.map(o => o.id === editing.id ? updatedOwner : o));
      
      // Обновляем или создаём пользователя
      if (editing.userId) {
        // Пользователь уже существует - обновляем его
        if (createLogin && login) {
          setUsers(users.map(u => u.id === editing.userId ? { 
            ...u, 
            login, 
            password: password || u.password, 
            name: form.fullName! 
          } : u));
        } else if (!createLogin) {
          // Убираем доступ к ЛК
          setUsers(users.filter(u => u.id !== editing.userId));
          updatedOwner.userId = undefined;
          setOwners(owners.map(o => o.id === editing.id ? updatedOwner : o));
        }
      } else if (createLogin && login && password) {
        // Создаём нового пользователя
        userId = uuidv4();
        setUsers([...users, { id: userId, login, password, role: 'owner', name: form.fullName!, ownerId: editing.id, createdAt: new Date().toISOString() }]);
        updatedOwner.userId = userId;
        setOwners(owners.map(o => o.id === editing.id ? updatedOwner : o));
      }
    } else {
      // При создании - создаём нового собственника
      if (createLogin && login && password) { 
        userId = uuidv4(); 
        setUsers([...users, { id: userId, login, password, role: 'owner', name: form.fullName!, createdAt: new Date().toISOString() }]); 
      }
      const newOwner: Owner = { 
        id: uuidv4(), 
        fullName: form.fullName!, 
        phone: form.phone || '', 
        email: form.email || '', 
        passportSeries: form.passportSeries,
        passportNumber: form.passportNumber,
        passportIssuedBy: form.passportIssuedBy,
        passportDate: form.passportDate,
        registrationAddress: form.registrationAddress,
        userId, 
        createdAt: new Date().toISOString() 
      };
      setOwners([...owners, newOwner]);
      if (userId) setUsers(users.map(u => u.id === userId ? { ...u, ownerId: newOwner.id } : u));
      
      // Создание договора управления
      if (createManagement && managementPropertyId) {
        const newManagement: ManagementContract = {
          id: uuidv4(),
          ownerId: newOwner.id,
          propertyId: managementPropertyId,
          startDate: new Date().toISOString().split('T')[0],
          endDate: addMonths(new Date(), 11).toISOString().split('T')[0],
          commissionPercent: managementCommission,
          responsibilities: [],
          status: 'active',
          notes: '',
          createdAt: new Date().toISOString()
        };
        setManagementContracts([...managementContracts, newManagement]);
      }
      localStorage.removeItem('draft_owner');
    }
    setForm({ fullName: '', phone: '', email: '', passportSeries: '', passportNumber: '', passportIssuedBy: '', passportDate: '', registrationAddress: '' }); 
    setShowForm(false); 
    setEditing(null);
    setCreateLogin(false); 
    setLogin(''); 
    setPassword('');
    setCreateManagement(false);
    setManagementPropertyId('');
    setManagementCommission(10);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Собственники</h2><button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Добавить</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Редактировать собственника' : 'Новый собственник'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">ФИО *</label><input type="text" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Иванов Иван Иванович" /></div>
            <div><label className="block text-sm font-medium mb-1">Телефон</label><InputMask mask="phone" value={form.phone || ''} onChange={(v: string) => setForm({ ...form, phone: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          
          <div className="border-t mt-4 pt-4">
            <h4 className="font-medium mb-3 flex items-center gap-2"><CreditCard className="w-4 h-4" />Паспортные данные</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Серия паспорта</label><InputMask mask="passport-series" value={form.passportSeries || ''} onChange={(v: string) => setForm({ ...form, passportSeries: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Номер паспорта</label><InputMask mask="passport-number" value={form.passportNumber || ''} onChange={(v: string) => setForm({ ...form, passportNumber: v })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Кем выдан</label><input type="text" value={form.passportIssuedBy || ''} onChange={e => setForm({ ...form, passportIssuedBy: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Дата выдачи</label><input type="date" value={form.passportDate || ''} onChange={e => setForm({ ...form, passportDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Адрес регистрации</label><input type="text" value={form.registrationAddress || ''} onChange={e => setForm({ ...form, registrationAddress: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            </div>
          </div>

          <div className="border-t mt-4 pt-4">
            <h4 className="font-medium mb-3 flex items-center gap-2"><Shield className="w-4 h-4" />Доступ к личному кабинету</h4>
            {editing && editing.userId ? (
              // Режим редактирования с существующим пользователем
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">✓ Доступ к ЛК активен</p>
                  {(() => {
                    const user = users.find(u => u.id === editing.userId);
                    return user ? <p className="text-xs text-slate-600 mt-1">Текущий логин: <strong>{user.login}</strong></p> : null;
                  })()}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={createLogin} onChange={e => {
                    setCreateLogin(e.target.checked);
                    if (e.target.checked) {
                      const user = users.find(u => u.id === editing.userId);
                      if (user) {
                        setLogin(user.login);
                        setPassword('');
                      }
                    }
                  }} className="w-4 h-4" />
                  <span className="text-sm">Изменить данные доступа</span>
                </label>
                {createLogin && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Логин</label>
                      <input type="text" value={login} onChange={e => setLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Новый пароль (оставьте пустым, чтобы не менять)</label>
                      <input type="text" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="••••••••" />
                    </div>
                  </div>
                )}
                <button
                  onClick={() => {
                    if (confirm('Убрать доступ к личному кабинету?')) {
                      setCreateLogin(false);
                      // При сохранении пользователь будет удалён
                    }
                  }}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Убрать доступ к ЛК
                </button>
              </div>
            ) : (
              // Режим создания или редактирования без пользователя
              <>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)} className="w-4 h-4" />
                  <span className="text-sm">{editing ? 'Создать доступ к ЛК' : 'Создать логин для ЛК'}</span>
                </label>
                {createLogin && (
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div>
                      <label className="block text-xs font-medium mb-1">Логин</label>
                      <input type="text" value={login} onChange={e => setLogin(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Логин" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Пароль</label>
                      <input type="text" value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none" placeholder="Пароль" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {!editing && (
            <>
              <label className="flex items-center gap-2 mt-4 cursor-pointer"><input type="checkbox" checked={createManagement} onChange={e => setCreateManagement(e.target.checked)} className="w-4 h-4" /><span className="text-sm">Создать договор управления</span></label>
              {createManagement && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 p-3 bg-amber-50 rounded-lg">
                  <div><label className="block text-sm font-medium mb-1">Объект</label><select value={managementPropertyId} onChange={e => setManagementPropertyId(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите объект</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
                  <div><label className="block text-sm font-medium mb-1">Комиссия %</label><input type="number" value={managementCommission} onChange={e => setManagementCommission(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
                </div>
              )}
            </>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => { setShowForm(false); localStorage.removeItem('draft_owner'); }} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button>
            <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">{editing ? 'Сохранить' : 'Создать'}</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr className="text-left text-sm text-slate-500"><th className="px-4 py-3">ФИО</th><th className="px-4 py-3">Телефон</th><th className="px-4 py-3">Объектов</th><th className="px-4 py-3">ЛК</th><th className="px-4 py-3"></th></tr></thead><tbody>{owners.map(o => {
        const propsCount = store.getProperties().filter(p => p.ownerId === o.id).length;
        return (<tr key={o.id} className="border-t"><td className="px-4 py-3 font-medium">{o.fullName}</td><td className="px-4 py-3 text-sm">{o.phone || '—'}</td><td className="px-4 py-3 text-sm">{propsCount}</td><td className="px-4 py-3">{o.userId ? <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Есть</span> : <span className="text-xs bg-slate-100 px-2 py-1 rounded-full">Нет</span>}</td><td className="px-4 py-3"><div className="flex gap-1"><button onClick={() => { 
          setForm(o); 
          setEditing(o); 
          // Загружаем данные пользователя, если есть
          if (o.userId) {
            const user = users.find(u => u.id === o.userId);
            if (user) {
              setLogin(user.login);
              setPassword('');
              setCreateLogin(true);
            }
          } else {
            setLogin('');
            setPassword('');
            setCreateLogin(false);
          }
          setShowForm(true); 
        }} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button><button onClick={() => { if (confirm('Удалить?')) { if (o.userId) setUsers(users.filter(u => u.id !== o.userId)); setOwners(owners.filter(x => x.id !== o.id)); } }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></div></td></tr>);
      })}</tbody></table></div>
    </div>
  );
}

// ============ MANAGEMENT CONTRACTS (ДУ) ============
function ManagementContractsTab({ owners, properties, managementContracts, setManagementContracts, onPrint }: {
  owners: Owner[]; properties: Property[]; managementContracts: ManagementContract[]; setManagementContracts: (c: ManagementContract[]) => void;
  onPrint: (c: ManagementContract) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ManagementContract | null>(null);
  const [form, setForm] = useState<Partial<ManagementContract>>({ ownerId: '', propertyId: '', startDate: new Date().toISOString().split('T')[0], endDate: addMonths(new Date(), 11).toISOString().split('T')[0], commissionPercent: 10, responsibilities: [] });
  const handleSubmit = () => {
    if (!form.ownerId || !form.propertyId || !form.startDate || !form.endDate) return;
    if (editing) {
      setManagementContracts(managementContracts.map(c => c.id === editing.id ? { ...c, ...form } as ManagementContract : c));
    } else {
      setManagementContracts([...managementContracts, { id: uuidv4(), ownerId: form.ownerId!, propertyId: form.propertyId!, startDate: form.startDate!, endDate: form.endDate!, commissionPercent: form.commissionPercent || 10, fixedFee: form.fixedFee || 0, responsibilities: form.responsibilities || [], status: 'active', notes: '', createdAt: new Date().toISOString() }]);
    }
    setForm({ ownerId: '', propertyId: '', startDate: new Date().toISOString().split('T')[0], endDate: addMonths(new Date(), 11).toISOString().split('T')[0], commissionPercent: 10, responsibilities: [] }); 
    setShowForm(false); 
    setEditing(null);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6"><h2 className="text-xl md:text-2xl font-bold">Договоры управления (ДУ)</h2><button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"><Plus className="w-4 h-4" />Новый</button></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Редактировать договор управления' : 'Новый договор управления'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Собственник</label><select value={form.ownerId || ''} onChange={e => setForm({ ...form, ownerId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Объект</label><select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="">Выберите</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">Начало</label><input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Окончание</label><input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Комиссия % (индивид.)</label><input type="number" value={form.commissionPercent || ''} onChange={e => setForm({ ...form, commissionPercent: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Фикс. плата ₽/мес</label><input type="number" value={form.fixedFee || ''} onChange={e => setForm({ ...form, fixedFee: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={() => { setShowForm(false); setEditing(null); }} className="bg-slate-200 px-4 py-2.5 rounded-lg">Отмена</button><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg">{editing ? 'Сохранить' : 'Создать'}</button></div>
        </div>
      )}
      <div className="space-y-3">{managementContracts.map(c => (
        <div key={c.id} className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-amber-600" />
            <div className="flex-1">
              <p className="font-semibold">{properties.find(p => p.id === c.propertyId)?.name}</p>
              <p className="text-sm text-slate-500">{owners.find(o => o.id === c.ownerId)?.fullName} • Комиссия <strong>{c.commissionPercent}%</strong> {c.fixedFee ? `+ ${c.fixedFee.toLocaleString()} ₽` : ''}</p>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Активный</span>
            <div className="flex gap-1">
              <button onClick={() => onPrint(c)} className="p-2 text-slate-400 hover:text-purple-600" title="Печать/Скачать"><Printer className="w-4 h-4" /></button>
              <button onClick={() => { setForm(c); setEditing(c); setShowForm(true); }} className="p-2 text-slate-400 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => { if (confirm('Удалить?')) setManagementContracts(managementContracts.filter(x => x.id !== c.id)); }} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      ))}</div>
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
function TenantDashboard({ currentUser, tenants, contracts, properties, meterReadings }: {
  currentUser: User; tenants: Tenant[]; contracts: Contract[]; properties: Property[]; meterReadings: MeterReading[];
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;
  const myReadings = meterReadings.filter(r => r.propertyId === contract?.propertyId);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-2">Добро пожаловать, {currentUser.name}!</h2>
      <p className="text-slate-500 mb-6">Ваш личный кабинет арендатора</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Объект</p><p className="font-bold">{property?.name || '—'}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Аренда/мес</p><p className="text-2xl font-bold">{contract?.rentAmount.toLocaleString() || 0} ₽</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Ком. услуги</p><p className="text-2xl font-bold text-blue-600">{myReadings.reduce((s, r) => s + r.totalAmount, 0).toLocaleString()} ₽</p></div>
      </div>
    </div>
  );
}

// ============ TENANT CONTRACT ============
function TenantContractTab({ currentUser, contracts, properties, owners, onView, onSign, onRenew }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; owners: Owner[];
  onView: (c: Contract) => void; onSign: (c: Contract, role: 'tenant' | 'owner') => void; onRenew: (c: Contract, role: 'tenant' | 'owner') => void;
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
            {contract.status === 'signed' && differenceInDays(new Date(contract.endDate), new Date()) <= 30 && !contract.renewalTenantConfirmed && (
              <button onClick={() => onRenew(contract, 'tenant')} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 text-sm"><ChevronRight className="w-4 h-4" />Продлить</button>
            )}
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
            <div><label className="block text-sm font-medium mb-1">Пред.</label><input type="number" value={form.previousValue || ''} onChange={e => setForm({ ...form, previousValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Текущ.</label><input type="number" value={form.currentValue || ''} onChange={e => setForm({ ...form, currentValue: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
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
  const typeLabels: Record<string, string> = { meter_reading: 'Показания', payment: 'Оплата', contract_expiry: 'Договор', sign_contract: 'Подписание', pdn_consent: 'ПДн' };
  const typeColors: Record<string, string> = { meter_reading: 'bg-blue-100 text-blue-700', payment: 'bg-green-100 text-green-700', contract_expiry: 'bg-orange-100 text-orange-700', sign_contract: 'bg-purple-100 text-purple-700', pdn_consent: 'bg-indigo-100 text-indigo-700' };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Напоминания</h2>
      <div className="space-y-2">{myReminders.sort((a, b) => { if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1; return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(); }).map(r => {
        const daysUntil = differenceInDays(new Date(r.dueDate), new Date());
        return (
          <div key={r.id} className={`bg-white rounded-xl shadow p-3 flex items-center gap-3 ${daysUntil < 0 && !r.isCompleted ? 'border-l-4 border-red-500' : r.isCompleted ? 'opacity-60' : ''}`}>
            <button onClick={() => toggle(r.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${r.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'}`}>{r.isCompleted && <CheckCircle className="w-4 h-4" />}</button>
            <div className="flex-1"><p className={`font-medium text-sm ${r.isCompleted ? 'line-through text-slate-400' : ''}`}>{r.title}</p><span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[r.type] || 'bg-slate-100'}`}>{typeLabels[r.type] || r.type}</span></div>
            <p className={`text-sm ${daysUntil < 0 ? 'text-red-600' : 'text-slate-600'}`}>{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</p>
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
  const owner = owners.find(o => o.id === currentUser.ownerId);
  const myProperties = properties.filter(p => p.ownerId === currentUser.ownerId);
  const myContracts = contracts.filter(c => myProperties.some(p => p.id === c.propertyId));
  const active = myContracts.filter(c => c.status === 'signed');
  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-2">Мои объекты</h2>
      <p className="text-slate-500 mb-1">{owner?.fullName}</p>
      <p className="text-xs text-amber-600 mb-6 flex items-center gap-1"><Key className="w-3 h-3" />Роль: Собственник</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Объектов</p><p className="text-2xl font-bold">{myProperties.length}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Активных договоров</p><p className="text-2xl font-bold">{active.length}</p></div>
        <div className="bg-white rounded-xl shadow p-4"><p className="text-sm text-slate-500">Доход/мес</p><p className="text-2xl font-bold">{active.reduce((s, c) => s + c.rentAmount, 0).toLocaleString()} ₽</p></div>
      </div>
    </div>
  );
}

// ============ OWNER CONTRACTS ============
function OwnerContractsTab({ currentUser, contracts, properties, owners, tenants, onView, onSign, onRenew }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; owners: Owner[]; tenants: Tenant[];
  onView: (c: Contract) => void; onSign: (c: Contract, role: 'tenant' | 'owner') => void; onRenew: (c: Contract, role: 'tenant' | 'owner') => void;
}) {
  const myProperties = properties.filter(p => p.ownerId === currentUser.ownerId);
  const myContracts = contracts.filter(c => myProperties.some(p => p.id === c.propertyId));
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
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => onView(c)} className="flex items-center gap-1 bg-slate-100 px-3 py-2 rounded-lg text-sm"><Eye className="w-4 h-4" />Просмотр</button>
                  {!c.ownerSignature && (c.status === 'pending_signatures' || c.status === 'signed') && <button onClick={() => onSign(c, 'owner')} className="flex items-center gap-1 bg-amber-600 text-white px-3 py-2 rounded-lg text-sm"><PenTool className="w-4 h-4" />Подписать</button>}
                  {c.status === 'signed' && differenceInDays(new Date(c.endDate), new Date()) <= 30 && !c.renewalOwnerConfirmed && <button onClick={() => onRenew(c, 'owner')} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm"><ChevronRight className="w-4 h-4" />Продлить</button>}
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
        <div className="space-y-3">{my.map(c => (<div key={c.id} className="bg-white rounded-xl shadow p-4"><div className="flex items-center gap-3"><Briefcase className="w-5 h-5 text-amber-600" /><div><p className="font-semibold">{properties.find(p => p.id === c.propertyId)?.name}</p><p className="text-sm text-slate-500">Комиссия <strong>{c.commissionPercent}%</strong> {c.fixedFee ? `+ ${c.fixedFee.toLocaleString()} ₽` : ''}</p></div></div></div>))}</div>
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
            <div><label className="block text-sm font-medium mb-1">Серия</label>{editing ? <InputMask mask="passport-series" value={form.passportSeries || ''} onChange={(v: string) => setForm({ ...form, passportSeries: v })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p>{owner.passportSeries || '—'}</p>}</div>
            <div><label className="block text-sm font-medium mb-1">Номер</label>{editing ? <InputMask mask="passport-number" value={form.passportNumber || ''} onChange={(v: string) => setForm({ ...form, passportNumber: v })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p>{owner.passportNumber || '—'}</p>}</div>
            <div><label className="block text-sm font-medium mb-1">Кем выдан</label>{editing ? <input type="text" value={form.passportIssuedBy || ''} onChange={e => setForm({ ...form, passportIssuedBy: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p className="text-sm">{owner.passportIssuedBy || '—'}</p>}</div>
            <div><label className="block text-sm font-medium mb-1">Дата выдачи</label>{editing ? <input type="date" value={form.passportDate || ''} onChange={e => setForm({ ...form, passportDate: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p>{owner.passportDate ? format(new Date(owner.passportDate), 'd MMMM yyyy', { locale: ru }) : '—'}</p>}</div>
            <div><label className="block text-sm font-medium mb-1">Адрес регистрации</label>{editing ? <input type="text" value={form.registrationAddress || ''} onChange={e => setForm({ ...form, registrationAddress: e.target.value })} className="w-full border rounded-lg px-3 py-2 outline-none" /> : <p className="text-sm">{owner.registrationAddress || '—'}</p>}</div>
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
  const myProps = properties.filter(p => p.ownerId === currentUser.ownerId);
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
  const [contractTemplates, setContractTemplatesState] = useState<ContractTemplate[]>([]);
  const [leasePassports, setLeasePassportsState] = useState<store.LeasePassport[]>([]);
  const [leaseSignatures, setLeaseSignaturesState] = useState<store.LeaseSignature[]>([]);
  const [handoverActs, setHandoverActsState] = useState<store.HandoverAct[]>([]);
  const [handoverItems, setHandoverItemsState] = useState<store.HandoverItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingContract, setSigningContract] = useState<{ contract: Contract; role: 'tenant' | 'owner' } | null>(null);
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);
  const [printingContract, setPrintingContract] = useState<Contract | null>(null);
  const [printingManagementContract, setPrintingManagementContract] = useState<ManagementContract | null>(null);
  const [ocrForContract, setOcrForContract] = useState<{ contractId: string; role: 'tenant' | 'owner' } | null>(null);
  const [handoverForContract, setHandoverForContract] = useState<Contract | null>(null);
  const [renewalConfirm, setRenewalConfirm] = useState<{ contract: Contract; role: 'tenant' | 'owner' } | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    const loadData = async () => {
      try {
        await store.loadAllData();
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
        setLeasePassportsState(store.getLeasePassports());
        setLeaseSignaturesState(store.getLeaseSignatures());
        setHandoverActsState(store.getHandoverActs());
        setHandoverItemsState(store.getHandoverItems());
        setCurrentUserState(store.getCurrentUser());
      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
      }
    };
    loadData();
  }, []);

  // Wrapper функции для совместимости с существующим кодом
  const setProperties = async (p: Property[]) => {
    const currentIds = new Set(properties.map(x => x.id));
    const newIds = new Set(p.map(x => x.id));
    
    // Удаляем отсутствующие
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteProperty(id);
      }
    }
    
    // Создаём или обновляем
    for (const prop of p) {
      if (currentIds.has(prop.id)) {
        await store.updateProperty(prop.id, prop);
      } else {
        await store.createProperty(prop);
      }
    }
    
    setPropertiesState(p);
  };

  const setTenants = async (t: Tenant[]) => {
    const currentIds = new Set(tenants.map(x => x.id));
    const newIds = new Set(t.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteTenant(id);
      }
    }
    
    for (const tenant of t) {
      if (currentIds.has(tenant.id)) {
        await store.updateTenant(tenant.id, tenant);
      } else {
        await store.createTenant(tenant);
      }
    }
    
    setTenantsState(t);
  };

  const setContracts = async (c: Contract[]) => {
    const currentIds = new Set(contracts.map(x => x.id));
    const newIds = new Set(c.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteContract(id);
      }
    }
    
    for (const contract of c) {
      if (currentIds.has(contract.id)) {
        await store.updateContract(contract.id, contract);
      } else {
        await store.createContract(contract);
      }
    }
    
    setContractsState(c);
  };

  const setMeterReadings = async (r: MeterReading[]) => {
    const currentIds = new Set(meterReadings.map(x => x.id));
    const newIds = new Set(r.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteMeterReading(id);
      }
    }
    
    for (const reading of r) {
      if (currentIds.has(reading.id)) {
        await store.updateMeterReading(reading.id, reading);
      } else {
        await store.createMeterReading(reading);
      }
    }
    
    setMeterReadingsState(r);
  };

  const setReminders = async (r: Reminder[]) => {
    const currentIds = new Set(reminders.map(x => x.id));
    const newIds = new Set(r.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteReminder(id);
      }
    }
    
    for (const reminder of r) {
      if (currentIds.has(reminder.id)) {
        await store.updateReminder(reminder.id, reminder);
      } else {
        await store.createReminder(reminder);
      }
    }
    
    setRemindersState(r);
  };

  const setUtilityRates = async (r: UtilityRates) => {
    setUtilityRatesState(r);
    await store.saveUtilityRates(r);
  };

  const setUsers = async (u: User[]) => {
    const currentIds = new Set(users.map(x => x.id));
    const newIds = new Set(u.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteUser(id);
      }
    }
    
    for (const user of u) {
      if (currentIds.has(user.id)) {
        await store.updateUser(user.id, user);
      } else {
        await store.createUser(user);
      }
    }
    
    setUsersState(u);
  };

  const setOwners = async (o: Owner[]) => {
    const currentIds = new Set(owners.map(x => x.id));
    const newIds = new Set(o.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteOwner(id);
      }
    }
    
    for (const owner of o) {
      if (currentIds.has(owner.id)) {
        await store.updateOwner(owner.id, owner);
      } else {
        await store.createOwner(owner);
      }
    }
    
    setOwnersState(o);
  };

  const setManagementContracts = async (c: ManagementContract[]) => {
    const currentIds = new Set(managementContracts.map(x => x.id));
    const newIds = new Set(c.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteManagementContract(id);
      }
    }
    
    for (const contract of c) {
      if (currentIds.has(contract.id)) {
        await store.updateManagementContract(contract.id, contract);
      } else {
        await store.createManagementContract(contract);
      }
    }
    
    setManagementContractsState(c);
  };

  const setContractTemplates = async (t: ContractTemplate[]) => {
    const currentIds = new Set(contractTemplates.map(x => x.id));
    const newIds = new Set(t.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteContractTemplate(id);
      }
    }
    
    for (const template of t) {
      if (currentIds.has(template.id)) {
        await store.updateContractTemplate(template.id, template);
      } else {
        await store.createContractTemplate(template);
      }
    }
    
    setContractTemplatesState(t);
  };

  const setLeasePassports = async (p: store.LeasePassport[]) => {
    const currentIds = new Set(leasePassports.map(x => x.id));
    const newIds = new Set(p.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteLeasePassport(id);
      }
    }
    
    for (const passport of p) {
      if (currentIds.has(passport.id)) {
        await store.updateLeasePassport(passport.id, passport);
      } else {
        await store.createLeasePassport(passport);
      }
    }
    
    setLeasePassportsState(p);
  };

  const setLeaseSignatures = async (s: store.LeaseSignature[]) => {
    setLeaseSignaturesState(s);
  };

  const setHandoverActs = async (a: store.HandoverAct[]) => {
    const currentIds = new Set(handoverActs.map(x => x.id));
    const newIds = new Set(a.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteHandoverAct(id);
      }
    }
    
    for (const act of a) {
      if (currentIds.has(act.id)) {
        await store.updateHandoverAct(act.id, act);
      } else {
        await store.createHandoverAct(act);
      }
    }
    
    setHandoverActsState(a);
  };

  const setHandoverItems = async (i: store.HandoverItem[]) => {
    const currentIds = new Set(handoverItems.map(x => x.id));
    const newIds = new Set(i.map(x => x.id));
    
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        await store.deleteHandoverItem(id);
      }
    }
    
    for (const item of i) {
      if (currentIds.has(item.id)) {
        await store.updateHandoverItem(item.id, item);
      } else {
        await store.createHandoverItem(item);
      }
    }
    
    setHandoverItemsState(i);
  };

  const handleLogin = (user: User) => {
    setCurrentUserState(user); store.setCurrentUser(user);
    if (user.role === 'manager') setActiveTab('dashboard');
    else if (user.role === 'owner') setActiveTab('owner-dashboard');
    else setActiveTab('tenant-dashboard');
  };
  const handleLogout = async () => { await store.logout(); setCurrentUserState(null); };

  const handleSign = (contract: Contract, role: 'tenant' | 'owner') => setSigningContract({ contract, role });
  const handleRenew = (contract: Contract, role: 'tenant' | 'owner') => setRenewalConfirm({ contract, role });

  const handleSignatureSave = async (signature: string) => {
    if (!signingContract) return;
    const { contract, role } = signingContract;
    const updated = { ...contract };
    
    // Конвертируем base64 в File
    const byteString = atob(signature.split(',')[1]);
    const mimeString = signature.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });
    const file = new File([blob], `signature_${role}_${Date.now()}.png`, { type: mimeString });
    
    // Вычисляем хеш документа
    const docHash = btoa(JSON.stringify({
      contractId: contract.id,
      rentAmount: contract.rentAmount,
      startDate: contract.startDate,
      endDate: contract.endDate,
    }));
    
    // Сохраняем подпись в PocketBase
    try {
      await store.createLeaseSignature({
        leaseId: contract.id,
        ownerId: contract.ownerId,
        party: role,
        signedAt: new Date().toISOString(),
        docHash: docHash,
        templateVersion: contract.templateId || '1.0',
      }, file);
      
      if (role === 'tenant') { 
        updated.tenantSignature = signature; 
        updated.tenantSignedAt = new Date().toISOString(); 
      } else { 
        updated.ownerSignature = signature; 
        updated.ownerSignedAt = new Date().toISOString(); 
      }

      if (updated.tenantSignature && updated.ownerSignature) {
        updated.status = 'signed'; 
        updated.signedAt = new Date().toISOString();
        await setReminders([...reminders, { 
          id: uuidv4(), 
          type: 'sign_contract', 
          propertyId: contract.propertyId, 
          contractId: contract.id, 
          title: 'Договор подписан!', 
          description: `Обе стороны подписали договор по "${properties.find(p => p.id === contract.propertyId)?.name}"`, 
          dueDate: new Date().toISOString().split('T')[0], 
          isCompleted: false, 
          createdAt: new Date().toISOString() 
        }]);
      } else {
        if (updated.status === 'draft') updated.status = 'pending_signatures';
        const otherRole = role === 'tenant' ? 'owner' : 'tenant';
        await setReminders([...reminders, { 
          id: uuidv4(), 
          type: 'sign_contract', 
          propertyId: contract.propertyId, 
          contractId: contract.id, 
          title: `${role === 'tenant' ? 'Арендатор' : 'Собственник'} подписал`, 
          description: `Ожидает подпись ${otherRole === 'tenant' ? 'арендатора' : 'собственника'}`, 
          dueDate: new Date().toISOString().split('T')[0], 
          isCompleted: false, 
          createdAt: new Date().toISOString() 
        }]);
      }
      
      await setContracts(contracts.map(c => c.id === contract.id ? updated : c));
      
      // Перезагружаем подписи из PocketBase
      await store.loadLeaseSignatures();
      setLeaseSignaturesState(store.getLeaseSignatures());
      
    } catch (error) {
      console.error('Ошибка сохранения подписи:', error);
      alert('Ошибка сохранения подписи. Попробуйте еще раз.');
    }
    
    setSigningContract(null);
  };

  const handleRenewalConfirm = () => {
    if (!renewalConfirm) return;
    const { contract, role } = renewalConfirm;
    const updated = { ...contract };
    if (role === 'tenant') updated.renewalTenantConfirmed = true;
    else updated.renewalOwnerConfirmed = true;
    
    // Если обе стороны подтвердили — продлеваем
    if (updated.renewalTenantConfirmed && updated.renewalOwnerConfirmed) {
      const newEnd = addMonths(new Date(contract.endDate), 11);
      const renewed: Contract = {
        ...contract, id: uuidv4(), startDate: contract.endDate, endDate: newEnd.toISOString().split('T')[0],
        status: 'signed', tenantSignature: undefined, ownerSignature: undefined,
        tenantSignedAt: undefined, ownerSignedAt: undefined, signedAt: new Date().toISOString(),
        renewalTenantConfirmed: false, renewalOwnerConfirmed: false, createdAt: new Date().toISOString(),
      };
      setContracts([...contracts.map(c => c.id === contract.id ? { ...c, status: 'terminated' as const } : c), renewed]);
    } else {
      setContracts(contracts.map(c => c.id === contract.id ? updated : c));
      setReminders([...reminders, { id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id, title: `Продление: ${role === 'tenant' ? 'арендатор' : 'собственник'} подтвердил`, description: 'Ожидает подтверждение второй стороны', dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString() }]);
    }
    setRenewalConfirm(null);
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

  const handleHandoverSave = (act: HandoverAct) => {
    if (!handoverForContract) return;
    setContracts(contracts.map(c => c.id === handoverForContract.id ? { ...c, handoverAct: act } : c));
    setHandoverForContract(null);
  };

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  const sidebarColor = currentUser.role === 'manager' ? 'bg-slate-800' : currentUser.role === 'owner' ? 'bg-amber-800' : 'bg-emerald-800';
  const activeColor = currentUser.role === 'manager' ? 'bg-blue-600' : currentUser.role === 'owner' ? 'bg-amber-600' : 'bg-emerald-600';
  const headerColor = currentUser.role === 'manager' ? 'bg-slate-800' : currentUser.role === 'owner' ? 'bg-amber-800' : 'bg-emerald-800';

  const menu = currentUser.role === 'manager' ? adminMenu :
    currentUser.role === 'owner' ? [
      { id: 'owner-dashboard', label: 'Мои объекты', icon: Home },
      { id: 'owner-contracts', label: 'Договоры', icon: FileText },
      { id: 'owner-management', label: 'ДУ', icon: Briefcase },
      { id: 'owner-passport', label: 'Паспорт', icon: CreditCard },
      { id: 'owner-reminders', label: 'Напоминания', icon: Bell },
    ] : [
      { id: 'tenant-dashboard', label: 'Кабинет', icon: Home },
      { id: 'tenant-contract', label: 'Договор', icon: FileText },
      { id: 'tenant-meters', label: 'Показания', icon: Gauge },
      { id: 'tenant-bills', label: 'Начисления', icon: TrendingUp },
      { id: 'tenant-reminders', label: 'Напоминания', icon: Bell },
    ];

  const renderContent = () => {
    if (currentUser.role === 'manager') {
      switch (activeTab) {
        case 'dashboard': return <Dashboard properties={properties} contracts={contracts} reminders={reminders} owners={owners} />;
        case 'properties': return <PropertiesTab properties={properties} setProperties={setProperties} owners={owners} setOwners={setOwners} users={users} setUsers={setUsers} />;
        case 'contracts': return <ContractsTab properties={properties} tenants={tenants} contracts={contracts} setContracts={setContracts} setTenants={setTenants} owners={owners} users={users} setUsers={setUsers} setReminders={setReminders} reminders={reminders} leasePassports={leasePassports} onSign={handleSign} onView={setViewingContract} onOCR={(id, role) => setOcrForContract({ contractId: id, role })} onHandover={setHandoverForContract} onPrint={setPrintingContract} />;
        case 'owners': return <OwnersTab owners={owners} setOwners={setOwners} users={users} setUsers={setUsers} properties={properties} managementContracts={managementContracts} setManagementContracts={setManagementContracts} />;
        case 'management': return <ManagementContractsTab owners={owners} properties={properties} managementContracts={managementContracts} setManagementContracts={setManagementContracts} onPrint={setPrintingManagementContract} />;
        case 'templates': return <TemplatesTab />;
        case 'meters': return <MetersTab properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'reminders': return <RemindersTab reminders={reminders} setReminders={setReminders} properties={properties} />;
        case 'users': return <UsersTab users={users} setUsers={setUsers} />;
        case 'settings': return <SettingsTab utilityRates={utilityRates} setUtilityRates={setUtilityRates} />;
        case 'import': return <ImportScreen />;
        default: return null;
      }
    } else if (currentUser.role === 'owner') {
      switch (activeTab) {
        case 'owner-dashboard': return <OwnerDashboard currentUser={currentUser} owners={owners} properties={properties} contracts={contracts} managementContracts={managementContracts} />;
        case 'owner-contracts': return <OwnerContractsTab currentUser={currentUser} contracts={contracts} properties={properties} owners={owners} tenants={tenants} onView={setViewingContract} onSign={handleSign} onRenew={handleRenew} />;
        case 'owner-management': return <OwnerManagementTab currentUser={currentUser} managementContracts={managementContracts} properties={properties} />;
        case 'owner-passport': return <OwnerPassportTab currentUser={currentUser} owners={owners} setOwners={setOwners} />;
        case 'owner-reminders': return <OwnerRemindersTab currentUser={currentUser} properties={properties} reminders={reminders} managementContracts={managementContracts} />;
        default: return null;
      }
    } else {
      switch (activeTab) {
        case 'tenant-dashboard': return <TenantDashboard currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} meterReadings={meterReadings} />;
        case 'tenant-contract': return <TenantContractTab currentUser={currentUser} contracts={contracts} properties={properties} owners={owners} onView={setViewingContract} onSign={handleSign} onRenew={handleRenew} />;
        case 'tenant-meters': return <TenantMetersTab currentUser={currentUser} contracts={contracts} properties={properties} meterReadings={meterReadings} setMeterReadings={setMeterReadings} utilityRates={utilityRates} />;
        case 'tenant-bills': return <TenantBillsTab currentUser={currentUser} contracts={contracts} meterReadings={meterReadings} />;
        case 'tenant-reminders': return <TenantRemindersTab currentUser={currentUser} contracts={contracts} reminders={reminders} setReminders={setReminders} />;
        default: return null;
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} currentUser={currentUser} onLogout={handleLogout} isMobile={isMobile} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} menuItems={menu} color={sidebarColor} activeColor={activeColor} />
      <div className="flex-1 flex flex-col min-w-0">
        {isMobile && (
          <header className={`${headerColor} text-white p-4 flex items-center gap-3 sticky top-0 z-30`}>
            <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-lg"><Menu className="w-6 h-6" /></button>
            <h1 className="font-semibold text-sm truncate">{menu.find(m => m.id === activeTab)?.label || 'Панель'}</h1>
          </header>
        )}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{renderContent()}</main>
      </div>

      {signingContract && <SignaturePad title={`Подпись: ${signingContract.role === 'tenant' ? 'Арендатор' : 'Собственник'}`} subtitle={properties.find(p => p.id === signingContract.contract.propertyId)?.name || ''} onSave={handleSignatureSave} onCancel={() => setSigningContract(null)} />}
      {viewingContract && <ContractView contract={viewingContract} property={properties.find(p => p.id === viewingContract.propertyId)} tenant={tenants.find(t => t.id === viewingContract.tenantId)} owner={owners.find(o => o.id === viewingContract.ownerId)} onClose={() => setViewingContract(null)} />}
      {printingContract && <ContractPrint contract={printingContract} property={properties.find(p => p.id === printingContract.propertyId)} tenant={tenants.find(t => t.id === printingContract.tenantId)} owner={owners.find(o => o.id === printingContract.ownerId)} onClose={() => setPrintingContract(null)} />}
      {printingManagementContract && <ManagementContractPrint contract={printingManagementContract} property={properties.find(p => p.id === printingManagementContract.propertyId)} owner={owners.find(o => o.id === printingManagementContract.ownerId)} onClose={() => setPrintingManagementContract(null)} />}
      {ocrForContract && <PassportOCR onRecognize={handleOCRSave} onCancel={() => setOcrForContract(null)} />}
      {handoverForContract && <HandoverActModal contract={handoverForContract} property={properties.find(p => p.id === handoverForContract.id)} onSave={handleHandoverSave} onClose={() => setHandoverForContract(null)} />}
      {renewalConfirm && <RenewalConfirmModal contract={renewalConfirm.contract} property={properties.find(p => p.id === renewalConfirm.contract.propertyId)} role={renewalConfirm.role} onConfirm={handleRenewalConfirm} onCancel={() => setRenewalConfirm(null)} />}
    </div>
  );
}
